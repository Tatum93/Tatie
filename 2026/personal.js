const storeKey='scabo2026-v2';
function readState(){try{return JSON.parse(localStorage.getItem(storeKey)||'{}')||{}}catch{return {}}}
function saveState(update){try{localStorage.setItem(storeKey,JSON.stringify({...readState(),...update}))}catch{}}
const eggMessages=new Map([[28,'A tiny reminder: I love us. ♡'],[80,'Tatie: I was promised snacks for this appearance.'],[125,'Some of my favorite days are the ordinary ones. ♡'],[71,'Tatie: Please inform management that I require more treats.']]);
const tatieMessages=['I would like a treat, please.','I am the real star of this website.','I have reviewed the footage. Not enough me.','I love you. Also, snacks?','I have been a very good boy. No further questions.','My appearance fee is one (1) treat.'];
let toastTimer, lastTatie=-1;
function toast(message){$('toast').textContent=message;$('toast').classList.remove('hidden');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.add('hidden'),4700)}
function savedIndex(){let id=readState().id;return memories.findIndex(m=>m.id===id)}
function updateHome(){let state=readState();$('start').textContent=state.opened?'Relive 2026':'Open your Christmas letter';$('reopen').classList.toggle('hidden',!state.opened)}
function showEnvelope(){let scene=$('envelopeDialog').querySelector('.letter-scene');scene.classList.remove('opened');$('openSeal').disabled=false;$('beginLetter').classList.add('hidden');$('envelopeDialog').showModal()}
function enter(){let pos=savedIndex();if(!readState().opened){showEnvelope();return}if(pos>0&&!readState().finished){$('resumeText').textContent='You left off at memory '+(pos+1)+' of '+memories.length+'.';$('resumeDialog').showModal()}else{go(0)}}
const oldChange=change;change=function(view){oldChange(view);if(view!=='viewer')document.body.removeAttribute('data-season');if(view==='home')updateHome()};
const oldRender=render;render=function(){oldRender();let m=memories[index];let paletteDate=m.date||m.placement_date;let month=paletteDate?Number(paletteDate.slice(5,7)):0;if(month)document.body.dataset.season=month===12||month<=2?'winter':month<=5?'spring':month<=8?'summer':'autumn';else document.body.removeAttribute('data-season');$('stat').textContent=(m.date&&!m.date_inferred?chapter(m)+' • ':'')+memoryLabel(m);$('edgePrev').disabled=index===0;$('edgeNext').setAttribute('aria-label',index===memories.length-1?'Finish slideshow':'Next memory');$('egg').classList.toggle('hidden',!eggMessages.has(index));$('egg').textContent=index===80||index===71?'🐾':'♡';$('media').classList.remove('fade');void $('media').offsetWidth;$('media').classList.add('fade');saveState({id:m.id,finished:false,opened:true})};
function advance(){if(index===memories.length-1){saveState({finished:true});change('ending')}else go(index+1)}
$('start').onclick=$('reviewNav').onclick=$('archive2026').onclick=$('coverEnvelope').onclick=enter;
$('reopen').onclick=showEnvelope;
$('openSeal').onclick=()=>{$('envelopeDialog').querySelector('.letter-scene').classList.add('opened');$('openSeal').disabled=true;$('beginLetter').classList.remove('hidden');$('beginLetter').focus()};
$('beginLetter').onclick=()=>{saveState({opened:true});$('envelopeDialog').close();let pos=savedIndex();if(pos>0&&!readState().finished)enter();else go(0)};
$('closeEnvelope').onclick=()=>$('envelopeDialog').close();$('closeResume').onclick=()=>$('resumeDialog').close();
$('resumeYes').onclick=()=>{$('resumeDialog').close();go(Math.max(0,savedIndex()))};$('resumeNo').onclick=()=>{$('resumeDialog').close();go(0)};
$('edgePrev').onclick=()=>go(index-1);$('edgeNext').onclick=$('next').onclick=advance;
$('endHome').onclick=()=>change('home');$('endReplay').onclick=()=>go(0);
$('tatie').onclick=()=>{let next;do{next=Math.floor(Math.random()*tatieMessages.length)}while(next===lastTatie);lastTatie=next;let t=$('tatie');t.classList.remove('wiggle');void t.offsetWidth;t.classList.add('wiggle');toast('Tatie says: '+tatieMessages[next])};
$('egg').onclick=()=>toast(eggMessages.get(index));
updateHome();
