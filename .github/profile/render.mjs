// Node 18+, no dependencies. Compose the terminal and Platane/snk on one clock.
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const art=readFileSync(new URL('art.txt',import.meta.url),'utf8').trimEnd().split('\n')
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const ink='#e5ecf3',green='#80e4b6',blue='#92bfff',muted='#aab8c7',bg='#0e1319'
const duration=28,reveal=9.20
const percent=t=> (t*100/duration).toFixed(5)+'%'
const pct=(t)=> Math.round(t*1000)/1000
export function terminal(source,small=false,frame=null){
 const W=small?480:880,left=small?15:22, em=small?15.6:17, dx=em*.601, line=small?22:24
 let css='',out='',id=0
 function timed(at,body,until=null){
  if(frame!=null)return frame>=at&&(until==null||frame<until)?body:''
  const n='fb'+(++id)
  const start=at===0?'0%{opacity:1}':'0%{opacity:0}'+percent(at)+'{opacity:1}'
  css+='@keyframes '+n+'{'+start+(until===null?'100%{opacity:1}':percent(until)+',100%{opacity:0}')+'}.'+n+'{animation:'+n+' '+duration+'s step-end infinite}\n'
  return '<g class="'+n+'">'+body+'</g>\n'
 }
 function txt(x,y,s,color=ink,bold=false,unit=dx){
  if(!s.length)return ''
  if(x+unit*s.length>W-6) throw new Error('Line exceeds terminal: '+s)
  return '<text x="'+pct(x)+'" y="'+y+'" fill="'+color+'"'+(bold?' font-weight="700"':'')+' textLength="'+pct(unit*s.length)+'" lengthAdjust="spacingAndGlyphs">'+esc(s)+'</text>'
 }
 function command(y,s,at,finish){
  const start=left+19*dx
  const prompt=txt(left,y,'facetbeak@earth',green,true)+txt(left+15*dx,y,':')+txt(left+16*dx,y,'~',blue,true)+txt(left+17*dx,y,'$',ink,true)
  const intervals=[...s].map((c,i)=>c===' '?1.64:[1,.84,.72,1.12,.87,.95,1.15][i%7])
  const scale=(finish-at-.31)/intervals.reduce((a,b)=>a+b)
  let t=at+.31
  const times=intervals.map(w=>t+=w*scale)
  out+=timed(at,prompt)
  let cursor=''
  for(let k=0;k<=s.length;k++){
   const x=start+dx*k
   const a=k===0?at:times[k-1],b=k===s.length?finish+.19:times[k]
   if(k<s.length && s[k]!==' ')out+=timed(times[k],txt(x,y,s[k]))
   const bar='<rect x="'+pct(x)+'" y="'+(y-em+.9)+'" width="'+(dx-.8)+'" height="'+(em+2)+'" fill="'+green+'"/>'
   if(!k)cursor+=timed(a,bar,at+.18)+timed(at+.30,bar,b)
   else cursor+=timed(a,bar,b)
  }
  out+='<g class="fb-cursor" opacity="'+(frame==null?0:1)+'">'+cursor+'</g>'
 }
 // Interpret the original Braille code points on a fixed 2 x 4 dot matrix.
 // This keeps the artwork aligned even with different font fallbacks.
 function dots(s,x,y,cw,ch,r,color){
  let d=''
  for(const [i,glyph] of [...s].entries()){
   const mask=glyph.codePointAt(0)-0x2800
   if(mask<0||mask>255)throw Error('Unexpected non-Braille character')
   for(let j=0;j<8;j++)if(mask&(1<<j)){
    const xx=x+cw*(i+([0,0,0,1,1,1,0,1][j] ? .74:.26))
    const yy=y+ch*([0,1,2,0,1,2,3,3][j]+.5)/4
    d+='M'+pct(xx-r)+' '+pct(yy)+'h'+(2*r)+'v'+(2*r)+'h-'+(2*r)+'Z'
   }
  }
  return '<path fill="'+color+'" d="'+d+'"/>'
 }
 command(32,'fastfetch',0,1.03)
 for(let i=0;i<13;i++){
  const step=small?13.4:19.6, cw=small?7.35:10.95
  out+=timed(1.27+i*.045,dots(art[i].slice(0,34),small?115:25,49+i*step,cw,step,small?1.13:1.64,'#c2d9e4'))
 }
 const rx=small?left:448, base=small?240:66
 for(let j=0;j<3;j++)out+=timed(1.43+.065*j,dots(art[j+1].slice(37),small?43:rx,base+j*21,11.1,21,1.93,green))
 const fields=[['OS','Linux x86_64'],['Shell','Bash'],['Code','C / C++ / Python'],['Focus','Operating systems & networks'],['Reading','C++ Primer Plus']]
 fields.forEach(([label,value],j)=>{
  const yy=base+94+line*j
  out+=timed(1.76+.078*j,txt(rx,yy,label,blue,true)+txt(rx+dx*10,yy,value))
 })
 out+=timed(2.16,txt(rx,base+102+line*5,'░░░▒▒▒▓▓▓███  ███▓▓▓▒▒▒░░░',green))
 let y=small?494:341
 command(y,'cat /etc/motd',2.34,3.53)
 const motto=small?['I want a future where every machine','ships with its source code.']:['I want a future where every machine ships with its source code.']
 for(const l of motto)out+=timed(3.76,txt(left,y+=line,l))
 y+=line+19
 command(y,'tree -L 1 --noreport ~/src',4.04,5.92)
 out+=timed(6.13,txt(left,y+=line+5,'~/src',blue,true))
 const rootY=y
 const branch=left+.5*dx
 const project=(name,summary,tech,at,first)=>{
  y+=line+(first?4:11)
  const lines=[...summary,...tech]
  const rule='<path stroke="#536878" fill="none" stroke-width="1.5" d="M'+branch+' '+(first?rootY+8:y-line-17)+'V'+(y-5)+'h'+(2.44*dx)+(first?'M'+branch+' '+(y-5)+'v'+(line*(lines.length+1)-1):'')+'"/>'
  out+=timed(at,rule+txt(left+4*dx,y,name,green,true))
  lines.forEach((s,i)=>out+=timed(at+.115*(i+1),txt(left+4*dx,y+=line,s,i<summary.length?ink:muted)))
 }
 project('gloss-android',small?['Turn English or Russian audio and video','into bilingual ASS subtitles.']:['Turn English or Russian audio and video into bilingual ASS subtitles.'],small?['Android · On-device speech recognition','Simplified Chinese translation']:['Android · On-device speech recognition · Simplified Chinese translation'],6.24,true)
 project('chainmaker-cert-store',small?['Record and verify academic credentials','on ChainMaker.']:['Record and verify academic credentials on ChainMaker.'],['Vue 3 · TypeScript · Flask · Go'],6.81,false)
 y+=line+19
 command(y,'./snake --contributions',7.36,8.97)
 const gridY=y+(small?5:-6)
 let snake=source.slice(source.indexOf('<svg'),source.lastIndexOf('</svg>')+6).trim()
 const tag=snake.match(/^<svg\b[^>]*>/)?.[0]||''
 const vb=tag.match(/\bviewBox\s*=\s*["']([^"']+)["']/)?.[1]
 if(!vb||!snake.endsWith('</svg>')||/<script\b|<foreignObject\b|\bon\w+\s*=/i.test(snake)) throw Error('Invalid snake SVG')
 const [a,b,w,h]=vb.split(/[ ,]+/).map(Number)
 if(![a,b,w,h].every(Number.isFinite)||w<=0||h<=0)throw Error('Invalid viewBox')
 const gh=Math.round(h*W/w),H=gridY+gh+5
 snake=snake.replace(/^<svg\b[^>]*>/,()=>'<svg x="0" y="'+gridY+'" width="'+W+'" height="'+gh+'" viewBox="'+vb+'">')
 out+=timed(reveal,'<g id="fb-grid">'+snake+'</g>')
 css+='@keyframes showCaret{0%,100%{opacity:1}}.fb-cursor{animation:showCaret 28s infinite}#fb-grid *{animation-delay:'+reveal+'s!important}\n@media(prefers-reduced-motion:reduce){g,#fb-grid *{animation:none!important}.fb-cursor{display:none}}'
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-labelledby="fb-title">\n<title id="fb-title">facetbeak@earth — fastfetch, cat /etc/motd, tree and ./snake --contributions</title>\n<style>'+css+'</style>\n<rect width="'+W+'" height="'+H+'" rx="10" fill="'+bg+'"/>\n<g font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, Liberation Mono, monospace" font-size="'+em+'">'+out+'</g></svg>\n'
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const folder=process.argv[2]||'dist', raw=readFileSync(folder+'/snake-dark.svg','utf8')
 for(const small of [false,true])writeFileSync(folder+(small?'/console-mobile.svg':'/console.svg'),terminal(raw,small))
}
