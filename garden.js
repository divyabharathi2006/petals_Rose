'use strict';
// Every point is a word sprite on a real procedural 3D surface.
const TAU = Math.PI * 2, TOTAL = 22186, DURATION = 50;
const $ = id => document.getElementById(id);
const canvas = $('scene'), ctx = canvas.getContext('2d', {alpha:false});
const clamp = (n,a=0,b=1) => Math.max(a,Math.min(b,n));
const mix = (a,b,t) => a+(b-a)*t;
const smooth = t => { t=clamp(t); return t*t*(3-2*t); };
const ease = (t,a,b) => smooth((t-a)/(b-a));
let seed=8102026;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const words = [...new Set(CATALOG.map(x=>x.text))];
const novaLatinFonts=[
 'italic 700 42px Georgia, serif',
 '700 40px "Trebuchet MS", "Segoe UI", sans-serif',
 'italic 700 41px "Palatino Linotype", "Book Antiqua", serif',
 '700 39px "Courier New", monospace',
 'italic 700 42px "Times New Roman", serif',
 '700 40px "Verdana", "Noto Sans", sans-serif'
];
const novaTamilFonts=[
 '700 40px "Noto Sans Tamil", "Nirmala UI", sans-serif',
 '700 40px "Latha", "Nirmala UI", sans-serif',
 '700 40px "Vijaya", "Nirmala UI", serif',
 '700 39px "Noto Serif Tamil", "Nirmala UI", serif'
];
let novaNormalSprites=[],novaHeroSprites=[];
const tamilWordRx=/[஀-௿]/;
// Create a bounded sprite set once per flower, not once per moving particle.
function buildTextSprite(word,color,font,hero=false){
 const c=document.createElement('canvas'),q=c.getContext('2d');
 const pad=hero?13:5;
 q.font=font;c.width=Math.ceil(q.measureText(word).width)+pad*2;c.height=56+pad*2;
 q.font=font;q.fillStyle=color;q.textBaseline='middle';q.textAlign='left';
 if(hero){q.shadowColor=color;q.shadowBlur=9;}
 q.fillText(word,pad,c.height/2);
 if(hero){q.shadowBlur=0;q.fillText(word,pad,c.height/2);}
 return c;
}
function prepareNovaSprites(){
 novaNormalSprites=words.map((word,i)=>{
  const fonts=tamilWordRx.test(word)?novaTamilFonts:novaLatinFonts;
  return buildTextSprite(word,palettes[i%3][2],fonts[i%fonts.length]);
 });
 novaHeroSprites=words.map((word,i)=>{
  const fonts=tamilWordRx.test(word)?novaTamilFonts:novaLatinFonts;
  return buildTextSprite(word,palettes[(i+1)%3][3],fonts[(i+1)%fonts.length],true);
 });
}
// Each species has a distinct silhouette, ring layout, curvature and palette.
const FLOWERS = {
 rose:{name:'Rose', rings:[3,4,5,6,8], reach:[.31,.57,.87,1.20,1.57], height:[1.24,1.16,1.00,.86,.71], width:[.33,.49,.67,.83,.94], curl:[.03,.06,.10,.19,.33], colors:['#813054','#bd4477','#eb7ba8','#ffd0e0']},
 lotus:{name:'Lotus',rings:[4,6,8],reach:[.60,1.05,1.50],height:[1.44,1.13,.77],width:[.40,.52,.62],curl:[.0,.12,.30],point:.45,colors:['#903d73','#d775aa','#f5a2cf','#ffe1ee']},
 jasmine:{name:'Jasmine',rings:[5,7],reach:[.84,1.36],height:[.60,.37],width:[.42,.48],curl:[.03,.17],twist:.65,colors:['#6c6887','#b7adcc','#ede5f7','#fffbee']},
 sunflower:{name:'Sunflower',rings:[12,18],reach:[1.11,1.66],height:[.40,.27],width:[.22,.26],curl:[.04,.13],point:.30,center:.49,colors:['#94601b','#dca131','#ffd56b','#fff0a6']},
 daisy:{name:'Daisy',rings:[12,16],reach:[1.02,1.52],height:[.29,.20],width:[.19,.24],curl:[.02,.10],center:.38,colors:['#77778d','#b7bfd3','#e6e9f3','#ffffff']},
 tulip:{name:'Tulip',rings:[3,3],reach:[.65,.84],height:[1.54,1.39],width:[.56,.66],curl:[0,.03],colors:['#922e49','#d75463','#ff8b95','#ffd0c9']},
 lily:{name:'Lily',rings:[3,3],reach:[1.25,1.60],height:[1.22,.90],width:[.42,.52],curl:[.29,.48],point:.5,colors:['#704d9f','#a978dd','#d3a9fa','#f8d9ff']},
 orchid:{name:'Orchid',rings:[3,3],reach:[.94,1.42],height:[.81,.62],width:[.66,.72],curl:[.09,.22],twist:.20,colors:['#783b98','#b15cc8','#ed98ee','#ffe0fa']},
 hibiscus:{name:'Hibiscus',rings:[5],reach:[1.63],height:[.81],width:[.94],curl:[.32],center:.16,colors:['#8b2341','#c63e58','#f76d77','#ffc1ac']},
 marigold:{name:'Marigold',rings:[5,8,11,13],reach:[.41,.75,1.10,1.43],height:[1.01,1.00,.89,.75],width:[.29,.39,.47,.47],curl:[.05,.1,.18,.28],ruffle:.13,colors:['#98521c','#df8224','#ffb548','#ffe28d']},
 peony:{name:'Peony',rings:[5,7,9,11],reach:[.43,.76,1.12,1.63],height:[1.28,1.19,1.03,.86],width:[.40,.64,.82,.90],curl:[.06,.12,.24,.34],ruffle:.12,colors:['#8a3259','#ca6b92','#f6a1bc','#ffdee6']},
 cherry:{name:'Cherry blossom',rings:[5],reach:[1.45],height:[.53],width:[.82],curl:[.10],notch:.13,center:.18,colors:['#9e557c','#e48bb0','#ffc3d8','#fff0f5']},
 lavender:{name:'Lavender',rings:[5,5,5,5,5],reach:[.34,.42,.47,.48,.44],height:[.62,.68,.70,.68,.57],width:[.23,.26,.29,.30,.28],curl:[.05,.08,.1,.1,.1],spike:true,colors:['#5d4594','#8b68c7','#bd99ed','#e4d1ff']},
 camellia:{name:'Camellia',rings:[4,6,8,10],reach:[.35,.68,1.07,1.48],height:[.99,.91,.77,.61],width:[.32,.52,.68,.81],curl:[.04,.10,.17,.25],colors:['#842b44','#ca4560','#f88999','#ffd0d7']}
};
let flowerKey='rose',species=FLOWERS.rose,viewMode='auto';
const greenPalettes=[['#255c46','#429d73','#7cdbab','#c2f6cb'],['#286344','#56a572','#89cfa0','#d3f1b4']];
let palettes,sprites;
function makeSprites(){
 palettes=[species.colors,...greenPalettes,['#795020','#b68b35','#ebc760','#fff0ab']];
 sprites=palettes.map(colors=>colors.map(color=>words.map(word=>{
  const c=document.createElement('canvas'),q=c.getContext('2d');
  const font='40px Georgia, "Noto Serif Tamil", "Noto Sans", serif';
  q.font=font;c.width=Math.ceil(q.measureText(word).width)+6;c.height=50;
  q.font=font;q.fillStyle=color;q.textBaseline='middle';q.fillText(word,3,25);return c;
 })));
 prepareNovaSprites();
}
// Surface point: open position, bud position, and tangent along a text row.
const particles=[],meshes=[],petals=[];
let drawItems=[];
function addPoint(open,bud,tangent,kind,layer,petal=-1){
 particles.push({open,bud,tangent,kind,layer,petal,word:Math.floor(rand()*words.length),tone:Math.floor(rand()*4),start:[(rand()-.5)*10,(rand()-.5)*9,(rand()-.5)*7],j:rand(),rank:rand(),size:mix(.83,1.12,rand())});
}
function rotateRadial(r,y,s,a){return [Math.cos(a)*r-Math.sin(a)*s,y,Math.sin(a)*r+Math.cos(a)*s];}
// Rounded petal lips, tapered bases, cupped sides, and a curled outer edge.
function petalSurface(ring,angle,u,v,bud){
 const f=ring/Math.max(1,species.rings.length-1),reach=species.reach[ring],width=species.width[ring];
 const edge=Math.abs(u),tip=v*(1-.16*edge*edge),point=species.point||0;
 const envelope=Math.pow(Math.sin(Math.PI*v*.82),.72)*(1-point*Math.pow(v,5));
 const s=u*width*envelope;
 const wave=(.022+(species.ruffle||0))*Math.sin(u*9+angle*2+v*5)*v*v;
 const ybase=.48+(species.spike?(1-f)*1.55:0);
 if(bud){
  const r=.025+(.25+.32*f)*Math.sin(tip*Math.PI*.78)*(1-.55*Math.pow(tip,7));
  return rotateRadial(r,ybase+(1.25+.20*f)*tip+.10*u*u*v,s*.38,angle+.30*tip);
 }
 const r=.025+(reach-.025)*Math.pow(tip,1.06)-.12*u*u*v;
 const y=ybase+species.height[ring]*Math.sin(tip*Math.PI*.57)-species.curl[ring]*Math.pow(tip,4)+(.17+.07*f)*u*u*v+wave-(species.notch||0)*Math.exp(-u*u*19)*Math.pow(v,8);
 const a=angle+(.17*(1-f)+(species.twist||0))*tip;
 return rotateRadial(r,y,s,a);
}
// Tessellate actual surfaces for depth testing, not flat flower artwork.
function addMesh(fn,kind,layer,petal,nu=12,nv=16){
 const vertices=[];
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
  const u=-1+2*i/nu,v=j/nv;vertices.push({a:fn(u,v,false),b:fn(u,v,true)});
 }
 const tris=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
  const k=j*(nu+1)+i;tris.push([k,k+1,k+nu+1],[k+1,k+nu+2,k+nu+1]);
 }
 meshes.push({vertices,tris,kind,layer,petal,fn});
}
function generatePetals(){
 const n=species.rings.reduce((a,b)=>a+b,0),centerCount=species.center?1300:0,total=18000-centerCount;
 let index=0;
 for(let ring=0;ring<species.rings.length;ring++)for(let k=0;k<species.rings[ring];k++){
  const a=TAU*k/species.rings[ring]+ring*.67;
  const id=petals.length;petals.push({ring,angle:a});
  const fn=(u,v,b)=>petalSurface(ring,a,u,v,b);
  addMesh(fn,0,ring,id,12,15);
  const count=Math.floor((index+1)*total/n)-Math.floor(index*total/n);index++;
  const cols=Math.max(12,Math.round(Math.sqrt(count*.7))),rows=Math.ceil(count/cols);
  for(let j=0;j<count;j++){
   const v=clamp((Math.floor(j/cols)+.45+(rand()-.5)*.20)/rows,.005,.995),u=-1+2*((j%cols)+.5+(rand()-.5)*.20)/cols;
   const p=fn(u,v,false),b=fn(u,v,true),q=fn(u+.014,v,false);
   addPoint(p,b,q.map((x,i)=>(x-p[i])*70),0,ring,id);
  }
 }
 if(centerCount){
  const fn=(u,v)=>{const r=species.center*v,a=TAU*(u+1)/2;return rotateRadial(r,.57+.20*(1-v*v),0,a);};
  addMesh(fn,3,0,-1,32,10);
  for(let j=0;j<centerCount;j++){const a=j*2.399963,r=species.center*Math.sqrt((j+.5)/centerCount),p=rotateRadial(r,.57+.20*(1-r*r/(species.center*species.center)),0,a);addPoint(p,p,[-Math.sin(a),0,Math.cos(a)],3,0);}
 }
}
function stemCenter(v){return [.13*Math.sin(v*5.2)-.05*v,.49-3.18*v,.09*Math.sin(v*4)];}
function generateStem(){
 addMesh((u,v)=>{const c=stemCenter(v),a=(u+1)*Math.PI,r=mix(.105,.057,v);return [c[0]+r*Math.cos(a),c[1],c[2]+r*Math.sin(a)];},1,0,-1,18,36);
  for(let i=0;i<1800;i++){
    const v=(Math.floor(i/18)+rand()*.4)/100,a=TAU*((i%18)+rand()*.35)/18;
    const c=stemCenter(v),r=mix(.105,.057,v);
    const p=[c[0]+r*Math.cos(a),c[1],c[2]+r*Math.sin(a)];
    addPoint(p,p,[0,1,0],1,0);
  }
}
function leafSurface(v,u,angle,base,length,width){
  const c=stemCenter(base), s=u*width*Math.pow(Math.sin(v*Math.PI),.85);
  const y=c[1]+v*.38-.13*Math.sin(v*Math.PI)+.14*u*u*Math.sin(v*Math.PI)+.04*Math.sin(v*13)*u;
  return [c[0]+Math.cos(angle)*length*v-Math.sin(angle)*s,y,c[2]+Math.sin(angle)*length*v+Math.cos(angle)*s];
}
function generateLeaves(){
  const counts=[800,800,586], bases=[.36,.63,.88], angles=[.25,3.23,1.52];
  for(let k=0;k<3;k++)addMesh((u,v)=>leafSurface(v,u,angles[k],bases[k],1.02-k*.11,.34-k*.025),2,0,-1,12,20);
  for(let k=0;k<3;k++)for(let i=0;i<counts[k];i++){
    const v=clamp((Math.floor(i/16)+.5)/Math.ceil(counts[k]/16),.01,.99),u=-1+2*((i%16)+.5)/16;
    const p=leafSurface(v,u,angles[k],bases[k],1.02-k*.11,.34-k*.025);
    const n=leafSurface(v+.01,u,angles[k],bases[k],1.02-k*.11,.34-k*.025);
    addPoint(p,p,n.map((x,j)=>(x-p[j])*100),2,0);
  }
  // Calyx: 200 text points connect the stem and the base of the flower.
  for(let i=0;i<200;i++){
    const a=TAU*(i%40)/40,v=Math.floor(i/40)/4;
    const r=.09+.22*v, p=rotateRadial(r,.31+.21*v,0,a);
    addPoint(p,p,[-Math.sin(a),0,Math.cos(a)],2,0);
  }
}
function buildFlower(){
 collapseReady=false;
 seed=8102026;particles.length=0;meshes.length=0;petals.length=0;makeSprites();generatePetals();generateStem();generateLeaves();
 if(particles.length!==TOTAL)throw Error(`Unexpected particle count: ${particles.length}`);
 particles.sort((a,b)=>a.rank-b.rank);drawItems=particles.map(p=>({p,x:0,y:0,z:0,h:0,a:0,alpha:0}));
}
function bloomFor(t,layer,kind){
 if(kind!==0)return 1;
 const f=layer/Math.max(1,species.rings.length-1),delay=(1-f)*1.45;
 return ease(t,3.8+delay,8.5+delay);
}
function camera(az,el,dist,target){
 const forward=[-Math.cos(el)*Math.cos(az),-Math.sin(el),-Math.cos(el)*Math.sin(az)],right=[-Math.sin(az),0,Math.cos(az)],up=[-Math.sin(el)*Math.cos(az),Math.cos(el),-Math.sin(el)*Math.sin(az)];
 return {forward,right,up,eye:target.map((v,i)=>v-forward[i]*dist)};
}
function cameraShot(mode){
 const ring=species.rings.length-1,a=petals[petals.length-1].angle;
 if(mode==='petal')return [a+.16,.92,1.70,...petalSurface(ring,a,0,.76,false)];
 if(mode==='stem')return [.78,.08,.66,...stemCenter(.48)];
 if(mode==='leaf')return [1.54,1.02,1.22,...leafSurface(.57,0,.25,.36,1.02,.34)];
 return [1.15,species.center&&species.height[0]<.65?.73:.39,species.spike?7.2:6.25,0,species.spike?.08:-.36,0];
}
function cameraAt(t){
 const keys=[[0,-.65,.08,6.4,0,-.1,0],[3,-.35,.08,5.4,0,.12,0],[5,.28,.18,5.1,0,.28,0],[8,1.0,.42,4.9,0,.46,0],[10.5,1.7,.60,5.1,0,.32,0],[14,2.45,.54,5.4,0,.16,0],[18,3.25,.50,5.6,0,.14,0],[22,4.25,.50,5.5,0,.10,0],[26,5.10,.42,5.8,0,.06,0],[30,5.72,.28,6.5,0,-.36,0],[33,5.85,.28,6.9,0,-.45,0],[35,5.85,.28,6.9,0,-.45,0],[50,5.85,.28,6.9,0,-.45,0]];
 for(let i=1;i<keys.length;i++){while(keys[i][1]-keys[i-1][1]>Math.PI)keys[i][1]-=TAU;while(keys[i][1]-keys[i-1][1]<-Math.PI)keys[i][1]+=TAU;}
 let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;
 const a=keys[i],b=keys[i+1],q=ease(t,a[0],b[0]),v=a.slice(1).map((x,j)=>mix(x,b[j+1],q));
 return camera(v[0],v[1],v[2],v.slice(3));
}
let W=1,H=1,DPR=1, focal=1;
const collapseCanvas=document.createElement('canvas'),collapseCtx=collapseCanvas.getContext('2d');
let collapseReady=false;
function applySceneScale(t){
 const native=Math.min(devicePixelRatio||1,1.5);
 // Keep the explosion at no more than 640 x 480 physical pixels, even in fullscreen.
 const scale=viewMode==='auto'&&t>=33&&t<47.2?Math.min(native,1,640/W,480/H):native;
 const w=Math.max(1,Math.round(W*scale)),h=Math.max(1,Math.round(H*scale));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 DPR=scale;ctx.setTransform(DPR,0,0,DPR,0,0);
}
function resize(){
 const rect=canvas.getBoundingClientRect();W=rect.width;H=rect.height;
 focal=Math.min(W*.98,H*1.13);collapseReady=false;applySceneScale(0);
}
function captureCollapse(){
 const scale=Math.min(1,640/W,480/H);
 collapseCanvas.width=Math.max(1,Math.round(W*scale));collapseCanvas.height=Math.max(1,Math.round(H*scale));
 collapseCtx.setTransform(1,0,0,1,0,0);collapseCtx.drawImage(canvas,0,0,collapseCanvas.width,collapseCanvas.height);collapseReady=true;
}
new ResizeObserver(()=>{resize();draw(time);}).observe(canvas);
const dots=Array.from({length:95},()=>[rand(),rand(),rand()]);
const depthBuckets=Array.from({length:96},()=>[]);

const countKeys=[[0,1344],[1,7025],[2,12398],[3,16672],[4,20035],[5,21112],[6,21747],[7,22062],[8,22093],[9,22164],[10,22184],[10.6,22186]];
function countAt(t){for(let i=1;i<countKeys.length;i++){if(t<countKeys[i][0]){const a=countKeys[i-1],b=countKeys[i];return Math.round(mix(a[1],b[1],(t-a[0])/(b[0]-a[0])));}}return TOTAL;}
function focusAt(t){return 'auto';}
function phase(t){if(t<3.8)return ['01 / GATHER','assemble'];if(t<10)return ['02 / BLOOM','petalSurface'];if(t<18)return ['03 / ORBIT','cameraAt'];if(t<26)return ['04 / FULL FLOWER','draw'];if(t<33)return ['05 / FINAL ORBIT','cameraAt'];if(t<36.5)return ['06 / GRAVITATIONAL COLLAPSE','liteCollapse'];if(t<39.5)return ['07 / TEXT SUPERNOVA','novaFrame'];if(t<43.5)return ['08 / WORD NEBULA','novaFrame'];if(t<47)return ['09 / NAME FORMATION','novaFrame'];return ['10 / DIVYABHARATHI','novaFrame'];}
function project(x,y,z,c){
  const dx=x-c.eye[0],dy=y-c.eye[1],dz=z-c.eye[2],f=c.forward,r=c.right,u=c.up;
  return [dx*r[0]+dy*r[1]+dz*r[2],dx*u[0]+dy*u[1]+dz*u[2],dx*f[0]+dy*f[1]+dz*f[2]];
}
// Follow an arcing unfurl path: lift each petal before its tip relaxes outward.
function bloomPosition(open,bud,bloom,kind){
 const lift=kind===0?Math.sin(Math.PI*bloom)*Math.hypot(open[0]-bud[0],open[2]-bud[2])*.18:0;
 return [mix(bud[0],open[0],bloom),mix(bud[1],open[1],bloom)+lift,mix(bud[2],open[2],bloom)];
}
function assemble(p,t,i,bloom){
  const a=p.open,b=p.bud; bloom=bloomFor(t,p.layer,p.kind);
  // Early words race in from the surrounding space and lock into place.
  const arrival=clamp((t-p.j*3.8)/1.1),fly=1-smooth(arrival);
  const pos=bloomPosition(a,b,bloom,p.kind),[x,y,z]=pos;
  const drift=Math.sin(t*1.3+i*.012)*.009;
  return [...collapsePosition([mix(x,p.start[0],fly)+drift,mix(y,p.start[1],fly),mix(z,p.start[2],fly)],t),fly];
}
// A small software depth buffer hides rear-facing words behind actual petal surfaces.
const depthCanvas=document.createElement('canvas'),depthCtx=depthCanvas.getContext('2d');
let zw=0,zh=0,zbuffer,imageData,ownerBuffer;
function depthPass(c,t){
 const w=focusAt(t)==='auto'||focusAt(t)==='full'?300:480,h=Math.max(100,Math.round(w*H/W));
 if(w!==zw||h!==zh){zw=w;zh=h;depthCanvas.width=w;depthCanvas.height=h;zbuffer=new Float32Array(w*h);ownerBuffer=new Int16Array(w*h);imageData=depthCtx.createImageData(w,h);}
 zbuffer.fill(Infinity);ownerBuffer.fill(-1);const pixels=imageData.data;pixels.fill(0);
 const brightness=ease(t,3.2,5.6);
 if(brightness<.01)return;
 const f=focal*w/W, colors=palettes.map(p=>p.map(s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)]));
 for(const [meshId,m] of meshes.entries()){
  const bloom=bloomFor(t,m.layer,m.kind),v=m.vertices.map(v=>{const p=project(...collapsePosition(bloomPosition(v.a,v.b,bloom,m.kind),t),c);return [w/2+p[0]*f/p[2],h/2-p[1]*f/p[2],p[2],p[0],p[1]];});
  const base=colors[m.kind][0];
  for(const ids of m.tris){const a=v[ids[0]],b=v[ids[1]],d=v[ids[2]];if(Math.min(a[2],b[2],d[2])<.11)continue;
   const xmin=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))),xmax=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],d[0]))),ymin=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))),ymax=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],d[1])));
   const den=(b[1]-d[1])*(a[0]-d[0])+(d[0]-b[0])*(a[1]-d[1]);if(Math.abs(den)<.001)continue;
   // Camera-space normal and a soft key light; curved surfaces retain their actual shape.
   const U=[b[3]-a[3],b[4]-a[4],b[2]-a[2]],V=[d[3]-a[3],d[4]-a[4],d[2]-a[2]];
   let nx=U[1]*V[2]-U[2]*V[1],ny=U[2]*V[0]-U[0]*V[2],nz=U[0]*V[1]-U[1]*V[0];const norm=Math.hypot(nx,ny,nz)||1;nx/=norm;ny/=norm;nz/=norm;if(nz>0){nx=-nx;ny=-ny;nz=-nz;}
   const light=Math.max(0,nx*-.36+ny*.58-nz*.73),rim=Math.pow(1-Math.abs(nz),2);
   const shade=.14+.43*light+.19*rim;
   for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
    const u=((b[1]-d[1])*(x+.5-d[0])+(d[0]-b[0])*(y+.5-d[1]))/den;
    const v1=((d[1]-a[1])*(x+.5-d[0])+(a[0]-d[0])*(y+.5-d[1]))/den,v2=1-u-v1;
    if(u<-.015||v1<-.015||v2<-.015)continue;
    const z=1/(u/a[2]+v1/b[2]+v2/d[2]),k=y*w+x;if(z>=zbuffer[k])continue;zbuffer[k]=z;ownerBuffer[k]=meshId;
    const i=k*4;const grain=.95+.05*Math.sin(x*.49+y*.71);pixels[i]=base[0]*shade*grain;pixels[i+1]=base[1]*shade*grain;pixels[i+2]=base[2]*shade*grain;pixels[i+3]=Math.round(245*brightness);
   }
  }
 }
 depthCtx.putImageData(imageData,0,0);ctx.drawImage(depthCanvas,0,0,W,H);
}

// Macro LOD: typography is mapped to the same curved parametric surfaces as the
// flower particles. Each word is a small perspective-warped texture patch, not a
// screen-facing label. A per-mesh depth mask clips words behind adjacent surfaces.
const textLayer=document.createElement('canvas'),textCtx=textLayer.getContext('2d');
const textMask=document.createElement('canvas'),maskCtx=textMask.getContext('2d');
function surfaceScreen(m,u,v,c,t){
 const p=project(...collapsePosition(bloomPosition(m.fn(u,v,false),m.fn(u,v,true),bloomFor(t,m.layer,m.kind),m.kind),t),c);
 if(p[2]<.15)return null;return [W/2+p[0]*focal/p[2],H/2-p[1]*focal/p[2],p[2]];
}
function tileVisible(p,id){
 if(!p||p[0]<0||p[1]<0||p[0]>=W||p[1]>=H)return false;
 const x=Math.floor(p[0]/W*zw),y=Math.floor(p[1]/H*zh),k=y*zw+x;
 return ownerBuffer[k]===id&&Math.abs(p[2]-zbuffer[k])<Math.max(.06,p[2]*.045);
}
function textureTri(g,img,a,b,c,ua,ub,uc){
 const den=(ub[0]-ua[0])*(uc[1]-ua[1])-(uc[0]-ua[0])*(ub[1]-ua[1]);if(Math.abs(den)<1e-9)return;
 const A=((b[0]-a[0])*(uc[1]-ua[1])-(c[0]-a[0])*(ub[1]-ua[1]))/den;
 const C=((ub[0]-ua[0])*(c[0]-a[0])-(uc[0]-ua[0])*(b[0]-a[0]))/den;
 const B=((b[1]-a[1])*(uc[1]-ua[1])-(c[1]-a[1])*(ub[1]-ua[1]))/den;
 const D=((ub[0]-ua[0])*(c[1]-a[1])-(uc[0]-ua[0])*(b[1]-a[1]))/den;
 const mx=(a[0]+b[0]+c[0])/3,my=(a[1]+b[1]+c[1])/3;
 const expanded=p=>{const d=Math.hypot(p[0]-mx,p[1]-my)||1;return [p[0]+(p[0]-mx)*.45/d,p[1]+(p[1]-my)*.45/d];};
 g.save();g.beginPath();g.moveTo(...expanded(a));g.lineTo(...expanded(b));g.lineTo(...expanded(c));g.closePath();g.clip();
 g.transform(A,B,C,D,a[0]-A*ua[0]-C*ua[1],a[1]-B*ua[0]-D*ua[1]);g.drawImage(img,0,0);g.restore();
}

function drawRibbonGlyph(sprite,x,y,h,angle,alpha,glowColor){
 const w=h*sprite.width/sprite.height;
 textCtx.save();textCtx.translate(x,y);textCtx.rotate(angle);textCtx.globalAlpha=alpha;
 textCtx.shadowColor=glowColor;textCtx.shadowBlur=Math.max(1,h*.22);
 textCtx.drawImage(sprite,-w/2,-h/2,w,h);textCtx.restore();
}
function surfaceWords(c,t,kind,alpha){
 if(alpha<=.001)return;
 const tw=Math.round(W*DPR),th=Math.round(H*DPR);if(textLayer.width!==tw||textLayer.height!==th){textLayer.width=tw;textLayer.height=th;}
 if(textMask.width!==zw||textMask.height!==zh){textMask.width=zw;textMask.height=zh;}
 const mask=maskCtx.createImageData(zw,zh);
 const glowColor=kind===1?'rgba(132,243,184,.55)':kind===2?'rgba(216,241,202,.45)':'rgba(255,148,214,.55)';
 const primary=[0,1], visibleWordCount=words.length;
 for(const [id,m] of meshes.entries()){
  if(m.kind!==kind)continue;
  textCtx.setTransform(DPR,0,0,DPR,0,0);textCtx.clearRect(0,0,W,H);
  const leaf=kind===2;
  const stripes=kind===1?[-.52,-.26,0,.24,.48]:leaf?[-.52,-.18,.18,.52]:[-.56,-.28,0,.28,.56];
  const steps=kind===1?15:leaf?13:11;
  const v0=kind===1?.12:leaf?.10:.18,v1=kind===1?.97:leaf?.92:.92;
  let painted=0;
  const at=(u,v)=>surfaceScreen(m,u,v,c,t);
  for(let si=0;si<stripes.length;si++){
   const u0=stripes[si];
   const speed=kind===1?.11:leaf?.07:.055;
   const offset=(t*speed + id*.071 + si*.19)%1;
   for(let step=0;step<steps;step++){
    const s=((step/steps)+offset)%1;
    const v=v0+(v1-v0)*s;
    const mid=at(u0,v),prev=at(u0,Math.max(v0,v-.028)),next=at(u0,Math.min(v1,v+.028));
    if(!mid||!prev||!next||!tileVisible(mid,id))continue;
    const dx=next[0]-prev[0],dy=next[1]-prev[1],pathLen=Math.hypot(dx,dy);
    if(pathLen<10)continue;
    let angle=Math.atan2(dy,dx);if(angle>Math.PI/2)angle-=Math.PI;if(angle<-Math.PI/2)angle+=Math.PI;
    const crossA=at(Math.max(-.98,u0-.08),v),crossB=at(Math.min(.98,u0+.08),v);
    const ribbonWidth=crossA&&crossB?Math.hypot(crossB[0]-crossA[0],crossB[1]-crossA[1]):pathLen*.58;
    const emphasis=(si===2||si===stripes.length-3)?1.08:1;
    const baseH=kind===1?clamp(pathLen*.43,10,18):leaf?clamp(pathLen*.47,9,17):clamp(pathLen*.44,9.5,18.5);
    const h=baseH*emphasis;
    const seed=id*37+si*11+step;
    let wi;
    if(step%6===0)wi=primary[0];
    else if(step%6===3)wi=primary[1];
    else wi=(seed*7 + Math.floor(t*4))%visibleWordCount;
    const tone=kind===1?2+(step%2):3;
    const sprite=sprites[kind][Math.min(3,tone)][wi];
    const glyphW=h*sprite.width/sprite.height;
    if(glyphW>ribbonWidth*3.8 && kind!==1)continue;
    const alphaWord=alpha*(.48+.40*Math.sin(seed*1.91+t*1.2)**2);
    drawRibbonGlyph(sprite,mid[0],mid[1],h,angle,alphaWord,glowColor);
    painted++;
   }
  }
  if(!painted)continue;
  for(let i=0;i<ownerBuffer.length;i++)mask.data[i*4+3]=ownerBuffer[i]===id?255:0;
  maskCtx.putImageData(mask,0,0);textCtx.globalAlpha=1;textCtx.globalCompositeOperation='destination-in';textCtx.drawImage(textMask,0,0,W,H);textCtx.globalCompositeOperation='source-over';
  ctx.globalAlpha=1;ctx.drawImage(textLayer,0,0,W,H);
 }
}

function draw(t){
 if(W<2||H<2||!sprites)return;
 if(viewMode==='auto'&&t>=33){
  if(t<36.5&&!collapseReady)draw(32.9);
  applySceneScale(t);
  if(t<36.5)liteCollapse(t);else novaFrame(t);
  updateHUD(t,TOTAL,false,'auto');return;
 }
 applySceneScale(t);
 if(t<32.6)collapseReady=false;
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=1;ctx.fillStyle='#030204';ctx.fillRect(0,0,W,H);
 for(const [x,y,s] of dots){ctx.globalAlpha=.08+s*.19;ctx.fillStyle=s>.65?'#df8eba':'#b3a5b4';ctx.fillRect((x*W+t*s*.7)%W,y*H,s*1.3+.3,s*1.3+.3);}ctx.globalAlpha=1;
 const c=cameraAt(t),limit=countAt(t),focus=focusAt(t),macro=false,kind=0;
 depthPass(c,t);
 for(const b of depthBuckets)b.length=0;
 for(let i=0;i<limit;i++){
  const it=drawItems[i],p=it.p,[x,y,z,fly]=assemble(p,t,i,0),v=project(x,y,z,c);if(v[2]<.13)continue;
  const scale=focal/v[2],sx=W*.5+v[0]*scale,sy=H*.5-v[1]*scale;
  const h=clamp(scale*(p.kind===1?.030:.024)*p.size*(1+fly*.3),.85,macro?39:14);
  if(sx<-h*6||sx>W+h*6||sy<-h*2||sy>H+h*2)continue;
  if(t>5&&fly<.05){const xi=Math.floor(sx/W*zw),yi=Math.floor(sy/H*zh);if(xi>=0&&xi<zw&&yi>=0&&yi<zh){const depth=zbuffer[yi*zw+xi];if(v[2]>depth+Math.max(.035,v[2]*.014))continue;}}
  if(macro&&p.kind!==kind&&p.rank>.14)continue;
  const tangent=p.tangent,dx=tangent[0]*c.right[0]+tangent[1]*c.right[1]+tangent[2]*c.right[2],dy=-(tangent[0]*c.up[0]+tangent[1]*c.up[1]+tangent[2]*c.up[2]);
  let angle=Math.atan2(dy,dx);if(angle>Math.PI/2)angle-=Math.PI;if(angle<-Math.PI/2)angle+=Math.PI;
  it.x=sx;it.y=sy;it.z=v[2];it.h=h;it.a=angle*(1-fly);it.alpha=clamp(.62+.27*p.j-fly*.22,.2,1);depthBuckets[clamp(Math.floor(v[2]*8),0,95)].push(it);
 }
 // Surface LOD blends in as the camera arrives at a macro shot.
 const macroAlpha=0;
 for(let b=95;b>=0;b--)for(const it of depthBuckets[b]){
  const p=it.p,sp=sprites[p.kind][p.tone][p.word],h=it.h,w=h*sp.width/sp.height;
  ctx.globalAlpha=it.alpha*(1-macroAlpha*(p.kind===kind?.99:.90));
  const a=it.a,cos=Math.cos(a)*DPR,sin=Math.sin(a)*DPR;ctx.setTransform(cos,sin,-sin,cos,it.x*DPR,it.y*DPR);ctx.drawImage(sp,-w/2,-h/2,w,h);
 }
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=1;
 if(macro)surfaceWords(c,t,kind,macroAlpha);
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=1;
 const g=ctx.createRadialGradient(W/2,H*.48,Math.min(W,H)*.23,W/2,H*.48,Math.max(W,H)*.73);g.addColorStop(0,'#0000');g.addColorStop(1,'#03020477');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(viewMode==='auto'&&t>=32.6&&!collapseReady){captureCollapse();buildNameMask();}
 updateHUD(t,limit,macro,focus);
}
function updateHUD(t,limit,macro,focus){
 $('count').textContent=limit.toLocaleString('en-US');$('stage').textContent=phase(t)[0];$('ending').style.opacity=0;$('seek').value=t;$('clock').value=t.toFixed(2).padStart(5,'0')+' / '+DURATION.toFixed(2);
 const label=$('focusLabel');label.hidden=true;label.textContent='';
}

// Cinematic, non-physical cosmic art: deterministic particles, emissive light,
// expanding shells, perspective, orbital dust, and a bilingual text mask.
function collapsePosition(p,t){
 if(viewMode!=='auto'||t<=33)return p;
 const q=ease(t,33,36.5),r=Math.max(.012,1-q),a=q*q*5.3;
 return [(p[0]*Math.cos(a)-p[2]*Math.sin(a))*r,-.45+(p[1]+.45)*r,(p[0]*Math.sin(a)+p[2]*Math.cos(a))*r];
}
function glow(x,y,r,stops){if(r<.5)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);for(const [at,c] of stops)g.addColorStop(at,c);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
function coreGlow(x,y,q){
 const m=Math.min(W,H);ctx.save();ctx.globalCompositeOperation='lighter';
 glow(x,y,m*(.035+.19*q),[[0,'rgba(255,255,245,'+q+')'],[.08,'rgba(255,198,137,'+q*.8+')'],[.23,'rgba(255,74,144,'+q*.42+')'],[1,'#0000']]);
 ctx.strokeStyle=`rgba(255,191,221,${q*.5})`;ctx.lineWidth=.7;
 for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x,y,m*(.09+.11*i)*(1-q*.83),m*(.024+.023*i)*(1-q*.83),q*3+i*1.05,0,TAU);ctx.stroke();}ctx.restore();
}
const NOVA_COUNT=140;
let novaSeed=27701;
function novaRand(){novaSeed=(Math.imul(novaSeed,1664525)+1013904223)>>>0;return novaSeed/4294967296;}
const novaParticles=Array.from({length:NOVA_COUNT},(_,i)=>{
 const z=novaRand()*2-1,a=novaRand()*TAU,r=Math.sqrt(1-z*z),v=.22+Math.pow(novaRand(),.6)*1.19;
 return {x:r*Math.cos(a),y:r*Math.sin(a),z,a,v,s:.35+Math.pow(novaRand(),3)*2.3,h:novaRand(),j:novaRand(),word:i%words.length,source:Math.floor(i*TOTAL/NOVA_COUNT)};
});
// Sort immutable depth once. Adaptive rendering always keeps the first complete language cycle.
const novaOrder=Array.from({length:NOVA_COUNT},(_,i)=>i).sort((a,b)=>novaParticles[b].z-novaParticles[a].z);
// Hard cap: prioritize responsiveness over density; never raise above 140 words.
let novaBudget=NOVA_COUNT,novaSamples=0,novaSlow=0;
function tuneNova(cost,interval){
 if(cost>20||interval>42)novaSlow++;
 if(++novaSamples<6)return;
 if(novaSlow>=2)novaBudget=Math.max(words.length,Math.floor(novaBudget*.65));
 novaSamples=0;novaSlow=0;
}
const nebula=Array.from({length:3},()=>({a:novaRand()*TAU,r:.08+novaRand()*.85,s:.05+novaRand()*.23,h:novaRand()}));
let maskKey='',nameTargets=[],nameFont=60,nameY=0,tamilY=0;
function buildNameMask(){
 const key=W+'x'+H;if(maskKey===key)return;maskKey=key;
 const c=document.createElement('canvas');c.width=Math.ceil(W);c.height=Math.ceil(H);const q=c.getContext('2d',{willReadFrequently:true});
 nameFont=Math.min(W*.105,H*.145,88);nameY=H*.46;tamilY=H*.60;
 q.fillStyle='white';q.textAlign='center';q.textBaseline='middle';q.font=`italic 600 ${nameFont}px Georgia,serif`;
 const width=q.measureText('Divyabharathi').width;if(width>W*.87)nameFont*=W*.87/width;
 q.font=`italic 600 ${nameFont}px Georgia,serif`;q.fillText('Divyabharathi',W/2,nameY);
 q.font=`600 ${nameFont*.43}px "Noto Sans Tamil", "Nirmala UI", sans-serif`;q.fillText('திவ்யபாரதி',W/2,tamilY);
 const data=q.getImageData(0,0,c.width,c.height).data,points=[];
 for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2)if(data[(y*c.width+x)*4+3]>100)points.push([x,y]);
 if(!points.length)points.push([W/2,H/2]);nameTargets=Array.from({length:NOVA_COUNT},(_,i)=>points[Math.floor(((i*.61803398875)%1)*points.length)]);
}

// Procedurally generated gas texture: multi-scale value noise with spiral distortion.
function gasNoise(x,y){
 const ix=Math.floor(x),iy=Math.floor(y),u=smooth(x-ix),v=smooth(y-iy);
 function hash(a,b){let n=Math.imul(a,374761393)+Math.imul(b,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
 return mix(mix(hash(ix,iy),hash(ix+1,iy),u),mix(hash(ix,iy+1),hash(ix+1,iy+1),u),v);
}
function gasFbm(x,y){let f=0,a=.5;for(let i=0;i<6;i++){f+=a*gasNoise(x,y);x=x*2.03+17.1;y=y*2.01-9.7;a*=.51;}return f;}
function makeGasTexture(){
 const c=document.createElement('canvas');c.width=c.height=360;const q=c.getContext('2d'),im=q.createImageData(360,360),d=im.data;
 for(let y=0;y<360;y++)for(let x=0;x<360;x++){
  const px=(x-180)/178,py=(y-180)/178,r=Math.hypot(px,py),a=Math.atan2(py,px),twist=a+r*5.6;
  const xx=Math.cos(twist)*r*5,yy=Math.sin(twist)*r*5;
  const n=gasFbm(xx+4,yy+7),m=gasFbm(xx*1.4+9,yy*1.4+16),filament=Math.pow(Math.abs(Math.sin(a*2+r*9+n*5)),2.2);
  const envelope=Math.max(0,1-r*r),density=Math.pow(Math.max(0,(n-.28)*1.7),2)*envelope*(.28+.72*filament)*(1-Math.exp(-r*16));
  const warm=smooth((m-.35)*2.8),k=(y*360+x)*4;d[k]=mix(66,244,warm);d[k+1]=mix(56,83,warm);d[k+2]=mix(225,150,warm);d[k+3]=Math.round(clamp(density*2.3)*255);
 }
 q.putImageData(im,0,0);return c;
}
const gasTexture=makeGasTexture();
// Cache soft cloud glows; scaling a small bitmap is cheaper than rebuilding 55 gradients per frame.
function makeCloudSprite(warm){
 const c=document.createElement('canvas');c.width=c.height=128;
 const q=c.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,warm?'rgba(190,52,114,1)':'rgba(68,92,222,1)');
 g.addColorStop(.45,'rgba(117,49,143,.45)');g.addColorStop(1,'rgba(0,0,0,0)');
 q.fillStyle=g;q.fillRect(0,0,128,128);return c;
}
const novaClouds=[makeCloudSprite(false),makeCloudSprite(true)];

// Lightweight cosmic finale: no per-word transforms, no live shadows, no per-frame gradients.
function makeFlashSprite(){
 const c=document.createElement('canvas');c.width=c.height=96;
 const q=c.getContext('2d'),g=q.createRadialGradient(48,48,0,48,48,48);
 g.addColorStop(0,'#fff7e8');g.addColorStop(.12,'#ffd4ad');g.addColorStop(.35,'rgba(255,87,157,.55)');g.addColorStop(1,'rgba(255,70,140,0)');
 q.fillStyle=g;q.fillRect(0,0,96,96);return c;
}
const novaFlash=makeFlashSprite();
function liteCollapse(t){
 const q=ease(t,33,36.5),m=Math.min(W,H),cx=W/2,cy=H/2;
 ctx.globalAlpha=1;ctx.fillStyle='#030204';ctx.fillRect(0,0,W,H);
 if(collapseReady){
  const scale=Math.max(.012,1-q),w=W*scale,h=H*scale;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(q*q*3.7);
  ctx.globalAlpha=1-ease(q,.76,1);ctx.drawImage(collapseCanvas,-w/2,-h/2,w,h);ctx.restore();
 }
 const r=m*(.025+.19*q);ctx.globalAlpha=q;
 ctx.drawImage(novaFlash,cx-r,cy-r,r*2,r*2);ctx.globalAlpha=1;
}
function novaFrame(t){
 buildNameMask();
 const dt=Math.max(0,t-36.5),m=Math.min(W,H),cx=W/2,cy=H/2;
 const travel=1-Math.exp(-dt*.65),radius=m*(.02+.78*travel),gather=ease(t,42.2,47.2);
 ctx.globalAlpha=1;ctx.fillStyle='#020208';ctx.fillRect(0,0,W,H);
 // Only 24 static stars, one gas texture and up to three small cached cloud sprites.
 ctx.fillStyle='#8883aa';ctx.globalAlpha=.45*(1-gather*.7);
 for(let i=0;i<24;i++){const [x,y,v]=dots[i];ctx.fillRect(x*W,y*H,1+v,1+v);}
 const gasSize=m*(.16+1.35*travel);
 ctx.globalAlpha=ease(dt,.12,1.3)*(1-gather*.92)*.65;
 ctx.drawImage(gasTexture,cx-gasSize/2,cy-gasSize*.35,gasSize,gasSize*.7);
 if(gather<.9){
  for(let i=0;i<nebula.length;i++){
   const p=nebula[i],a=p.a+dt*.08,rr=p.r*radius,sz=m*p.s*.7;
   ctx.globalAlpha=.09*(1-gather)*travel;
   ctx.drawImage(novaClouds[p.h>.52?1:0],cx+Math.cos(a)*rr-sz,cy+Math.sin(a)*rr*.62-sz,sz*2,sz*2);
  }
 }
 const flash=Math.exp(-dt*3.4),fr=m*(.18+.40*travel);
 if(flash>.015){ctx.globalAlpha=flash;ctx.drawImage(novaFlash,cx-fr,cy-fr,fr*2,fr*2);}
 if(dt<2.4){
  const rr=m*(.025+dt*.27);ctx.globalAlpha=Math.exp(-dt*1.5)*.55;
  ctx.strokeStyle='#ffbbdf';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,cy,rr,rr*.66,-.15,0,TAU);ctx.stroke();
 }
 // The first cycle includes every distinct name spelling (including Morse).
 // Keep words horizontal and readable; no per-particle setTransform, sort or shadow.
 const spin=dt*.10,co=Math.cos(spin),si=Math.sin(spin),budget=Math.min(NOVA_COUNT,Math.max(words.length,novaBudget));
 if(gather<.995){
  for(const i of novaOrder){
   if(i>=budget)continue;
   const p=novaParticles[i],hero=i<words.length,rr=radius*p.v;
   const px=p.x*co-p.y*si,py=p.x*si+p.y*co,depth=1/(1+p.z*.18);
   const target=nameTargets[i],x=mix(cx+px*rr*depth,target[0],gather),y=mix(cy+py*rr*.72*depth,target[1],gather);
   if(x<-100||x>W+100||y<-30||y>H+30)continue;
   const sp=(hero?novaHeroSprites:novaNormalSprites)[p.word];
   const h=mix(hero?17+9*p.j:9+7*p.s,2.8,gather),w=h*sp.width/sp.height;
   ctx.globalAlpha=(hero?.93:.55+.3*p.j)*(1-gather*.65);
   ctx.drawImage(sp,x-w/2,y-h/2,w,h);
  }
 }
 const reveal=ease(t,45.7,48.5);
 if(reveal>0){
  ctx.globalAlpha=reveal;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#ffdeef';ctx.font=`italic 700 ${nameFont}px Georgia, serif`;ctx.fillText('Divyabharathi',cx,nameY);
  ctx.fillStyle='#f9d3ef';ctx.font=`700 ${nameFont*.43}px "Noto Sans Tamil", "Nirmala UI", sans-serif`;ctx.fillText('திவ்யபாரதி',cx,tamilY);
  ctx.fillStyle='#c8a6cd';ctx.font='11px system-ui,sans-serif';ctx.fillText('O N E  N A M E  ·  A N  E N T I R E  U N I V E R S E',cx,H*.75);
 }
 ctx.globalAlpha=1;
}

// Live source editor: displays genuine catalog entries and actual function source.
let tab='data',lastCodeKey='',engineLines=[];
const dataLines=['const CATALOG = [',...CATALOG.map((e,i)=>`  { lang: ${JSON.stringify(e.lang)}, text: ${JSON.stringify(e.text)} }${i===CATALOG.length-1?'':','}`),'];'];
function appendTokens(el,line){
  const rx=/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\/\/.*$|\b(?:const|let|return|function|for|if|else|new|Math|lang|text)\b|\b\d+(?:\.\d+)?\b)/g;
  let start=0;for(const m of line.matchAll(rx)){el.append(document.createTextNode(line.slice(start,m.index)));const s=document.createElement('span');s.textContent=m[0];s.className=m[0].startsWith('//')?'tok-comment':/^["']/.test(m[0])?'tok-string':/^\d/.test(m[0])?'tok-number':'tok-key';el.append(s);start=m.index+m[0].length;}el.append(document.createTextNode(line.slice(start)));
}
const functions={assemble,petalSurface,cameraAt,project,stemCenter,leafSurface,draw,collapsePosition,liteCollapse,novaFrame,surfaceWords};
function updateCode(t,force=false){
  if(t>=33&&viewMode==='auto'&&tab==='data'){tab='engine';$('engineTab').classList.add('active');$('dataTab').classList.remove('active');}
  const active=phase(t)[1];$('activeFunction').textContent=active+'()';
  const code=$('code');let lines,index,fraction;
  if(tab==='data'){
    lines=dataLines;const p=clamp(t/14.6)*(lines.length-1);index=Math.floor(p);fraction=p-index;
    if(t>=14.6)fraction=1;
  }else{
    // Source is the actual function being used in this scene, not a simulated terminal.
    const f=functions[active];lines=f.toString().split('\n');index=Math.min(lines.length-1,Math.floor((t*7)%lines.length));fraction=1;
  }
  const line=lines[index],n=tab==='data'?Math.ceil(line.length*fraction):line.length;
  const key=[tab,active,index,n].join(':');if(!force&&key===lastCodeKey)return;lastCodeKey=key;
  const frag=document.createDocumentFragment(),start=Math.max(0,index-13);
  for(let i=start;i<=index;i++){
    const row=document.createElement('div');row.className='line'+(i===index?' current':'');
    const num=document.createElement('span');num.className='num';num.textContent=i+1;
    const source=document.createElement('span');source.className='source';appendTokens(source,i===index?lines[i].slice(0,n):lines[i]);
    if(i===index){const caret=document.createElement('i');caret.className='cursor';source.append(caret);}row.append(num,source);frag.append(row);
  }
  code.replaceChildren(frag);code.scrollTop=code.scrollHeight;$('lineStatus').textContent=`Ln ${index+1}, Col ${n+1}`;
}
$('dataTab').onclick=()=>{tab='data';$('dataTab').classList.add('active');$('engineTab').classList.remove('active');updateCode(time,true);};
$('engineTab').onclick=()=>{tab='engine';$('engineTab').classList.add('active');$('dataTab').classList.remove('active');updateCode(time,true);};
let time=0,playing=true,last=performance.now(),lastPaint=0,lastEditor=0,frames=0,fpsStart=last;
function syncPlay(){ $('play').textContent=playing?'❚❚ Pause':'▶ Play'; }
function toggle(){if(viewMode!=='auto'){setView('auto',false);playing=true;last=performance.now();syncPlay();return;}if(time>=DURATION){time=0;playing=true;}else playing=!playing;last=performance.now();syncPlay();}
function replay(){setView("auto",false);time=0;playing=true;last=performance.now();syncPlay();draw(time);updateCode(time,true);}
$('nova').onclick=()=>{setView('auto',false);time=32.6;playing=true;last=performance.now();syncPlay();$('engineTab').click();draw(time);};
$('play').onclick=toggle;$('replay').onclick=replay;canvas.onclick=toggle;
$('seek').oninput=e=>{setView('auto',false);time=Number(e.target.value);playing=false;syncPlay();draw(time);updateCode(time,true);};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
window.addEventListener('keydown',e=>{if(['INPUT','SELECT','BUTTON'].includes(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();toggle();}if(e.key.toLowerCase()==='r')replay();});
function frame(now){
  const interval=now-last,dt=Math.min(.25,Math.max(0,interval/1000));last=now;
  if(playing){time=Math.min(DURATION,time+dt*Number($('speed').value));if(time>=DURATION){playing=false;syncPlay();}const begin=performance.now();draw(time);if(viewMode==='auto'&&time>=36.5&&time<47.2)tuneNova(performance.now()-begin,interval);frames++;}
  if(now-lastEditor>(viewMode==='auto'&&time>=33?250:50)){updateCode(time);lastEditor=now;}
  if(now-fpsStart>=1000){$('fps').textContent=playing?Math.round(frames*1000/(now-fpsStart))+' FPS':'PAUSED';frames=0;fpsStart=now;}
  requestAnimationFrame(frame);
}
function setView(mode,render=true){
 viewMode=mode;document.querySelectorAll('[data-view]').forEach(b=>{b.classList.toggle('selected',b.dataset.view===mode);b.setAttribute('aria-pressed',String(b.dataset.view===mode));});
 if(render){if(mode!=='auto'){time=30;playing=false;}else {playing=true;last=performance.now();}syncPlay();draw(time);updateCode(time,true);}
}
for(const [key,value] of Object.entries(FLOWERS)){const option=document.createElement('option');option.value=key;option.textContent=value.name;$('flower').append(option);}
$('flower').onchange=e=>{flowerKey=e.target.value;species=FLOWERS[flowerKey];$('flowerTitle').textContent=species.name;buildFlower();if(viewMode==='auto')replay();else setView(viewMode);};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
const originalToggle=toggle; $('play').onclick=()=>{if(viewMode!=='auto'){setView('auto',false);playing=true;last=performance.now();syncPlay();}else originalToggle();};
buildFlower();resize();draw(0);updateCode(0,true);requestAnimationFrame(frame);
