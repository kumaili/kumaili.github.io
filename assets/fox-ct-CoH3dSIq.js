import{t as e}from"./sight-qfq--mo5.js";var t=`#version 300 es
void main(){
 vec2 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`,n=`#version 300 es
precision highp float;
precision highp sampler3D;
uniform sampler3D scan;
uniform vec2 size;
uniform vec3 camera;
out vec4 colour;
const vec3 dims=vec3(384.,164.,208.);
const float bone=0.28;
float density(vec3 p){
 return texture(scan,vec3(p.z,-p.y,p.x)/dims.zyx+.5).r;
}
void main(){
 float yaw=camera.x, pitch=camera.y, cut=camera.z-192.5;
 vec3 right=vec3(cos(yaw),0.,-sin(yaw));
 vec3 front=vec3(sin(yaw),0.,cos(yaw));
 vec3 ray=-(front*cos(pitch)+vec3(0.,sin(pitch),0.));
 vec3 up=cross(right,ray);
 vec2 screen=(gl_FragCoord.xy-size*.5)*425./size.x;
 vec3 origin=right*screen.x+up*screen.y;
 // Intersect only the visible part of the volume. Inset slightly to avoid
 // extending a boundary voxel across a face of the box.
 vec3 inv=1./(ray+vec3(.000001));
 vec3 a=(-dims*.5-origin)*inv;
 vec3 b=(vec3(cut,82.,104.)-origin)*inv;
 vec3 lo=min(a,b),hi=max(a,b);
 float t=max(max(lo.x,lo.y),lo.z), stop=min(min(hi.x,hi.y),hi.z);
 if(t>=stop)discard;
 vec3 p=origin+t*ray;
 bool section=abs(p.x-cut)<.02 && density(p)>bone;
 bool hit=false;
 for(int i=0;i<580;i++){
   if(t>stop)break;
   if(density(p)>bone){hit=true;break;}
   t+=.82;
   p=origin+t*ray;
 }
 if(!hit)discard;
 if(section){
   colour=vec4(mix(vec3(1.,.22,.08),vec3(1.,.89,.38),density(p)),1.);
   return;
 }
 float stepSize=.41;
 for(int j=0;j<4;j++){
   p+=ray*(density(p-ray*stepSize)>bone?-stepSize:0.);
   stepSize*=.5;
 }
 vec3 e=vec3(1.16,0.,0.);
 vec3 n=normalize(vec3(density(p-e.xyy)-density(p+e.xyy),
                        density(p-e.yxy)-density(p+e.yxy),
                        density(p-e.yyx)-density(p+e.yyx))-.001*ray);
 vec3 light=normalize(up*.84-right*.52-ray*.55);
 float ao=0.;
 for(int i=1;i<=5;i++){
   float d=float(i*i);
   ao+=min(1.,density(p+n*d+up*d*.28)*2.)*.14;
   ao+=min(1.,density(p+light*d+n*1.35)*2.)*.09;
 }
 for(int i=1;i<=5;i++){
   float d=float(i*6);
   ao+=min(1.,density(p+light*d+right*d*.36)*2.)*.065;
   ao+=min(1.,density(p+light*d-right*d*.38)*2.)*.065;
 }
 float diffuse=max(0.,dot(n,light));
 float fill=max(0.,dot(n,-ray));
 float brightness=(.24+.54*diffuse+.20*fill)*(1.-min(.82,ao))*(.91-.00135*t);
 vec3 shade=mix(vec3(.095,.06,.045),vec3(1.045,.99,.88),brightness);
 colour=vec4(shade,1.);
}`;function r(e,r){let i=e.getContext(`webgl2`,{alpha:!0,antialias:!1,depth:!1});if(!i)return;let a=i.createProgram();for(let[e,r]of[[i.VERTEX_SHADER,t],[i.FRAGMENT_SHADER,n]]){let t=i.createShader(e);i.shaderSource(t,r),i.compileShader(t),i.attachShader(a,t),i.deleteShader(t)}if(i.linkProgram(a),!i.getProgramParameter(a,i.LINK_STATUS)||i.getParameter(i.MAX_3D_TEXTURE_SIZE)<384)return;i.useProgram(a),i.bindTexture(i.TEXTURE_3D,i.createTexture());for(let e of[i.TEXTURE_WRAP_S,i.TEXTURE_WRAP_T,i.TEXTURE_WRAP_R])i.texParameteri(i.TEXTURE_3D,e,i.CLAMP_TO_EDGE);if(i.texParameteri(i.TEXTURE_3D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texImage3D(i.TEXTURE_3D,0,i.R8,208,164,384,0,i.RED,i.UNSIGNED_BYTE,r),i.getError()!==i.NO_ERROR)return;let o=i.getUniformLocation(a,`size`),s=i.getUniformLocation(a,`camera`);return(t,n,r,a)=>{let c=Math.min(a?480:1100,Math.round(e.clientWidth*devicePixelRatio));c!==e.width&&(e.width=c,e.height=Math.round(c*.8)),i.viewport(0,0,c,e.height),i.clear(i.COLOR_BUFFER_BIT),i.uniform2f(o,c,e.height),i.uniform3f(s,t,n,r),i.drawArrays(i.TRIANGLES,0,3)}}var i=e=>Math.max(0,Math.min(1,e)),a=e=>{let t=i(e);return t*t*(3-2*t)},o=9400;async function s(t,n){let s=e=>t.querySelector(e),c=s(`.spread .print`),l=s(`.ctTools`),u=s(`.ctTools input`),d=Number(u.min),f=Number(u.max),p=s(`.ctPlay`),m=s(`.ctReset`),h=new Image;h.src=`/data/red-fox-ct.webp`;try{await h.decode()}catch{return}if(h.naturalWidth!==4992||h.naturalHeight!==2624)return;let g=document.createElement(`canvas`),_=document.createElement(`canvas`),v=document.createElement(`span`);g.width=208,g.height=164,g.className=`ctSlice`,v.className=`ctStatus`;let y=g.getContext(`2d`,{willReadFrequently:!0});function b(e){y.drawImage(h,e%24*208,Math.floor(e/24)*164,208,164,0,0,208,164)}let x=new Uint8Array(0xc7e000);for(let e=0;e<384;e++){b(e);let t=y.getImageData(0,0,208,164).data;for(let n=0;n<t.length;n+=4)x[e*208*164+n/4]=t[n]}let S=r(_,x);_.className=`ctModel`,_.tabIndex=0,_.setAttribute(`aria-label`,`Red fox skull. Drag or use arrow keys to rotate. Home resets the view.`),_.setAttribute(`role`,`group`),g.setAttribute(`aria-label`,`Transverse CT section of the red fox skull`),S?(c.append(_),c.classList.add(`ctReady`)):(g.classList.add(`ctOnly`),s(`.ctHint`).textContent=`CT slices`),c.append(g,v),l.hidden=!1;let C=-.19,w=.12,T=384,E=0,D=0,O=0,k=!1,A=!n.matches,j=0,M=!1,N=!1;function P(e=!1){let t=T===384;g.hidden=t,t||b(T-1),u.value=String(t?f:T);let n=t?`Whole skull`:`Slice `+T+` / 384`;u.setAttribute(`aria-valuetext`,n),v.textContent=t&&A?`Red fox · CT`:n,p.textContent=A?`Pause`:M||E>=o?`Replay`:`Play`,S?.(C,w,T,e)}function F(e){if(O=0,!k||!A||document.hidden)return;if(D&&e-D<32){O=requestAnimationFrame(F);return}E=Math.min(o,E+(D?Math.min(e-D,100):0)),D=e,S&&(C=-.19+Math.PI*2*a(E/4300)+.92*(a((E-3800)/1200)-a((E-8100)/1300)),w=.12+.19*Math.sin(Math.PI*i(E/4300)));let t=S?(E-4750)/3900:E/o;T=t<0||t>=1?384:Math.round(d+(f-1-d)*t),A=E<o,P(A),A&&(O=requestAnimationFrame(F))}function I(){cancelAnimationFrame(O),D=0,A&&k&&!document.hidden&&(O=requestAnimationFrame(F))}function L(){A=!1,M=!0,I()}function R(){L(),C=-.19,w=.12,T=384,E=0,M=!1,N=!1,P()}function z(){L(),P(!0),clearTimeout(j),j=window.setTimeout(()=>{A||P()},130)}p.onclick=()=>{!A&&(M||E>=o)&&R(),A=!A,I(),P()},m.onclick=R,u.oninput=()=>{T=u.valueAsNumber===f?384:u.valueAsNumber,N||(C=T===384?-.19:.72,w=.12),z()};let B,V=0,H=0;_.onpointerdown=e=>{e.isPrimary&&e.button===0&&(_.setPointerCapture(e.pointerId),B=e.pointerId,V=e.clientX,H=e.clientY)};let U=e=>{w=Math.max(-1.5,Math.min(1.5,w+e))};_.onpointermove=e=>{e.pointerId===B&&(N=!0,C-=(e.clientX-V)*5/_.clientWidth,U((e.clientY-H)*4/_.clientWidth),V=e.clientX,H=e.clientY,z())},_.onlostpointercapture=()=>{B=void 0},_.onkeydown=e=>{if(e.key===`Home`)e.preventDefault(),R();else{if(e.key===`ArrowRight`)C-=.15;else if(e.key===`ArrowLeft`)C+=.15;else if(e.key===`ArrowUp`)U(-.15);else if(e.key===`ArrowDown`)U(.15);else return;e.preventDefault(),N=!0,z()}},_.addEventListener(`webglcontextlost`,()=>{L(),_.remove(),g.hidden=!0,v.hidden=!0,c.classList.remove(`ctReady`),l.hidden=!0}),n.addEventListener(`change`,()=>{n.matches&&R()}),document.addEventListener(`visibilitychange`,I),new ResizeObserver(()=>{A||P()}).observe(c),e(e=>{k=e.isIntersecting,I()},{threshold:.35}).observe(c),P()}export{s as mountFox};