// Node 24. Use the App key only for installation discovery and token issuance.
import {sign,createHash} from 'node:crypto'
import assert from 'node:assert/strict'

export const fingerprint=id=>createHash('sha256').update(id).digest('hex').slice(0,32)
const permissions={contents:'read',pull_requests:'read',metadata:'read'}

async function api(path,bearer,body){
  const res=await fetch('https://api.github.com'+path,{
    method:body?'POST':'GET',headers:{authorization:'Bearer '+bearer,
      'user-agent':'danro-profile-reader',accept:'application/vnd.github+json',
      'content-type':'application/json'},redirect:'error',
    body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(45000)
  })
  if(!res.ok)throw Error('App API status '+res.status)
  return res.json()
}

export async function* installations(allowed,request=api){
  const {PROFILE_APP_KEY:key,PROFILE_APP_ID:id}=process.env
  assert(key && /^\d+$/.test(id))
  delete process.env.PROFILE_APP_KEY
  function jwt(){
    const now=Math.floor(Date.now()/1000)
    const encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url')
    const header=encode({alg:'RS256',typ:'JWT'})+'.'+encode({iat:now-60,exp:now+480,iss:id})
    return header+'.'+sign('RSA-SHA256',Buffer.from(header),key).toString('base64url')
  }
  // This App must be installable outside the personal account. Ignore strangers.
  for(let page=1;;page++){
    const list=await request('/app/installations?per_page=100&page='+page,jwt())
    for(const item of list){
      if(!item.account?.node_id||!allowed.has(fingerprint(item.account.node_id))||item.suspended_at)continue
      assert(Number.isSafeInteger(item.id))
      const {token}=await request('/app/installations/'+item.id+'/access_tokens',jwt(),{permissions})
      assert(typeof token==='string'&&token.length>0)
      yield token
    }
    if(list.length<100)break
  }
}
