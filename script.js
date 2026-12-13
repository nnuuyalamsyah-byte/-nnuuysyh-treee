function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a/100})`};
function render(c){const b=c.bg,p=c.profile,bg=document.getElementById('bg'),app=document.getElementById('app');
 bg.style.backgroundImage=b.image?`url("${b.image}")`:'none';bg.style.backgroundPosition=`${b.x}% ${b.y}%`;
 bg.style.transform=`scale(${b.zoom/100})`;bg.style.filter=`blur(${b.blur}px) brightness(${b.bright}%)`;bg.style.opacity=b.opacity/100;
 const card=el('section','glass card'),av=el('div','avatar');
 av.style.cssText=`width:${p.size}px;height:${p.size}px;border-radius:${p.shape==='circle'?'50%':'24%'};background-position:${p.x}% ${p.y}%;${p.photo?`background-image:url("${p.photo}")`:''}`;
 const h=el('h1',0,p.name);h.style.fontSize=p.nameSize+'px';h.style.color=p.nameColor;
 const d=el('p',0,p.desc),bi=el('p','bio',p.bio);d.style.color=bi.style.color=p.textColor;card.append(av,h,d,bi);
 const box=el('div','links');
 c.links.forEach((l,i)=>{const a=el('a','link glass');a.href=l.url;a.target='_blank';a.rel='noopener noreferrer';a.style.setProperty('--i',i);
  a.style.height=l.btnSize+'px';a.style.background=`linear-gradient(135deg,${rgba(l.color,l.opacity+20)},${rgba(l.color,l.opacity)})`;
  const ic=el('span','ic',l.icon?'':l.abbr);ic.style.cssText=`width:${l.iconSize}px;height:${l.iconSize}px;${l.icon?`background-image:url("${l.icon}")`:`background:${l.color}`}`;
  a.append(ic,el('span',0,l.name));box.append(a)});
 card.append(box);app.replaceChildren(card)}
addEventListener('pointerdown',e=>{const r=el('span','rip');r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';document.body.append(r);setTimeout(()=>r.remove(),700)});
addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.cfg)render(e.data.cfg)}); // pratinjau langsung dari admin
fetch('/api/site').then(r=>r.json()).then(render);
