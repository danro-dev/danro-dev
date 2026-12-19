import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {profile} from './profile.mjs'

export function render(data){
  const {history,today,repos,external,orgs,languages}=data
  const dates=Object.keys(history).sort()
  assert.equal(dates.at(-1),today)
  const start=Date.parse(today)-(364+new Date(today).getUTCDay())*86400000
  for(let t=start;t<=Date.parse(today);t+=86400000){
    const n=history[new Date(t).toISOString().slice(0,10)]
    assert(Number.isSafeInteger(n)&&n>=0)
  }
  assert(languages.length>0 && languages.every(([key,count])=>typeof key==='string' && key.length>0 && Number.isInteger(count) && count>0 && count<=repos))
  assert.equal(new Set(languages.map(([name])=>name)).size,languages.length)
  assert(external<=repos && orgs<=external && repos>0)
  writeFileSync('assets/profile.svg',profile(data))
}
