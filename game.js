const $=id=>document.getElementById(id),cv=$('c'),x=cv.getContext('2d'),Q=.7,T=50;
let N=160,W=N*T,map,KEEP;
const B={hut:['Hut','2 villagers',{wood:20}],lumber:['Lumber camp','1 villager chops wood',{wood:30}],quarry:['Quarry','1 villager mines stone',{wood:40}],farm:['Farm','1 villager grows food',{wood:25,stone:5}],barracks:['Barracks','Train soldiers',{wood:60,stone:40}]};
const TIER=[['Tent'],['Camp',{wood:40}],['Village',{wood:120,stone:60}],['Town',{wood:300,stone:200,food:100}],['City',{wood:700,stone:500,food:300}]];
const JOB={lumber:'wood',quarry:'stone',farm:'food'};
let S,on=false,zoom=1,jx=0,jy=0,t=0;
const R=(a,b)=>a+Math.random()*(b-a),wr=v=>((v+W/2)%W+W)%W-W/2,md=(v,m=W)=>(v%m+m)%m,D=(a,b)=>Math.hypot(wr(a.x-b.x),wr(a.y-b.y));
// terrain: 0 deep,1 shallow,2 sand,3 grass,4 forest,5 desert,6 snow,7 mountain
const COL=['#2a5d84','#3d7ea6','#d9c58b','#6a9a4c','#4c7d3c','#cfae66','#e6ecef','#7d7a72'];
const wet=(x,y)=>map[md(Math.floor(y/T),N)*N+md(Math.floor(x/T),N)]<2;
function noise(seed,f){const h=(i,k)=>{let n=Math.imul(i*374761393+k*668265263+seed*982451653|0,1274126177);n=Math.imul(n^n>>>13,1103515245);return((n^n>>>16)>>>0)/4294967296};
 return(x,y)=>{let s=0,a=1,t=0;for(let o=0,p=f;o<4;o++,p*=2,a/=2){const u=x/N*p,v=y/N*p,i=Math.floor(u),k=Math.floor(v),fx=u-i,fy=v-k,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),g=(c,d)=>h(md(c,p)+o*999,md(d,p));
  s+=a*((g(i,k)*(1-sx)+g(i+1,k)*sx)*(1-sy)+(g(i,k+1)*(1-sx)+g(i+1,k+1)*sx)*sy);t+=a}return s/t}}
function gen(c){N=c.size;W=N*T;const f={continents:4,pangaea:2,islands:9,wilds:6}[c.type],sea={continents:.5,pangaea:.45,islands:.57,wilds:.37}[c.type];
 const H=noise(c.seed,f),M=noise(c.seed+7,4),C=noise(c.seed+13,3);map=new Uint8Array(N*N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const e=H(x,y),m=M(x,y),k=C(x,y)+({cold:-.2,hot:.2}[c.climate]||0);
  map[y*N+x]=e<sea-.06?0:e<sea?1:e<sea+.025?2:e>.73?7:k<.36?6:k>.63?5:m>.54?4:3}}
// biggest connected landmass, so the old kingdom is always reachable on foot
function mainland(){const seen=new Uint8Array(N*N);let best=[];for(let s=0;s<N*N;s++){if(seen[s]||map[s]<2)continue;const q=[s];seen[s]=1;
 for(let h=0;h<q.length;h++){const x=q[h]%N,y=q[h]/N|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=md(y+b,N)*N+md(x+a,N);if(!seen[n]&&map[n]>1){seen[n]=1;q.push(n)}}}
 if(q.length>best.length)best=q}return best.map(i=>({x:(i%N+.5)*T,y:((i/N|0)+.5)*T}))}
const say=s=>{$('msg').textContent=s;clearTimeout(say.t);say.t=setTimeout(()=>$('msg').textContent='',3000)};
function fresh(){
 const v=id=>$(id).value,c={type:v('type'),size:+v('size'),climate:v('clim'),res:+v('rres'),wolf:+v('rwolf'),guard:+v('rguard'),diff:+v('diff'),seed:[...v('seed')||String(Math.random())].reduce((a,ch)=>a*31+ch.charCodeAt(0)|0,7)&1048575};
 gen(c);const land=mainland(),any=()=>land[Math.random()*land.length|0];
 const home=any(),keep=land.reduce((a,b)=>D(b,home)>D(a,home)?b:a);
 const s={cfg:c,keepAt:keep,name:v('nm')||'Wanderer',col:v('col'),skin:v('skin'),hair:v('hair'),wood:0,stone:0,food:10,tier:0,won:false,army:true,
 p:{...home,hp:100},home:{...home},b:[],v:[],n:[],e:[],keep:600*c.diff};
 if(v('org')=='settler')Object.assign(s,{wood:60,stone:20,food:40});
 KEEP=keep;
 for(let i=0;i<N*N;i++){const m=map[i];if(m<2)continue;const r=Math.random()/c.res,k=m==4?(r<.3?'wood':r<.34?'food':0):m==3?(r<.03?'wood':r<.055?'food':r<.065?'stone':0):m==7?(r<.3?'stone':0):r<.025?(m==6?'wood':'stone'):0;
  const q={x:(i%N+R(.2,.8))*T,y:((i/N|0)+R(.2,.8))*T};if(k&&D(q,home)>80)s.n.push({...q,k,a:5,back:0})}
 for(let i=0;i<c.wolf;i++){const q=any();if(D(q,home)>600)s.e.push({...q,hp:30*c.diff,dmg:6*c.diff,k:'wolf'})}
 for(let i=0;i<c.guard;i++){const q={x:keep.x+R(-220,220),y:keep.y+R(-200,220)};if(!wet(q.x,q.y))s.e.push({...q,hp:70*c.diff,dmg:10*c.diff,k:'guard'})}
 s.land=null;return s}
const can=c=>Object.entries(c).every(([k,v])=>S[k]>=v),pay=c=>Object.entries(c).forEach(([k,v])=>S[k]-=v);
const cost=c=>Object.entries(c).map(([k,v])=>v+' '+k).join(', ');
const free=()=>S.v.filter(v=>v.job=='idle');
function nearest(a,list,max=1e9){let best,d=max;for(const o of list){const q=D(a,o);if(q<d){d=q;best=o}}return best}
function walk(o,mx,my){if(!wet(o.x+mx,o.y))o.x=md(o.x+mx);if(!wet(o.x,o.y+my))o.y=md(o.y+my)}
function step(o,to,sp,dt){const a=wr(to.x-o.x),b=wr(to.y-o.y),d=Math.hypot(a,b);if(d>2){const m=Math.min(d,sp*dt);walk(o,a/d*m,b/d*m)}}
function addVillager(){S.v.push({x:S.home.x+R(-60,60),y:S.home.y+R(20,80),job:'idle',load:0,w:0,hp:60})}
function assign(){for(const b of S.b)if(JOB[b.k]&&!S.v.some(v=>v.at===b.id)){const v=free()[0];if(v){v.job=JOB[b.k];v.at=b.id}}}
function menu(){const m=$('menu');m.innerHTML='';
 const add=(txt,ok,fn)=>{const e=document.createElement('button');e.textContent=txt;e.disabled=!ok;e.onclick=()=>{fn();menu();assign()};m.append(e)};
 const nx=TIER[S.tier+1];
 if(nx)add(`Upgrade to ${nx[0]} (${cost(nx[1])})`,can(nx[1]),()=>{pay(nx[1]);S.tier++;say('Your home is now a '+nx[0])});
 for(const[k,[n,d,c]]of Object.entries(B)){const need=k=='barracks'?2:1,ok=S.tier>=need;
  add(`${n}: ${d} (${ok?cost(c):'needs '+TIER[need][0]})`,ok&&can(c),()=>{
   if(S.b.some(b=>D(b,S.p)<90)||D(S.p,S.home)<110)return say('Too crowded. Walk to open ground.');
   if(wet(S.p.x,S.p.y))return;pay(c);S.b.push({k,x:S.p.x,y:S.p.y,id:Date.now()});if(k=='hut'){addVillager();addVillager()}m.hidden=true})}
 if(S.b.some(b=>b.k=='barracks'))add('Train soldier (30 food, 1 idle villager)',S.food>=30&&free().length,()=>{S.food-=30;const v=free()[0];v.job='soldier';v.hp=100;$('army').hidden=false});
 add('Close',true,()=>m.hidden=true)}
let cd=0;
function update(dt){t+=dt;cd-=dt;const p=S.p;
 walk(p,jx*170*dt,jy*170*dt);
 const live=S.n.filter(n=>n.a>0);
 for(const n of S.n)if(n.a<=0&&t>n.back)n.a=5;
 const take=n=>{if(--n.a<=0)n.back=t+60};
 const hit=cd<=0;if(hit)cd=.6;
 if(hit){const foe=nearest(p,S.e,55);
  if(foe)foe.hp-=15;
  else if(D(p,KEEP)<130&&!S.won)S.keep-=10;
  else{const n=nearest(p,live,45);if(n){take(n);S[n.k]+=2}}
  if(D(p,S.home)<120)p.hp=Math.min(100,p.hp+3)}
 let si=0;
 for(const v of S.v){
  if(v.job=='soldier'){const foe=nearest(v,S.e,160);si++;
   const post=S.army?p:S.home,to=foe||{x:post.x+Math.cos(si*2.4)*50,y:post.y+Math.sin(si*2.4)*50};
   if(!foe||D(v,foe)>30)step(v,to,150,dt);
   if(hit){if(foe&&D(v,foe)<40)foe.hp-=9;else if(!foe&&D(v,KEEP)<150&&!S.won)S.keep-=5}}
  else if(v.job=='idle'){if(!v.to||D(v,v.to)<5)v.to={x:S.home.x+R(-90,90),y:S.home.y+R(-60,100)};step(v,v.to,30,dt)}
  else if(v.load){step(v,S.home,90,dt);if(D(v,S.home)<30){S[v.job]+=v.load;v.load=0}}
  else{const n=v.job=='food'?S.b.find(b=>b.id==v.at):nearest(v,live.filter(n=>n.k==v.job));if(!n)continue;
   if(D(v,n)>25)step(v,n,90,dt);else if((v.w+=dt)>3){v.w=0;v.load=4;if(v.job!='food')take(n)}}}
 for(const e of S.e){e.h=e.h||{x:e.x,y:e.y};const us=[p,...S.v.filter(v=>v.job=='soldier')],f=nearest(e,us,170);
  if(f){if(D(e,f)>28)step(e,f,e.k=='wolf'?110:90,dt);else f.hp-=e.dmg*dt}else step(e,e.h,50,dt)}
 S.e=S.e.filter(e=>e.hp>0);S.v=S.v.filter(v=>v.hp>0);
 if(S.e.filter(e=>e.k=='wolf').length<S.cfg.wolf*.7&&Math.random()<dt/10){const q={x:R(0,W),y:R(0,W)};if(!wet(q.x,q.y)&&D(q,S.home)>600)S.e.push({...q,hp:30*S.cfg.diff,dmg:6*S.cfg.diff,k:'wolf'})}
 if(p.hp<=0){Object.assign(p,{x:S.home.x,y:S.home.y+60,hp:100});S.food=Math.floor(S.food/2);say('You fell, and lost half your food.')}
 if(S.keep<=0&&!S.won){S.won=true;say('Your old kingdom is yours!')}
 assign()}
const el=(a,b,rx,ry,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fill()},
 rc=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},
 tri=(a,b,w,h,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(a-w,b);x.lineTo(a,b-h);x.lineTo(a+w,b);x.fill()};
function man(a,b,c,s='#d9a066'){el(a,b,11,5,'#0003');rc(a-7,b-22,14,20,c);el(a,b-29,8,8,s)}
function house(a,b,w,h,wall,roof){rc(a-w,b-h,w*2,h,wall);tri(a,b-h,w+8,h*.8,roof);rc(a-7,b-18,14,18,'#3a2a1d')}
function draw(){const w=innerWidth,h=innerHeight,p=S.p;
 x.save();x.translate(w/2,h/2);x.scale(zoom,zoom);x.translate(-p.x,-p.y*Q);
 const hw=w/2/zoom+T,hh=h/2/zoom/Q+T;
 for(let ty=Math.floor((p.y-hh)/T);ty<=(p.y+hh)/T;ty++)for(let tx=Math.floor((p.x-hw)/T);tx<=(p.x+hw)/T;tx++){
  const i=md(ty,N)*N+md(tx,N),m=map[i],a=tx*T,b=ty*T*Q;rc(a,b,T+1,T*Q+1,COL[m]);
  if(i*7%11<3)rc(a+i*13%36,b+i*29%24,m<2?14:4,3,'#ffffff30');
  if(m>1&&map[md(ty+1,N)*N+md(tx,N)]<2)rc(a,b+T*Q-5,T+1,6,'#6b5a3a');
  if(m==7){tri(a+25,b+32,27,38,'#6d6a63');tri(a+25,b+6,9,12,'#eee')}}
 const L=[],push=(o,f)=>{const dx=wr(o.x-p.x),dy=wr(o.y-p.y);if(Math.abs(dx)<hw+150&&Math.abs(dy)<hh+200)L.push([dy,()=>f(p.x+dx,(p.y+dy)*Q,o)])};
 for(const n of S.n)if(n.a>0)push(n,(a,b)=>{el(a,b,16,7,'#0003');
  const m=map[Math.floor(n.y/T)*N+Math.floor(n.x/T)];if(n.k=='wood'&&m==5){rc(a-4,b-34,8,34,'#3f7a45');rc(a-14,b-26,28,6,'#3f7a45')}
  else if(n.k=='wood'){rc(a-4,b-18,8,18,'#6b4a2b');tri(a,b-12,20,32,'#2f5d34');tri(a,b-28,15,26,m==6?'#e6ecef':'#3b7340')}
  else if(n.k=='stone'){el(a,b-8,15,12,'#8b8f93');el(a-5,b-12,7,5,'#aeb2b5')}
  else{el(a,b-9,14,11,'#3f6e2f');[-6,2,7].forEach((d,i)=>el(a+d,b-9-i*3,3,3,'#c0334d'))}});
 push(S.home,(a,b)=>{const T=S.tier;if(!T)tri(a,b,28,38,'#c9b183');else house(a,b,24+T*9,24+T*8,T>2?'#9a9a94':'#a9784b',S.col);
  if(T>3){house(a-90,b,22,40,'#9a9a94',S.col);house(a+90,b,22,40,'#9a9a94',S.col)}});
 for(const q of S.b)push(q,(a,b)=>{if(q.k=='farm'){for(let i=0;i<5;i++)rc(a-35,b-22+i*9,70,5,'#d8b04a')}
  else if(q.k=='hut')house(a,b,20,22,'#a9784b','#7a5a32');
  else if(q.k=='barracks'){house(a,b,36,32,'#8b8f93','#5b2630')}
  else{house(a,b,24,20,'#8a6238','#4f6b3a');if(q.k=='lumber')rc(a+28,b-8,24,8,'#6b4a2b');else el(a+36,b-7,12,9,'#8b8f93')}});
 push(KEEP,(a,b)=>{const c=S.won?S.col:'#4b3b78';rc(a-90,b-70,180,70,'#9a9a94');for(const d of[-90,60]){rc(a+d,b-125,30,125,'#83878a');tri(a+d+15,b-125,22,34,c)}rc(a-18,b-36,36,36,'#3a2a1d');
  if(!S.won){rc(a-60,b-150,120,8,'#300');rc(a-60,b-150,S.keep/(5*S.cfg.diff),8,'#e44')}});
 for(const v of S.v)push(v,(a,b)=>{man(a,b,v.job=='soldier'?S.col:'#8d7b5a');if(v.job=='soldier')rc(a+9,b-30,3,22,'#ddd');if(v.load)el(a+9,b-14,6,6,'#c99b45')});
 for(const e of S.e)push(e,(a,b)=>{if(e.k=='wolf'){el(a,b-8,15,8,'#5c5c63');tri(a+12,b-10,7,14,'#44444a')}else{man(a,b,'#4b3b78');rc(a+9,b-30,3,22,'#ddd')}});
 push(S.p,(a,b)=>{man(a,b,S.col,S.skin);el(a,b-34,8,5,S.hair);tri(a,b-35,8,9,'#e8c14e');x.fillStyle='#fff';x.textAlign='center';x.fillText(S.name,a,b-50);rc(a-15,b+7,30,4,'#300');rc(a-15,b+7,S.p.hp*.3,4,'#6d6')});
 L.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());x.restore()}
function hud(){$('res').textContent=`Wood ${S.wood}  Stone ${S.stone}  Food ${S.food}  People ${S.v.length} (${free().length} idle)`;
 $('goal').textContent=S.won?'You rule the old kingdom.':`${TIER[S.tier][0]} of ${S.name}. Old kingdom: ${D(S.p,KEEP)<300?'attack!':(wr(KEEP.y-S.p.y)<0?'north':'south')+(wr(KEEP.x-S.p.x)<0?'west':'east')+', '+Math.round(D(S.p,KEEP)/T)+' tiles'}`}
let last=0,sv=0;
function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(on){if($('menu').hidden&&$('map').hidden)update(dt);draw();hud();if((sv+=dt)>3){sv=0;save()}}requestAnimationFrame(loop)}
const save=()=>{try{localStorage.exile2=JSON.stringify(S)}catch(e){}};
let old;try{old=JSON.parse(localStorage.exile2)}catch(e){}
$('cont').hidden=!old;
function begin(s){S=s;gen(s.cfg);KEEP=s.keepAt;t=0;S.n.forEach(n=>n.back=0);on=true;$('start').hidden=true;$('army').hidden=!S.v.some(v=>v.job=='soldier');say('Walk up to trees, rocks and bushes to gather.')}
$('new').onclick=()=>begin(fresh());$('cont').onclick=()=>begin(old);
$('bb').onclick=()=>{menu();$('menu').hidden=false};
$('army').onclick=e=>{S.army=!S.army;e.target.textContent='Army: '+(S.army?'follow':'guard home')};
$('zi').onclick=()=>zoom=Math.min(1.8,zoom*1.25);$('zo').onclick=()=>zoom=Math.max(.35,zoom/1.25);
const st=$('stick'),kn=st.firstChild;
function move(e){const r=st.getBoundingClientRect();let a=(e.clientX-r.left-60)/45,b=(e.clientY-r.top-60)/45,m=Math.max(1,Math.hypot(a,b));jx=a/m;jy=b/m;kn.style.transform=`translate(${jx*35}px,${jy*35}px)`}
st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);move(e)};st.onpointermove=e=>{if(st.hasPointerCapture(e.pointerId))move(e)};
st.onpointerup=st.onpointercancel=()=>{jx=jy=0;kn.style.transform=''};
function size(){cv.width=innerWidth;cv.height=innerHeight}onresize=size;size();
let prompt_;addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt_=e});
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('install').hidden=true;
$('install').onclick=()=>{if(prompt_){prompt_.prompt();prompt_=null}else say('iPhone: Share, then Add to Home Screen. Android: browser menu, then Install app.')};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
requestAnimationFrame(loop);
$('mb').onclick=()=>{if(!on)return;const m=$('map');m.width=m.height=N;const g=m.getContext('2d');
 for(let i=0;i<N*N;i++){g.fillStyle=COL[map[i]];g.fillRect(i%N,i/N|0,1,1)}
 for(const[o,c]of[[KEEP,'#a0f'],[S.home,'#fc0'],[S.p,'#f22']]){g.fillStyle=c;g.fillRect(o.x/T-2,o.y/T-2,5,5)}m.hidden=false};
$('map').onclick=e=>e.target.hidden=true;
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>document.querySelectorAll('[data-p]').forEach(s=>s.hidden=s.dataset.p!=b.dataset.t));
