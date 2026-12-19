import {readFileSync} from 'node:fs'
import {skyline} from './skyline.mjs'
import {sprite,synthesizer} from './pixels.mjs'

const asset=name=>readFileSync(new URL('../assets/'+name,import.meta.url))
const orange='#ff802b', cream='#fff2d6', dim='#b1adbb', paper='#e9e6e5', ink='#0b0c14'
const day=86400000
const iso=t=>new Date(t).toISOString().slice(0,10)
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const links={site:'https://danro-dev.github.io/',linkedin:'https://www.linkedin.com/in/danrodev/',gh:'https://github.com/danro-dev',x:'https://x.com/danrodev',mail:'mailto:danrodeveloper@outlook.com',claude:'https://claude.com/product/claude-code',codex:'https://openai.com/codex/',gravity:'https://antigravity.google/'}
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`
const group=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`
const bilingual=(text,make)=>Array.isArray(text)?text.map((s,i)=>`<g class="${i?'es':'en'}" lang="${i?'es':'en'}">${make(s)}</g>`).join(''):make(text)
const txt=(x,y,s,size=18,color=paper,font='body',align='start')=>bilingual(s,q=>`<text x="${x}" y="${y}" font-size="${size}" class="${font}" text-anchor="${align}" fill="${color}">${esc(q)}</text>`)
const link=(key,body,title)=>`<a href="${links[key]||key}" aria-label="${esc(title)}">${body}</a>`
const mark=`<path fill="#ff6819" d="M0 14 8 0h5L5 14zm9 0L17 0h5l-8 14zm9 0 8-14h5l-8 14z"/>`
const header=(y,name,end='')=>group(0,y,group(28,-18,mark)+txt(70,0,name,39,cream,'pixel')+txt(740,-4,end,15,dim,'mono','end'))
const line=y=>rect(28,y,712,1,'#352630')+rect(28,y,54,1,orange)
const fmtDate=date=>[new Date(date).toLocaleDateString('en-US',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}),new Date(date).toLocaleDateString('es-ES',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})]

function style(){
  return `<style>
@font-face{font-family:Jersey;src:url(data:font/woff2;base64,${asset('jersey-10.woff2').toString('base64')}) format("woff2")}
.body{font-family:Arial,Helvetica,sans-serif}
.pixel{font-family:Jersey,monospace}
.mono{font-family:Consolas,"Liberation Mono",monospace}
.es{display:none}
#es:target~#page .en{display:none}
#es:target~#page .es{display:inline}
a{cursor:pointer}
a:hover text,a:focus text{fill:#fff}
a:hover .button,a:focus .button{fill:#c84411;stroke:#ffac62}
a:hover .pixel,a:focus .pixel{fill:#ff9b4d}
.point:hover .cell{stroke:#fff0bd;stroke-width:1.6px}
.point{cursor:crosshair}
.point .detail{visibility:hidden;pointer-events:none}
.point:hover .detail{visibility:visible}
.point:hover .tower{fill:#ff7121}
.point:hover .roof{fill:white}
.sound{transform-box:fill-box;transform-origin:center}
.meter{transform-box:fill-box;transform-origin:left}
@media(prefers-reduced-motion:no-preference){
 .current{stroke-dasharray:6 42;animation:bit 2s linear infinite}
 .hoverCore{animation:float 3s ease-in-out infinite alternate}
 .spark{animation:floatup 4s steps(14) infinite}
 .sound{animation:voice 1.2s steps(5) infinite alternate}
 .sweep{animation:read 20s steps(53) infinite}
 .meter{animation:grow 1.4s steps(22) backwards}
 .pulse{animation:blink 2.8s steps(4) infinite}
 .cursor{animation:blink 1.4s steps(2) infinite}
 .incoming{animation:incoming 14s linear infinite}
 .scan{animation:crt 6s steps(18) infinite}
 .steam{animation:steam 4s steps(12) infinite}
 .cityLight{animation:blink 4.2s steps(4) infinite}
 .flyby{animation:flyby 31s linear infinite}
}
@keyframes bit{to{stroke-dashoffset:48}}
@keyframes float{from{transform:translateY(-2px)}to{transform:translateY(5px)}}
@keyframes floatup{0%{opacity:0}25%{opacity:1}100%{opacity:0;transform:translateY(-32px)}}
@keyframes voice{0%,100%{transform:scaleY(.35)}45%{transform:scaleY(1)}75%{transform:scaleY(.55)}}
@keyframes read{0%{transform:translateX(0);opacity:.2}65%,100%{transform:translateX(662.5px);opacity:0}}
@keyframes grow{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
@keyframes blink{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes incoming{0%,20%{opacity:0;transform:translate(140px,-20px)}25%,65%{opacity:1}80%,100%{opacity:0;transform:translate(-180px,20px)}}
@keyframes crt{0%{opacity:0}20%{opacity:.38}60%,100%{opacity:0;transform:translateY(144px)}}
@keyframes steam{0%{opacity:0}33%{opacity:.7}100%{opacity:0;transform:translate(4px,-42px)}}
@keyframes flyby{0%,6%{opacity:0;transform:translateX(740px)}11%,76%{opacity:1}85%,100%{opacity:0;transform:translateX(65px)}}
</style>`
}

function intro(){
  let s=skyline()
  s+=group(28,32,mark)+txt(68,45,'DANIEL ROJAS GRASS',16,cream,'mono')
  s+=txt(25,134,'DanRo',116,cream,'pixel')+rect(273,119,15,15,orange)
  s+=txt(30,169,['AI & Full-Stack Engineer','Ingeniero de IA y full-stack'],24,'#ffd497','pixel')
  s+=group(28,248,`<g class="sound">${rect(0,0,4,10,orange)}</g>`+Array.from({length:22},(_,i)=>{
    const h=[6,12,24,16,34,10,18,8,16,28,40,19,12,6,15,8,24,18,12,6,3,5][i]
    return `<g class="sound" style="animation-delay:-${i*.23}s">${rect(6+i*6,5-h/2,4,h,i<11?orange:'#ffbc74')}</g>`
  }).join(''))
  s+=txt(182,259,['VOICE AI  /  MULTI-AGENT SYSTEMS','IA DE VOZ  /  SISTEMAS MULTIAGENTE'],16,orange,'mono')
  const lines=[
    ['I’m Daniel, an AI researcher and full-stack engineer.','Soy Daniel, investigador de IA e ingeniero full-stack.'],
    ['I build voice agents that handle calls in real time and','Creo agentes de voz que atienden llamadas en tiempo'],
    ['design the CRM interfaces teams use to follow up.','real y diseño las interfaces de seguimiento del CRM.'],
    ['I’ve led frontend teams and built multi-agent systems','He liderado equipos de frontend y diseñado sistemas'],
    ['with RAG and MCP. I split tasks across coding agents','multiagente con RAG y MCP. Distribuyo las tareas entre'],
    ['and review their code before release.','agentes y reviso el código antes de publicarlo.']
  ]
  lines.forEach((copy,i)=>s+=txt(28,298+i*25+(i>2?10:0),copy,18))
  s+=synthesizer()
  for(const [key,id,name,x] of [['claude','claude','Claude Code',28],['codex','terminal','Codex',262],['gravity','gravity','Google Antigravity',454]]){
    s+=link(key,group(x,477,sprite(id,0,0,2)+txt(43,8,name,27,cream,'pixel')),name)
  }
  return s+line(512)
}

// The label is normally static. A standalone SVG can reveal the exact value.
function readout(x,y,dayLabel,n){
  return '<g class="detail">'+rect(x-275,y-19,276,26,ink)+txt(x,y,dayLabel+'  /  +'+n,16,'#ffcb80','mono','end')+'</g>'
}

// Every building is centered over the seven calendar cells for the same week.
function city(days){
  const weeks=Array.from({length:53},(_,i)=>sum(days.slice(i*7,i*7+7).map(d=>d.count)))
  const peak=Math.max(...weeks,1)
  let art='<defs><linearGradient id="horizon" x2="0" y2="1"><stop stop-color="#291529" stop-opacity="0"/><stop offset="1" stop-color="#b83e12" stop-opacity=".54"/></linearGradient></defs>'
  art+=rect(78,-99,662,99,'url(#horizon)')
  for(let i=0;i<157;i++){
    const x=78+(i*37)%655,h=4+(i*83)%19
    art+=rect(x,-h,4+(i*7)%5,h,i%2?'#642322':'#3d1a20')
    if(i%3===0)art+=rect(x,-h-45-((i*29)%32),1.5,1.5,'#ff9a68')
  }
  for(const [i,n] of weeks.entries()){
    const x=79+i*12.5, h=n===0?0:Math.max(3,Math.round(n/peak*78))
    const range=days[Math.max(days.length-365,i*7)].date.slice(5)+' → '+days[Math.min(i*7+6,days.length-1)].date.slice(5)
    art+='<g class="point">'
    art+=rect(x,-h,10.5,h,'#180f1b').replace('<rect','<rect class="tower"')+rect(x,-h,1.5,h,'#f16825')+rect(x,-h,10.5,Math.min(h,2),'#ffac52').replace('<rect','<rect class="roof"')
    if(h>44){
      art+=rect(x+3,-h-4,5,4,'#bb4117')+rect(x+5,-h-12,1,9,'#ff7932')
      art+='<g class="beacons">'+rect(x+4,-h-13,3,3,'#ffbc6b')+'</g>'
    }
    for(let j=5;j<h;j+=5){
      const c=(j+3*i)%4===0?'#ffd99a':'#ff7121'
      art+='<g class="cityLight" style="animation-delay:-'+((i*j)%27)/7+'s">'+rect(x+3,-j,2,2,c)+rect(x+7,-j,2,2,i%4?'#aa411d':c)+'</g>'
    }
    art+=rect(x,-94,12.5,94,'transparent')+readout(740,-110,range,n)+'</g>'
  }
  art+='<g class="flyby" opacity="0"><path d="M0-68h6v-3h5v3h8v2H0Z" fill="#ffbf81"/><path d="M18-68h8v1h-8z" fill="#e64c21"/></g>'
  return art+rect(78,-1,662,1,'#e86527')
}

function calendar({today,history,repos,external,orgs}){
  const since=Object.keys(history).sort()[0].slice(0,4)
  const end=Date.parse(today)
  const start=end-(364+new Date(end).getUTCDay())*day
  const days=[]
  // Align weeks to Sunday without counting days outside the 365-day window.
  for(let t=start;t<=end;t+=day)days.push({date:iso(t),count:t<end-364*day?0:history[iso(t)]||0})
  const last=sum(days.map(d=>d.count))
  const shades=['#262634','#63301e','#b34718','#ff7421','#ffc566']
  let s=header(0,['GitHub activity','Actividad en GitHub'],since+' — '+today.slice(0,4))
  const stats=[[sum(Object.values(history)),['Contributions','Contribuciones']],[repos,['Repositories','Repositorios']],[external,['External repos','Repos externos']],[orgs,['Organizations','Organizaciones']]]
  stats.forEach(([n,label],i)=>{
    const x=116+i*178
    if(i)s+=rect(x-89,32,1,59,'#3e2b2d')
    s+=txt(x,65,n,48,orange,'pixel','middle')+txt(x,91,label,17,paper,'body','middle')
  })
  s+=txt(28,140,[last.toLocaleString('en-US')+' contributions in the last year',last.toLocaleString('es-ES')+' contribuciones en el último año'],21,cream)
  s+=txt(740,139,['1 tower = 1 week','1 torre = 1 semana'],15,'#ffad69','mono','end')
  s+=group(0,249,city(days))
  s+='<g transform="translate(0 106)">'
  const month=['Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec','Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic'].map(v=>v.split(' '))
  ;[['Mon','Lun'],['Wed','Mié'],['Fri','Vie']].forEach((d,i)=>s+=txt(28,204+25*i,d,14,dim,'mono'))
  const cells=[]
  let active=''
  days.forEach(({date,count},i)=>{
    if(i<days.length-365)return
    const col=Math.floor(i/7),x=79+col*12.5,y=182+(i%7)*12.5
    const m=+date.slice(5,7)-1
    if(date.endsWith('-01')&&col<52)s+=txt(x,171,month.map(a=>a[m]),14,dim,'mono')
    const color=shades[count===0?0:count<5?1:count<15?2:count<30?3:4]
    cells.push(`<g class="point"><rect class="cell" x="${x}" y="${y}" width="10.4" height="10.4" rx="2" fill="${color}"/>${readout(740,33,date,count)}</g>`)
    if(count)active+=`M${x} ${y}h10v10h-10Z`
  })
  s+=cells.join('\n')+`<clipPath id="nonzero"><path d="${active}"/></clipPath><g pointer-events="none" clip-path="url(#nonzero)"><rect x="79" y="182" class="sweep" width="11" height="88" fill="#fff9ca" opacity="0"/></g>`
  s+=txt(28,295,['Public + private  ·  '+fmtDate(today)[0],'Públicas y privadas  ·  '+fmtDate(today)[1]],15,dim)
  s+=txt(584,295,['Less','Menos'],15,dim,'body','end')+txt(698,295,['More','Más'],15,dim)
  shades.forEach((c,i)=>s+=rect(597+i*19,282,14,14,c,2))
  return s+'</g>'
}

function languages({languages,repos,repositoryDate,today,cachedDate}){
  let s=txt(28,0,[languages.length+' languages',languages.length+' lenguajes'],32,cream,'pixel')
  s+=txt(740,0,['Repositories per language','Repositorios por lenguaje'],16,dim,'body','end')
  const cols=3,rows=Math.ceil(languages.length/cols)
  for(const [i,[name,n]] of languages.entries()){
    const x=28+i%cols*244,top=36+Math.floor(i/cols)*42
    const size=name.length>15?16:18
    const width=222
    s+=txt(x,top,name,size,paper)+txt(x+width,top,n,18,'#ffaf68','mono','end')
    s+=rect(x,top+10,width,4,'#2b242a')+`<g class="meter" style="animation-delay:${i*.045}s">${rect(x,top+10,Math.max(3,Math.round(width*n/repos)),4,orange)}</g>`
  }
  const base=rows*42+31
  const stamp=fmtDate(repositoryDate||today)
  s+=txt(28,base,['Each language counts once per repository with my commits or pull requests,','Cada lenguaje cuenta una vez por repositorio con commits o pull requests míos,'],16,dim)
  s+=txt(28,base+22,cachedDate
    ? ['including team projects. Some data is from '+fmtDate(cachedDate)[0]+'.','incluidos los proyectos de equipo. Algunos datos son del '+fmtDate(cachedDate)[1]+'.']
    : ['including team projects. Repository data updated '+stamp[0]+'.','incluidos los proyectos de equipo. Datos de repositorios del '+stamp[1]+'.'],16,dim)
  return {art:s,height:base+22}
}

const stack=[
  ['agent',['Agents & RAG','Agentes y RAG'],['LangGraph · LangChain · LangSmith · Google ADK','MCP · A2A · RAG · n8n']],
  ['mic',['Models & voice','Modelos y voz'],['OpenAI API · Gemini API · Hugging Face · LM Studio','Whisper · Piper · Vapi']],
  ['code',['Languages','Lenguajes'],['Python · TypeScript · JavaScript · Kotlin · Java · C++ · SQL']],
  ['web',['Interfaces','Interfaces'],['React · Next.js · Redux · Astro · HTML5 · CSS3 · Tailwind CSS','Bootstrap · Ant Design · Gradio · Jetpack Compose']],
  ['server','Backend',['FastAPI · Django · Django REST Framework · Node.js','Express · Spring Boot · WebSockets']],
  ['data',['Data & analytics','Datos y análisis'],['PostgreSQL · MongoDB · ChromaDB · Pinecone · pandas','PandasAI · Jupyter · Google Colab']],
  ['cloud',['Cloud & tools','Herramientas'],['AWS Lambda · API Gateway · Docker · Git · GitHub','VS Code · Cursor · GitHub Copilot · NetBeans']]
]
function tools(){
  let s=header(0,['Technology stack','Tecnologías'])
  s+=`<g class="incoming" opacity="0" fill="#ffac4e"><path d="M576 -13h8v6h-8zM569-10h6v6h-6zM585-16h6v6h-6z"/></g>`
  let y=53
  for(const [i,[icon,label,detail]] of stack.entries()){
    const cy=y+(detail.length-1)*12
    s+=sprite(icon,29,cy,2)+txt(77,cy+7,label,24,cream,'pixel')
    s+=`<g class="pulse" style="animation-delay:-${i*.4}s">${rect(225,cy-2,4,4,orange)}</g>`
    detail.forEach((row,j)=>s+=txt(245,y+6+j*24,row,17,paper))
    y+=detail.length*24+27
    if(i<stack.length-1)s+=rect(28,y-26,712,1,'#26212a')
  }
  return {height:y-25,art:s}
}

function footer(){
  const desk=asset('desk.webp').toString('base64')
  let s=`<g transform="scale(${768/2172})"><image width="2172" height="724" href="data:image/webp;base64,${desk}"/>
    <rect width="2172" height="110" fill="url(#night)"/>
    <path class="stars" d="M1456 101v22m-11-11h22M1488 105v13m-6-7h13" stroke="#ffd998" stroke-width="3"/>
    <circle class="beacons" cx="1214" cy="249" r="14" fill="url(#lamp)"/>
    <rect class="scan" x="1814" y="334" width="159" height="4" opacity="0" fill="#ffad53"/>
    <path class="steam" stroke="#ffd795" fill="none" opacity="0" stroke-width="4" d="M2020 544q-12-12 1-24t-1-21"/>
  </g>`
  s+=txt(28,62,['Let’s build','Creemos algo'],43,cream,'pixel')
  s+=txt(28,100,['something together.','juntos.'],43,orange,'pixel')
  s+=link('mail',txt(28,137,'danrodeveloper@outlook.com',18,paper,'mono')+'<rect class="cursor" x="313" y="123" width="8" height="17" fill="#ff7e2b"/>','Email')
  for(const [key,label,x,w] of [['site',['Portfolio','Portafolio'],28,118],['linkedin','LinkedIn',158,112],['gh','GitHub',28,118],['x','X',158,112]]){
    s+=link(key,group(x,key==='site'||key==='linkedin'?157:201,`<path class="button" fill="#18141a" stroke="#b95a2a" stroke-width="1.5" d="M4 0H${w-4}v4h4v28h-4v4H4v-4H0V4h4Z"/>`+txt(11,24,label,22,cream,'pixel')+`<path d="M${w-23} 22l10-10m-9 0h9v9" stroke="#ff832e" fill="none" stroke-width="2.2"/>`),key==='site'?'Portfolio':label)
  }
  s+=link('#es','<g class="en">'+txt(315,181,'ES',21,orange,'pixel','end')+'</g>','Español')
  s+=link('#en','<g class="es">'+txt(315,181,'EN',21,orange,'pixel','end')+'</g>','English')
  return s
}

export function profile(data){
  const breakdown=languages(data), tech=tools()
  const yLang=1018,yTech=yLang+breakdown.height+79,yEnd=yTech+tech.height
  const height=yEnd+256
  const stars=Array.from({length:128},(_,i)=>rect((i*823)%767,265+(i*137)%(yEnd-265),i%8?1:2,i%8?1:2,i%4?'#423140':'#824029')).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="${height}" viewBox="0 0 768 ${height}" role="group" aria-labelledby="name">
<title id="name">Daniel Rojas Grass · DanRo · AI &amp; Full-Stack Engineer</title>
<metadata>${esc(asset('LICENSE-jersey-10.txt').toString().replaceAll('\r',''))}</metadata>
${style()}
<defs>
  <clipPath id="frame"><rect width="768" height="${height}" rx="12"/></clipPath>
  <linearGradient id="night" x2="0" y2="1"><stop stop-color="${ink}"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></linearGradient>
  <radialGradient id="power"><stop stop-color="#fe6c11" stop-opacity=".35"/><stop offset="1" stop-color="#ff6713" stop-opacity="0"/></radialGradient>
</defs>
<g id="en"/><g id="es"/>
<g id="page" clip-path="url(#frame)">
${rect(0,0,768,height,ink)}
<g opacity=".65">${stars}</g>
${intro()}
${group(0,567,calendar(data))}
${group(0,yLang,breakdown.art)}
${line(yTech-52)}
${group(0,yTech,tech.art)}
${group(0,yEnd,footer())}
</g>
</svg>\n`
}
