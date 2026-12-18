import {readFileSync} from 'node:fs'

// GitHub serves SVGs in image mode, so the artwork must be self-contained.
const harbor = readFileSync(new URL('../assets/harbor.webp', import.meta.url)).toString('base64')

// A seven-row pixel typeface. The counter is drawn from the live total.
const glyphs = [
  [14,17,19,21,25,17,14], [4,12,4,4,4,4,14],
  [30,1,1,14,16,16,31], [30,1,1,14,1,1,30],
  [18,18,18,31,2,2,2], [31,16,16,30,1,1,30],
  [14,16,16,30,17,17,14], [31,1,2,4,8,8,8],
  [14,17,17,14,17,17,14], [14,17,17,15,1,1,14]
]
function numberPath(total) {
  let path=''
  for (const [i,digit] of [...String(total)].entries()) {
    glyphs[digit].forEach((row,y)=>{
      for (let x=0;x<5;x++) {
        if (row & (16 >> x)) path+='M'+(i*6+x)+' '+y+'h1v1h-1Z'
      }
    })
  }
  return path
}

export function skyline({total, first, last, label, mobile}) {
  // Use the original 2172 × 724 coordinates to register the highlights precisely.
  const scale=Math.min(10,248/(String(total).length*6-1))
  return `<defs>
  <linearGradient id="haze" x2="0" y2="1"><stop offset=".84" stop-color="#0b0c14" stop-opacity="0"/><stop offset="1" stop-color="#0b0c14"/></linearGradient>
  <linearGradient id="digits" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#ffe4bc"/></linearGradient>
  <radialGradient id="lamp"><stop stop-color="#fffbd9"/><stop offset=".24" stop-color="#ffab44"/><stop offset="1" stop-color="#ff4100" stop-opacity="0"/></radialGradient>
</defs>
<style>
@media (prefers-reduced-motion:no-preference){
  .stars{animation:twinkle 4s ease-in-out infinite alternate}
  .distant{animation:twinkle 3s ease-in-out -2s infinite alternate-reverse}
  .beacons{animation:flash 2.8s steps(6) infinite}
  .water{animation:ripple 3.6s steps(9) infinite alternate}
  .reflection{animation:ripple 2.7s steps(7) -2s infinite alternate-reverse}
  .meteor{animation:shoot 12s linear infinite}
}
@keyframes twinkle{from{opacity:.08}to{opacity:1}}
@keyframes flash{0%,28%,100%{opacity:.12}12%,17%{opacity:1}}
@keyframes ripple{from{opacity:.08;transform:translateX(-4px)}to{opacity:.94;transform:translateX(4px)}}
@keyframes shoot{0%,62%{opacity:0;transform:translate(1060px,0)}64%{opacity:.95}72%,100%{opacity:0;transform:translate(633px,142px)}}
</style>
<g transform="scale(${mobile ? 0.5 : 1})">
  <g transform="scale(${896/2172})">
    <image width="2172" height="724" href="data:image/webp;base64,${harbor}"/>
    <g fill="#fff4c8">
      <path class="stars" d="M864 12h4v28h-4zM852 24h28v4h-28zM576 33h8v6h-8zM1056 18h5v5h-5zM1532 81h4v4h-4zM2112 28h6v6h-6z"/>
      <path class="distant" d="M639 77h5v5h-5zM726 123h5v5h-5zM1884 19h5v5h-5zM998 12h4v4h-4zM1076 71h5v5h-5z"/>
      <g class="meteor" opacity="0"><path d="M0 0h7v5H0Z"/><path fill="#ffe5ae" opacity=".75" d="M7 0h10v3H7zM17-3h9v3h-9zM26-6h9v3h-9z"/><path stroke="#ffaf6d" stroke-width="2" opacity=".5" d="M35-7l75-25"/></g>
    </g>
    <g class="beacons" fill="url(#lamp)">
      <circle cx="874" cy="278" r="19"/><circle cx="996" cy="362" r="9"/><circle cx="1612" cy="368" r="10"/>
      <circle cx="36" cy="551" r="12"/><circle cx="179" cy="555" r="11"/><circle cx="1724" cy="263" r="4"/>
    </g>
    <g fill="#fff9be">
      <path class="water" d="M1258 510h29v3h-29zM1320 537h22v3h-22zM1236 553h28v3h-28zM1276 582h43v3h-43zM1232 609h46v3h-46zM1300 633h36v3h-36zM1270 661h28v3h-28z"/>
      <path class="reflection" d="M1284 519h25v3h-25zM1249 542h18v2h-18zM1293 567h31v3h-31zM1270 598h36v3h-36zM1315 617h21v2h-21zM1267 641h21v3h-21zM1755 326h13v2h-13zM1761 334h7v2h-7zM1759 346h8v2h-8z"/>
    </g>
    <rect width="2172" height="724" fill="url(#haze)"/>
  </g>
  <g transform="translate(34 0)">
    <path fill="#ff6819" transform="translate(0 36)" d="M0 14 8 0h5L5 14zm9 0L17 0h5l-8 14zm9 0 8-14h5l-8 14z"/>
    <text x="41" y="49" font-family="Consolas,monospace" font-weight="bold" letter-spacing="1" font-size="${mobile?19:16}" fill="#ffac70">GITHUB / ${first}–${last}</text>
    <path transform="translate(0 70) scale(${scale})" fill="url(#digits)" shape-rendering="crispEdges" d="${numberPath(total)}"/>
    <text y="${96+scale*7+6}" font-size="${mobile?30:24}" font-weight="600" fill="#fff7ee">${label}</text>
  </g>
</g>`
}
