import {useEffect} from 'react';
export default function useChatViewport(ref,active){
 useEffect(()=>{
  const el=ref.current;if(!el)return;
  const viewport=window.visualViewport;
  const media=window.matchMedia('(max-width: 760px)');
  const sync=()=>{
   const full=media.matches&&active;
   document.body.classList.toggle('mh-chat-active',full);
   const height=viewport?.height||window.innerHeight;
   const offset=viewport?.offsetTop||0;
   el.style.setProperty('--chat-height',`${Math.max(0,full?height:height-el.getBoundingClientRect().top-8)}px`);
   el.style.setProperty('--chat-top',`${offset}px`);
  };
  sync();window.addEventListener('resize',sync);viewport?.addEventListener('resize',sync);viewport?.addEventListener('scroll',sync);
  return()=>{document.body.classList.remove('mh-chat-active');window.removeEventListener('resize',sync);viewport?.removeEventListener('resize',sync);viewport?.removeEventListener('scroll',sync)};
 },[ref,active]);
}
