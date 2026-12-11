import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
/** Scroll choreography and pointer detail, designed to gracefully stand still. */
export function useFoundationMotion(){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=root.current;if(!el)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced)return;
  const ctx=gsap.context(()=>{
   gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach(el=>gsap.from(el,{y:42,opacity:0,duration:1.05,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 91%',once:true}}));
   gsap.to('.ticker-track',{xPercent:-50,duration:32,ease:'none',repeat:-1});
   gsap.to('.statement-orbit',{rotation:35,ease:'none',scrollTrigger:{trigger:'.mission',start:'top bottom',end:'bottom top',scrub:1}});
   gsap.fromTo('.mission-rule',{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{trigger:'.mission',start:'top 75%',end:'center center',scrub:1}});
   gsap.to('.hero-photo img',{scale:1.16,yPercent:6,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
   gsap.to('.hero-drawing',{rotation:30,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
   gsap.to('.reading-progress',{scaleX:1,ease:'none',scrollTrigger:{trigger:document.documentElement,start:'top top',end:'bottom bottom',scrub:.1}});
  },el);
  const glow=el.querySelector<HTMLElement>('.pointer-glow');
  const fine=window.matchMedia('(pointer: fine)');
  const move=(event:PointerEvent)=>{if(!fine.matches||!glow)return;gsap.to(glow,{x:event.clientX,y:event.clientY,duration:.65,ease:'power3.out',overwrite:true});glow.classList.add('visible')};
  const leave=()=>glow?.classList.remove('visible');
  window.addEventListener('pointermove',move,{passive:true});document.documentElement.addEventListener('mouseleave',leave);
  return()=>{window.removeEventListener('pointermove',move);document.documentElement.removeEventListener('mouseleave',leave);ctx.revert()};
 },[]);return root;
}
