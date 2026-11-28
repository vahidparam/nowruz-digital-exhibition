/* Load the original exhibition playlist only when a visitor chooses to listen. */
(()=>{
 'use strict';
 const chapter=document.getElementById('exhibit-4'),scroller=chapter.querySelector('.frame-scroll');
 const feature=document.getElementById('nowruz-playlist'),frame=feature.querySelector('iframe');
 const cover=feature.querySelector('.playlist-cover'),load=feature.querySelector('.playlist-load'),note=feature.querySelector('.playlist-player-note');
 function reset(){frame.removeAttribute('src');frame.hidden=true;cover.hidden=false;note.textContent='Listen here, or open Spotify to keep the music with you.';}
 load.hidden=false;
 chapter.querySelectorAll('[data-playlist-link]').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();scroller.scrollTo({top:feature.offsetTop,behavior:'instant'});
  const heading=feature.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true});
 }));
 load.addEventListener('click',()=>{
  document.dispatchEvent(new CustomEvent('nowruz:playlist-open'));
  frame.hidden=false;frame.src=frame.dataset.src;cover.hidden=true;
  note.textContent='Opening the Spotify playlist. You can also open it directly.';frame.focus({preventScroll:true});
 });
 frame.addEventListener('load',()=>{if(frame.hasAttribute('src'))note.textContent='Choose a track in the player, or open Spotify.';});
 document.addEventListener('nowruz:chapter',()=>{if(!chapter.classList.contains('is-active'))reset();});
 document.addEventListener('nowruz:reset',event=>{if(event.detail.id===chapter.id)reset();});
 document.addEventListener('nowruz:string-study',reset);
})();
