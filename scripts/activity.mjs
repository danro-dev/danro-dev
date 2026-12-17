// Run locally with Node.js 22+ and GitHub CLI signed in as danro-dev.
// Only public-ready aggregates are returned. Repository identifiers stay in memory.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const github=(args,input)=>JSON.parse(execFileSync('gh',['api',...args],{input,encoding:'utf8',maxBuffer:64000000,stdio:['pipe','pipe','pipe']}))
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
    console.log(year,cal.totalContributions)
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
  console.log('Accessible',ids.size,'Contributed via GitHub',eligible.size)
  const all=[...new Set([...ids,...eligible])]
  const langs=new Map(), orgs=new Set()
  let repos=0,external=0,privateCount=0,unknown=0
  for(let start=0;start<all.length;start+=18){
    const {nodes}=graph(`query($ids:[ID!]!,$user:ID!){nodes(ids:$ids){... on Repository{id owner{id __typename} isPrivate isFork languages(first:35,orderBy:{field:SIZE,direction:DESC}){nodes{name} totalCount} defaultBranchRef{target{... on Commit{history(first:1,author:{id:$user}){totalCount}}}}}}}`,{ids:all.slice(start,start+18),user:viewer.id})
    for (const r of nodes){
      if(!r){unknown++; continue}
      if(!eligible.has(r.id)&&!(r.defaultBranchRef?.target?.history?.totalCount>0))continue
      if(r.isFork)continue
      assert.equal(r.languages.nodes.length,r.languages.totalCount)
      if(!r.languages.totalCount)continue
      repos++
      if(r.isPrivate)privateCount++
      if(r.owner.id!==viewer.id)external++
      if(r.owner.__typename==='Organization')orgs.add(r.owner.id)
      for(const {name} of r.languages.nodes)langs.set(name,(langs.get(name)||0)+1)
    }
  }
  const languages=[...langs].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,6)
  const history=Object.fromEntries([...dates].filter(([date])=>date>=viewer.createdAt.slice(0,10)))
  assert(Object.hasOwn(history,today))
  const values=Object.values(history)
  const result={today,history,repos,external,orgs:orgs.size,languages}
  console.log('Aggregate', {total:values.reduce((a,b)=>a+b),days:values.filter(Boolean).length,repos,external,orgs:orgs.size,privateCount,unknown,languages})
  return result
}
try {
 const data=collect()
 if(process.argv.includes('--preview')) writeFileSync('.preview/counts.json',JSON.stringify(data))
 else (await import('./render.mjs')).render(data)
} catch(err) {
 // Keep CLI diagnostics containing private metadata out of logs.
 console.error(err.status?'GitHub CLI request failed. Check sign-in, API limits and repository access.':err.message)
 console.error(err.stack?.split('\n').filter(l=>l.includes('at ')&&l.includes('mjs')).slice(-4))
 process.exitCode=1
}
