// Run locally with Node.js 22+ and GitHub CLI signed in as danro-dev.
// Only public-ready aggregates are returned. Repository identifiers stay in memory.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
function github(args,input){
  for(let i=0;i<3;i++){
    try {
      return JSON.parse(execFileSync('gh',['api',...args],{input,encoding:'utf8',timeout:120000,maxBuffer:64000000,stdio:['pipe','pipe','pipe']}))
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
function collect(){
  const {viewer}=graph('query {viewer {login id createdAt}}')
  assert.equal(viewer.login,'danro-dev')
  const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Caracas'})
  const dates=new Map()
  for(let year=Number(viewer.createdAt.slice(0,4));year<=+today.slice(0,4);year++){
    const last=year==today.slice(0,4)?today:year+'-12-31'
    const {contributionCalendar:cal}=graph(`query {viewer{ contributionsCollection(from:"${year}-01-01T00:00:00Z",to:"${last}T23:59:59Z"){contributionCalendar{totalContributions weeks {contributionDays{date contributionCount}}}}}}`).viewer.contributionsCollection
    const days=cal.weeks.flatMap(w=>w.contributionDays)
    assert.equal(days.reduce((a,d)=>a+d.contributionCount,0),cal.totalContributions)
    for (const {date,contributionCount} of days){
      if(date.slice(0,4)!=year || date>today){assert.equal(contributionCount,0);continue}
      assert(!dates.has(date)); dates.set(date,contributionCount)
    }
  }
  const eligible=new Set()
  let cursor=null
  do{
    const list=graph('query($after:String){viewer{repositoriesContributedTo(first:100,after:$after,includeUserRepositories:true,contributionTypes:[COMMIT,PULL_REQUEST]){nodes{id} pageInfo{endCursor hasNextPage}}}}',{after:cursor}).viewer.repositoriesContributedTo
    for(const repo of list.nodes)eligible.add(repo.id)
    cursor=list.pageInfo.hasNextPage?list.pageInfo.endCursor:null
  }while(cursor)
  // Include earlier pull requests that fall outside repositoriesContributedTo.
  do{
    const prs=graph('query($after:String){viewer{pullRequests(first:100,after:$after){nodes{repository{id}} pageInfo{endCursor hasNextPage}}}}',{after:cursor}).viewer.pullRequests
    for(const p of prs.nodes)if(p.repository)eligible.add(p.repository.id)
    cursor=prs.pageInfo.hasNextPage?prs.pageInfo.endCursor:null
  }while(cursor)
  const ids=new Set(github(['user/repos?per_page=100&affiliation=owner,collaborator,organization_member','--paginate','--slurp']).flat().map(x=>x.node_id))
  const all=[...new Set([...ids,...eligible])]
  const langs=new Map(), orgs=new Set()
  let repos=0,external=0,privateCount=0,unknown=0
  for(let start=0;start<all.length;start+=18){
    const {nodes}=graph(`query($ids:[ID!]!,$user:ID!){nodes(ids:$ids){... on Repository{id owner{id __typename} isPrivate isFork languages(first:100){nodes{name} pageInfo{hasNextPage endCursor} totalCount} defaultBranchRef{target{... on Commit{history(first:1,author:{id:$user}){totalCount}}}}}}}`,{ids:all.slice(start,start+18),user:viewer.id})
    for (const r of nodes){
      if(!r){unknown++; continue}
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
      repos++
      if(r.isPrivate)privateCount++
      if(r.owner.id!==viewer.id)external++
      if(r.owner.__typename==='Organization')orgs.add(r.owner.id)
      for(const name of names)langs.set(name,(langs.get(name)||0)+1)
    }
  }
  const languages=[...langs].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'en'))
  const history=Object.fromEntries([...dates].filter(([date])=>date>=viewer.createdAt.slice(0,10)))
  assert(Object.hasOwn(history,today))
  const values=Object.values(history)
  const result={today,history,repos,external,orgs:orgs.size,languages}
  assert(privateCount>0 && orgs.size>0 && !unknown,'Incomplete repository access')
  console.log('Aggregate', {total:values.reduce((a,b)=>a+b),repos,external,orgs:orgs.size,languages:languages.length})
  return result
}
// For a local collector the only data sent to Actions is the aggregate snapshot.
// No credentials, owner names or repository IDs are part of this payload.
function upload({today,history,repos,external,orgs,languages}){
  const input=JSON.stringify({today,start:Object.keys(history)[0],counts:Object.values(history),repos,external,orgs,languages})
  assert(Buffer.byteLength(input)<48000)
  execFileSync('gh',['secret','set','PROFILE_COUNTS','--repo','danro-dev/danro-dev'],{input,stdio:['pipe','ignore','pipe'],timeout:60000})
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
try {
 if(process.env.GITHUB_ACTIONS==='true')assert(process.env.PROFILE_COUNTS)
 const data=process.env.PROFILE_COUNTS?fromSnapshot():collect()
 if(process.argv.includes('--upload')) upload(data)
 else if(process.argv.includes('--preview')) writeFileSync('.preview/counts.json',JSON.stringify(data))
 else (await import('./render.mjs')).render(data)
} catch(err) {
 // Keep CLI diagnostics containing private metadata out of logs.
 console.error('Profile update failed. Check the aggregate data, sign-in and GitHub API access.')
 console.error(err.stack?.split('\n').filter(l=>l.includes('at ')&&l.includes('mjs')).slice(-4))
 process.exitCode=1
}
