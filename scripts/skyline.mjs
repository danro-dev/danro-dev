// Original 224 × 66 pixel scene. Group runs of identically colored pixels into paths.
export function skyline(){
  let seed=105675604
  const rand=n=>Math.floor((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296*n)
  const grid=Array.from({length:66},()=>Array(224).fill(''))
  function box(x,y,w,h,c){
    for(let i=y;i<y+h;i++) if(grid[i])grid[i].fill(c,Math.max(0,x),Math.min(224,x+w))
  }
  for(let i=0;i<130;i++){
    const x=rand(224),y=rand(40)
    if(x<85&&y<36)continue
    box(x,y,1,1,['#443344','#6a4b54','#c59173','#ffcd85'][rand(4)])
  }
  const dark='#0b0c14'
  for(let i=0;i<29;i++){
    const x=60+rand(160),y=20+rand(25)
    box(x,y,5+rand(29),1,'#c45b42')
    box(x+3,y-1,rand(12),1,'#8e4040')
  }
  // Sun, with narrow bands of atmospheric shadow near the horizon.
  for(let i=-16;i<=16;i++){
    const w=Math.round(Math.sqrt(16.2**2-i*i))
    if([3,8,12,15].includes(i))continue
    box(145-w,32+i,2*w+1,1,i<0?'#fff5b4':i<7?'#ffcd6a':'#ffa13d')
  }
  for(let i=0;i<3;i++){
    const fill=['#a34134','#522436','#26192a'][i]
    let noise=0
    for(let x=0;x<224;x++){
      noise=Math.min(3,Math.max(-3,noise+rand(3)-1))
      const top=Math.round(41+4*i+noise+3*Math.sin(x/11+i)+2*Math.sin(x/5))
      box(x,top,1,66-top,fill)
    }
  }
  // Orange light from the bay behind the nearer towers.
  box(0,51,224,15,'#382239')
  for(let j=0;j<110;j++){
    const x=132+rand(26),y=51+rand(15)
    box(x,y,rand(16)+1,1,['#884039','#ff893e','#ab4130','#ffd57e'][rand(4)])
  }
  for(let layer=0;layer<3;layer++){
    const color=['#482235','#22192a',dark][layer]
    const base=52+layer*7
    let x=-1
    while(x<224){
      const w=3+rand(7)+layer
      const gap=Math.abs(x-143)
      if(gap<12+layer*7){x+=w;continue}
      const h=4+rand(8)+Math.floor(Math.max(0,10-Math.abs(x-108)/3))+layer
      const y=base-h
      box(x,y,w,h,color)
      box(x+1,y-1,w-2,1,color)
      if(rand(4)===1){
        box(x+2,y-5,1,5,color)
        box(x+2,y-6,1,1,'#ff8150')
      }
      for(let j=y+1;j<base-1;j+=2)for(let k=x+1;k<x+w-1;k+=2){
        if(rand(4)===0)box(k,j,1,1,['#ff8338','#ffe799','#864038','#c45027'][rand(4)])
      }
      x+=w+rand(2)
    }
  }
  // Radio mast and the foreground observation deck.
  for (const [x,y] of [[97,23],[113,30],[211,21]]){
    box(x,y,1,27,dark)
    box(x-1,y+8,3,20,dark)
    box(x-3,y+14,7,17,dark)
    box(x+3,y+14,1,14,'#dc5928')
    box(x-2,y+10,5,1,'#ff9b4e')
    for(let j=0;j<4;j++)box(x-2,y+16+j*3,3,1,'#773436')
  }
  for(let x=0;x<224;x++){
    const y=x>149?Math.max(56,Math.round(65-(x-149)/3))+rand(2):65
    box(x,y,1,66-y,dark)
    if(x>151&&x<198&&rand(2))box(x,y,1,1,'#a94b2c')
  }
  // Backlit explorer, facing the city. Each character paints a single pixel.
  const sprite=[
    '      lllllll      ',
    '    llwwwwwwwo     ',
    '   lwwwaaoooorr    ',
    '  lwwaakkkkkkorr   ',
    '  lwakkyykkkkkrr   ',
    ' lwakykkkkkkkksr   ',
    ' loakkkkkkkkkksrr  ',
    ' loakkkkssssskorr  ',
    '  oarkkssrrsskorr  ',
    '  yorrkkkkkkkrrr   ',
    '   yoorrssrrrrr    ',
    '    lyyoooorrr     ',
    '   kkkkkkkkkkkk    ',
    '  llooyyyyyyoork   ',
    ' loookkkkkkkkkork  ',
    'lwoykwwwwwooorrrrk ',
    'lowykwaaaaaaarkork ',
    'yorokaakkkkaarksrk ',
    'aorokaaoyooaarkork ',
    'oosokaaaaaaaarksrk ',
    'oosokaaaaaaaarksrk ',
    'wosokkkkkkkkkkkosk ',
    'orsorryooorrrrsosk ',
    'kkkoorrrrrrrrskkkk ',
    '   yoorsssrorsk    ',
    '   oorrrksrorrk    ',
    '   orrrsksrorrk    ',
    '   yorrskkrrrrk    ',
    '   rrrrskkrrrrsk   ',
    '  kkkkkkk kkkkkk   ']
  const palette={l:'#fff6ca',w:'#ffcf74',a:'#b85125',o:'#ff701a',r:'#572331',y:'#ff9737',k:dark,s:'#291421'}
  sprite.forEach((s,y)=>[...s].forEach((ch,x)=>{if(palette[ch])box(174+x,28+y,1,1,palette[ch])}))
  const paths=new Map()
  grid.forEach((row,y)=>{
    for(let x=0;x<row.length;){
      const c=row[x];let w=1
      while(row[x+w]===c)w++
      if(c)paths.set(c,(paths.get(c)||'')+'M'+x+' '+y+'h'+w+'v1h-'+w+'Z')
      x+=w
    }
  })
  return `<defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0b0c16"/><stop offset=".26" stop-color="#392033"/><stop offset=".53" stop-color="#c34629"/><stop offset=".74" stop-color="#ff982f"/></linearGradient>
    <radialGradient id="sun"><stop stop-color="#ffcf4c"/><stop offset="0.5" stop-color="#ff7a0a" stop-opacity=".85"/><stop offset="1" stop-color="#ff6000" stop-opacity="0"/></radialGradient>
    <radialGradient id="shade" cx="0" cy=".2" r="1"><stop stop-color="#090b14" stop-opacity=".98"/><stop offset=".58" stop-color="#100d18" stop-opacity=".78"/><stop offset="1" stop-color="#0a0b14" stop-opacity="0"/></radialGradient>
  </defs>
  <g shape-rendering="crispEdges">
  <path fill="url(#sky)" d="M0 0H224V66H0Z"/><ellipse cx="145" cy="32" rx="60" ry="37" fill="url(#sun)"/>
  ${[...paths].map(([color,d])=>'<path fill="'+color+'" d="'+d+'"/>').join('\n  ')}
  <path fill="url(#shade)" d="M0 0H113V66H0Z"/>
  <path class="beacon" fill="#ff4925" d="M97 22h1v1h-1zM113 29h1v1h-1zM211 20h1v1h-1z"/>
  <path class="star" fill="#ffd290" d="M122 8h1v3h-1zM121 9h3v1h-3zM193 17h1v3h-1zM192 18h3v1h-3zM77 3h1v1h-1z"/>
  <g class="meteor" opacity="0"><path fill="#fff3ac" d="M0 0h2v1H0z"/><path fill="#ff873f" d="M2-1h3v1H2zm3-1h3v1H5z"/><path fill="#ff873f" opacity=".5" d="M8-3h3v1H8zm3-1h3v1h-3z"/></g>
  <path class="glints" fill="#ffb63f" d="M137 52h4v1h-4zM145 58h8v1h-8zM141 63h3v1h-3zM129 56h5v1h-5z"/>
  </g>`
}
