import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export type Slide = { src: string; alt: string; title?: string; caption?: string };
export type Effect = 'liquid' | 'ink' | 'pixels' | 'slices' | 'whip';
type Props = { slides: Slide[]; effect?: Effect; intensity?: number; duration?: number; autoplay?: number; className?: string };
const vertex = `attribute vec2 p; varying vec2 uv; void main(){uv=(p+1.)*.5; gl_Position=vec4(p,0.,1.);}`;
const fragment = `precision highp float; varying vec2 uv; uniform sampler2D a; uniform sampler2D b; uniform vec2 box; uniform vec2 sizeA; uniform vec2 sizeB; uniform float progress; uniform float strength; uniform int effect;
vec2 cover(vec2 u,vec2 s){float r=box.x/box.y; float q=s.x/s.y; vec2 scale=r>q?vec2(1.,q/r):vec2(r/q,1.); return (u-.5)*scale+.5;}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){vec2 u=vec2(uv.x,1.-uv.y);float p=progress;float peak=sin(p*3.14159);float n=noise(u*4.+p);vec2 ua=u,ub=u;float m=p;
if(effect==0){vec2 flow=vec2(cos(n*6.28),sin(n*6.28))*.12*strength;ua+=flow*p;ub-=flow*(1.-p);m=smoothstep(n-.25,n+.25,p*1.5-.25);}else if(effect==1){float d=length((u-.5)*vec2(box.x/box.y,1.))+(n-.5)*.25*strength;m=1.-smoothstep(p*1.5-.1,p*1.5+.1,d);}else if(effect==2){float s=mix(1.,50.,peak*strength);ua=ub=(floor(u*box/s)+.5)*s/box;m=step(hash(floor(u*box/s)),p);}else if(effect==3){float band=floor(u.y*9.);m=smoothstep(0.,.3,p*1.4-hash(vec2(band,2.))*.4);ub.x+=(1.-m)*.1;}else{ua.x+=p*.3*strength;ub.x-=(1.-p)*.3*strength;m=smoothstep(.2,.8,p);}gl_FragColor=mix(texture2D(a,cover(ua,sizeA)),texture2D(b,cover(ub,sizeB)),m);}`;
const names: Effect[] = ['liquid','ink','pixels','slices','whip'];

/** Photo carousel with an accessible, reduced-motion / WebGL fallback. */
export function WebGLTransitionSlider({slides,effect='liquid',intensity=.7,duration=1.4,autoplay=6,className=''}:Props){
 const canvas=useRef<HTMLCanvasElement>(null); const engine=useRef<((i:number)=>void)|null>(null); const [index,setIndex]=useState(0); const [paused,setPaused]=useState(false); const [ready,setReady]=useState(false); const start=useRef(0);
 useEffect(()=>{const c=canvas.current;if(!c||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const gl=c.getContext('webgl',{alpha:true}); if(!gl)return;
  const shader=(type:number,src:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,src);gl.compileShader(s);return s};
  const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment),program=gl.createProgram()!;gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const pos=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const uni=(n:string)=>gl.getUniformLocation(program,n);const textures=slides.map(()=>gl.createTexture()!); const sizes=slides.map(()=>[1,1]); const loaded=slides.map(()=>false);let disposed=false,raf=0,current=0,target=0,progress=0; const images:HTMLImageElement[]=[];
  const draw=()=>{if(disposed||!loaded[current]||!loaded[target]){setReady(false);return}setReady(true);const dpr=Math.min(devicePixelRatio,2),w=Math.max(1,Math.round(c.clientWidth*dpr)),h=Math.max(1,Math.round(c.clientHeight*dpr));if(c.width!==w||c.height!==h){c.width=w;c.height=h}gl.viewport(0,0,w,h);gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures[current]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,textures[target]);gl.uniform1i(uni('a'),0);gl.uniform1i(uni('b'),1);gl.uniform2f(uni('box'),w,h);gl.uniform2f(uni('sizeA'),sizes[current][0],sizes[current][1]);gl.uniform2f(uni('sizeB'),sizes[target][0],sizes[target][1]);gl.uniform1f(uni('progress'),progress);gl.uniform1f(uni('strength'),intensity);gl.uniform1i(uni('effect'),names.indexOf(effect));gl.drawArrays(gl.TRIANGLES,0,6)};
  slides.forEach((s,i)=>{const img=new Image();images.push(img);img.crossOrigin='anonymous';img.onload=()=>{if(disposed)return;gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);sizes[i]=[img.naturalWidth,img.naturalHeight];loaded[i]=true;draw()};img.src=s.src});
  engine.current=(next)=>{cancelAnimationFrame(raf);current=target;target=next;progress=0;if(!loaded[current]||!loaded[target]){current=target;draw();return}const start=performance.now();const tick=(now:number)=>{const t=Math.min((now-start)/(duration*1000),1);progress=t*t*(3-2*t);draw();if(t<1)raf=requestAnimationFrame(tick);else{current=target;progress=0;draw()}};raf=requestAnimationFrame(tick)};
  const ro=new ResizeObserver(draw);ro.observe(c);return()=>{disposed=true;cancelAnimationFrame(raf);ro.disconnect();engine.current=null;images.forEach(i=>{i.onload=null});textures.forEach(t=>gl.deleteTexture(t));gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs)};
 },[slides,effect,intensity,duration]);
 const go=(dir:number)=>setIndex(i=>{const next=(i+dir+slides.length)%slides.length;engine.current?.(next);return next});
 useEffect(()=>{if(!autoplay||paused||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const timer=setInterval(()=>go(1),autoplay*1000);return()=>clearInterval(timer)},[autoplay,paused,slides.length]);
 return <div className={`slider ${className}`} role="region" aria-roledescription="carousel" aria-label="Foundation photo stories" tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)}} onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={()=>setPaused(false)} onPointerDown={e=>{start.current=e.clientX}} onPointerUp={e=>{const d=e.clientX-start.current;if(Math.abs(d)>50)go(d<0?1:-1)}}>
  <img className="slider-image" src={slides[index].src} alt={slides[index].alt}/><canvas ref={canvas} className="slider-canvas" style={{opacity:ready?1:0}} aria-hidden="true"/><div className="slider-shade"/>
  <div className="slider-content"><div aria-live="polite"><span className="eyebrow light">A LITTLE LOVE GOES A LONG WAY</span><h3>{slides[index].title}</h3><p>{slides[index].caption}</p></div><div className="slider-controls"><span>{String(index+1).padStart(2,'0')} <i/> {String(slides.length).padStart(2,'0')}</span><button onClick={()=>go(-1)} aria-label="Previous photo"><ArrowLeft size={18}/></button><button onClick={()=>go(1)} aria-label="Next photo"><ArrowRight size={18}/></button></div></div>
 </div>
}
export default WebGLTransitionSlider;
