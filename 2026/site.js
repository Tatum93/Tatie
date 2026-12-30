const $=id=>document.getElementById(id);
let index=0,mediaIndex=0,mode='home',browse=false,gridOpen=false;
const formatDate=d=>d?new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):'';
const fmt=m=>!m.date||m.date_inferred?'':formatDate(m.date)+(m.date_end&&m.date_end!==m.date?' – '+formatDate(m.date_end):'');
const chapter=m=>{let d=m.date||m.placement_date;return !d?'More memories':d.startsWith('2025')?'New Year’s Eve':new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'long',year:'numeric'})};
const label=a=>a.type==='video'?'Video'+(a.duration?' · '+Math.floor(a.duration/60)+':'+String(a.duration%60).padStart(2,'0'):''):a.live?'Live Photo':'Photo';
const memoryLabel=m=>m.media.length===1?label(m.media[0]):m.media.length+' items';
const current=()=>memories[index];
const currentItem=()=>current().media[mediaIndex];
const atStart=()=>index===0&&mediaIndex===0;
const atFinish=()=>index===memories.length-1&&mediaIndex===current().media.length-1;
const isFull=()=>$('fullDialog').open;
function create(tag,cls,txt){let el=document.createElement(tag);if(cls)el.className=cls;if(txt)el.textContent=txt;return el}
function browseState(){for(let id of ['galleryNav','viewerTools','allMemories','strip'])$(id).classList.toggle('hidden',!browse);$('browseToggle').checked=browse;if(!browse&&mode==='gallery')change('viewer')}
function pauseIn(host){host.querySelectorAll('video').forEach(v=>v.pause())}
function closeFull(){if(isFull())$('fullDialog').close()}
function change(view){if(view==='gallery'&&!browse||view==='viewer'&&!memories.length)return;if(view!=='viewer')closeFull();mode=view;for(let v of ['home','viewer','gallery','ending'])$(v).classList.toggle('hidden',v!==view);for(let [id,v] of [['homeNav','home'],['reviewNav','viewer'],['galleryNav','gallery']]){$(id).classList.toggle('active',view===v);$(id).setAttribute('aria-current',view===v?'page':'false')}if(view==='viewer'&&memories.length)render();else{pauseIn($('media'));$('media').replaceChildren()}window.scrollTo(0,0)}
function go(i,item=0){if(!memories.length)return;index=Math.max(0,Math.min(memories.length-1,i));mediaIndex=Math.max(0,Math.min(current().media.length-1,item));gridOpen=false;if(mode!=='viewer')change('viewer');else render()}
function finishViewer(){closeFull();change('home')}
function stepMedia(delta){if(mode!=='viewer')return;let m=current(),target=mediaIndex+delta;if(target>=0&&target<m.media.length){mediaIndex=target;gridOpen=false;render();return}if(delta>0){if(index<memories.length-1)go(index+1,0);else finishViewer()}else if(index>0)go(index-1,memories[index-1].media.length-1)}
function resetMedia(){let e=$('media');pauseIn(e);e.className='media';e.style.gridTemplateRows='';e.style.removeProperty('--rows');e.replaceChildren()}
function mediaButton(host,txt,fn,cls='live-btn'){const b=create('button',cls,txt);b.type='button';b.onclick=fn;host.append(b);return b}
function itemVisual(host,a,m,{full=false,live=false}={}){
  pauseIn(host);host.replaceChildren();
  const video=a.type==='video'||live;
  if(video){
    let v=create('video');v.src=live?a.live:a.video;v.poster=a.image;v.controls=true;v.playsInline=true;v.preload='metadata';host.append(v);
    if(live){mediaButton(host,'Return to photo',()=>itemVisual(host,a,m,{full}));v.addEventListener('ended',()=>{if(mode==='viewer'&&currentItem()===a&&(!full||isFull()))itemVisual(host,a,m,{full})},{once:true});v.play().catch(()=>{})}
  }else{
    let im=create('img');im.src=a.image;im.alt=m.caption||'Memory photo';
    if(full){host.append(im)}else{let b=create('button','photo-open');b.type='button';b.setAttribute('aria-label','View photo full screen');b.append(im);b.onclick=openFull;host.append(b)}
    if(a.live)mediaButton(host,'▶ Play Live Photo',()=>itemVisual(host,a,m,{full,live:true}));
  }
  if(!full)host.append(create('span','media-badge',live?'Live Photo · motion':label(a)));
}
function renderSingle(){resetMedia();itemVisual($('media'),currentItem(),current())}
function renderGrid(m){resetMedia();$('media').className='media collage'+(m.media.length===3?' three':m.media.length>4?' many'+(m.media.length<=9?' mid':''):'');$('media').style.setProperty('--rows',Math.ceil(m.media.length/2));
  for(let [i,a] of m.media.entries()){
    const b=create('button','collage-cell');b.type='button';b.setAttribute('aria-label','View '+label(a)+' '+(i+1)+' of '+m.media.length+' full screen');
    const im=create('img');im.src=a.image;im.alt='';b.append(im);
    if(a.live||a.type==='video')b.append(create('span','cell-badge',a.type==='video'?'▶ Video':'◉ Live'));
    b.append(create('span','cell-expand','⤢'));b.onclick=()=>{mediaIndex=i;gridOpen=false;render();openFull()};$('media').append(b);
  }
}
function renderMedia(m){if(gridOpen&&m.media.length>1)renderGrid(m);else renderSingle()}
function nextLabel(){if(mediaIndex<current().media.length-1)return current().media[mediaIndex+1].type==='video'?'Next video':'Next photo';return atFinish()?'Finish slideshow':'Next memory'}
function prevLabel(){if(mediaIndex>0)return current().media[mediaIndex-1].type==='video'?'Previous video':'Previous photo';return 'Previous memory'}
function itemPosition(){const m=current(),a=currentItem();return (a.type==='video'?'Video':'Photo')+' '+(mediaIndex+1)+' of '+m.media.length}
function renderFull(){if(!isFull())return;const m=current();itemVisual($('fullMedia'),currentItem(),m,{full:true});const caption=m.caption||'',date=fmt(m);$('fullCaption').textContent=caption;$('fullDate').textContent=date;$('fullNote').hidden=!caption.trim()&&!date;$('fullPosition').textContent=itemPosition()+' · Memory '+(index+1)+' of '+memories.length;$('fullPrev').disabled=atStart();$('fullPrev').setAttribute('aria-label',prevLabel());$('fullNext').setAttribute('aria-label',nextLabel());$('fullNext').textContent=atFinish()?'✓':'›'}
function openFull(){if(mode!=='viewer'||isFull())return;pauseIn($('media'));gridOpen=false;$('fullDialog').showModal();renderFull();$('fullClose').focus()}
function render(){let m=current();renderMedia(m);$('caption').textContent=m.caption||'';$('date').textContent=fmt(m);$('chapterLabel').textContent=chapter(m);$('stat').textContent=chapter(m)+' • '+memoryLabel(m);$('position').textContent='Memory '+(index+1)+' of '+memories.length;$('bar').style.width=(100*(index+1)/memories.length)+'%';$('progress').setAttribute('aria-valuenow',index+1);$('progress').setAttribute('aria-valuemax',memories.length);
  $('prev').disabled=$('edgePrev').disabled=atStart();$('next').textContent=atFinish()?'Finish':nextLabel();$('prev').setAttribute('aria-label',prevLabel());$('next').setAttribute('aria-label',nextLabel());$('edgePrev').setAttribute('aria-label',prevLabel());$('edgeNext').setAttribute('aria-label',nextLabel());
  $('itemPosition').textContent=gridOpen?'All '+m.media.length+' items':itemPosition();$('gridToggle').classList.toggle('hidden',m.media.length===1);$('gridToggle').textContent=gridOpen?'View one at a time':'View all '+m.media.length;$('fullOpen').classList.toggle('hidden',gridOpen);
  $('chapter').value=chapter(m);for(let [i,b] of [...$('strip').children].entries()){b.classList.toggle('selected',i===index);b.setAttribute('aria-current',i===index?'true':'false')}if(browse){let b=$('strip').children[index];if(b){let s=$('strip');s.scrollLeft=Math.max(0,b.offsetLeft-s.offsetLeft-s.clientWidth/2+b.offsetWidth/2)}}
  renderFull();
}
$('browseToggle').onchange=e=>{browse=e.target.checked;browseState()};
$('homeLogo').onclick=$('homeNav').onclick=()=>change('home');$('reviewNav').onclick=()=>change('viewer');$('start').onclick=()=>go(0);$('galleryNav').onclick=$('allMemories').onclick=()=>change('gallery');$('prev').onclick=$('edgePrev').onclick=$('fullPrev').onclick=()=>stepMedia(-1);$('next').onclick=$('edgeNext').onclick=$('fullNext').onclick=()=>stepMedia(1);
$('fullOpen').onclick=openFull;$('fullClose').onclick=closeFull;$('fullDialog').addEventListener('close',()=>{pauseIn($('fullMedia'));$('fullMedia').replaceChildren();if(mode==='viewer'){$('fullOpen').focus({preventScroll:true})}});
$('gridToggle').onclick=()=>{gridOpen=!gridOpen;render()};
$('shuffle').onclick=()=>{let i=index;while(i===index&&memories.length>1)i=Math.floor(Math.random()*memories.length);go(i)};$('chapter').onchange=e=>go(memories.findIndex(m=>chapter(m)===e.target.value));
document.addEventListener('keydown',e=>{if(mode!=='viewer'||['SELECT','VIDEO','INPUT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();stepMedia(1)}if(e.key==='ArrowLeft'){e.preventDefault();stepMedia(-1)}});
function addSwipe(host){let start=null,swipedUntil=0;
  host.addEventListener('touchstart',e=>{if(e.touches.length!==1||e.target.closest('video,button:not(.photo-open)')){start=null;return}start={x:e.touches[0].clientX,y:e.touches[0].clientY}},{passive:true});
  host.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.3){if(e.cancelable)e.preventDefault();swipedUntil=Date.now()+450;stepMedia(dx<0?1:-1)}},{passive:false});
  host.addEventListener('touchcancel',()=>{start=null},{passive:true});
  host.addEventListener('click',e=>{if(Date.now()<swipedUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
}
addSwipe($('media'));addSwipe($('fullMedia'));
for(let c of [...new Set(memories.map(chapter))]){let op=create('option',null,c);op.value=c;$('chapter').append(op)}
memories.forEach((m,i)=>{let a=m.media[0],b=create('button','thumb');b.setAttribute('aria-label','Memory '+(i+1)+': '+fmt(m));let img=create('img');img.src=a.image;img.alt='';img.loading='lazy';b.append(img);if(m.media.length>1||a.type==='video'||a.live)b.append(create('span',null,m.media.length>1?m.media.length+' items':a.type==='video'?'▶':'◉'));b.onclick=()=>go(i);$('strip').append(b);let g=create('button','gallery-item');let gi=create('img');gi.src=a.image;gi.alt='';gi.loading='lazy';let info=create('div','info');info.append(create('small',null,fmt(m)),create('strong',null,m.caption||''));g.append(gi,info);if(m.media.length>1||a.type==='video'||a.live)g.append(create('span','video-mark',m.media.length>1?m.media.length+' items':a.type==='video'?'▶ Video':'◉ Live'));g.onclick=()=>go(i);$('tiles').append(g)});
$('countText').textContent=memories.length+' memories · '+memories.reduce((n,m)=>n+m.media.filter(a=>a.type==='video').length,0)+' videos';$('galleryCount').textContent=memories.length+' memories';$('start').disabled=$('reviewNav').disabled=!memories.length;browseState();
