import {inputs,step,view,check} from './controller.js';

const $ = selector => document.querySelector(selector);
const angle = $('#angle');
const articles = [...document.querySelectorAll('article')];
const buttons = [...document.querySelectorAll('[data-input]')];
let key = 'w', frame;
const tau = 2*Math.PI;

function draw(canvas,yaw,delta,t) {
  const g = canvas.getContext('2d');
  g.setTransform(2,0,0,2,0,0);
  function line(points, color, width=1, fill=false) {
    g.beginPath();
    points.forEach(([x,y],i)=>i ? g.lineTo(x,y):g.moveTo(x,y));
    if(fill){g.fillStyle=color;g.fill()}
    else{g.strokeStyle=color;g.lineWidth=width;g.stroke()}
  }
  function oval(x,y,rx,ry,color){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);g.fillStyle=color;g.fill();
  }
  function box(x,y,w,h,r,color){
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill();
  }
  const sky=g.createLinearGradient(0,0,0,120);
  sky.addColorStop(0,'#091528');sky.addColorStop(.65,'#225175');sky.addColorStop(1,'#ffba8c');
  box(0,0,550,290,0,sky);
  const sweep = yaw/360;
  for(let i=0;i<100;i++){
    const x=(i*181.13+550*(1-sweep))%550;
    oval(x,(i*i*2.71)%80,i%5?.55:1,.75,'#c5efffbb');
  }
  const moon = (770-550*sweep+550)%550;
  g.shadowColor='#ffbe93';g.shadowBlur=36;
  for(const offset of [-550,0,550]) oval(moon+offset,65,28,28,'#ffdda9');g.shadowBlur=0;
  for(let i=0;i<3;i++) {
    const peaks=[];
    for(let x=-5;x<=560;x+=5){
      const a=(x/550+sweep)*tau;
      peaks.push([x,83+13*i+Math.sin(4*a+i)*10+Math.cos(a*9+i)*6+Math.sin(a*29+i)*3]);
    }
    line([...peaks,[560,140],[-5,140]],['#586387','#314964','#12283c'][i],1,true);
  }
  const floor=g.createLinearGradient(0,105,0,290);
  floor.addColorStop(0,'#263e54');floor.addColorStop(1,'#08131e');
  box(0,110,550,180,0,floor);
  // Orthographic projection of a rotating, tiled research platform.
  const project=([x,y])=>[275+118*x,190-62*y];
  const world=(x,y)=>project(view([x,y],yaw));
  for(let i=-9;i<=9;i++){
    const k=i*.5;
    for(const points of [[world(k,-5),world(k,5)],[world(-5,k),world(5,k)]]){
      g.save();g.beginPath();g.rect(0,110,550,180);g.clip();
      line(points,i%2?'#47698470':'#6a96ab88',1);g.restore();
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const x=275+s*(178+i*24), y=114+i*5;
      box(x-6,y-21,12,21,2,'#0e1c29');box(x-4,y-19,8,3,1,'#96edff');
      box(x-2,y-12,4,12,0,'#223e50');
    }
    line([[275+s*145,110],[275+s*282,269]],'#5a859d',4);
    line([[275+s*145,110],[275+s*282,269]],'#baf7ff',1);
  }
  oval(275,190,154,81,'#0a172677');
  for(const r of [1.29,1.25,.21]){
    g.beginPath();g.ellipse(275,190,118*r,62*r,0,0,tau);
    g.strokeStyle='#85a8bb99';g.lineWidth=r===1.25?2:1;g.stroke();
  }
  for(let i=0;i<36;i++){
    const a=i*tau/36;
    line([1.25,i%3?1.2:1.15].map(r=>world(Math.sin(a)*r,Math.cos(a)*r)),'#86a5b7',2);
  }
  const origin=project([0,0]), target=project(inputs[key]);
  const [dx,dz]=view(delta,yaw);
  const [x,y]=project([dx*t,dz*t]);
  // Show the target independently even where the two paths coincide.
  g.setLineDash([6,5]);line([origin,target],'#72fbff',2.5);g.setLineDash([]);
  oval(...target,19,10,'#62ffff');
  oval(...target,16,8,'#164553');
  oval(...target,8,4,'#7fffff');
  line([origin,[x,y]],'#ffaf44',4);
  oval(...origin,7,4,'#ffe0a4');
  // World compass
  const [nx,nz]=view([0,1],yaw);
  g.save();g.translate(386,44);
  oval(0,0,23,23,'#08131ec7');
  g.rotate(Math.atan2(nx,nz));line([[-6,7],[0,-12],[6,7],[0,4]],'#eefbff',1,true);
  g.restore();
  g.font='bold 11px monospace';g.textAlign='center';g.fillStyle='#fff';
  g.fillText('N',386+nx*30,48-nz*30);
  // Survey robot, with alternating foot contact during the step.
  const stride=Math.sin(6*Math.PI*t);
  oval(x+5,y+1,21,7,'#020913aa');
  g.save();g.translate(x,y);
  for(const s of [-1,1]){
    box(s*8-5,-15+s*stride*3,10,15,3,'#101923');
    box(s*8-4,-8+s*stride*3,8,5,2,'#a7c6ce');
    box(s*16-4,-29-s*stride*5,8,16,4,'#ed8029');
    box(s*16-4,-20-s*stride*5,8,8,3,'#243042');
  }
  g.translate(0,-Math.abs(stride)*2);
  box(-13,-32,26,23,6,'#101f2f');box(-12,-31,24,19,5,'#f18a34');
  box(-8,-27,16,13,2,'#944224');box(-6,-25,12,8,2,'#ffc457');
  box(8,-51,2,10,1,'#cbdbe5');oval(9,-51,2,2,'#7afffb');
  box(-17,-46,34,21,9,'#112435');box(-16,-47,32,19,8,'#f5f4df');
  box(-14,-41,28,12,5,'#617684');
  box(-12+dx*3,-41+dz*2,24,10,4,'#0b2131');
  for(const s of [-1,1])box(s*5+dx*4-1.5,-39+dz*2,3,5,1,'#7cffff');
  g.restore();
}

function run(animate=true) {
  cancelAnimationFrame(frame);
  const yaw=Number(angle.value);
  $('#degrees').textContent=yaw+'°';
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.input===key)));
  const deltas=[step(key,yaw,false),step(key,yaw,true)];
  const results=deltas.map(d=>check(d,yaw,key));
  const degrees=Math.min(yaw,360-yaw);
  $('#verdict').textContent=key.toUpperCase()+' · '+(degrees ? 'Original off by '+degrees+'°' : 'Both directions agree');
  function result(label,pass) {
    return '<div>'+label+'<b class="'+(pass?'':'bad')+'">'+(pass?'✓ Pass':'× Fail')+'</b></div>';
  }
  articles.forEach((a,i)=>{
    const r=results[i];
    a.querySelector('.tests').innerHTML=result('Moved',r.moved)+result('Matches input',r.matches);
  });
  $('#metrics').textContent='Direction agreement\n'+results.map((r,i)=>(i?'Camera':'World ')+'   '+Number(r.alignment.toFixed(4))).join('\n');
  const start=performance.now();
  const motion=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paint(now){
    const t=motion ? Math.min(1,Math.max(0,(now-start)/850)) : 1;
    articles.forEach((a,i)=>draw(a.querySelector('canvas'),yaw,deltas[i],t));
    if(t<1) frame=requestAnimationFrame(paint);
  }
  paint(start);
}
angle.oninput=()=>run(false);
buttons.forEach(b=>b.onclick=()=>{key=b.dataset.input;run()});
$('#replay').onclick=()=>run();
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||!Object.hasOwn(inputs,e.key.toLowerCase()))return;
  key=e.key.toLowerCase();run();
});
run(false);
