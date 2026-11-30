document.addEventListener("DOMContentLoaded",()=>{
  const dot=document.querySelector(".cursor-dot");
  if(window.matchMedia("(pointer:fine)").matches){
    window.addEventListener("mousemove",e=>{dot.style.left=e.clientX+"px";dot.style.top=e.clientY+"px";});
    document.querySelectorAll("a,button,.feature").forEach(el=>el.addEventListener("mouseenter",()=>dot.style.scale="3"));
    document.querySelectorAll("a,button,.feature").forEach(el=>el.addEventListener("mouseleave",()=>dot.style.scale="1"));
  }
  const shapes=document.querySelectorAll("[data-parallax]");
  window.addEventListener("mousemove",e=>{
    const x=(e.clientX/window.innerWidth-.5)*22,y=(e.clientY/window.innerHeight-.5)*22;
    shapes.forEach(el=>{const s=Number(el.dataset.parallax);el.style.translate=`${x*s}px ${y*s}px`;});
  });
  if(window.gsap&&window.ScrollTrigger){
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".hero-title span,.hero-title em",{y:70,opacity:0,duration:1,stagger:.12,ease:"power4.out",delay:.2});
    gsap.from(".photo",{scale:.82,opacity:0,rotate:0,duration:1.1,stagger:.18,ease:"power3.out",delay:.55});
    gsap.utils.toArray(".reveal").forEach(el=>gsap.from(el,{y:55,opacity:0,duration:.9,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 82%"}}));
    gsap.utils.toArray(".feature,.chart-card,.collage-card").forEach((el,i)=>gsap.from(el,{y:35,opacity:0,duration:.7,delay:(i%4)*.07,scrollTrigger:{trigger:el,start:"top 88%"}}));
  }else{
    document.querySelectorAll(".reveal").forEach(el=>el.classList.add("visible"));
  }
});