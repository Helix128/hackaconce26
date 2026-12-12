// Capa de animación de Diip.html. No cambia textos ni cifras: solo los anima hasta su estado original.
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches
const main=document.querySelector('main')
// Lámina inicial de 100 puntos (Kids Online Chile 2022, vía Defensoría de la Niñez 2026, p. 58).
const d0s=document.createElement('section');d0s.setAttribute('aria-label','Lámina 1');d0s.className='dots'
const bgc=document.querySelectorAll('section')[2].querySelector('img').cloneNode();d0s.append(bgc)
const grid=document.createElement('div');grid.className='grid';grid.dataset.skip=1
for(let k=0;k<100;k++){const d=document.createElement('b');grid.append(d)}d0s.append(grid)
const T=(cls,html)=>{const e=document.createElement('div');e.className='st '+cls;e.dataset.skip=1;e.innerHTML=html;d0s.append(e);return e}
const t1=T('s1','<strong>100</strong> niñas, niños y adolescentes<br>vivieron algo en internet<br>que los hizo sentir mal.')
const t2=T('s2','<strong>57</strong> no hablaron<br>con nadie.')
const src=T('src','Kids Online Chile 2022, 9 a 17 años · citado por la Defensoría de la Niñez (2026), p. 58.<br>Base: quienes tuvieron una experiencia negativa en internet en el último año.')
document.querySelectorAll('section').forEach((x,j)=>x.dataset.n=j)
main.prepend(d0s)
// Lámina de capturas reales de la demo (autodemo.mp4).
const ui=document.createElement('section');ui.className='ui';ui.dataset.n=8;ui.setAttribute('aria-label','Capturas de la demo')
ui.innerHTML=`<img class="bgc" src="${bgc.src}" alt=""><div class="uh">Así se ve hoy</div><div class="us">Capturas de la demo local · datos y opiniones de ejemplo</div>
<figure class="f1"><img src="UI12" alt="Vista del tutor: marca de la araña en 0:09–0:13 y botones Permitir y Evitar"><figcaption><b>Tutor</b> · salta a la marca y decide por versión</figcaption></figure>
<figure class="f2"><img src="UI30" alt="TV: Huellas de dinosaurio aprobado en casa"><figcaption><b>TV</b> · solo muestra lo aprobado</figcaption></figure>
<figure class="f3"><img src="UI45" alt="Dii hizo una pausa y ofrece compañía"><figcaption><b>Dii</b> · pausa y ofrece compañía humana</figcaption></figure>`
main.append(ui)
// Estrictamente 7 láminas: portada, 100 puntos, «Papá», minuto de la araña, dos familias, capturas, cierre.
const S=n=>main.querySelector('section[data-n="'+n+'"]')
const order=[S(0),d0s,S(1),S(4),S(5),ui,S(7)]
;[2,3].forEach(n=>S(n).remove())
{const g=S(6),h=document.createElement('div');h.hidden=true;h.append(...g.childNodes);g.replaceWith(h)}
order.forEach(x=>main.append(x))
{const u=document.createElement('a');u.className='demo-url';u.href='https://hackaconce26.vercel.app/';u.target='_blank';u.rel='noopener';u.innerHTML='<span>Pruébalo</span>hackaconce26.vercel.app';S(7).append(u)}
{const q=document.createElement('img');q.className='demo-qr';q.src='QRSVG';q.alt='Código QR a hackaconce26.vercel.app';S(7).append(q)}
const secs=[...document.querySelectorAll('section')]
let step=0
const dots=[...grid.children]
function setStep(k,anim){step=k;d0s.dataset.step=k
 dots.forEach((d,j)=>{d.style.opacity=(j===0||k>=1)?1:0;d.classList.toggle('on',k>=2&&j<57)})
 t1.style.opacity=k>=1?1:0;t2.style.opacity=k>=2?1:0;src.style.opacity=k>=2?1:0
 if(!anim||RM)return
 if(k===0)A(dots[0],[{scale:0,opacity:0},{scale:1.9,opacity:1,offset:.6},{scale:1,opacity:1}],{delay:500,duration:900,easing:'cubic-bezier(.34,1.5,.5,1)'})
 if(k===1){dots.slice(1).forEach((d,j)=>{const r=Math.floor((j+1)/10),c=(j+1)%10,dist=Math.hypot(r,c)
   A(d,[{scale:0,opacity:0,translate:(-c*44)+'px '+(-r*44)+'px'},{scale:1,opacity:1,translate:'0 0'}],{delay:dist*70,duration:800,easing:'cubic-bezier(.34,1.4,.5,1)'})})
  A(t1,[{opacity:0,translate:'0 24px',filter:'blur(8px)'},{opacity:1,translate:'0 0',filter:'blur(0)'}],{delay:500,duration:900})}
 if(k===2){dots.slice(0,57).forEach((d,j)=>A(d,[{scale:1,backgroundColor:'#92edee'},{scale:1.5,backgroundColor:'#ffce35',offset:.5},{scale:1,backgroundColor:'#ffce35'}],{delay:j*22,duration:600,easing:E}))
  A(t2,[{opacity:0,translate:'0 24px',filter:'blur(8px)'},{opacity:1,translate:'0 0',filter:'blur(0)'}],{delay:300,duration:900})
  A(src,[{opacity:0},{opacity:1}],{delay:1200,duration:700})}}
const E='cubic-bezier(.16,1,.3,1)',IO='cubic-bezier(.77,0,.18,1)'
const ii=document.createElement('div');ii.id='ii';ii.innerHTML='<i></i><i></i>';ii.setAttribute('aria-hidden','true');main.prepend(ii)
const bar=document.createElement('div');bar.id='prog';bar.setAttribute('aria-hidden','true');main.prepend(bar)
let anims=[],run=0,leaving=null
const A=(el,kf,o)=>{const a=el.animate(kf,Object.assign({duration:800,easing:E,fill:'backwards'},o));anims.push(a);return a}
const px=(el,k)=>parseFloat(el.style[k])||0
const isPng=el=>el.tagName==='IMG'&&el.src.startsWith('data:image/png')
const isBg=el=>el.tagName==='IMG'&&px(el,'left')===0&&px(el,'top')===0&&el.style.width==='1280px'
const pct=/^(\d+)(?:,(\d+))?( %)$/

function split(h){if(h.dataset.split)return;h.dataset.split=1
 for(const n of [...h.childNodes])if(n.nodeType===3){const f=document.createDocumentFragment()
  for(const p of n.textContent.split(/(\s+)/))if(p)f.append(/^\s+$/.test(p)?p:Object.assign(document.createElement('span'),{className:'w',textContent:p}))
  n.replaceWith(f)}}

function count(el,delay,id){const t=el.dataset.v??=el.textContent,m=t.match(pct);if(!m)return false
 const dec=m[2]?m[2].length:0,target=parseFloat(m[1]+'.'+(m[2]||0)),fmt=v=>v.toFixed(dec).replace('.',',')+m[3]
 el.textContent=fmt(0);const t0=performance.now()+delay
 const step=now=>{if(id!==run){el.textContent=t;return}const p=Math.min(1,Math.max(0,(now-t0)/1500)),e=1-Math.pow(2,-10*p)
  el.textContent=p>=1?t:fmt(target*e);if(p<1)requestAnimationFrame(step)}
 requestAnimationFrame(step);return true}

function transition(from,to,dir,n){
 from.classList.add('leave');leaving=from
 const fade=from.animate([{scale:1,filter:'brightness(1)'},{scale:.93,filter:'brightness(.3) blur(3px)'}],{duration:900,easing:IO,fill:'forwards'})
 fade.onfinish=()=>{from.classList.remove('leave');fade.cancel()}
 anims.push({cancel:()=>{from.classList.remove('leave');fade.cancel()}})
 if(n===7&&dir>0){A(to,[{clipPath:'circle(0% at 74% 46%)'},{clipPath:'circle(150% at 74% 46%)'}],{duration:1100,easing:IO});return}
 const a=dir>0?['inset(0 0 0 100%)','1280px','-160px']:['inset(0 100% 0 0)','-160px','1280px']
 A(to,[{clipPath:a[0]},{clipPath:'inset(0 0 0 0)'}],{duration:900,easing:IO})
 A(ii,[{opacity:1,translate:a[1]+' 0'},{opacity:1,translate:a[2]+' 0'}],{duration:900,easing:IO,fill:'none'})}

function enter(s,n,d0,id){
 const kids=[...s.children]
 kids.forEach((el,k)=>{if(el.dataset.skip)return;const t=px(el,'top'),l=px(el,'left'),dl=d0+t/720*380
  if(isBg(el)){A(el,[{scale:1.16,filter:'blur(16px) brightness(.5)'},{scale:1,filter:'blur(0) brightness(1)'}],{duration:1700,delay:d0*.4})
   anims.push(el.animate([{scale:1,translate:'0 0'},{scale:1.06,translate:'-14px -8px'}],{duration:14000,delay:1700+d0,direction:'alternate',iterations:Infinity,easing:'ease-in-out'}));return}
  if(el.tagName==='svg'&&el.getAttribute('aria-label')==='diip'){const big=parseFloat(el.style.width)>300
   el.querySelectorAll('g[stroke] *').forEach((c,j)=>{c.setAttribute('pathLength','1');c.style.strokeDasharray='1'
    A(c,[{strokeDashoffset:1},{strokeDashoffset:0}],{delay:dl+j*90,duration:big?1300:800,easing:IO})})
   el.querySelectorAll('g[fill] *').forEach((c,j)=>A(c,c.tagName==='circle'?[{opacity:0,translate:'0 -40px'},{opacity:1,translate:'0 0'}]:[{scale:'1 0'},{scale:'1 1'}],{delay:dl+(big?650:300)+j*80,duration:big?900:600,easing:'cubic-bezier(.34,1.4,.55,1)'}));return}
  if(el.tagName==='H1'){if(count(el,dl+400,id)){A(el,[{opacity:0,scale:.6,filter:'blur(18px)'},{opacity:1,scale:1,filter:'blur(0)'}],{delay:dl+300,duration:1200});return}
   split(el);const ws=el.querySelectorAll('.w');ws.forEach((w,j)=>A(w,[{opacity:0,translate:'0 .6em',rotate:'4deg',filter:'blur(12px)'},{opacity:1,translate:'0 0',rotate:'0deg',filter:'blur(0)'}],{delay:dl+120+j*60,duration:1000}))
   if(n===6)A(el,[{textShadow:'-9px 0 #ff3b6baa, 9px 0 #92edeeaa'},{textShadow:'4px 0 #ff3b6b77,-4px 0 #92edee77'},{textShadow:'0 0 #0000, 0 0 #0000'}],{delay:dl+250,duration:900,easing:'linear'});return}
  if(el.classList.contains('demo-url')||el.classList.contains('demo-qr')){A(el,[{opacity:0,translate:'0 30px',scale:.9},{opacity:1,translate:'0 0',scale:1}],{delay:d0+1100,duration:900,easing:'cubic-bezier(.34,1.4,.5,1)'});return}
  if(el.classList.contains('edit')){const c=count(el,dl+500,id),side=n===3?(l<640?-50:50):0
   A(el,[{opacity:0,translate:side+'px '+(side?0:24)+'px',filter:'blur(8px)',scale:c?.7:1},{opacity:1,translate:'0 0',filter:'blur(0)',scale:1}],{delay:dl+(c?380:260)+(n===3&&l>=640?140:0),duration:c?1100:900});return}
  if(el.id==='glitch'){A(el,[{clipPath:'inset(48% -60px 48% -60px round 24px)',scale:1.08},{clipPath:'inset(0 -60px -90px -60px round 24px)',scale:1}],{delay:dl,duration:1000,easing:IO});return}
  if(n===5&&el.tagName==='IMG'&&l===426){let th=s.querySelector('.thread');if(!th){th=document.createElement('div');th.className='thread';s.insertBefore(th,el)}
   A(th,[{opacity:1,scale:'1 0'},{opacity:1,scale:'1 1',offset:.25},{opacity:1,offset:.7},{opacity:0,scale:'1 1'}],{delay:d0+200,duration:2600,fill:'none',easing:'ease-out'})
   A(el,[{translate:'0 -640px',rotate:'0deg'},{translate:'0 0',rotate:'0deg',offset:.42},{rotate:'6deg',offset:.56},{rotate:'-3.5deg',offset:.7},{rotate:'1.5deg',offset:.84},{translate:'0 0',rotate:'0deg'}],{delay:d0+420,duration:1900,easing:'cubic-bezier(.3,.85,.3,1)'});return}
  if(isPng(el)){A(el,[{opacity:0,scale:.5,rotate:n===2?'-140deg':'-26deg',translate:'0 70px'},{opacity:1,scale:1,rotate:'0deg',translate:'0 0'}],{delay:dl+320,duration:1400,easing:'cubic-bezier(.3,1.25,.45,1)'})
   if(n!==2)anims.push(el.animate([{translate:'0 0'},{translate:'0 -12px'}],{duration:3400,delay:dl+1720,direction:'alternate',iterations:Infinity,easing:'ease-in-out'}));return}
  if(el.tagName==='IMG'){const deal=n===4&&t===272
   A(el,deal?[{opacity:0,translate:'0 90px',rotate:'-9deg',scale:.85},{opacity:1,translate:'0 0',rotate:'0deg',scale:1}]:[{opacity:0,clipPath:'inset(45% 45% 45% 45% round 27px)',scale:1.18},{opacity:1,clipPath:'inset(-90px -90px -90px -90px round 27px)',scale:1}],{delay:deal?d0+260+(l-62)/294*110:dl+140,duration:deal?1000:1250});return}
  if(n===5&&el.tagName==='svg'&&el.style.width==='182px'){A(el,[{opacity:0,scale:.4},{opacity:1,scale:1}],{delay:d0+2300,duration:700,easing:'cubic-bezier(.34,1.6,.5,1)'});return}
  if(el.tagName==='svg'){const rects=el.querySelectorAll('rect'),paths=el.querySelectorAll('path'),dots=el.querySelectorAll('circle')
   if(rects.length>20){rects.forEach((r,j)=>A(r,[{scale:'1 0',opacity:0},{scale:'1 1',opacity:1}],{delay:d0+500+j*5,duration:700}))
    if(n!==4)return;let ph=s.querySelector('.playhead');if(!ph){ph=document.createElement('div');ph.className='playhead';s.append(ph)}
    A(ph,[{opacity:0,translate:'0 0'},{opacity:1,translate:'0 0',offset:.08},{opacity:1,translate:'355px 0'}],{delay:d0+1500,duration:1500,easing:IO,fill:'both'});return}
   paths.forEach(p=>{p.setAttribute('pathLength','1');p.style.strokeDasharray='1';A(p,[{strokeDashoffset:1},{strokeDashoffset:0}],{delay:dl+(n===5?1500:400),duration:n===5?1200:1400,easing:IO})})
   dots.forEach((c,j)=>{A(c,[{opacity:0,scale:0},{opacity:1,scale:1}],{delay:dl+(n===5?2500:300)+j*120,duration:700,easing:'cubic-bezier(.34,1.6,.5,1)'})
    if(n===1)anims.push(c.animate([{scale:1},{scale:1.5}],{duration:900,delay:dl+1000,direction:'alternate',iterations:Infinity,easing:'ease-in-out'}))});return}
  if(el.tagName==='ASIDE'){A(el,n===4?[{opacity:0,translate:'0 -40px'},{opacity:1,translate:'0 0'}]:[{opacity:0},{opacity:1}],{delay:n===4?d0+1000+(l-62)/1156*500:d0,duration:n===4?700:1200,easing:n===4?'cubic-bezier(.34,1.5,.5,1)':E})}
 })}

function enterUI(s){s.querySelectorAll('.uh,.us').forEach((e,j)=>A(e,[{opacity:0,translate:'0 24px',filter:'blur(8px)'},{opacity:1,translate:'0 0',filter:'blur(0)'}],{delay:450+j*120,duration:900}))
 s.querySelectorAll('figure').forEach((f,j)=>{A(f,[{opacity:0,translate:'0 120px',rotate:(j-1)*8+'deg',scale:.8},{opacity:1,translate:'0 0',rotate:getComputedStyle(f).rotate,scale:1}],{delay:650+j*170,duration:1200,easing:'cubic-bezier(.3,1.2,.45,1)'})
  anims.push(f.animate([{translate:'0 0'},{translate:'0 -8px'}],{duration:3000+j*400,delay:2200,direction:'alternate',iterations:Infinity,easing:'ease-in-out'}))})}
const orig=window.go
window.go=function(i){const from=idx,to=Math.min(9,Math.max(0,i))
 if(secs[from]===d0s&&to===from+1&&step<2&&!document.querySelector('section.leave')){setStep(step+1,true);return}
 const id=++run
 anims.forEach(a=>a.cancel());anims=[];if(leaving)leaving.classList.remove('leave')
 orig(i);const s=secs[idx];bar.style.transform='scaleX('+(idx+1)/10+')'
 if(s===d0s){if(to<from)setStep(2,false);else setStep(0,true)}
 if(RM){A(s,[{opacity:0},{opacity:1}],{duration:250});return}
 if(to!==from)transition(secs[from],s,to>from?1:-1,+s.dataset.n)
 if(s.classList.contains('ui')){enterUI(s);return}
 enter(s,+s.dataset.n,to!==from?420:80,id)}
// Paralaje suave de las fotos con el cursor.
if(!RM)addEventListener('mousemove',e=>{main.style.setProperty('--mx',(e.clientX/innerWidth*2-1).toFixed(3));main.style.setProperty('--my',(e.clientY/innerHeight*2-1).toFixed(3))})
setStep(0,false);document.fonts.ready.then(()=>go(0))
})()
