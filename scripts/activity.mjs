import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

import {fingerprint,installations} from './installation.mjs'

function client(token){
  const env=token?{PATH:process.env.PATH,HOME:process.env.HOME,GH_TOKEN:token,GH_HOST:'github.com',GH_PROMPT_DISABLED:'1'}:process.env
  function github(args,input){
    for(let i=0;i<3;i++){
      try {
        return JSON.parse(execFileSync('gh',['api',...args],{input,encoding:'utf8',env,timeout:120000,maxBuffer:64000000,stdio:['pipe','pipe','pipe']}))
      }catch{
        if(i===2)throw Error('GitHub API unavailable. Verify access and rate limits.')
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,(i+1)*5000)
      }
    }
  }
  function graph(query, variables={}){
    const returnData=github(['graphql','--input','-'], JSON.stringify({query,variables}))
    assert(!returnData.errors)
    return returnData.data
  }
  return {github,graph}
}

const {github,graph}=client(process.env.GH_TOKEN)
function calendar(graph,viewer){
  const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Caracas'})
  const dates=new Map()
  for(let year=Number(viewer.createdAt.slice(0,4));year<=+today.slice(0,4);year++){
    const last=year==today.slice(0,4)?today:year+'-12-31'
    const {contributionCalendar:cal}=graph(`query {viewer:user(login:"danro-dev"){ contributionsCollection(from:"${year}-01-01T00:00:00Z",to:"${last}T23:59:59Z"){contributionCalendar{totalContributions weeks {contributionDays{date contributionCount}}}}}}`).viewer.contributionsCollection
    const days=cal.weeks.flatMap(w=>w.contributionDays)
    assert.equal(days.reduce((a,d)=>a+d.contributionCount,0),cal.totalContributions)
    for (const {date,contributionCount} of days){
      if(date.slice(0,4)!=year || date>today){assert.equal(contributionCount,0);continue}
      assert(!dates.has(date)); dates.set(date,contributionCount)
    }
  }
  const history=Object.fromEntries([...dates].filter(([date])=>date>=viewer.createdAt.slice(0,10)))
  assert(Object.hasOwn(history,today))
  return {today,history}
}

function repositories(graph,viewer,ids,includePublic,records){
  const eligible=new Set()
  let cursor=null
  do{
    const list=graph('query($after:String){viewer:user(login:"danro-dev"){repositoriesContributedTo(first:100,after:$after,includeUserRepositories:true,contributionTypes:[COMMIT,PULL_REQUEST]){nodes{id} pageInfo{endCursor hasNextPage}}}}',{after:cursor}).viewer.repositoriesContributedTo
    for(const repo of list.nodes)eligible.add(repo.id)
    cursor=list.pageInfo.hasNextPage?list.pageInfo.endCursor:null
  }while(cursor)
  // Include earlier pull requests that fall outside repositoriesContributedTo.
  do{
    const prs=graph('query($after:String){viewer:user(login:"danro-dev"){pullRequests(first:100,after:$after){nodes{repository{id}} pageInfo{endCursor hasNextPage}}}}',{after:cursor}).viewer.pullRequests
    for(const p of prs.nodes)if(p.repository)eligible.add(p.repository.id)
    cursor=prs.pageInfo.hasNextPage?prs.pageInfo.endCursor:null
  }while(cursor)
  if(includePublic)for(const id of eligible)ids.add(id)
  const all=[...ids]
  for(let start=0;start<all.length;start+=18){
    const {nodes}=graph(`query($ids:[ID!]!,$user:ID!){nodes(ids:$ids){... on Repository{id owner{id __typename} isPrivate isFork languages(first:100){nodes{name} pageInfo{hasNextPage endCursor} totalCount} defaultBranchRef{target{... on Commit{history(first:1,author:{id:$user}){totalCount}}}}}}}`,{ids:all.slice(start,start+18),user:viewer.id})
    for (const r of nodes){
      assert(r,'Incomplete repository access')
      if(!eligible.has(r.id)&&!(r.defaultBranchRef?.target?.history?.totalCount>0))continue
      // Avoid counting inherited code from unmodified forks.
      if(r.isFork&&!eligible.has(r.id))continue
      if(!r.languages.totalCount)continue
      let page=r.languages
      const names=new Set(page.nodes.map(l=>l.name))
      while(page.pageInfo.hasNextPage){
        page=graph('query($id:ID!,$cursor:String!){node(id:$id){... on Repository{languages(first:100,after:$cursor){nodes{name} pageInfo{hasNextPage endCursor}}}}}',{id:r.id,cursor:page.pageInfo.endCursor}).node.languages
        for(const l of page.nodes)names.add(l.name)
      }
      assert.equal(names.size,r.languages.totalCount)
      records.set(fingerprint(r.id),{
        owner:fingerprint(r.owner.id), org:r.owner.__typename==='Organization',
        external:r.owner.id!==viewer.id, private:r.isPrivate, languages:[...names]
      })
    }
  }
}

function summarize({today,history},records){
  const langs=new Map(),orgs=new Set()
  let external=0,privateCount=0
  for(const r of records.values()){
    if(r.org)orgs.add(r.owner)
    if(r.external)external++
    if(r.private)privateCount++
    for(const name of r.languages)langs.set(name,(langs.get(name)||0)+1)
  }
  assert(privateCount>0 && orgs.size>0,'Incomplete repository access')
  const languages=[...langs].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'en'))
  return {today,history,repos:records.size,external,orgs:orgs.size,languages}
}

// One-time migration. No repository or owner names, access tokens or source code.
function seed(data,records,owners){
  const input=JSON.stringify({date:data.today,owners:[...owners],records:[...records],
    start:Object.keys(data.history)[0],counts:Object.values(data.history)})
  assert(Buffer.byteLength(input)<48000)
  execFileSync('gh',['secret','set','PROFILE_BASE','--env','profile-statistics','--repo','danro-dev/danro-dev'],
    {input,stdio:['pipe','ignore','pipe'],timeout:60000})
  console.log('Saved migration baseline for',owners.size,'accounts.')
}

function local(){
  const {viewer}=graph('query {viewer {login id createdAt}}')
  assert.equal(viewer.login,'danro-dev')
  const list=github(['user/repos?per_page=100&affiliation=owner,collaborator,organization_member','--paginate','--slurp']).flat()
  const owners=new Set(list.filter(r=>r.private).map(r=>fingerprint(r.owner.node_id)))
  owners.add(fingerprint(viewer.id))
  const records=new Map()
  repositories(graph,viewer,new Set(list.map(r=>r.node_id)),true,records)
  const data=summarize(calendar(graph,viewer),records)
  if(process.argv.includes('--seed'))seed(data,records,owners)
  return data
}

function fromSnapshot(){
  const {today,start,counts,repos,external,orgs,languages}=JSON.parse(process.env.PROFILE_COUNTS)
  const history={}
  for(const [i,n] of counts.entries()){
    assert(Number.isSafeInteger(n)&&n>=0)
    history[new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10)]=n
  }
  assert.equal(Object.keys(history).at(-1),today)
  const now=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Caracas'})
  if(Date.now()-Date.parse(today)>48*3600000)console.log('::warning::Repository statistics are more than a day old. Check the local collector.')
  // The profile workflow token can also refresh the public contribution calendar
  // (including anonymized contributions shared by the user) between snapshots.
  if(process.env.GITHUB_ACTIONS==='true' && now>=today){
    const from=today+'T00:00:00Z',to=now+'T23:59:59Z'
    const query='query($from:DateTime!,$to:DateTime!){user(login:"danro-dev"){contributionsCollection(from:$from,to:$to){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}'
    const calendar=graph(query,{from,to}).user.contributionsCollection.contributionCalendar
    for(const {date,contributionCount} of calendar.weeks.flatMap(w=>w.contributionDays)){
      if(date>=today&&date<=now)history[date]=Math.max(history[date]??0,contributionCount)
    }
  }
  return {today:Object.keys(history).at(-1),history,repos,external,orgs,languages,repositoryDate:today}
}

async function cloud(){
  const base=JSON.parse(process.env.PROFILE_BASE)
  const {viewer}=graph('query {viewer:user(login:"danro-dev"){id createdAt}}')
  const records=new Map()
  const ids=new Set()
  let after=null
  do{
    const page=graph('query($after:String){user(login:"danro-dev"){repositories(first:100,after:$after,privacy:PUBLIC,ownerAffiliations:[OWNER,COLLABORATOR,ORGANIZATION_MEMBER]){nodes{id} pageInfo{endCursor hasNextPage}}}}',{after}).user.repositories
    for(const r of page.nodes)ids.add(r.id)
    after=page.pageInfo.hasNextPage?page.pageInfo.endCursor:null
  }while(after)
  repositories(graph,viewer,ids,true,records)
  const data=calendar(graph,viewer)
  const visible={...data.history}
  let installed=0
  const tokens=process.env.PROFILE_APP_KEY ? installations(new Set(base.owners)) : []
  for await(const token of tokens){
    const app=client(token)
    const pages=app.github(['installation/repositories?per_page=100','--paginate','--slurp'])
    const list=pages.flatMap(p=>p.repositories)
    assert.equal(list.length,pages[0].total_count)
    repositories(app.graph,viewer,new Set(list.map(r=>r.node_id)),false,records)
    // All installations see the same public calendar. Add only their extra
    // visible contributions, never the shared or anonymized counts twice.
    const scope=calendar(app.graph,viewer)
    assert.equal(scope.today,data.today)
    for(const [date,n] of Object.entries(scope.history)){
      data.history[date]+=Math.max(0,n-visible[date])
    }
    installed++
  }
  if(!installed){
    console.log('::warning::App installation pending. Using the previous snapshot during setup.')
    return fromSnapshot()
  }
  let cached=0
  for(const [id,record] of base.records){
    if(!records.has(id)){records.set(id,record);cached++}
  }
  for(const [i,n] of base.counts.entries()){
    const date=new Date(Date.parse(base.start)+i*86400000).toISOString().slice(0,10)
    data.history[date]=Math.max(data.history[date]??0,n)
  }
  console.log('Authorized installations:',installed,'Repositories retained from migration:',cached)
  if(cached)console.log('::warning::Some repositories are still using migration data. Check installation approvals and repository selection.')
  const result=summarize(data,records)
  if(cached)result.cachedDate=base.date
  return result
}

try {
  const actions=process.env.GITHUB_ACTIONS==='true'
  const data=actions ? await cloud() : local()
  console.log('Profile totals',data.repos,data.orgs,data.languages.length)
  if(process.argv.includes('--preview'))writeFileSync('.preview/counts.json',JSON.stringify(data))
  else if(!process.argv.includes('--seed'))(await import('./render.mjs')).render(data)
} catch(err) {
  console.error('Profile update failed. Check App installations, permissions and GitHub API limits.')
  console.error(err.stack?.split('\n').filter(l=>l.includes('at ')&&l.includes('mjs')).slice(-4))
  process.exitCode=1
}
