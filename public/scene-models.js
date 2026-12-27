/* Lightweight product meshes for the cinematic collection. modelFor is
 * serialised into single-file sites; keep its geometry helpers inside it. */
(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CineModels = factory();
})(typeof self !== 'undefined' ? self : this, function() {
  'use strict';

  function modelFor(kind, variant) {
    const {sin, cos, abs, sign, PI, max, min, hypot, floor, sqrt} = Math;
    const tau = 2 * PI, id = abs(Math.trunc(variant) || 0) % 10;
    const meshes = [];
    const B='body', G='brass', P='porcelain', K='ink', W='#fff8ed', S='#a7b8be';
    const wood='#9e613d', bark='#512c22', jade='#528472', cherry='#c5443e';
    const pair=[-1,1];
    function surface(mat, rows, cols, point) {
      const points=[];
      for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++) points.push(point(i/cols*tau,j/rows));
      meshes.push({points,material:mat,rows,cols});
    }
    // Model in local coordinates, then rotate whole assemblies about their origin.
    function group(x,y,z,rx,ry,rz,build) {
      const first=meshes.length;
      build();
      for(let m=first;m<meshes.length;m++) for(const p of meshes[m].points) {
        const [a,b,c]=p;
        const yy=b*cos(rx)-c*sin(rx), zz=b*sin(rx)+c*cos(rx);
        const xx=a*cos(ry)+zz*sin(ry);
        p[0]=x+xx*cos(rz)-yy*sin(rz);
        p[1]=y+xx*sin(rz)+yy*cos(rz);
        p[2]=z+zz*cos(ry)-a*sin(ry);
      }
    }
    function ell(mat,x,y,z,w,h=w,d=w,segments=28) {
      surface(mat,segments/2,segments,(a,t)=>[
        x+w*sin(a)*sin(t*PI), y-h*cos(t*PI), z+d*cos(a)*sin(t*PI)
      ]);
    }
    function lathe(mat,x,z,path,depth=1,ribs=0,segments=44) {
      surface(mat,path.length-1,ribs?max(segments,ribs*5):segments,(a,t)=>{
        const [y,r]=path[Math.round(t*(path.length-1))];
        const radius=r*(ribs ? 1+.022*cos(ribs*a) : 1);
        return [x+radius*sin(a),y,z+depth*radius*cos(a)];
      });
    }
    function drum(mat,x,y,z,r,h,depth=1,ribs=0) {
      const b=min(h*.16,r*.07);
      lathe(mat,x,z,[[y-h/2,0],[y-h/2,r-b],[y-h/2+b,r],[y+h/2-b,r],[y+h/2,r-b],[y+h/2,0]],depth,ribs);
    }
    function box(mat,x,y,z,w,h,d,r=3) {
      r=min(r,w*.49,d*.49,h*.49);
      // Four rounded vertical edges joined by level top and bottom caps.
      const ys=[0,0,r*.35,h-r*.35,h,h];
      const corners=[];
      for(let i=0;i<4;i++) for(let j=0;j<=4;j++) {
        const a=(i+j/4)*PI/2;
        corners.push([(i<2?1:-1)*(w/2-r)+r*sin(a),(i===0||i===3?1:-1)*(d/2-r)+r*cos(a)]);
      }
      // Duplicate rows just inside the bevel to give the large faces flat normals.
      surface(mat,ys.length-1,20,(a,t)=>{
        const [u,v]=corners[Math.round(a/tau*20)%20];
        const row=Math.round(t*(ys.length-1));
        const yOffset=ys[row];
        const scale=row===0||row===5?0:row===1||row===4?.99:1;
        return [x+u*scale,y+yOffset-h/2,z+v*scale];
      });
    }
    // Tubes follow a sampled centreline. Keeping the transverse frame aligned
    // with the normal of its plane prevents twists on hooks and handles.
    function tube(mat,r,curve,n=36,axis=[0,0,1],sides=10) {
      const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
      const unit=v=>v.map(x=>x/(hypot(...v)||1));
      let base,U,V;
      surface(mat,n,sides,(a,t)=>{
        if(!a) {
          base=curve(t);
          const lo=curve(max(0,t-.001)), hi=curve(min(1,t+.001));
          const tangent=unit(hi.map((v,i)=>v-lo[i]));
          U=unit(cross(axis,tangent)); V=cross(tangent,U);
        }
        return base.map((v,i)=>v+r*(U[i]*cos(a)+V[i]*sin(a)));
      });
    }
    function ring(mat,x,y,z,w,h,r) {
      tube(mat,r,t=>[x+w*cos(t*tau),y+h*sin(t*tau),z],60);
    }
    function band(mat,y,r,w) {
      tube(mat,w,t=>[r*cos(t*tau),y,r*sin(t*tau)],52,[0,1,0]);
    }
    function line(mat,r,a,b) {
      const d=b.map((v,i)=>v-a[i]);
      tube(mat,r,t=>a.map((v,i)=>v+t*d[i]),1,abs(d[2])>.8*hypot(...d)?[1,0,0]:[0,0,1]);
    }
    function spin(n,fn) {
      for(let i=0;i<n;i++) group(0,0,0,0,i*tau/n,0,()=>fn(i));
    }
    function seal(x,y,z,r) {
      group(x,y,z,PI/2,0,0,()=>{
        drum(G,0,0,0,r,6);
        drum(K,0,4,0,r*.85,3);
        ell(G,0,7,0,r*.36,3,r*.54,14);
      });
    }
    function cup(tea,tall=false) {
      const h=tall?130:84, base=tall?97:78;
      lathe(B,0,0,[[-h+22,0],[-h+22,124],[-h,128],[-h-4,138],[-h,145],
        [0,141],[h*.61,(base+140)/2],[h,base],[h+6,base-6],[h+6,0]],1,tea?20:0);
      band(G,-h,139,5);
      drum(tea?'#ad5e20':bark,0,-h+14,0,132,5);
      if(!tea) {
        drum('#c08757',0,-h+10,0,121,4);
        for(const s of pair) tube(P,6,t=>[s*90*sin(PI*t),-h+6,76-145*t],24,[0,1,0]);
      }
      ring(G,145,0,0,74,h*.75,15);
      drum(P,0,h+16,0,206,17);
      band(G,h+6,198,4);
    }
    function lid(y,r) {
      lathe(B,0,0,[[y-r*.24,0],[y-r*.21,r*.65],[y-6,r],[y,r],[y,0]]);
      band(G,y,r,4);
      ell(G,0,y-r*.32,0,r*.18,r*.14,r*.18,18);
    }
    function leaves(n) {
      for(let i=0;i<n;i++) {
        const s=i%2?1:-1;
        group(0,105-i*52,0,-.1*i,s*.45,s*(1.25-.095*i),()=>{
          surface(i%3?B:jade,18,12,(a,t)=>{
            const u=a/PI-1;
            return [u*57*sin(PI*t)**.75,-162*t,24*sin(PI*t)*(1-abs(u))+29*t*t];
          });
          tube('#c6d69d',2,t=>[0,-155*t,24*sin(PI*t)+29*t*t],14);
        });
      }
      line(jade,6,[0,195,0],[0,-165,0]);
    }
    if(kind==='tea') {
      if(id===0||id===8) {
        ell(B,0,22,0,162,id===8?116:132,142,44);
        lid(-77,104);
        drum(G,0,id===8?133:143,0,76,12);
        tube(B,29,t=>[-121-131*t,34-131*t*t,0]);
        if(id===8) tube(G,13,t=>[148*cos(t*PI),-8-214*sin(t*PI),0]);
        else ring(G,145,1,0,91,84,17);
      } else if(id===1) cup(true);
      else if(id===2||id===6) {
        lathe(B,0,0,[[-52,0],[-75,154],[-92,178],[-91,186],[8,149],[55,112],[84,66],[105,65],[105,0]],1,id===2?24:0);
        band(G,-91,181,6);
        if(id===6) { lid(-92,167); drum(P,0,117,0,195,16); }
        else drum('#82a34a',0,-70,0,165,6);
      } else if(id===3||id===7) {
        if(id===3) drum(B,0,16,0,135,264,1,36);
        else lathe(B,0,0,[[-150,76],[-105,82],[-84,136],[-43,154],[111,145],[162,106],[163,0]]);
        drum(wood,0,-142,0,id===3?139:92,53);
        band(G,-118,id===3?138:84,6);
        seal(0,13,id===3?137:152,57);
      } else if(id===4) {
        lathe(B,0,0,[[-145,0],[-145,108],[-83,80],[9,72],[93,101],[134,93],[166,69],[170,0]],1,18);
        band(G,-144,108,6); drum(P,0,176,0,158,15);
      } else if(id===5) leaves(5);
      else {
        box(P,-23,46,0,218,247,77,23);
        box(G,-23,-77,0,207,14,76);
        tube(wood,3,t=>[-20+212*t,-83-121*sin(PI*t)+34*t,0]);
        box(B,192,0,0,86,103,24,7);
        group(-20,47,40,0,0,.6,()=>ell(B,0,0,0,30,66,6));
      }
    } else if(kind==='coffee') {
      if(id===0||id===6) cup(false,id===6);
      else if(id===1) {
        lathe(P,0,0,[[-153,119],[175,91],[180,0]]);
        lathe(B,0,0,[[-84,117],[79,104]]);
        lathe(K,0,0,[[-199,0],[-199,105],[-180,110],[-170,130],[-148,132],[-145,118]]);
        seal(0,0,111,41);
      } else if(id===2) {
        lathe(B,0,0,[[-157,119],[-8,85],[8,79],[20,88],[151,120],[169,108],[170,0]],1,0,8);
        lid(-157,118); band(K,12,84,9);
        tube(K,16,t=>[102+76*sin(PI*t)+41*t,-135+161*t,0]);
        group(-116,-123,0,0,0,-.56,()=>box(S,0,0,0,45,105,62));
      } else if(id===3) {
        lathe(B,0,0,[[-176,0],[-176,162],[-22,53],[-10,50]],1,22);
        drum(wood,0,-6,0,129,17);
        lathe(P,0,0,[[0,69],[21,79],[126,143],[149,143],[165,120],[166,0]]);
        ring(wood,107,84,0,76,56,11);
      } else if(id===4) {
        for(const s of pair) group(97*s,56*s,0,.2,-.25,s*.55,()=>{
          ell(s===1?B:wood,0,0,0,88,150,62);
          tube(bark,8,t=>[12*sin(t*tau),-141+282*t,60*sqrt(1-(t*2-1)**2)],34);
        });
      } else if(id===7) {
        box(B,0,0,0,253,328,142,36);
        for(const s of pair) box(wood,0,s*160,0,269,27,142,8);
        seal(0,-5,72,65);
      } else if(id===8) {
        lathe(bark,0,0,[[-175,47],[-86,50],[-42,93],[-12,101],[177,101],[181,0]]);
        drum(G,0,-178,0,56,39,1,18);
        drum(B,0,65,0,103,143); seal(0,61,104,33);
      } else {
        drum(B,0,33,0,102,237);
        for(const y of [-91,152]) drum(G,0,y,0,109,25);
        if(id===5) {
          ring(K,105,37,0,71,95,13); line(K,7,[0,-90,0],[0,-180,0]);
          ell(K,0,-172,0,39,26,39);
        } else {
          drum(wood,0,-120,0,98,38,1,26); band(K,47,102,7);
          line(S,10,[0,-157,0],[132,-157,0]); ell(wood,137,-175,0,31);
        }
      }
    } else if(kind==='perfume') {
      if(id===6) {
        for(let i=0;i<3;i++) for(let j=0;j<8;j++) {
          group(0,0,0,0,0,j*PI/4+i*.3,()=>{
            group(0,99-23*i,i*37,.25+.3*i,0,0,()=>ell(B,0,0,0,69-i*13,95-i*15,22,18));
          });
        }
        ell(G,0,0,103,49);
      } else if(id===4) {
        drum(B,0,52,0,139,247);
        drum(P,0,-72,0,125,8);
        seal(0,52,139,50);
        line(K,5,[0,-78,0],[0,-109,0]);
        lathe('#ffae42',0,0,[[-204,0],[-151,23],[-126,28],[-109,19],[-105,0]]);
      } else if(id===3) {
        ell(B,0,85,0,126,108,126);
        drum(G,0,-17,0,62,57);
        spin(7,()=>line(wood,5,[0,-25,17],[0,-240,104]));
      } else {
        const radius=[152,127,137,0,0,105,0,61,85,150][id];
        if(id===0) ell(B,0,46,0,152,144,101,42);
        else if(id===1) box(B,0,38,0,256,275,133,23);
        else if(id===7) drum(B,0,45,0,61,248);
        else lathe(B,0,0,[[-90,43],[-76,radius*.67],[-56,radius*.91],[-25,radius],[140,radius],[171,radius*.87],[172,0]],
          id===2 ? .6 : .9,id===9?0:19,id===9?8:44);
        drum(G,0,-101,0,54,34); drum(G,0,-124,0,62,16);
        if(id===5) ell(G,0,-167,0,64,71,64);
        else if(id===8) { drum(K,0,-127,0,55,73); ell(K,0,-171,0,27,53,27); }
        else if(id===7) drum(G,0,-142,0,61,108);
        else drum(K,0,-168,0,id===0?49:89,id===2?98:69,1,24);
        seal(0,44,[100,67,82,0,0,94,0,60,77,142][id],radius*.32);
      }
    } else if(kind==='jewelry') {
      const jewel=(x,y,z,r)=>group(x,y,z,0,0,0,()=>{
        lathe(B,0,0,[[-r*.7,0],[-r*.7,r*.57],[-r*.32,r],[0,r],[r,0]],1,0,9);
        band(G,-r*.13,r,4);
      });
      if(id===0) {
        ring(G,0,31,0,137,128,21); jewel(0,-106,0,91);
      } else if(id===1) {
        ring(G,0,69,0,89,109,11);
        ell(B,0,78,0,64,77,56);
        ring(G,0,-60,0,19,26,6);
        for(const s of pair) line(G,5,[0,-61,0],[s*126,-207,0]);
      } else if(id===2||id===9) {
        group(0,0,0,.82,0,0,()=>{
          band(G,0,142,id===9?28:8);
          if(id===2) ell(B,0,0,141,41);
          spin(id===9?14:18,()=>ell(id===9?B:P,0,0,148,id===9?24:26,29,id===9?43:27,16));
        });
      } else if(id===3||id===7) {
        for(const s of pair) group(s*100,0,0,0,-s*.28,s*.15,()=>{
          ring(G,0,-121,0,19,31,6);
          ell(B,0,-112,0,17);
          ring(G,0,33,0,86,129,13);
          if(id===7) { line(G,5,[0,-80,0],[0,54,0]); ell(P,0,63,0,49,69,49); }
          else ell(B,0,151,0,26);
        });
      } else if(id===4) {
        group(0,0,0,.7,0,0,()=>{
          surface(G,2,86,(a,t)=>[155*sin(a*.77),150*t-75,155*cos(a*.77)]);
          for(const y of pair) tube(B,13,t=>[155*sin(t*tau*.77),75*y,155*cos(t*tau*.77)],64,[0,1,0]);
        });
      } else if(id===5) jewel(0,-22,0,184);
      else if(id===6) {
        for(const s of pair) group(60*s,43*s,0,0,-s*.67,0,()=>ring(s===1?G:B,0,0,0,130,130,28));
      }
    }
    if(kind==='realestate') {
      box('#7f8874',0,159,0,382,26,321,14);
      const building=(x,z,width,depth,levels,offset=0)=>{
        for(let i=0;i<levels;i++) {
          const y=146-58*(i+1), dx=x+(i%2)*offset;
          box(B,dx,y+29,z,width,55,depth,4);
          box(P,dx,y,z,width+19,10,depth+15);
          for(let j=-1;j<=1;j++) box('#283a46',dx+width*.288*j,y+28,z+depth/2,width*.26,35,6);
          box('#3e5360',dx+width/2,y+28,z,5,34,depth*.78);
        }
      };
      if(id===0||id===6) { building(-82,4,128,180,2,id===0?60:0); building(77,id===0?0:-28,161,159,id===0?1:2); }
      else if(id===1||id===3) building(0,0,id===1?162:258,144,id===1?7:5,id===1?0:33);
      else if(id===2) {
        building(0,0,216,164,2);
        for(const s of pair) group(s*87,-21,0,0,0,s*.74,()=>box(wood,0,0,0,253,18,232));
        box(B,0,9,0,92,92,146);
      } else if(id===4||id===7) {
        for(const x of pair) for(const z of pair) box(wood,x*132,63,z*82,17,162,17);
        if(id===7) building(0,-36,232,101,2);
        box(P,0,-25,0,347,19,236);
        if(id===4) lathe(B,0,0,[[-182,0],[-53,127],[-38,222]],.8,0,4);
        else box('#4a9ea9',0,143,85,208,9,72);
      } else if(id===5) {building(-75,-25,112,106,6);building(70,36,122,130,4);}
      else if(id===8) building(0,0,307,198,4,12);
      else {building(0,0,273,195,3); group(-31,-174,-28,0,0,0,()=>building(0,0,151,115,2));}
      for(const s of pair) {
        line(wood,4,[s*154,148,122],[s*154,80,122]);
        ell(jade,s*154,82,122,20,38,20,14);
      }
    }
    if(kind==='restaurant') {
      const bun='#df9146', cream='#fff2cf', green='#69984c';
      if(id===0) {
        drum(B,0,149,0,197,20);drum(bun,0,111,0,162,53); drum(bark,0,52,0,176,66);
        box('#ffac19',0,14,0,278,17,278);
        drum(cherry,0,-12,0,169,34);
        lathe(green,0,0,[[-50,136],[-45,189],[-27,183],[-29,98]],1,13);
        ell(bun,0,-68,0,167,82,167,38);
        spin(15,()=>ell(cream,0,-130,104,4,3,11,8));
      } else if(id===1||id===8) {
        for(let i=0;i<4;i++) {
          drum(id===1?bark:bun,0,117-i*55,0,147,48);
          drum(id===1?cream:wood,0,90-i*55,0,146,13);
        }
        if(id===1) spin(8,()=>ell(cherry,0,-100,109,28,31,28,14));
        else box('#ffcf73',0,-101,0,93,45,93,7);
        drum(B,0,151,0,199,16);
      } else if(id===2) {
        lathe(B,0,0,[[-51,0],[-56,203],[-41,205],[79,141],[121,82],[121,0]]);
        drum(bun,0,-53,0,196,8);
        for(const s of pair) line(wood,6,[s*17,-57,5],[146+s*17,-229,20]);
        spin(8,()=>ell(green,0,-68,126,21,17,30,12));
        ell(P,-51,-73,29,46,28,58);ell('#f9a935',-52,-96,30,26,13,28);
      } else if(id===3) {
        lathe(bun,0,0,[[0,97],[239,4],[239,0]],1,23);
        ell(B,0,-42,0,116,97,119);ell(cream,0,-133,0,86);
        ell(cherry,0,-212,0,30);
      } else if(id===4) {
        box(B,0,112,0,351,21,219,11);
        for(const s of pair) {
          drum('#25362e',s*74,24,0,69,144);
          drum(P,s*74,-48,0,62,6);
          ell('#fa8558',s*74,-60,0,46,31,43);
        }
      } else if(id===5) group(0,0,0,-.86,0,0,()=>{
        drum(B,0,28,0,210,17);drum(bun,0,0,0,191,46);
        drum('#f1c875',0,-21,0,166,23);
        spin(7,()=>drum(cherry,0,-33,113,35,8)); drum(cherry,0,-33,0,33,8);
      });
      else if(id===6) {
        for(const s of pair) {
          ell(s===1?cherry:bun,s*82,49,s*28,107,113,102);
          line(wood,8,[s*82,-49,s*28],[s*61,-134,s*28]);
          group(s*104,-119,s*28,0,0,s*.88,()=>ell(B,0,0,0,28,61,13));
        }
      } else if(id===7) {
        drum(B,0,83,0,215,16);lathe(S,0,0,[[-106,0],[-97,72],[-68,126],[-11,165],[76,184]]);
        ell(G,0,-128,0,32);
      } else for(let i=0;i<3;i++) {
        for(const s of pair) ell([B,jade,'#e6a3b0'][i],0,101-i*102+s*22,0,114,31,114);
        drum(cream,0,101-i*102,0,108,20);
      }
    }
    function dial(x,y,z,r,smart=false) {
      group(x,y,z,0,0,0,()=>{
        group(0,0,0,PI/2,0,0,()=>{
          drum(smart?S:G,0,0,0,r,47);drum(smart?K:B,0,24,0,r*.9,6);
        });
        for(let i=0;i<12;i++) group(0,0,0,0,0,i*PI/6,()=>box(P,0,-r*.72,30,6,18,4));
        line(P,5,[0,0,34],[r*.46,-r*.43,34]);
        line(P,6,[0,0,34],[-r*.38,-r*.17,34]);
        ell(cherry,0,0,38,9);
      });
    }
    if((kind==='jewelry'&&id===8)||(kind==='tech'&&id===6)) {
      box(kind==='tech'?B:wood,0,0,0,104,401,29,10);
      dial(0,0,18,109,kind==='tech');
      for(const y of [126,148,170]) ell(K,0,y,15,7,7,3,10);
    }
    if(kind==='fitness') {
      if(id===0||id===4) {
        group(0,0,0,0,-.28,-.51,()=>{
          group(0,0,0,0,0,PI/2,()=>{
            drum(S,0,0,0,22,446);
            for(const s of pair) for(let i=0;i<3;i++) {
              const y=s*(id===0?99+i*42:144+i*29), r=id===0?124-23*i:101;
              drum(i===1?K:B,0,y,0,r,id===0?37:24);
            }
          });
        });
      } else if(id===1) {
        ell(B,0,55,0,143,139,135);ring(K,0,-86,0,99,102,26);
        seal(0,55,135,59);
      } else if(id===2) {
        for(let i=0;i<5;i++) lathe(i%2?B:K,0,0,[[-115+i*48,42],[-115+i*48,158],[-110+i*48,166],[-74+i*48,166],[-69+i*48,158],[-69+i*48,42]]);
      } else if(id===3) {
        lathe(B,0,0,[[-146,47],[-102,82],[-87,98],[167,96],[181,91],[181,0]]);
        drum(K,0,-162,0,62,31);
        drum(S,0,-194,0,33,38); drum(K,0,41,0,101,116,1,25);
        seal(0,44,101,34);
      } else if(id===5) {
        group(0,0,0,0,0,.82,()=>{
          drum(B,0,0,0,101,362,1,28);
          for(const s of pair) {drum(K,0,s*102,0,105,32);drum(K,0,s*180,0,31,8);}
          tube(K,9,t=>[125+74*sin(t*PI),102-204*t,0]);
        });
      } else if(id===6) {
        ell(B,0,-44,0,142,153,122);
        group(-106,22,35,0,0,-.47,()=>ell(B,0,0,0,58,97,55));
        box(K,0,127,0,193,110,135,23);seal(0,121,69,36);
      } else if(id===7) {
        dial(0,16,0,152,true);
        drum(B,0,-163,0,39,51);
        ring(S,0,-211,0,39,40,8);
      } else if(id===8) {
        ell(B,0,0,0,160,160,160,46);
        for(let i=-5;i<=5;i++) band(K,i*24,sqrt(160**2-(i*24)**2),2);
      } else {
        ring(B,0,8,0,154,160,13);
        ring(B,0,-6,-16,132,180,10);
        for(const s of pair) group(s*84,34,80,0,0,s*.34,()=>{
          drum(K,0,0,0,26,214,1,12);
          drum(B,0,-111,0,35,32);
          line(B,8,[0,-127,0],[s*77,-147,-80]);
        });
      }
    }
    if(kind==='clinic') {
      if(id===0) group(0,0,0,0,0,.63,()=>{
        for(const s of pair) {
          const color=s===1?B:P;
          drum(color,0,s*59,0,85,124);
          ell(color,0,s*114,0,85);
        }
      });
      else if(id===1) {
        box(B,0,0,0,119,337,88,14);
        box(B,0,0,0,337,117,87,14);
      } else if(id===2) {
        const helix=(s,t)=>[s*101*cos(t*PI*2.5),t*415-207,s*101*sin(t*PI*2.5)];
        for(const s of pair) tube(s===1?B:jade,21,t=>helix(s,t),70,[0,1,0]);
        for(let i=0;i<13;i++) line(i%2?P:S,9,helix(-1,i/12),helix(1,i/12));
      } else if(id===3) {
        for(const s of pair) {
          ell(W,s*54,-64,0,91,106,105);
          group(s*64,46,0,0,0,-s*.17,()=>ell(W,0,0,0,57,143,74));
        }
        tube(B,8,t=>[152*cos(t*tau),34+52*cos(t*tau),142*sin(t*tau)],58,[0,1,0]);
      } else if(id===4||id===5) {
        const r=id===4?111:162,h=id===4?261:168;
        drum(P,0,39,0,r,h);
        drum(B,0,9-h/2,0,r+4,66,1,id===4?24:0);
        if(id===4) { box(B,0,37,r,103,31,8); box(B,0,37,r,31,103,10); }
        else band(G,40-h/2,r+2,5);
      } else if(id===6) {
        tube(B,15,t=>[107*cos(PI*t),-114+146*sin(PI*t),0]);
        for(const s of pair) {
          line(S,11,[s*107,-114,0],[s*62,-186,0]);
          ell(K,s*59,-187,0,24,16,19);
        }
        tube(B,15,t=>[78-78*cos(t*PI),31+148*sin(t*PI),0]);
        group(156,31,0,PI/2,0,0,()=>{ drum(S,0,0,0,55,32);drum(K,0,20,0,44,17); });
      } else if(id===7) group(0,0,0,0,0,.67,()=>{
        drum(P,0,0,0,54,214); drum(B,0,32,0,56,113);
        drum(S,0,169,0,5,126);drum(S,0,-142,0,27,103);
        drum(B,0,-102,0,79,12);drum(B,0,-193,0,66,18);
        for(let i=0;i<6;i++) box(K,-4,-75+25*i,55,31,5,8);
      });
      else if(id===8) {
        ell(W,0,0,0,164);
        ell(B,33,-2,141,91,91,29);
        ell(K,36,-3,166,42,42,14);
        ell(W,13,-25,180,11);
      } else {
        const trace=[[-191,0],[-96,0],[-54,-48],[-11,89],[34,-165],[77,44],[112,0],[191,0]];
        trace.forEach(([x,y],i)=>{
          ell(B,x,y,0,16,16,16,12);
          if(i) line(B,16,[x,y,0],[...trace[i-1],0]);
        });
      }
    }
    if(kind==='tech') {
      function screen(w,h,z) {
        box(K,0,0,z,w,h,23,10);box(B,0,0,z+12,w-16,h-16,5);
        for(let i=0;i<4;i++) box(i?P:K,-w*.15,-h*.24+i*18,z+16,w*(i%2?.33:.49),8,4);
      }
      if(id===0) {
        tube(B,19,t=>[159*cos(PI*t),39-205*sin(PI*t),0]);
        for(const s of pair) group(s*133,69,0,0,0,-s*.32,()=>{
          ell(K,0,0,0,46,103,83);
          ell(B,s*34,0,0,38,98,79);
          ell(S,s*65,0,0,13,52,44);
        });
      } else if(id===1) group(0,0,0,0,.1,.18,()=>{
        screen(195,359,0);box(K,0,-148,15,64,15,6);
        for(let i=0;i<3;i++) ell(P,(i-1)*48,126,17,16,16,5);
      });
      else if(id===2||id===8) {
        group(0,-34,-16,-.11,0,0,()=>screen(371,218,0));
        if(id===8) {
          box(S,0,108,-16,39,94,28);
          box(S,0,156,-16,189,16,111);
        } else group(0,106,86,-.31,0,0,()=>{
          box(S,0,0,0,371,15,218);
          for(let i=0;i<5;i++) box(K,0,-9,-76+i*22,312,4,15);
          box('#748089',0,-9,61,101,4,53);
        });
      } else if(id===3) {
        box(B,0,0,0,212,354,162,21);
        for(const s of pair) {
          const r=s===1?88:59;
          ell(K,0,s*79,79,r,r,18);
          ring(S,0,s*79,82,r,r,4);ell(B,0,s*79,97,r*.4,r*.4,16);
        }
      } else if(id===4) group(0,0,0,-.77,.11,.41,()=>{
        box(K,0,0,0,278,52,278);
        box(B,0,-40,0,189,36,189);
        for(const s of pair) for(let i=-5;i<=5;i++) {
          box(G,s*152,0,i*22,41,14,12);
          box(G,i*22,0,s*152,12,14,41);
        }
      });
      else if(id===5) {
        box(B,0,0,0,325,207,143,23);box(K,0,-104,0,128,58,124);
        group(0,0,102,PI/2,0,0,()=>{
          drum(K,0,0,0,99,108,1,30);drum(S,0,57,0,85,8);
          ell('#214661',0,65,0,70,12,70);ell(W,-23,76,23,10,2,10);
        });
        drum(S,111,-111,0,26,26,1,12);
      } else if(id===7) {
        box(B,0,-11,0,288,147,112,43);
        for(const s of pair) group(s*129,32,0,0,0,-s*.37,()=>ell(B,0,0,0,61,113,64));
        box(K,-102,-16,62,72,21,12);box(K,-102,-16,62,21,72,13);
        for(const s of pair) {
          ell(P,106+s*27,-16,64,13);
          ell(cherry,106,-16+s*27,64,13);
        }
      } else if(id===9) {
        for(let i=0;i<4;i++){
          const y=i*72-108;
          box(B,0,y,0,303,63,213,12);
          box(K,0,y,108,272,39,8);
          for(let j=0;j<3;j++) ell(j===0?'#8efa8d':P,114-j*22,y,113,5,5,3,8);
        }
      }
    }
    if(kind==='fashion') {
      if(id===0||id===9||id===5) {
        if(id===5) {
          ring(K,0,-134,0,46,51,9);
          box(B,0,9,0,249,309,159,57);
          box(wood,0,79,82,193,122,65,27);
          box(G,0,42,118,173,10,7);
          for(const s of pair) ring(K,s*84,0,-85,29,132,14);
        } else {
          const tote=id===9;
          const w=tote?230:324;
          for(const s of pair) ring(wood,0,-75,s*48,84,tote?134:91,12);
          box(B,0,54,0,w,tote?255:212,138,24);
          if(tote) for(const s of pair) box(wood,s*82,53,68,23,237,13);
          else {
            box(wood,0,-24,0,w-5,84,148,15);
            seal(0,19,78,31);
          }
        }
      } else if(id===1||id===4||id===7) {
        const dress=id===4, jacket=id===7;
        const path=dress?
          [[-194,36],[-167,99],[-111,86],[-43,64],[0,93],[189,177]]:
          [[-159,52],[-126,123],[-33,106],[157,111]];
        lathe(B,0,0,path,.56,dress?19:0);
        if(!dress) for(const s of pair) group(s*132,jacket?4:-59,0,0,0,-s*(jacket?.14:.53),()=>{
          drum(B,0,0,0,47,jacket?257:117,.83);
          drum(jacket?K:P,0,jacket?142:62,0,46,jacket?37:11,.83);
        });
        if(jacket) {
          box(G,0,19,65,8,275,5);
          for(const s of pair) group(s*35,-89,53,0,0,s*.43,()=>box(K,0,0,0,39,144,20));
        }
        if(dress) drum(G,0,-36,0,73,19,.59);
        else band(K,-159,52,8);
      } else if(id===2) {
        drum(B,0,65,0,209,19,.85);
        lathe(B,0,0,[[-97,0],[-97,91],[-78,105],[61,124]]);
        drum(wood,0,30,0,122,39);
      } else if(id===3) {
        for(const s of pair) {
          ring(G,s*96,0,62,83,69,9); ell(B,s*96,0,62,82,68,13);
          tube(K,6,t=>[s*(172-21*t),17*t*t,-244*t+62]);
        }
        line(G,7,[-21,-9,65],[21,-9,65]);
      } else if(id===6) group(0,0,0,0,-.32,-.2,()=>{
        box(P,0,71,0,392,46,137,20);
        ell(B,-21,32,0,172,53,71);
        box(B,101,-10,0,153,132,134,31);
        ell(K,101,-71,0,55,11,47);
        for(let i=0;i<5;i++) line(P,6,[-67+i*23,15-i*16,-54],[-67+i*23,15-i*16,54]);
        tube(P,6,t=>[-72+202*t,22+15*sin(t*tau),71]);
      });
      else {
        drum(B,0,0,0,158,119);
        box(G,0,0,156,125,103,22);box(K,0,0,165,101,76,11);
        box(G,29,0,174,82,13,13);
      }
    }
    // Fit a turntable, not just the initial camera. A single radius keeps
    // silhouettes in frame even as the user rotates rectangular products.
    let top=Infinity,bottom=-Infinity,left=Infinity,right=-Infinity;
    for(const mesh of meshes) for(const [x,y] of mesh.points) {
      top=min(top,y); bottom=max(bottom,y);left=min(left,x);right=max(right,x);
    }
    const cx=(left+right)/2, cy=(top+bottom)/2;
    let extent=(bottom-top)/2;
    for(const mesh of meshes) for(const [x,y,z] of mesh.points) {
      const radius=hypot(x-cx,z);
      extent=max(extent,radius,abs(y-cy)+.14*radius);
    }
    const scale=.398/extent;
    for(const mesh of meshes) for(const p of mesh.points) {
      p[0]=(p[0]-cx)*scale;
      p[1]=(p[1]-cy)*scale;
      p[2]*=scale;
    }
    return meshes;
  }

  return {modelFor};
});
