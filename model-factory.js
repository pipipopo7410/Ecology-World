/* 生態世界 v0.5 — 原創低面數方塊物種模型
 * 單一模型一個 mesh、每種物種只建立一次幾何資料，沒有外部貼圖。
 * 造型用於中學生快速辨認，不代表比例精確。
 */
(function(){'use strict';
const T=window.THREE;
T.ColorManagement.legacyMode=false;
const sharedMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const primitives={
 box:new T.BoxGeometry(1,1,1).toNonIndexed(),
 ball:new T.IcosahedronGeometry(.57,0),
 cone:new T.ConeGeometry(.55,1,5).toNonIndexed(),
 tube:new T.CylinderGeometry(.5,.5,1,6).toNonIndexed(),
 disc:new T.CylinderGeometry(.5,.5,1,10).toNonIndexed()
};
const cached=new Map();
const light=(hex,p=1)=>'#'+new T.Color(hex).multiplyScalar(p).getHexString();
function makeBuilder(){
 const parts=[];
 const add=(kind,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>parts.push({kind,c,x,y,z,sx,sy,sz,rx,ry,rz});
 const B={
  box:(c,x,y,z,sx,sy,sz,ry=0)=>add('box',c,x,y,z,sx,sy,sz,0,ry),
  ball:(c,x,y,z,sx,sy,sz)=>add('ball',c,x,y,z,sx,sy,sz),
  cone:(c,x,y,z,sx,sy,sz)=>add('cone',c,x,y,z,sx,sy,sz),
  disc:(c,x,y,z,sx,sz,th=.07)=>add('disc',c,x,y,z,sx,th,sz),
  seg:(c,ax,ay,az,bx,by,bz,width)=>{
    const d=new T.Vector3(bx-ax,by-ay,bz-az),len=d.length();if(len<.001)return;
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
    parts.push({kind:'tube',c,x:(ax+bx)/2,y:(ay+by)/2,z:(az+bz)/2,sx:width,sy:len,sz:width,q});
  },
  finish:()=>{
    const ps=[],ns=[],cols=[],vec=new T.Vector3(),normal=new T.Vector3();
    const matrix=new T.Matrix4(),normMatrix=new T.Matrix3();
    for(const part of parts){
      const base=primitives[part.kind],pos=base.getAttribute('position'),nor=base.getAttribute('normal');
      const quaternion=part.q||new T.Quaternion().setFromEuler(new T.Euler(part.rx,part.ry,part.rz));
      matrix.compose(new T.Vector3(part.x,part.y,part.z),quaternion,new T.Vector3(part.sx,part.sy,part.sz));
      normMatrix.getNormalMatrix(matrix);
      const c=new T.Color(part.c);
      for(let i=0;i<pos.count;i++){
        vec.set(pos.getX(i),pos.getY(i),pos.getZ(i)).applyMatrix4(matrix);ps.push(vec.x,vec.y,vec.z);
        normal.set(nor.getX(i),nor.getY(i),nor.getZ(i)).applyMatrix3(normMatrix).normalize();ns.push(normal.x,normal.y,normal.z);
        cols.push(c.r,c.g,c.b);
      }
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setAttribute('normal',new T.Float32BufferAttribute(ns,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeBoundingSphere();return geo;
  }
 };
 return B;
}
function drawPlant(B,s){
 const c=s.color,d=light(c,.72),p=light(c,1.17),k=s.model;
 const trunk=(h=1.8,w=.28)=>B.box('#826d4e',0,h/2,0,w,h,w);
 const shrub=(y=.35,r=1)=>{for(const [x,z,t] of [[0,0,1],[-.39,.1,.7],[.4,-.2,.72]])B.ball(t> .9?c:p,x,y+t*.12,z,.8*t*r,.68*t*r,.8*t*r);};
 const tuft=(height=.75,n=6)=>{for(let i=0;i<n;i++){const a=i*6.283/n,r=.16+(i%2)*.08;B.seg(i%2?c:p,0,.06,0,Math.cos(a)*r,height*(.62+(i%3)*.2),Math.sin(a)*r,.10);}};
 switch(k){
 case 'spruce':trunk(2.65,.28);B.cone(d,0,1.7,0,1.8,2.05,1.8);B.cone(c,0,2.4,0,1.5,1.9,1.5);B.cone(p,0,3.05,0,.91,1.35,.91);break;
 case 'pine':trunk(2.3,.32);B.cone(d,0,1.65,0,1.62,1.4,1.62);B.cone(c,0,2.24,0,1.36,1.48,1.36);B.cone(p,0,2.9,0,.86,1.1,.86);break;
 case 'roundtree':trunk(2,.38);B.ball(c,0,2.35,0,2.12,1.54,1.85);B.ball(p,-.53,2.12,.4,1.08,1,1.04);B.ball(d,.65,2.32,-.3,.98,.95,.95);break;
 case 'tropicaltree':trunk(2.35,.37);B.ball(d,0,2.8,0,2.55,1.49,2.5);B.ball(c,.65,2.56,.25,1.3,.96,1.38);B.ball(p,-.7,2.75,-.35,1.22,1.08,1.3);break;
 case 'talltree':trunk(3.1,.5);B.box('#887155',-.35,.43,0,.24,.85,.56,.15);B.box('#887155',.35,.43,0,.24,.85,.56,-.15);B.ball(d,0,3.35,0,2.1,1.35,2);B.ball(c,-.73,3.14,.08,1.26,.95,1.21);B.ball(p,.7,3.12,-.17,1.11,.94,1.23);break;
 case 'palm':trunk(2.35,.27);for(let i=0;i<7;i++){const a=i*6.283/7;B.seg(c,0,2.45,0,Math.cos(a)*1.18,2.2,Math.sin(a)*1.18,.16);B.ball(i%2?p:c,Math.cos(a)*1.15,2.20,Math.sin(a)*1.15,.82,.16,.33);}break;
 case 'acacia':trunk(2.28,.28);B.seg('#886e4b',0,1.7,0,.58,2.3,0,.18);B.seg('#886e4b',0,1.75,0,-.58,2.25,0,.17);B.ball(d,0,2.45,0,3.0,.52,2.3);B.ball(c,-.86,2.41,.25,1.2,.50,1.20);break;
 case 'baobab':B.box('#92795c',0,1.23,0,1.07,2.48,1.03);for(let i=0;i<5;i++){const a=i*6.283/5;B.seg('#92795c',0,2.25,0,Math.cos(a)*.95,2.73,Math.sin(a)*.95,.25);B.ball(c,Math.cos(a)*1.0,2.85,Math.sin(a)*1.0,.92,.64,.91);}break;
 case 'cactus':B.box(c,0,1.05,0,.55,2.1,.56);B.box(c,-.54,1.13,0,.87,.28,.34);B.box(c,-.87,1.44,0,.28,.81,.34);B.box(c,.51,1.35,0,.77,.28,.33);B.box(c,.77,1.59,0,.28,.73,.33);break;
 case 'shrub':case 'berry':shrub(.32,1);if(k==='berry')for(let i=0;i<4;i++)B.ball('#6172a5',Math.cos(i*1.5)*.36,.55,Math.sin(i*1.5)*.3,.13,.13,.13);break;
 case 'moss':for(let i=0;i<6;i++){const a=i*2.3,r=.16+(i%3)*.14;B.ball(i%2?c:p,Math.cos(a)*r,.11,Math.sin(a)*r,.32,.18,.3);}break;
 case 'grass':tuft(.55,9);break;
 case 'fern':for(let i=0;i<7;i++){const a=i*6.283/7;const x=Math.cos(a),z=Math.sin(a);B.seg(d,0,.14,0,x*.69,.64,z*.69,.085);for(let t=1;t<=3;t++){const r=t/4;B.ball(t%2?c:p,x*r*.82,.25+r*.35,z*r*.82,.31,.11,.21);}}break;
 case 'agave':for(let i=0;i<9;i++){const a=i*6.283/9;const x=Math.cos(a),z=Math.sin(a);B.seg(i%2?c:p,0,.14,0,x*.77,.45,z*.77,.25);}break;
 case 'mangrove':trunk(1.65,.25);for(let i=0;i<5;i++){const a=i*6.283/5;B.seg('#967958',0,.92,0,Math.cos(a)*.72,.05,Math.sin(a)*.72,.13);}B.ball(c,0,1.9,0,1.55,1.02,1.5);B.ball(p,.44,1.88,-.3,.87,.74,.85);break;
 case 'lily':B.disc('#71a567',0,.12,0,1.35,1.15,.08);B.disc('#88bb6e',.5,.11,.28,.58,.62,.08);B.ball('#e5aab8',-.12,.21,.1,.31,.19,.31);break;
 case 'pondweed':for(let i=0;i<6;i++){const a=i*1.4;const x=Math.cos(a)*.32,z=Math.sin(a)*.33;B.seg(d,x,0,z,x+.18,.86+(i%3)*.25,z+.2,.10);B.ball(c,x+.21,.62,z+.19,.20,.48,.18);}break;
 case 'algaeRock':B.ball('#8c9488',0,.14,0,1.18,.37,1.00);for(let i=0;i<12;i++){const a=i*2.4,r=.16+(i%3)*.14;B.ball(i%2?c:p,Math.cos(a)*r,.32,Math.sin(a)*r,.22,.10,.19);}break;
 case 'seaweed':for(let i=0;i<5;i++){const a=i*1.25,x=Math.cos(a)*.26,z=Math.sin(a)*.23;B.seg(i%2?c:p,x,0,z,x+.1,1.05+(i%3)*.1,z+.2,.17);B.ball(c,x+.11,.73,z+.17,.28,.67,.16);}break;
 case 'kelp':for(let i=0;i<4;i++){const a=i*1.6,x=Math.cos(a)*.22,z=Math.sin(a)*.22;B.seg(d,x,0,z,x+.10,1.5+(i%3)*.25,z+.17,.075);for(let j=1;j<4;j++){B.ball(c,x+.10+(j%2)*.10,j*.37,z+.16,.36,.16,.17);}}break;
 case 'symbiotic':B.box('#d88a78',0,.36,0,.46,.7,.44);for(let i=0;i<5;i++){const a=i*1.26,x=Math.cos(a)*.5,z=Math.sin(a)*.5;B.seg('#e7a38a',0,.5,0,x,1.12,z,.21);B.ball(c,x,1.13,z,.16,.15,.16);}break;
 case 'microPlankton':for(let i=0;i<18;i++){const x=Math.sin(i*4.53)*.58,z=Math.cos(i*3.41)*.51,y=.05+(i%5)*.17;B.ball(i%3?c:p,x,y,z,.055,.068,.05);}break;
 default:shrub(.36,.7);
 }
}
function drawAnimal(B,s){
 const c=s.color,lightC=light(c,1.28),dark=light(c,.7), eye='#273739',k=s.model;
 const eyes=(x,y,z=.24)=>{B.ball(eye,x,y,z,.075,.07,.065);B.ball(eye,x,y,-z,.075,.07,.065);};
 const leg=(x,z,h=.55,w=.18)=>B.box(c,x,h/2+.04,z,w,h,w);
 const body=(w=1.15,h=.57,d=.55,y=.88)=>B.box(c,0,y,0,w,h,d);
 const head=(x=.73,y=1.1,w=.42,h=.42,d=.42)=>B.box(c,x,y,0,w,h,d);
 const ears=(x=.82,y=1.34)=>{B.cone(c,x,y,.2,.22,.37,.18);B.cone(c,x,y,-.2,.22,.37,.18);};
 const fourLeg=(h=.53,w=.15,l=.42)=>{for(const x of [-l,l])for(const z of [-.20,.20])leg(x,z,h,w);};
 const tail=(ax,ay,az,bx,by,bz,w=.16)=>B.seg(c,ax,ay,az,bx,by,bz,w);
 const fish=(big=1)=>{
   B.ball(c,0,.75,0,1.45*big,.65*big,.66*big);
   B.cone(lightC,-.81,.75,0,.65,.76,.21); // tail simplified
   B.cone(dark,-.14,1.17,0,.39,.50,.18);
   B.cone(dark,-.04,.36,0,.30,.27,.17);
   eyes(.51,.88,.29);
 };
 const bird=(w=.85)=>{B.ball(c,0,.75,0,w,.59,.62);B.ball(c,.42,1.04,0,.44,.46,.43);B.cone('#deab58',.76,.99,0,.25,.33,.21);B.ball(lightC,-.12,.82,.30,.53,.21,.16);B.ball(lightC,-.12,.82,-.30,.53,.21,.16);eyes(.57,1.10,.20);};
 const rodent=()=>{B.ball(c,0,.43,0,.83,.53,.64);B.ball(c,.46,.54,0,.44,.42,.42);B.ball(lightC,.38,.84,.22,.25,.31,.18);B.ball(lightC,.38,.84,-.22,.25,.31,.18);eyes(.7,.6,.17);tail(-.34,.41,0,-.98,.18,0,.09);};
 switch(k){
 case 'monkey':
   // Capuchin: recognizable face, forward limbs, grasping hands and curved tail.
   B.ball(c,0,.80,0,.82,.78,.62);B.ball(c,.22,1.46,0,.59,.59,.57);
   B.ball('#d5b890',.47,1.42,0,.27,.33,.36);
   for(const z of [-.33,.33]){B.seg(c,-.20,.88,z,-.40,.26,z*.95,.18);B.seg(c,.20,.82,z,.34,.25,z,.17);}
   B.seg(c,-.43,.86,0,-.82,1.10,0,.16);B.seg(c,-.82,1.10,0,-1.02,1.44,0,.14);
   B.ball('#2a2923',.52,1.56,.22,.07,.07,.06);B.ball('#2a2923',.52,1.56,-.22,.07,.07,.06);
   break;
 case 'deer':case 'moose':case 'antelope':case 'zebra':
   body(k==='moose'?1.51:1.3,.58,.62,k==='moose'?1.27:1.05);head(.74,k==='moose'?1.55:1.38,.49,.52,.49);fourLeg(k==='moose'?.95:.73,.17,.47);ears(.83,1.69);eyes(.98,k==='moose'?1.6:1.43);
   if(k==='moose'){B.box(dark,1.00,1.37,0,.49,.28,.37);for(const zz of [-.24,.24]){B.seg('#c0a27c',.72,1.81,zz,.95,2.38,zz*1.8,.13);B.ball('#c0a27c',1.01,2.37,zz*1.8,.34,.32,.10);}}
   if(k==='deer'||k==='antelope')for(const zz of [-.21,.21]){B.seg('#b9a07a',.69,1.64,zz,.77,2.15,zz*1.4,.085);B.seg('#b9a07a',.78,2.02,zz*1.3,1.03,2.11,zz*1.6,.07);}
   if(k==='zebra'){
     // Distinctive black-and-white stripes across back, flanks, neck and legs.
     for(let q=0;q<5;q++){
       const xx=-.58+q*.29;
       B.box('#222629',xx,1.33,0,.125,.045,.58);
       B.box('#232528',xx,1.07,.325,.13,.53,.052);
       B.box('#232528',xx,1.07,-.325,.13,.53,.052);
     }
     B.box('#232629',.72,1.62,.10,.095,.46,.08);
     B.box('#232629',.72,1.62,-.10,.095,.46,.08);
     B.box('#242529',.96,1.37,0,.25,.09,.50);
     for(const xx of [-.47,.47])for(const zz of [-.20,.20]){
       B.box('#27282a',xx,.39,zz,.17,.10,.18);
       B.box('#2d2f30',xx,.57,zz,.17,.10,.18);
     }
     B.seg('#3c3838',-.66,1.20,0,-1.03,.94,0,.09);
     B.ball('#292b2c',-1.03,.91,0,.14,.20,.13);
     B.box('#343638',.70,1.79,0,.17,.20,.26);
   }break;
 case 'rabbit':B.ball(c,0,.42,0,.83,.54,.57);B.ball(c,.43,.67,0,.39,.38,.35);for(const z of [-.14,.14]){B.box(c,.46,1.15,z,.15,.73,.16);B.box('#d8aaab',.53,1.19,z,.055,.51,.09);}eyes(.64,.74,.19);B.ball(lightC,-.44,.38,0,.24,.24,.24);B.ball(lightC,-.25,.17,.28,.34,.23,.20);break;
 case 'rodent':rodent();break;
 case 'fox':case 'wolf':case 'cat':case 'lion':
   body(k==='wolf'?1.3:1.04,.53,.53,.72);head(.65,1.0,.42,.43,.43);fourLeg(.50,.17,.36);ears(.72,1.35);eyes(.88,1.05,.23);
   if(k==='fox'||k==='wolf'){
     B.ball(k==='fox'?lightC:c,-.84,.88,0,.89,.35,.35);
     B.ball(k==='fox'?'#f1e5c7':lightC,-1.19,.90,0,.27,.24,.26); // tail tip
     B.ball(lightC,1.0,.88,0,.29,.19,.28); // pointed muzzle
     B.ball('#292f2f',1.16,.94,0,.095,.08,.09);
     if(k==='wolf')B.ball('#f0e5d4',.76,.68,0,.46,.12,.28); // chest
   }else{
     tail(-.52,.88,0,-.98,1.08,0,.14);
     if(k==='lion'){
       B.ball('#9a6734',.48,1.01,0,.92,.98,.91);
       B.ball('#c78e45',.84,1.03,0,.52,.46,.52); // muzzle emerges from mane
       B.ball('#392a22',1.08,.90,0,.16,.09,.20);
       B.ball('#7e5732',-.96,1.08,0,.17,.17,.17);
     }
   }
   break;
 case 'sloth':B.ball(c,0,.71,0,.76,.88,.59);B.ball(lightC,.29,1.23,0,.48,.45,.47);for(const z of [-.24,.24])B.seg(c,-.23,.82,z,-.45,.12,z,.20);eyes(.51,1.27,.22);break;
 case 'toucan':bird(.85);B.box('#e6aa37',.97,1.05,0,.74,.31,.29);B.box('#f4c958',1.23,1.05,0,.23,.29,.28);break;
 case 'owl':bird(.83);B.ball('#f4ecdb',.52,1.09,.23,.31,.31,.11);B.ball('#f4ecdb',.52,1.09,-.23,.31,.31,.11);eyes(.78,1.10,.24);B.cone(c,.32,1.38,.22,.15,.28,.15);B.cone(c,.32,1.38,-.22,.15,.28,.15);break;
 case 'roadrunner':bird(.79);B.box(c,-.7,.67,0,.85,.16,.25);for(const z of [-.13,.13])leg(.04,z,.63,.11);break;
 case 'heron':B.ball(c,0,1.10,0,.92,.41,.50);B.seg(c,.35,1.23,0,.58,2.25,0,.18);B.ball(c,.63,2.31,0,.34,.29,.36);B.cone('#e3b95d',.91,2.28,0,.19,.35,.18);for(const z of [-.12,.12])B.seg('#aaa079',-.08,.9,z,-.10,.05,z,.12);eyes(.77,2.35,.16);break;
 case 'caterpillar':case 'larva':for(let i=0;i<6;i++)B.ball(i%2?c:lightC,-.47+i*.18,.23+Math.sin(i*.7)*.04,0,.27,.22,.28);B.ball(eye,.55,.31,.09,.06,.06,.07);break;
 case 'grasshopper':B.ball(c,0,.30,0,.91,.24,.29);B.ball(lightC,.47,.37,0,.30,.29,.25);for(const z of [-.16,.16]){B.seg(dark,-.27,.28,z,-.56,.82,z*2,.13);B.seg(c,-.56,.82,z,-.97,.02,z*2,.08);B.seg(c,.31,.30,z,.47,.06,z*1.4,.065);}B.seg('#e1d5aa',.56,.52,.11,.74,.84,.17,.04);B.seg('#e1d5aa',.56,.52,-.11,.74,.84,-.17,.04);eyes(.6,.43,.16);break;
 case 'snake':for(let i=0;i<7;i++){const a=i*.83,r=.45-i*.038;B.ball(i%2?c:dark,Math.cos(a)*r,.18,Math.sin(a)*r,.35,.25,.35);}B.ball(c,.50,.36,-.22,.4,.28,.32);eyes(.70,.43,.16);break;
 case 'frog':B.ball(c,0,.33,0,.77,.43,.67);B.ball(lightC,.36,.42,0,.33,.3,.48);for(const z of [-.29,.29])B.ball(c,-.43,.20,z,.36,.23,.31);eyes(.53,.60,.24);break;
 case 'fish':case 'tuna':case 'shark':case 'grouper':case 'parrotfish':case 'mudfish':
   fish(k==='tuna'||k==='shark'?1.15:k==='grouper'?1.05:.88);
   if(k==='shark'){B.cone(dark,0,1.31,0,.37,.78,.21);B.ball(lightC,.25,.50,0,.5,.12,.55);}
   if(k==='parrotfish')B.box('#e6ca75',.81,.70,0,.25,.29,.35);
   if(k==='mudfish')for(const z of [-.21,.21])B.ball(eye,.43,1.12,z,.22,.25,.21);
   if(k==='grouper')for(let i=0;i<5;i++)B.ball(dark,-.48+i*.25,.94,.3,.13,.14,.10);
   break;
 case 'snail':B.ball('#9c8067',0,.38,0,.75,.7,.69);B.box(c,.38,.12,0,.7,.21,.51);B.seg(c,.54,.23,.16,.59,.57,.18,.075);B.seg(c,.54,.23,-.16,.59,.57,-.18,.075);break;
 case 'limpet':B.cone(c,0,.30,0,.86,.57,.82);B.disc('#756d62',0,.06,0,.98,.91,.14);break;
 case 'crab':B.ball(c,0,.33,0,.92,.43,.78);for(const z of [-.5,.5])for(const x of [-.4,0,.4])B.seg(dark,x,.24,Math.sign(z)*.21,x-.16,.06,z,.12);for(const z of [-.56,.56])B.ball(lightC,.66,.42,z,.42,.31,.33);for(const z of [-.16,.16])B.seg(c,.22,.46,z,.30,.71,z,.08);eyes(.3,.73,.16);break;
 case 'star':for(let i=0;i<5;i++){const a=i*6.283/5;B.seg(c,0,.17,0,Math.cos(a)*.65,.17,Math.sin(a)*.65,.34);}B.ball(lightC,0,.2,0,.45,.18,.45);break;
 case 'urchin':B.ball(c,0,.36,0,.72,.68,.74);for(let i=0;i<12;i++){const a=i*2.4;B.seg(dark,0,.35,0,Math.cos(a)*.63,.26+(i%3)*.17,Math.sin(a)*.63,.11);}break;
 case 'microAnimal':for(let i=0;i<13;i++){const x=Math.sin(i*4.13)*.48,z=Math.cos(i*3.32)*.45,y=.13+(i%4)*.13;B.ball(i%2?c:lightC,x,y,z,.075,.085,.072);}break;
 default:rodent();
 }
}
function getGeometry(s){if(cached.has(s.id))return cached.get(s.id);const B=makeBuilder();if(s.role==='producer')drawPlant(B,s);else drawAnimal(B,s);const geo=B.finish();cached.set(s.id,geo);return geo;}
window.ECO_MODELS={material:sharedMaterial,getGeometry,cached};
})();
