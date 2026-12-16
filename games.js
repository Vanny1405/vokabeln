/* Vier Minispiele als Belohnung. Alle zeichnen auf eine Fläche von 360 × 400 Einheiten, Grafik ist selbst gezeichnet.
   MiniGames.list  = [{id, name, info}]
   MiniGames.engine(canvas, {onTick(sek), onOver(punkte), words()}) → {load(id), start, pause, resume, stop, tap, dir, point, score, info, running}
   onTick läuft nur, während wirklich gespielt wird. Zeitlimit und Zockzeit regelt index.html.
   Neues Spiel: Funktion mit {reset, step(dt) → true wenn verloren, draw, score, tap?, dir?, point?, info?} schreiben und in DEFS eintragen. */
const MiniGames=(()=>{
 const W=360,H=400;let ctx=null,words=()=>[];
 const rnd=n=>Math.random()*n|0;
 function star(x,y,r){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}ctx.closePath();ctx.fill()}
 function pencil(x,w,h,c){
  const GY=346,top=GY-h;ctx.fillStyle=c;ctx.fillRect(x,top+12,w,h-12);
  ctx.fillStyle='rgba(255,255,255,.3)';ctx.fillRect(x+w*.35,top+12,w*.25,h-12);
  ctx.fillStyle='#f3d3a2';ctx.beginPath();ctx.moveTo(x,top+12);ctx.lineTo(x+w/2,top);ctx.lineTo(x+w,top+12);ctx.fill();
  ctx.fillStyle='#22284a';ctx.beginPath();ctx.moveTo(x+w*.33,top+4);ctx.lineTo(x+w/2,top);ctx.lineTo(x+w*.67,top+4);ctx.fill();
 }
 function paper(off=0,h=H){
  ctx.fillStyle='#f7f9ff';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#d5def8';ctx.lineWidth=1;ctx.beginPath();
  for(let x=-off;x<W;x+=24){ctx.moveTo(x,0);ctx.lineTo(x,h)}
  for(let y=22;y<h;y+=24){ctx.moveTo(0,y);ctx.lineTo(W,y)}ctx.stroke();
 }
 function eraser(x,y,s,h){
  ctx.fillStyle='#ff8fa3';ctx.fillRect(x,y,s,h);ctx.fillStyle='#2347d6';ctx.fillRect(x,y+h*.6,s,h*.4);
  const k=s/30;
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+14*k,y+9*k,4.5*k,0,7);ctx.arc(x+25*k,y+9*k,4.5*k,0,7);ctx.fill();
  ctx.fillStyle='#121530';ctx.beginPath();ctx.arc(x+15.5*k,y+9*k,2.2*k,0,7);ctx.arc(x+26.5*k,y+9*k,2.2*k,0,7);ctx.fill();
 }

 /* ---------- 1 Radiergummi-Lauf ---------- */
 function runner(){
  const GY=346,PX=56,PS=30,GRAV=1900;let p,obs,stars,speed,dist,bonus,nextObs,t,dust;
 function reset(){p={y:0,v:0,jumps:0,sq:0};obs=[];stars=[];dust=[];speed=190;dist=0;bonus=0;nextObs=420;t=0}
 const score=()=>Math.floor(dist/10)+bonus*10;
 function jump(){
  if(p.jumps>=2)return;
  p.v=p.jumps?560:640;p.jumps++;p.sq=.15;
  for(let i=0;i<5;i++)dust.push({x:PX+Math.random()*PS,y:GY-p.y,vx:-40-Math.random()*60,vy:-20-Math.random()*50,l:.4});
 }
 function spawn(){
  const r=Math.random(),x=W+30;let o;
  if(dist>2500&&r<.22)o={k:'plane',x,w:34,h:16,y:78+Math.random()*14};
  else if(r<.5)o={k:'blot',x,w:38,h:16,y:0};
  else if(r<.85||dist<1200)o={k:'pencil',x,w:16,h:34+Math.random()*12,y:0};
  else o={k:'pencils',x,w:34,h:38,y:0};
  obs.push(o);
  const gap=speed*(.95+Math.random()*.75);
  if(Math.random()<.6)for(let i=0;i<3;i++)stars.push({x:x+gap*.5+(i-1)*26,y:o.k==='plane'?22:58+(i===1?14:0)});
  nextObs=gap;
 }
 function step(dt){
  t+=dt;speed=Math.min(370,190+t*2.6);
  const dx=speed*dt;dist+=dx;nextObs-=dx;if(nextObs<=0)spawn();
  if(p.y>0||p.v>0){p.v-=GRAV*dt;p.y+=p.v*dt;if(p.y<=0){p.y=0;p.v=0;p.jumps=0;p.sq=.12}}
  p.sq=Math.max(0,p.sq-dt);
  for(const o of obs)o.x-=dx*(o.k==='plane'?1.15:1);
  for(const s of stars)s.x-=dx;
  for(const d of dust){d.x+=d.vx*dt;d.y+=d.vy*dt;d.l-=dt}
  obs=obs.filter(o=>o.x>-60);dust=dust.filter(d=>d.l>0);
  stars=stars.filter(s=>{if(Math.abs(s.x-PX-PS/2)<24&&Math.abs(s.y-p.y-PS/2)<26){bonus++;return false}return s.x>-20});
  const m=5; /* etwas Nachsicht beim Zusammenstoß */
  return obs.some(o=>o.x+m<PX+PS&&o.x+o.w-m>PX&&p.y<o.y+o.h-m&&p.y+PS>o.y+m);
 }
 function draw(){
  paper((dist*.35)%24,GY);
  /* Lineal als Boden */
  ctx.fillStyle='#ffc83d';ctx.fillRect(0,GY,W,H-GY);
  ctx.strokeStyle='#8a5a00';ctx.lineWidth=1.5;ctx.beginPath();
  const first=Math.floor(dist/12);
  for(let i=0;i<=W/12+1;i++){const n=first+i,x=n*12-dist;ctx.moveTo(x,GY);ctx.lineTo(x,GY+(n%5?9:17))}ctx.stroke();
  ctx.fillStyle='#8a5a00';ctx.font='700 12px Nunito,sans-serif';ctx.textAlign='center';
  for(let i=0;i<=W/12+1;i++){const n=first+i;if(n%5===0)ctx.fillText(n/5,n*12-dist,GY+32)}
  ctx.fillStyle='#f0a500';for(const s of stars)star(s.x,GY-s.y,9);
  for(const o of obs){
   if(o.k==='pencil')pencil(o.x,o.w,o.h,'#1f9d55');
   else if(o.k==='pencils'){pencil(o.x,16,o.h,'#e63946');pencil(o.x+18,16,o.h-8,'#2347d6')}
   else if(o.k==='blot'){ctx.fillStyle='#2347d6';ctx.beginPath();ctx.ellipse(o.x+19,GY-2,19,7,0,Math.PI,0);ctx.ellipse(o.x+18,GY-6,11,10,0,Math.PI,0);ctx.fill()}
   else{const y=GY-o.y-o.h;ctx.fillStyle='#8fa2e8';ctx.beginPath();ctx.moveTo(o.x,y+9);ctx.lineTo(o.x+34,y);ctx.lineTo(o.x+26,y+16);ctx.fill();ctx.fillStyle='#4a5fb8';ctx.beginPath();ctx.moveTo(o.x,y+9);ctx.lineTo(o.x+34,y);ctx.lineTo(o.x+14,y+16);ctx.fill()}
  }
  ctx.fillStyle='#b9c4ea';for(const d of dust)ctx.fillRect(d.x,d.y,3,3);
  /* Radiergummi */
  const sq=p.sq>0?4:0,x=PX,y=GY-p.y-PS+sq,h=PS-sq;
  eraser(x,y,PS,h);
  if(p.y===0&&t>0){ctx.strokeStyle='#121530';ctx.lineWidth=3;const s=Math.sin(t*22)*5;ctx.beginPath();ctx.moveTo(x+9,y+h-2);ctx.lineTo(x+9+s,GY);ctx.moveTo(x+21,y+h-2);ctx.lineTo(x+21-s,GY);ctx.stroke()}
 }
  return{reset,step,draw,score,tap:jump};
 }

 /* ---------- 2 Bücherwurm: Buchstaben in der richtigen Reihenfolge fressen ---------- */
 function worm(){
  const N=15,M=16,CW=W/N,CH=H/M;let b,d,q,acc,pts,word,li,food,grow,done,clock;
  function newWord(){const ws=words();word=ws.length?ws[rnd(ws.length)]:{en:'book',de:'das Buch'};li=0}
  function place(){do{food={x:rnd(N),y:rnd(M)}}while(b.some(s=>s.x===food.x&&s.y===food.y))}
  function reset(){b=[{x:6,y:8},{x:5,y:8},{x:4,y:8}];d=[1,0];q=[];acc=0;pts=0;grow=0;done='';clock=0;newWord();place()}
  function dir(x,y){const l=q.length?q[q.length-1]:d;if(q.length<3&&(x!==l[0]||y!==l[1])&&(x!==-l[0]||y!==-l[1]))q.push([x,y])}
  function step(dt){
   clock+=dt;acc+=dt*Math.min(9,5+pts/150);if(acc<1)return false;acc-=1;
   if(q.length)d=q.shift();
   const h={x:(b[0].x+d[0]+N)%N,y:(b[0].y+d[1]+M)%M};
   if(grow>0)grow--;else b.pop();
   if(b.some(s=>s.x===h.x&&s.y===h.y))return true;
   b.unshift(h);
   if(h.x===food.x&&h.y===food.y){
    pts+=10;grow++;li++;
    if(li>=word.en.length){pts+=30;done=word.en+' = '+word.de;clock=0;newWord()}
    place();
   }
   return false;
  }
  function draw(){
   paper();
   ctx.fillStyle='#ffc83d';ctx.beginPath();ctx.arc((food.x+.5)*CW,(food.y+.5)*CH,14,0,7);ctx.fill();
   ctx.fillStyle='#3a2a00';ctx.textAlign='center';ctx.font='800 19px Nunito,sans-serif';ctx.fillText(word.en[li],(food.x+.5)*CW,(food.y+.5)*CH+6);
   for(let i=b.length-1;i>=0;i--){ctx.fillStyle=i?(i%2?'#1f9d55':'#37b96d'):'#157a40';ctx.beginPath();ctx.arc((b[i].x+.5)*CW,(b[i].y+.5)*CH,i?11:13,0,7);ctx.fill()}
   /* Lesebrille */
   const x=(b[0].x+.5)*CW,y=(b[0].y+.5)*CH;ctx.fillStyle='#fff';ctx.strokeStyle='#121530';ctx.lineWidth=1.5;
   for(const e of[-5,5]){ctx.beginPath();ctx.arc(x+e,y-2,4.5,0,7);ctx.fill();ctx.stroke()}
  }
  return{reset,step,draw,dir,score:()=>pts,info:()=>done&&clock<2.5?'Geschafft: '+done:word.en.slice(0,li)+'_'.repeat(word.en.length-li)+' = '+word.de};
 }

 /* ---------- 3 Klecks-Labyrinth: alle Sterne holen, dann zur Tür ---------- */
 function maze(){
  const N=9,M=10,C=40,D=[[1,0],[0,1],[-1,0],[0,-1]];let open,me,want,blots,stars,door,lives,pts,lv,safe;
  const can=(x,y,d)=>open[y][x][d];
  const link=(x,y,d)=>{open[y][x][d]=1;open[y+D[d][1]][x+D[d][0]][(d+2)%4]=1};
  const inside=(x,y)=>x>=0&&y>=0&&x<N&&y<M;
  function level(){
   open=Array.from({length:M},()=>Array.from({length:N},()=>[0,0,0,0]));
   const seen=new Set(['0,0']),st=[[0,0]];
   while(st.length){
    const[x,y]=st[st.length-1],o=[0,1,2,3].filter(d=>inside(x+D[d][0],y+D[d][1])&&!seen.has((x+D[d][0])+','+(y+D[d][1])));
    if(!o.length){st.pop();continue}
    const d=o[rnd(o.length)];link(x,y,d);const n=[x+D[d][0],y+D[d][1]];seen.add(n+'');st.push(n);
   }
   /* Sackgassen öffnen, damit man ausweichen kann */
   for(let y=0;y<M;y++)for(let x=0;x<N;x++)if(open[y][x].filter(Boolean).length<2){const o=[0,1,2,3].filter(d=>!can(x,y,d)&&inside(x+D[d][0],y+D[d][1]));if(o.length)link(x,y,o[rnd(o.length)])}
   door={x:N-1,y:M-1};stars=[];
   while(stars.length<5){const s={x:rnd(N),y:rnd(M)};if(s.x+s.y>2&&!(s.x===door.x&&s.y===door.y)&&!stars.some(a=>a.x===s.x&&a.y===s.y))stars.push(s)}
   home();
  }
  function home(){
   me={x:0,y:0,d:-1,f:0};want=-1;safe=1.5;
   const at=[[N-1,0],[0,M-1],[N-1,M-1],[4,5]];
   blots=at.slice(0,Math.min(4,1+lv)).map(([x,y])=>({x,y,d:-1,f:0}));
  }
  function reset(){lives=3;pts=0;lv=1;level()}
  const pos=e=>({x:e.x+(e.d<0?0:D[e.d][0]*e.f),y:e.y+(e.d<0?0:D[e.d][1]*e.f)});
  function dir(x,y){want=D.findIndex(a=>a[0]===x&&a[1]===y)}
  function move(e,dist,choose){
   if(e.d<0){e.d=choose(e);e.f=0;if(e.d<0)return}
   e.f+=dist;
   if(e.f>=1){const r=e.f-1;e.x+=D[e.d][0];e.y+=D[e.d][1];e.d=choose(e);e.f=e.d<0?0:r}
  }
  const choosePlayer=e=>want>=0&&can(e.x,e.y,want)?want:e.d>=0&&can(e.x,e.y,e.d)?e.d:-1;
  function chooseBlot(e){
   let o=[0,1,2,3].filter(d=>can(e.x,e.y,d));if(o.length>1&&e.d>=0)o=o.filter(d=>d!==(e.d+2)%4);
   if(Math.random()<.45){const far=d=>Math.abs(e.x+D[d][0]-me.x)+Math.abs(e.y+D[d][1]-me.y);o.sort((a,b)=>far(a)-far(b));return o[0]}
   return o[rnd(o.length)];
  }
  function step(dt){
   safe=Math.max(0,safe-dt);
   if(me.d>=0&&want===(me.d+2)%4){me.x+=D[me.d][0];me.y+=D[me.d][1];me.d=want;me.f=1-me.f}
   move(me,4.2*dt,choosePlayer);
   if(!safe)for(const b of blots)move(b,Math.min(3.4,1.9+lv*.2)*dt,chooseBlot);
   const p=pos(me),near=(q,r)=>Math.hypot(q.x-p.x,q.y-p.y)<r;
   const n=stars.length;stars=stars.filter(s=>!near(s,.4));pts+=(n-stars.length)*10;
   if(!stars.length&&near(door,.4)){pts+=50;lv++;level();return false}
   if(!safe&&blots.some(b=>near(pos(b),.55))){lives--;if(lives<=0)return true;home()}
   return false;
  }
  function draw(){
   paper();
   const go=!stars.length;ctx.fillStyle=go?'#1f9d55':'#c3cbe6';ctx.fillRect(door.x*C+9,door.y*C+6,22,30);
   ctx.fillStyle=go?'#fff':'#f7f9ff';ctx.beginPath();ctx.arc(door.x*C+26,door.y*C+22,2.5,0,7);ctx.fill();
   ctx.strokeStyle='#2347d6';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();
   for(let y=0;y<M;y++)for(let x=0;x<N;x++){
    if(!can(x,y,0)){ctx.moveTo((x+1)*C,y*C);ctx.lineTo((x+1)*C,(y+1)*C)}
    if(!can(x,y,1)){ctx.moveTo(x*C,(y+1)*C);ctx.lineTo((x+1)*C,(y+1)*C)}
   }
   ctx.moveTo(0,0);ctx.lineTo(W,0);ctx.moveTo(0,0);ctx.lineTo(0,H);ctx.stroke();ctx.lineCap='butt';
   ctx.fillStyle='#f0a500';for(const s of stars)star((s.x+.5)*C,(s.y+.5)*C,10);
   for(const b of blots){const q=pos(b),x=(q.x+.5)*C,y=(q.y+.5)*C;ctx.fillStyle='#4b2a8c';ctx.beginPath();for(let i=0;i<=18;i++){const a=i*Math.PI/9,r=i%2?9:14;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.fill()}
   const q=pos(me);ctx.globalAlpha=safe?.6:1;eraser((q.x+.5)*C-11,(q.y+.5)*C-11,22,22);ctx.globalAlpha=1;
  }
  return{reset,step,draw,dir,score:()=>pts,info:()=>`Level ${lv} · ${lives} Leben · `+(stars.length?`${stars.length} Sterne`:'Ab zur Tür!')};
 }

 /* ---------- 4 Murmel-Radierer: Tintenblöcke mit der Murmel wegradieren ---------- */
 function marble(){
  const R=7,PY=370,COL=['#e63946','#d98200','#1f9d55','#2347d6','#4b2a8c'];let px,pw,b,bl,lives,pts,lv,wait;
  function serve(){b={x:px,y:PY-R-1,vx:0,vy:0};wait=.8}
  function level(){bl=[];const rows=Math.min(7,3+lv);for(let r=0;r<rows;r++)for(let c=0;c<8;c++)if(lv<2||(r*3+c*5+lv)%7)bl.push({x:6+c*43.6,y:34+r*22,c:COL[r%5]});serve()}
  function reset(){px=W/2;pw=84;lives=3;pts=0;lv=1;level()}
  function point(x){px=Math.max(pw/2,Math.min(W-pw/2,x))}
  function step(dt){
   if(wait>0){wait-=dt;b.x=px;if(wait<=0){const v=Math.min(400,235+lv*25),a=(Math.random()-.5)*.9;b.vx=Math.sin(a)*v;b.vy=-Math.cos(a)*v}return false}
   b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(b.x<R){b.x=R;b.vx=Math.abs(b.vx)}if(b.x>W-R){b.x=W-R;b.vx=-Math.abs(b.vx)}if(b.y<R){b.y=R;b.vy=Math.abs(b.vy)}
   if(b.vy>0&&b.y+R>PY&&b.y<PY+10&&Math.abs(b.x-px)<pw/2+R){
    const v=Math.min(430,Math.hypot(b.vx,b.vy)+3),a=Math.max(-1,Math.min(1,(b.x-px)/(pw/2)))*1.05;b.vx=Math.sin(a)*v;b.vy=-Math.cos(a)*v;b.y=PY-R;
   }
   for(let i=0;i<bl.length;i++){
    const k=bl[i],dx=b.x-Math.max(k.x,Math.min(k.x+40,b.x)),dy=b.y-Math.max(k.y,Math.min(k.y+18,b.y));
    if(dx*dx+dy*dy<R*R){if(Math.abs(dx)>Math.abs(dy))b.vx=Math.abs(b.vx)*Math.sign(dx);else b.vy=Math.abs(b.vy)*(dy?Math.sign(dy):-Math.sign(b.vy));bl.splice(i,1);pts+=10;break}
   }
   if(!bl.length){pts+=50;lv++;level();return false}
   if(b.y>H+R){lives--;if(lives<=0)return true;serve()}
   return false;
  }
  function draw(){
   paper();
   for(const k of bl){ctx.fillStyle=k.c;ctx.fillRect(k.x,k.y,40,18);ctx.fillStyle='rgba(255,255,255,.28)';ctx.fillRect(k.x,k.y,40,5)}
   ctx.fillStyle='#ffc83d';ctx.fillRect(px-pw/2,PY,pw,14);ctx.strokeStyle='#8a5a00';ctx.lineWidth=1.5;ctx.beginPath();for(let i=1;i<12;i++){ctx.moveTo(px-pw/2+i*pw/12,PY);ctx.lineTo(px-pw/2+i*pw/12,PY+(i%3?5:8))}ctx.stroke();
   ctx.fillStyle='#ff5f7c';ctx.beginPath();ctx.arc(b.x,b.y,R,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(b.x-2,b.y-2,2,0,7);ctx.fill();
  }
  return{reset,step,draw,point,dir:x=>point(px+x*34),score:()=>pts,info:()=>`Level ${lv} · ${lives} Murmeln`};
 }

 const DEFS=[
  {id:'run',name:'Radiergummi-Lauf',info:'Tippen = springen, in der Luft noch einmal tippen = Doppelsprung. Unter Papierfliegern läufst du durch.',make:runner},
  {id:'worm',name:'Bücherwurm',info:'Wischen = Richtung ändern. Friss die Buchstaben und buchstabiere englische Wörter. Beiß dich nicht selbst!',make:worm},
  {id:'maze',name:'Klecks-Labyrinth',info:'Wischen = Richtung ändern. Hol alle Sterne, weich den Tintenklecksen aus und lauf dann zur grünen Tür.',make:maze},
  {id:'ball',name:'Murmel-Radierer',info:'Zieh den Finger nach links und rechts, um das Lineal zu bewegen. Radiere mit der Murmel alle Blöcke weg.',make:marble}
 ];
 function engine(canvas,cb){
  let g=null,run=false,raf=0,lastT=0;if(cb.words)words=cb.words;
  function draw(){
   const dpr=Math.min(2,window.devicePixelRatio||1),pw=Math.round((canvas.clientWidth||W)*dpr),ph=Math.round(pw*H/W);
   if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
   ctx=canvas.getContext('2d');ctx.setTransform(pw/W,0,0,pw/W,0,0);g.draw();
  }
  function frame(now){
   if(!run)return;
   const real=Math.min(.25,Math.max(0,(now-lastT)/1000));lastT=now;
   let left=Math.min(.05,real),hit=false;
   while(left>0&&!hit){const d=Math.min(1/120,left);hit=g.step(d);left-=d}
   draw();cb.onTick(real);
   if(!run)return;
   if(hit){pause();cb.onOver(g.score());return}
   raf=requestAnimationFrame(frame);
  }
  function pause(){run=false;cancelAnimationFrame(raf)}
  function resume(){pause();run=true;lastT=performance.now();raf=requestAnimationFrame(frame)}
  return{
   load(id){pause();g=DEFS.find(d=>d.id===id).make();g.reset();draw()},
   start(){g.reset();resume()},pause,resume,
   tap(){if(run&&g.tap)g.tap()},dir(x,y){if(run&&g.dir)g.dir(x,y)},point(f){if(run&&g.point)g.point(f*W)},
   score:()=>g.score(),info:()=>g.info?g.info():'',get running(){return run}
  };
 }
 return{list:DEFS.map(({id,name,info})=>({id,name,info})),engine};
})();
