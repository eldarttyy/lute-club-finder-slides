/* opening logo reveal. Optional: delete this file and its script tag and the deck starts on the title slide. */
{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const T='<g transform="translate(0,447) scale(.125,-.125)">',g=(c,x)=>`<g class="${c}">${T}${x}</g></g>`;
$('kn').innerHTML+=g('k-edge',KNIGHT.edge)+g('k-body',KNIGHT.body)+g('k-plume',KNIGHT.plume)+g('k-helm',KNIGHT.helm)+g('k-shield',KNIGHT.shield)+g('k-sword',KNIGHT.sword)+g('k-all',KNIGHT.all)+'<g clip-path="url(#blade)"><path class="lg-glint" d="M140 280L170 60H200L170 280Z"/></g>';
$('wm').innerHTML=['Lute','Club','Finder'].map(w=>`<div>${[...w].map(c=>`<i>${c}</i>`).join('')}</div>`).join('');
$('wm').setAttribute('aria-label','Lute Club Finder');
let run=[];
const one=s=>$('logo').querySelector(s);
function go(el,frames,at,ms,ease='cubic-bezier(.2,.9,.2,1)'){const a=el.animate(frames,{delay:at,duration:ms,easing:ease,fill:'both'});run.push(a);if(calm)a.finish();return a}
const OUT='cubic-bezier(.16,1,.3,1)',IN='cubic-bezier(.7,0,.84,0)',POP='cubic-bezier(.34,1.56,.64,1)',IO='cubic-bezier(.76,0,.24,1)';
function reveal(){stop();const t=350;
 // the knight starts in the middle of the screen and ends beside the name
 const k=$('kn'),box=$('logo'),tall=$('stage').classList.contains('tall'),dx=box.offsetWidth/2-(k.parentNode.offsetLeft+k.parentNode.offsetWidth/2),dy=box.offsetHeight/2-(k.parentNode.offsetTop+k.parentNode.offsetHeight/2);
 const A=tall?`translate(0px,${dy}px) scale(1.1)`:`translate(${dx}px,0px) scale(1.12)`;
 // 1. giant sword cuts across the dark
 go(one('.k-sword'),[{transform:'translate(-900px,716px) scale(5)',easing:'cubic-bezier(.5,0,.2,1)'},{transform:'translate(1500px,-1194px) scale(5)',offset:.5,easing:'steps(1)'},{transform:'translate(520px,-414px) scale(1)',offset:.8,easing:'cubic-bezier(.6,0,.2,1)'},{transform:'none'}],t,2350,'linear');
 go(one('.lg-cut'),[{transform:'translate(-50%,-50%) rotate(-38.5deg) scale(0,1)'},{transform:'translate(-50%,-50%) rotate(-38.5deg) scale(1,1)'}],t+380,330,IO);
 go(one('.lg-cut'),[{opacity:1},{opacity:0}],t+1000,250,'linear');
 // 2. the cut opens to gold
 go(one('.lg-gold'),[{transform:'translate(-50%,-50%) rotate(-38.5deg) scale(1,0)'},{transform:'translate(-50%,-50%) rotate(-38.5deg) scale(1,1)'}],t+720,620,IO);
 // 3. shield fills the screen, then everything locks into place
 go(one('.k-shield'),[{transform:'translate(-120px,40px) rotate(-150deg) scale(9)',opacity:0},{opacity:1,offset:.12},{transform:'none',opacity:1}],t+880,950,OUT);
 go(one('.k-body'),[{transform:'translate(-60px,520px)'},{transform:'none'}],t+1220,620,OUT);
 go(one('.k-helm'),[{transform:'translate(40px,-520px) rotate(24deg)'},{transform:'none'}],t+1480,560,POP);
 go(one('.k-plume'),[{transform:'rotate(75deg) scale(0)'},{transform:'none'}],t+1820,480,POP);
 // 4. sword lands: impact, and the background flips dark
 const hit=t+2350;
 go(one('.k-all'),[{opacity:0},{opacity:1}],hit,1,'linear');
 go(one('.shake'),[{transform:'none'},{transform:'translate(9px,-7px)'},{transform:'translate(-6px,5px)'},{transform:'translate(3px,-2px)'},{transform:'none'}],hit,260,'linear');
 go(one('.lg-ink'),[{transform:'translate(-50%,-50%) scale(0)'},{transform:'translate(-50%,-50%) scale(1)'}],hit+30,700,IO);
 go(one('.k-edge'),[{opacity:0,strokeWidth:'0px'},{opacity:1,offset:.1},{opacity:1,strokeWidth:'96px'}],hit+200,420,POP);
 // 5. knight steps aside, the name slides out
 go(one('.slide'),[{transform:A},{transform:'none'}],hit+650,800,IO);
 $('wm').querySelectorAll('i').forEach((e,i)=>go(e,[{transform:'translateX(-.7em)',opacity:0},{transform:'none',opacity:1}],hit+950+i*48,520,OUT));
 go(one('.lg-glint'),[{transform:'translateX(-260px)',opacity:1},{transform:'translateX(420px)',opacity:1}],hit+1900,800,IO)}
function stop(){for(const a of run)a.cancel();run=[]}
window.LOGO={id:'logo',th:'night',v:{x:-60,z:0,r:1300,az:.3,el:.9},in:reveal,out:stop,n:'Click the knight to play it again. Press next to start.'};
$('logo').onclick=reveal;
}
