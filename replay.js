/* instant replay graphics: a sting, the frame around the delayed picture, and the sting back to live */
(()=>{

let x;const W=1280,H=720;
const clamp=v=>Math.max(0,Math.min(1,v)),eo=v=>1-Math.pow(1-clamp(v),4),eio=v=>{v=clamp(v);return v<.5?8*v*v*v*v:1-Math.pow(-2*v+2,4)/2},lerp=(a,b,t)=>a+(b-a)*t;
const lg=(x0,y0,x1,y1,st)=>{const g=x.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>g.addColorStop(Array.isArray(c)?c[0]:i/(st.length-1),Array.isArray(c)?c[1]:c));return g};
const glow=(cx,cy,r,col,a=1)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');x.globalAlpha=a;x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r);x.globalAlpha=1};
const poly=(p,f,st,lw=2)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();if(f){x.fillStyle=f;x.fill()}if(st){x.strokeStyle=st;x.lineWidth=lw;x.stroke()}};
const slant=(X,Y,w,h,f,st,lw,k=.28)=>poly([[X+h*k,Y],[X+w+h*k,Y],[X+w,Y+h],[X,Y+h]],f,st,lw);
const GOLD=['#fff6cf','#f5cf6a','#a8721b','#ffe9a3','#8a5a10'];
function txt(t,X,Y,size,fill,{font='Anton',w='',sp=0,al='left',mw}={}){if(/[\u0980-\u09FF]/.test(t))sp=0;x.font=`${w} ${size}px ${font}`;x.letterSpacing=sp+'px';x.textAlign=al;x.textBaseline='middle';x.fillStyle=fill;x.fillText(t,X,Y,mw);const m=x.measureText(t).width;x.letterSpacing='0px';return m}
function ball(cx,cy,r,a){
  x.save();x.translate(cx,cy);x.rotate(a);const g=x.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r);g.addColorStop(0,'#ff7b6b');g.addColorStop(.45,'#c4101d');g.addColorStop(1,'#3d0006');
  x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();x.clip();
  for(const d of[-.11,.11]){x.strokeStyle='#f3dfb0';x.lineWidth=r*.035;x.setLineDash([r*.07,r*.06]);x.beginPath();x.ellipse(d*r,0,r*.34,r*1.02,0,0,7);x.stroke()}
  x.setLineDash([]);x.restore();
}
/* transition: black and metal blades close, the ball strikes through, the title lands */
function sting(u,title,over,c,c2){
  const cl=eio(u/.42),op=eio((u-1.35)/.45);if(u<0||u>1.8)return;
  x.save();
  for(const [side,dir] of[[0,-1],[1,1]]){
    const off=dir*((1-cl)*1150+op*1150);x.save();x.translate(off,0);
    const p=side?[[820,-10],[1300,-10],[1300,730],[450,730]]:[[-20,-10],[830,-10],[460,730],[-20,730]];
    x.shadowColor='#000';x.shadowBlur=50;poly(p,lg(0,0,W,H,['#05070f','#111a33','#05070f']));x.shadowBlur=0;
    x.save();x.clip();x.globalAlpha=.09;x.strokeStyle='#fff';x.lineWidth=2;for(let i=-40;i<90;i++){x.beginPath();x.moveTo(i*26,730);x.lineTo(i*26+370,-10);x.stroke()}x.globalAlpha=1;
    x.globalCompositeOperation='lighter';glow(640,360,620,c,.33);x.restore();
    const e=side?[[820,-10],[450,730]]:[[830,-10],[460,730]];
    for(const [d,w,f] of[[0,14,lg(0,0,0,H,GOLD)],[dir*30,6,c],[dir*48,2,c2]]){x.strokeStyle=f;x.lineWidth=w;x.beginPath();x.moveTo(e[0][0]+d,e[0][1]);x.lineTo(e[1][0]+d,e[1][1]);x.stroke()}
    x.restore();
  }
  const a=eo((u-.38)/.4)*(1-op);
  if(a>0){
    x.globalAlpha=a;x.globalCompositeOperation='lighter';glow(640,360,520,c,.55);
    x.save();x.translate(640,360);x.rotate(u*.25);for(let i=0;i<18;i++){x.rotate(Math.PI/9);x.globalAlpha=a*.07;poly([[0,0],[900,-28],[900,28]],c2)}x.restore();x.globalCompositeOperation='source-over';x.globalAlpha=a;
    const k=lerp(1.9,1,eo((u-.38)/.35));x.translate(640,372);x.scale(k,k);x.transform(1,0,-.16,1,0,0);
    x.shadowColor='#000';x.shadowBlur=30;x.shadowOffsetY=14;
    for(let d=11;d>0;d--)txt(title,d*.8,d,188,d>8?'#2a1900':'#7a5212',{al:'center',sp:8});x.shadowColor='transparent';
    txt(title,0,0,188,lg(0,-90,0,90,[[0,'#ffffff'],[.42,'#ffe9a8'],[.5,'#b07d1f'],[.62,'#ffdb7a'],[1,'#fff6d5']]),{al:'center',sp:8});
    x.save();x.globalCompositeOperation='source-atop';x.restore();
    x.strokeStyle='#fff8';x.lineWidth=1.5;x.textAlign='center';x.letterSpacing='8px';x.strokeText(title,0,0);x.letterSpacing='0px';
    slant(-205,-168,390,50,lg(0,-168,0,-118,[c,c2==='#fff'?c:c]),lg(0,-168,0,-118,GOLD),3);txt(over,6,-142,27,'#fff',{font:'Montserrat',w:'900',al:'center',sp:14});
    x.fillStyle=lg(-330,0,330,0,['transparent','#ffe08a','transparent']);x.fillRect(-340,118,680,5);
    x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.shadowOffsetY=0;
    const sx=lerp(-200,1500,clamp((u-.75)/.45));x.globalCompositeOperation='lighter';x.globalAlpha=a*.5;poly([[sx+90,240],[sx+140,240],[sx+60,480],[sx+10,480]],lg(sx,0,sx+140,0,['transparent','#fff','transparent']));x.globalCompositeOperation='source-over';x.globalAlpha=1;
  }
  const b=clamp((u-.1)/.55);
  if(b>0&&b<1){const q=v=>[lerp(-160,1460,v),lerp(700,40,v)+Math.sin(v*3.14)*-70];
    x.globalCompositeOperation='lighter';for(let i=40;i>0;i--){const [a1,b1]=q(Math.max(0,b-i*.009));glow(a1,b1,62-i,i<14?'#ffd36a':c,.5*(1-i/42))}x.globalCompositeOperation='source-over';
    const [bx,by]=q(b);ball(bx,by,58,u*19);
  }
  const f=1-Math.abs(u-.42)/.14;if(f>0){x.globalCompositeOperation='lighter';x.globalAlpha=f*.8;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';x.globalAlpha=1}
  x.restore();
}
function frame(u,K){
  const a=eo(u/.5),{c,c2,num,word,name,sub,stats,dur}=K;
  /* gold corner brackets */
  x.lineCap='butt';for(const [X,Y,dx,dy] of[[30,30,1,1],[1250,30,-1,1],[30,690,1,-1],[1250,690,-1,-1]]){x.strokeStyle=lg(X,Y,X+dx*90,Y+dy*90,GOLD);x.lineWidth=5;x.beginPath();x.moveTo(X+dx*90*a,Y);x.lineTo(X,Y);x.lineTo(X,Y+dy*60*a);x.stroke()}
  x.save();x.translate((1-a)*-360,0);x.shadowColor='#000b';x.shadowBlur=24;x.shadowOffsetY=10;
  slant(56,56,330,60,lg(0,56,0,116,['#1b2444','#070b18']));x.shadowColor='transparent';
  slant(56,56,72,60,lg(0,56,0,116,[c,c2]));slant(56,56,330,60,null,lg(56,56,380,116,GOLD),2.5);
  x.fillStyle='#fff';x.globalAlpha=.55+.45*Math.cos(u*7);x.beginPath();x.arc(100,86,11,0,7);x.fill();x.globalAlpha=1;
  txt('INSTANT',152,73,13,'#f5cf6a',{font:'Montserrat',w:'900',sp:7});txt('REPLAY',150,97,32,'#fff',{sp:7});x.restore();
  /* lower third */
  const b=eo((u-.25)/.6),Y=568;x.save();x.translate(0,(1-b)*240);
  x.shadowColor='#000c';x.shadowBlur=40;x.shadowOffsetY=18;slant(250,Y,830,104,lg(0,Y,0,Y+104,['#1c2749f2','#060915f8']));x.shadowColor='transparent';
  slant(250,Y,830,104,null,lg(250,Y,1100,Y+104,GOLD),3);
  x.save();slant(250,Y,830,104,null);x.clip();x.globalCompositeOperation='lighter';glow(300,Y+52,300,c,.45);const sx=lerp(100,1400,clamp((u-1)/.8));poly([[sx+60,Y],[sx+130,Y],[sx+100,Y+104],[sx+30,Y+104]],'#ffffff22');x.restore();
  slant(286,Y-34,190,34,lg(0,Y-34,0,Y,['#fff0b8','#d6a53f']));txt(word,388,Y-16,20,'#1b1204',{font:'Montserrat',w:'900',al:'center',sp:6});
  txt(name,362,Y+42,52,'#fff',{sp:3,mw:310});txt(sub,364,Y+82,17,'#a9bbe6',{font:'Montserrat',w:'700',sp:3,mw:310});
  stats.forEach(([v,l],i)=>{const X=690+i*132;x.fillStyle=lg(0,Y+16,0,Y+90,['transparent','#f5cf6a','transparent']);x.fillRect(X-10,Y+18,2,68);txt(v,X+56,Y+42,46,i?'#fff':lg(0,Y+18,0,Y+66,GOLD),{al:'center'});txt(l,X+56,Y+82,13,'#8da0cf',{font:'Montserrat',w:'900',al:'center',sp:3})});
  /* medallion */
  const hex=r=>Array.from({length:6},(_,i)=>[250+r*Math.cos(Math.PI/3*i-Math.PI/2),Y+40+r*Math.sin(Math.PI/3*i-Math.PI/2)]);
  x.globalCompositeOperation='lighter';glow(250,Y+40,170,c,.6);x.globalCompositeOperation='source-over';
  x.shadowColor='#000b';x.shadowBlur=26;poly(hex(96),lg(154,Y-56,346,Y+136,GOLD));x.shadowColor='transparent';poly(hex(84),lg(0,Y-44,0,Y+124,[c,c2,'#05070f']));poly(hex(74),null,'#ffffff44',1.5);
  txt(num,250,Y+46,num.length>1?70:116,'#fff',{al:'center'});
  x.restore();
  x.fillStyle='#ffffff22';x.fillRect(56,686,1168,4);x.fillStyle=lg(56,0,1224,0,[c2,c,'#fff']);x.fillRect(56,686,1168*clamp(u/dur),4);
}
function live(a){x.globalAlpha=a;slant(1070,56,140,48,lg(0,56,0,104,['#ff3b47','#a30012']),lg(1070,56,1220,104,GOLD),2);x.fillStyle='#fff';x.beginPath();x.arc(1105,80,7,0,7);x.fill();txt('LIVE',1124,81,26,'#fff',{sp:4});x.globalAlpha=1}
const COL={'4':['#1683ff','#06235f','4','FOUR'],'6':['#e89b00','#4b2700','6','SIX'],out:['#e5142c','#4a0410','W','WICKET']};
/* ev comes from the scoring page: {k,n,r,b,how} */
function card(ev,team){
  const [c,c2,num,word]=COL[ev.k],r=+ev.r||0,b=+ev.b||0;
  return {c,c2,num,word,name:String(ev.n||'').toUpperCase(),sub:String(ev.k==='out'?ev.how||'':team||'').toUpperCase(),
    stats:ev.r===undefined?[]:[[String(r),'RUNS'],[String(b),'BALLS'],[b?String(Math.round(r*100/b)):'0','S / RATE']],dur:4.6};
}
/* t is seconds from the start; the delayed picture belongs on screen between .5 and 6.1 */
function draw(ctx,t,K){
  x=ctx;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
  if(t>=.5&&t<6.1)frame(t-1.4,K);
  sting(t,'REPLAY','INSTANT',K.c,K.c2);sting(t-5.65,'LIVE','BACK TO',K.c,K.c2);
}
window.Replay={draw,card,END:7.5,IN:.5,OUT:6.1};
})();
