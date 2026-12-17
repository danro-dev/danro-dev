import {writeFileSync,readFileSync} from 'node:fs'
import {skyline} from './skyline.mjs'
import assert from 'node:assert/strict'
const digits=['7b6f','2c97','73e7','73cf','5bc9','79cf','79ef','7249','7bef','7bcf']
// Five rows of three pixels per glyph.
function pixelNumber(n){
  const parts=[]
  for(const [i,d] of [...String(n)].entries()){
    const bits=parseInt(digits[+d],16).toString(2).padStart(15,'0')
    for(let j=0;j<15;j++)if(bits[j]==='1')parts.push('M'+(4*i+j%3)+' '+Math.floor(j/3)+'h1v1h-1Z')
  }
  return '<path transform="translate(9 12) scale(3)" fill="#fff3d8" d="'+parts.join('')+'"/>'
}
const months=['Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec','Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic']
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const orange='#ff803c', white='#f9f4ed',muted='#c3b9bc'
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const text=(x,y,size,s,c=white,weight=500,end=false)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${end?'end':'start'}" fill="${c}">${esc(s)}</text>`
const sum=a=>a.reduce((x,y)=>x+y,0)
const period=364
export function render({history,today,repos,external,orgs,languages,repositoryDate=today}){
  const dates=Object.keys(history).sort(),values=dates.map(k=>history[k])
  const total=sum(values), last=values.slice(-period)
  assert.equal(dates.at(-1),today)
  assert.equal(Date.parse(today)-Date.parse(dates.at(-period)),(period-1)*86400000)
  assert(languages.length>0 && languages.every(([key,count])=>typeof key==='string' && key.length>0 && Number.isInteger(count) && count>0 && count<=repos))
  assert.equal(new Set(languages.map(([name])=>name)).size,languages.length)
  assert(external<=repos && orgs<=external && repos>0)
  const scene=skyline()
  for(const es of [false,true]){
    const lang=es?'es':'en',t=(en,esText)=>es?esText:en
    const df=d=>{const [yr,m,day]=d.split('-');const mon=months[+es].split(' ')[+m-1];return es?day+' '+mon+' '+yr:mon+' '+day+', '+yr}
    const title=t(total+' contributions since 2022',total+' contribuciones desde 2022')
    const alt=title+' · '+repos+t(' repositories',' repositorios')+' · '+orgs+t(' organizations',' organizaciones')+' · '+languages.map(([k,n])=>k+' ('+n+')').join(', ')
    for(const mobile of [false,true]){
      const w=mobile?448:896
      const cols=mobile?2:3
      const featured=Math.min(6,languages.length)
      const rowHeight=mobile?54:51, extraHeight=mobile?33:34
      const extraRows=Math.ceil((languages.length-featured)/cols)
      const h=(mobile?382:609)+rowHeight*Math.ceil(featured/cols)+extraHeight*extraRows+(extraRows?28:20)+32
      const x=mobile?18:33, pitch=mobile?8:16, color=['#25232e','#6b3428','#b4491c','#ff7321','#ffc266']
      const body=[`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Arial, Helvetica, sans-serif">
<title>${esc(alt)}</title>
<style>
@media (prefers-reduced-motion:no-preference){
 .star{animation:light 3.7s ease-in-out infinite}
 .beacon{animation:light 2.5s steps(3) infinite}
 .glints{animation:wave 3s steps(4) infinite}
 .meteor{animation:shoot 9s linear infinite}
 .sweep{animation:scan 15s steps(52) infinite}
}
@keyframes scan{0%{opacity:0;transform:translateX(0)}5%{opacity:.5}52%{opacity:.5}60%,100%{opacity:0;transform:translateX(${pitch*52}px)}}
@keyframes light{0%,100%{opacity:.2}50%{opacity:1}}
@keyframes wave{0%,100%{transform:translateX(-1px);opacity:.2}50%{transform:translateX(3px);opacity:1}}
@keyframes shoot{0%,55%{opacity:0;transform:translate(199px,1px)}58%{opacity:.9}68%,100%{opacity:0;transform:translate(145px,19px)}}
</style>
<clipPath id="frame"><rect width="${w}" height="${h}" rx="14"/></clipPath>
<g clip-path="url(#frame)">
<path fill="#0b0c14" d="M0 0H${w}V${h}H0Z"/>
<g transform="scale(${w/224})">${scene}
${text(9,8,4.3,'GITHUB  /  '+dates[0].slice(0,4)+' – '+today.slice(0,4),'#ff9b61',700)}
${pixelNumber(total)}
${text(9,35,6.1,t('Contributions','Contribuciones'),white,700)}
</g>`]
      const y=mobile?162:299
      body.push(text(x,y,mobile?17:21,t('Last 52 weeks','Últimas 52 semanas'),white,700),text(w-x,y,mobile?15:19,df(dates.at(-period))+' – '+df(today),muted,400,true))
      const paths=color.map(()=>[])
      last.forEach((v,i)=>{
        const px=x+Math.floor(i/7)*pitch,py=y+(mobile?16:21)+(i%7)*pitch,sz=pitch-(mobile?2:3)
        paths[v===0?0:v<5?1:v<15?2:v<30?3:4].push('M'+px+' '+py+'h'+sz+'v'+sz+'h-'+sz+'Z')
      })
      paths.forEach((arr,i)=>body.push('<path fill="'+color[i]+'" d="'+arr.join('')+'"/>'))
      const top=y+(mobile?16:21)
      body.push('<clipPath id="days"><path d="'+paths.slice(1).flat().join('')+'"/></clipPath>')
      body.push('<g clip-path="url(#days)"><g class="sweep" opacity="0">'+rect(x,top,pitch,7*pitch,'#ffe6ae')+'</g></g>')
      const foot=y+(mobile?96:161)
      body.push(text(x,foot,mobile?16:18,sum(last)+t(' contributions',' contribuciones'),muted))
      const lx=w-x-(mobile?156:200)
      body.push(text(lx,foot,mobile?14:16,t('Less','Menos'),muted,400,true))
      color.forEach((c,i)=>body.push(rect(lx+8+i*pitch,foot-(mobile?9:12),pitch-2,pitch-2,c)))
      body.push(text(lx+12+pitch*5,foot,mobile?14:16,t('More','Más'),muted,400))
      const sy=foot+(mobile?54:69)
      const metrics=[[repos,t('Repositories','Repositorios')],[external,t('External repos','Repos externos')],[orgs,t('Organizations','Organizaciones')]]
      body.push(rect(x,foot+18,w-2*x,1,'#36323c'))
      metrics.forEach(([n,k],i)=>{
        const cx=w/6+i*w/3
        body.push('<g transform="translate('+cx+' 0)">'+(text(0,sy,mobile?27:34,n,orange,700)+text(0,sy+23,mobile?15:18,k)).replaceAll('anchor="start"','anchor="middle"')+'</g>')
      })
      const ly=sy+(mobile?70:79)
      body.push(rect(x,sy+43,w-2*x,1,'#36323c'))
      body.push(text(x,ly,mobile?17:21,languages.length+t(' languages by repository count',' lenguajes por número de repositorios'),white,700))
      const colW=(w-x*2+32)/cols
      languages.forEach(([name,n],i)=>{
        const left=x+i%cols*colW,width=colW-32
        const top=ly+36+Math.floor(Math.min(i,featured)/cols)*rowHeight+Math.floor(Math.max(0,i-featured)/cols)*extraHeight
        const size=mobile?16:18, labelWidth=width-45
        const label=text(left,top,size,name,i<featured?white:'#e2dde2')
        const estimated=[...name].reduce((w,c)=>w+(/[MW@]/.test(c)?.93:/[il. ]/.test(c)?.3:/[A-Z]/.test(c)?.73:.59),0)*size
        body.push(estimated>labelWidth?label.replace('<text ','<text textLength="'+labelWidth+'" lengthAdjust="spacingAndGlyphs" '):label)
        body.push(text(left+width,top,size,n,'#ffb380',700,true))
        if(i<featured){
          const length=Math.max(2,Math.round(width*n/repos))
          body.push(rect(left,top+10,width,6,'#332a30',2),rect(left,top+10,length,6,orange,2))
        }else if(i+cols<languages.length)body.push(rect(left,top+9,width,1,'#2c2831'))
      })
      body.push(text(x,h-19,mobile?14:16,t('Repository data','Datos de repositorios')+' · '+df(repositoryDate),muted))
      body.push('</g></svg>')
      writeFileSync('assets/activity-'+lang+(mobile?'-mobile':'')+'.svg',body.join('\n')+'\n')
    }
    const filename=es?'README.es.md':'README.md'
    const md=readFileSync(filename,'utf8').replace(/alt="GitHub · [^"]*"/,()=>'alt="GitHub · '+esc(alt)+'"')
    writeFileSync(filename,md)
  }
}
