/* A small self-contained parametric renderer. Positions and normals are
 * generated only on a decision change. Scrolling changes camera uniforms. */
function journeyWorld(canvas, motif, tint) {
  const {cos,sin,PI,pow,abs,min,max}=Math, turn=PI*2;
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.substr(i,2),16)/255);
  const add=(a,b)=>a.map((v,i)=>v+b[i]), diff=(a,b)=>a.map((v,i)=>v-b[i]);
  const mul=(a,n)=>a.map(v=>v*n);
  const unit=a=>mul(a,1/(Math.hypot(...a)||1));
  const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X];
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  const ctx=gl?null:canvas.getContext('2d');
  let program,buf,ball,geometry,size,last='',color,track,wire,previous;
  const sphere=(t,u)=>{
    const b=PI*(u-.5);return [cos(t*turn)*cos(b),sin(b),sin(t*turn)*cos(b)];
  };
  function patch(fn,n,m,kind){
    const grid=[];
    for(let i=0;i<=n;i++) for(let j=0;j<=m;j++){
      const t=i/n,u=j/m,p=fn(t,u);
      const tangent=diff(fn(t+.0001,u),fn(t-.0001,u));
      const normal=unit(cross(tangent,diff(fn(t,u+.0001),fn(t,u-.0001))));
      grid.push([...p,...normal,kind,t]);
    }
    for(let i=0;i<n;i++) for(let j=0;j<m;j++){
      const a=i*(m+1)+j,b=a+m+1;
      geometry.push(...grid[a],...grid[b],...grid[a+1],...grid[b],...grid[b+1],...grid[a+1]);
    }
  }
  function tube(fn,r,kind,n=112,m=8){
    const frames=new Map();
    patch((t,v)=>{
      let frame=frames.get(t);
      if(!frame){
        const dir=unit(diff(fn(t+.0001),fn(t-.0001)));
        const x=unit(cross(dir,[0,1,.0001]));
        frame=[fn(t),x,cross(x,dir)];frames.set(t,frame);
      }
      const [a,x,y]=frame;
      return add(a,add(mul(x,r*cos(turn*v)),mul(y,r*sin(turn*v))));
    },n,m,kind);
  }
  const ring=(r,y=0,tilt=0)=>t=>[r*cos(t*turn),y+tilt*sin(t*turn),r*sin(t*turn)];
  function build([a,b,c]){
    color=rgb(motif==='gem'&&b?'#d6e6ff':tint);
    geometry=[];wire=[];
    const radial=(radius,height,loops=1)=>t=>{
      const q=t*turn*loops;
      return [cos(q)*radius(t),height(t),sin(q)*radius(t)];
    };
    // The traveller follows the actual centre line of each surface.
    let width=.09;
    switch(motif){
      case 'helix':
        track=radial(t=>.7-.15*t+.08*sin(t*turn*2),t=>.88-1.76*t,2.7+.55*a);width=.15;break;
      case 'road':
        track=t=>[.54*sin(t*turn*1.28+a*.68),.37-.88*t,-1.15+t*2.18];width=.19;
        for(let i=0;i<20;i++)tube(t=>track((i+t*.53)/20),.009,2,3,4);
        for(let i of [0,1])tube(t=>add(track(.57),[(i-.5)*.19,.05+.25*b*t,0]),.018,2,4,6);
        break;
      case 'cells':
        track=t=>[.75-1.5*t,.54*cos(turn*t),.42*sin(turn*t)];width=.035;
        for(let i=0;i<8+a*3;i++){
          const x=.135*(i-(7+a*3)/2);
          tube(t=>[x,.34-.68*t,.05],.055,i<(b?3:5)?1:0,3,14);
          tube(t=>[x,.33+.04*t,.05],.048,2,2,10);
        }
        break;
      case 'tower':
        track=t=>{let q=t*turn*2;return [.72*cos(q),.85-1.65*t,.72*sin(q)]};width=.025;
        for(let i=0;i<7;i++){
          const y=.16*i-.56,l=.48-.018*i;
          const sq=(t,s)=>[l*cos(t*turn+i*.1),y+s*.04,l*sin(t*turn+i*.1)];
          patch(sq,4,1,2);patch((t,s)=>[...mul(sq(t,0),s)].map((x,j)=>j===1?y:x),4,1,0);
          for(let k=0;k<4;k++){
            const [x,,z]=sq(k*.25,0);tube(t=>[x*.78,y+t*.16,z*.78],.014,1,2,5);
          }
        }break;
      case 'radar':
        track=radial(t=>.15+.68*t,t=>.44-.9*t,2.8);width=.034;
        for(let i=1;i<=4;i++)tube(ring(.2*i,-.55),.009,2,68);
        for(let i=0;i<7;i++){
          const x=.6*cos(i*2.4),z=.52*sin(i*2.4),h=.21+.54*pow(sin(i+a+.3),2);
          tube(t=>[x,-.55+t*h,z],.014,1,2,6);
          patch((t,u)=>add([x,h-.55,z],mul(sphere(t,u),.038)),12,8,2);
        }break;
      case 'drop':
        track=radial(t=>.55+.17*sin(t*PI),t=>.74-1.5*t,1.6);width=.045;
        patch((t,u)=>{const [x,y,z]=sphere(t,u),r=.34-.2*y;return [r*x,.59*y,r*z];},60,42,1);
        tube(ring(.45,-.72),.012,2);break;
      case 'gem':
        track=t=>[.65*cos(turn*t),.65*sin(turn*t),.15*cos(turn*t)];width=.061;
        tube(track,.079,1);
        for(const [r,R,y,Y] of [[.02,.34,.46,.81],[.34,.18,.81,.97],[.18,0,.97,.97]]){
          const sides=a?14:6;
          for(let i=0;i<sides;i++){
            const corner=(x,q)=>[x*cos(turn*q/sides),0,x*sin(turn*q/sides)];
            patch((t,u)=>{const w=r+(R-r)*u;return add(add(mul(corner(w,i),1-t),mul(corner(w,i+1),t)),[0,y+u*(Y-y),0]);},1,1,i%2?1:2);
          }
        }break;
      case 'flame':
        track=radial(t=>.63*(1-t)+.04,t=>1.64*t-.8,1.2);width=.058;
        for(let k=0;k<6;k++)patch((t,u)=>{
          const q=t*3.2+k*turn/6+u*(1-t),r=(.52+.12*sin(t*turn))*(1-t);
          return [r*cos(q)+.13*sin(6*t),t*(1.27+.26*sin(7*k))-.7,r*sin(q)];
        },56,8,k%2);break;
      case 'pulse':
        track=t=>[.83*cos(turn*t),.83*sin(turn*t),.15*sin(turn*t*3)];width=.024;
        tube(t=>[t*1.5-.75,Math.exp(-50*(t-.5)**2)*.5*sin(37*(t-.5)),0],.034,2);
        for(let i=0;i<3*(1+c);i++)tube(t=>mul(track((i+.83*t)/(3*(1+c))),.84),.034,i%2,16);
        break;
      case 'wave':
        track=t=>[t*1.62-.81,.34*sin(t*turn*1.6),.36*cos(t*turn*1.6)];width=.022;
        for(let i=-13;i<=13;i++){
          const h=.12+(.23+.24*cos(i*.74))*(1+.62*cos(i*.2+b*2));
          tube(t=>[i*.062,(t*2-1)*h,.22*sin(i*.3)],.021,i%2,4);
        }break;
      case 'pour':
        track=radial(t=>.61-.52*t,t=>.76-1.2*t,3.3);width=.05;
        patch((t,u)=>[cos(t*turn)*(.12+.58*u),.82*u-.34,sin(t*turn)*(.12+.58*u)],72,5,0);
        tube(ring(.7,.48),.02,2);tube(ring(.43,-.56),.025,1);tube(ring(.36,-.72),.02,1);break;
    }
    function edge(t,s){
      const tangent=unit(diff(track(t+.0001),track(t-.0001)));
      const axis=['gem','pulse'].includes(motif)?[0,0,1]:[0,1,0];
      return add(track(t),mul(unit(cross(tangent,axis)),s*width));
    }
    patch((t,u)=>edge(t,u*2-1),224,5,0);
    for(const s of [-1,1])tube(t=>edge(t,s),.008,2,216,5);
    for(let i=0;i<=180;i++)wire.push(track(i/180));
    if(gl){
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geometry),gl.STATIC_DRAW);
      size=geometry.length/8;
    }
    geometry=null;
  }
  function start(){
    program=gl.createProgram();
    function compile(type,src){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
    }
    compile(gl.VERTEX_SHADER,`
      attribute vec3 point, normal;
      attribute float material, along;
      uniform mat3 rot;
      uniform vec3 center;
      uniform float scale;
      varying vec3 n, pos;
      varying float kind, dist;
      void main(){
        pos=rot*(point*scale+center);
        n=rot*normal;kind=material;dist=along;
        gl_Position=vec4(pos.xy*.93,-pos.z*.25,1.-.2*pos.z);
      }`);
    compile(gl.FRAGMENT_SHADER,`
      precision mediump float;
      uniform float fraction;
      uniform vec3 base;
      varying vec3 n,pos;
      varying float kind,dist;
      void main(){
        vec3 N=normalize(n),V=normalize(vec3(0.,0.,5.)-pos);
        if(dot(N,V)<0.) N=-N;
        vec3 R=reflect(-V,N);
        float light=max(0.,dot(N,normalize(vec3(-.45,.65,.7))));
        float rim=pow(1.-abs(dot(N,V)),2.);
        float panel=smoothstep(.7,.92,cos(R.y*10.+R.x*4.));
        float spec=pow(max(0.,dot(R,normalize(vec3(-.56,.58,.62)))),18.);
        vec3 c=base*(.06+.27*light+.33*rim+.13*panel)+vec3(spec*.88);
        if(kind<.5) c+=base*(.19*step(dist,fraction)+.36*exp(-abs(dist-fraction)*47.));
        else if(kind<1.5) c+=base*(.14+panel*.27);
        else if(kind<2.5) c+=base*(.48+.16*panel);
        else c+=base*(.15+.18*light)+vec3(.7*rim+spec);
        gl_FragColor=vec4(c,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader link failed');
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
    buf=gl.createBuffer();ball=gl.createBuffer();geometry=[];
    patch(sphere,44,32,3);
    gl.bindBuffer(gl.ARRAY_BUFFER,ball);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geometry),gl.STATIC_DRAW);
    last='';
  }
  if(gl){
    start();
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>{start();if(previous)render(...previous);});
  }
  function render(p,options,spin=0){
    previous=[p,options,spin];
    if(last!==options.join(':')){build(options);last=options.join(':');}
    const w=Math.min(1250,Math.ceil(canvas.clientWidth*Math.min(2,devicePixelRatio)));
    if(!w)return;
    if(canvas.width!==w)canvas.width=canvas.height=w;
    const flat=['gem','wave','cells','pulse','road'].includes(motif);
    const yaw=(flat?.36:2.8)*(p-.5)+spin+(options[0]-.5)*.29;
    const pitch=motif==='road'?.51:flat?.08:.29+.16*sin(turn*p);
    const x=cos(yaw),z=sin(yaw),s=sin(pitch),c=cos(pitch);
    const rot=[x,z*s,-z*c,0,c,s,z,-s*x,x*c],center=track(p);
    if(gl){
      gl.viewport(0,0,w,w);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const loc=n=>gl.getUniformLocation(program,n);
      gl.uniform3fv(loc('base'),color);gl.uniform1f(loc('fraction'),p);
      gl.uniformMatrix3fv(loc('rot'),false,rot);
      function draw(buffer,count,position,scale){
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        for(let [name,n,i] of [['point',3,0],['normal',3,3],['material',1,6],['along',1,7]]){
          const index=gl.getAttribLocation(program,name);
          gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,n,gl.FLOAT,false,32,i*4);
        }
        gl.uniform3fv(loc('center'),position);gl.uniform1f(loc('scale'),scale);
        gl.drawArrays(gl.TRIANGLES,0,count);
      }
      draw(buf,size,[0,0,0],1);
      draw(ball,44*32*6,add(center,[0,.055,.038]),.091);
    }else if(ctx){
      function project(v){
        const [a,b,d]=[0,1,2].map(i=>v.reduce((r,k,j)=>r+k*rot[3*j+i],0));
        const f=.45*w/(1-d*.2);return [w/2+a*f,w/2-b*f];
      }
      ctx.clearRect(0,0,w,w);ctx.lineCap='round';
      for(let i=1;i<wire.length;i++){
        ctx.lineWidth=w*.024;ctx.strokeStyle=tint+(i<=180*p?'d9':'66');
        ctx.beginPath();ctx.moveTo(...project(wire[i-1]));ctx.lineTo(...project(wire[i]));ctx.stroke();
      }
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(...project(center),w*.035,0,turn);ctx.fill();
    }
  }
  return render;
}
