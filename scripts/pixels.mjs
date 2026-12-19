// Tiny original sprites in a shared sunset palette, rendered on an integer grid.
const ink={o:'#ff681b',y:'#ffac4b',w:'#fff0ca',a:'#973a18',p:'#432135',s:'#776680',b:'#bdb2bd',k:'#120f1c',r:'#df4a16'}
const icons={
  agent:[
    '      oooo      ',
    '     oywwyo     ',
    '     oyyyyo     ',
    '      orro      ',
    '     a pp a     ',
    '    a  oo  a    ',
    '   o  owwo  o   ',
    '   o  oyyo  o   ',
    '  a   arra   a  ',
    ' ooo   aa   ooo ',
    'oywyoaaaaaaoywyo',
    'oyyyo      oyyyo',
    ' orr        rro '
  ],
  mic:[
    '     ooooo      ',
    '    oywwwyo     ',
    '    oyoooyo     ',
    '    oywwwyo     ',
    '    oyoooyo     ',
    ' a  oywwwyo  a  ',
    ' o  oyyyyyo  o  ',
    ' o   orrro   o  ',
    '  o         o   ',
    '   ooooooooo    ',
    '      yy        ',
    '      oo        ',
    '    ooooooo     '
  ],
  code:[
    '         yy     ',
    '        yy      ',
    '   oo   yy  oo  ',
    '  oy    oo   yo ',
    ' oy    oo     yo',
    'yo     oo      y',
    ' oy   oo      yo',
    '  oy  oo     yo ',
    '   oo rr    oo  ',
    '     rr         ',
    '     aa         '
  ],
  web:[
    ' oooooooooooooo ',
    'oyyoyoyoooooooro',
    'oaaaaaaaaaaaaaao',
    'o              o',
    'o bb  wwwwwww  o',
    'o ss  bbbbb    o',
    'o              o',
    'o ss  sssssss  o',
    'o ss  ssss     o',
    'o              o',
    ' orrrrrrrrrrrro '
  ],
  server:[
    ' oooooooooooooo ',
    'oyyyyyyyyyyyyyro',
    'o ww    a a a ro',
    'o yy    a a a ro',
    ' rrrrrrrrrrrrrr ',
    '  pppppppppppp  ',
    ' oooooooooooooo ',
    'oyyyyyyyyyyyyyro',
    'o ww    a a a ro',
    'o yy    a a a ro',
    ' rrrrrrrrrrrrrr '
  ],
  data:[
    '   ooooooooo    ',
    ' oywwwwwwwwyoo  ',
    'oyyyyyyyyyyyoro ',
    'oorrrrrrrrrrrao ',
    'oroooooooooooro ',
    'oyooooooooorrro ',
    'orrrrrrrrrrrrao ',
    'oyoooooooooorro ',
    'orrrrrrrrrrrrao ',
    'oyyyyyyyyyyorro ',
    ' ooooooooooooo  ',
    '   aaaaaaaaa    '
  ],
  cloud:[
    '      oooo      ',
    '     oywwyo     ',
    '    oy    yo    ',
    '  ooy      yoo  ',
    ' oy    y      o ',
    'oy    ywy      o',
    'o    ywwwy     o',
    'o      w       o',
    ' ooo   y   oooo ',
    '       o        ',
    '       a        '
  ],
  terminal:[
    ' oooooooooooooo ',
    'oyyyyyyyyyyyyyyo',
    'oaaaaaaaaaaaaaao',
    'o              o',
    'o  y           o',
    'o   w          o',
    'o    w         o',
    'o   w          o',
    'o  y   ooooo   o',
    'o              o',
    ' orrrrrrrrrrrro '
  ],
  claude:['   y   y   o   ',' o  y  y  o  y ','  o  y y o  y  ','   o  yyy  y   ',' r  ooyyyyo  o ','  ooyyyyyyyoo  ','ooooyyyyyyyoooo','  ooyyyyyyyoo  ',' o  ooyyyyo  r ','   y  yyy  o   ','  y  o y y  r  ',' y  o  y  y  o ','   o   y   y   '],
  gravity:['       yy       ','      yyyy      ','      yyyy      ','     yy  oo     ','     yy  oo     ','    yy    oo    ','    oo    oo    ','   oo      oo   ','   oo      oo   ','  rr        rr  ',' rr          rr ','rr            rr'],
  cpu:[
    '     o o o     ',
    '     y y y     ',
    '  ooooooooooo  ',
    '  oaapppppaao  ',
    'oyoaoyyyyyoaoyo',
    '  oaywwwwwyao  ',
    'oyoaywooowyaoyo',
    '  oaywooowyao  ',
    'oyoaywwwwwyaoyo',
    '  oaoooooooao  ',
    '  oaapppppaao  ',
    '  ooooooooooo  ',
    '     y y y     ',
    '     o o o     '
  ]
}
export function sprite(id,x,y,size=2){
  const rows=icons[id], colors={}
  rows.forEach((row,j)=>[...row].forEach((c,i)=>{
    if(c!==' ')colors[c]=(colors[c]||'')+'M'+i+' '+j+'h1v1h-1Z'
  }))
  return `<g transform="translate(${x} ${y-rows.length*size/2}) scale(${size})" shape-rendering="crispEdges">${Object.entries(colors).map(([k,d])=>`<path fill="${ink[k]}" d="${d}"/>`).join('')}</g>`
}

// Isometric speech synthesizer. Stepped cables connect the pads to the core.
export function synthesizer(){
  let art=''
  for(const side of [-1,1]){
    const wires=[[-19,25],[-10,40],[0,31],[10,39],[19,26]]
    art+=`<g transform="scale(${side} 1)">`
    for(const [i,[y,w]] of wires.entries()){
      const d=`M20 ${y}h${w-16}v${(i-2)*6}h22`
      art+=`<path d="${d}" fill="none" stroke="#65301e" stroke-width="2"/><path class="current" style="animation-delay:${-i*.48}s" d="${d}" fill="none" stroke="#ff9c49" stroke-width="2"/><rect x="${w+17}" y="${y+(i-2)*6-2}" width="5" height="5" fill="#ff8741"/>`
    }
    art+='</g>'
  }
  for(const [y,fill,stroke] of [[26,'#211522','#562733'],[19,'#3d1c1c','#c65323'],[11,'#180f1c','#ff7a27'],[7,'#3b1d24','#ffb650']]){
    art+=`<path transform="translate(0 ${y})" d="M0 -24l48 24-48 24-48-24Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`
  }
  art+='<ellipse cx="0" cy="-17" rx="69" ry="70" fill="url(#power)"/><g class="hoverCore">'+sprite('cpu',-30,-25,4)+'</g>'
  for(let i=0;i<13;i++)art+=`<rect class="spark" x="${(i*29)%95-45}" y="${-(i*17)%48-15}" width="3" height="3" style="animation-delay:${-i*.35}s" fill="#ffcb75"/>`
  return '<g transform="translate(644 368)">'+art+'</g>'
}
