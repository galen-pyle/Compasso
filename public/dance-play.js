// One song clock feeds the moving pair, the calls and the landing windows.
// Freestyle shares only the clock. Its observer never receives a choreography.
function createDancePlay({cast,focus,inFocus,setup,restore,moves,drawPair,decodeDrill}){
 const root=$('music'),video=$('matchVideo'),hud=$('matchHUD');
 const camera=createJamCamera({video,onFrame,onError:back});
 const role=()=>$('matchRole').value;
 const chosen=()=>pool.filter((_,i)=>boxes[i].checked);
 const name=r=>r==='lead'?'Lead':'Follow';
 const icons={left:'←',right:'→',forward:'↑',back:'↓',place:'◎',turn:'↻'};
 const labels={basic:'Passo básico',lat:'Lateral',vir:'Viradinha',turn:'Turning steps',spot:'Básico no lugar'};
 const ideas={
   basic:'Return to a forward and back basic for one phrase.',
   vir:'From a basic, open a small lane to the lead’s right. Let the follow turn and return on their own axis.',
   lat:'Try a lateral after a basic. Open the lane before the first quick.',
   spot:'Try one phrase in place. Keep the transfers clear as you shorten the steps.'
 };
 const clock=()=>performance.now()/1000;
 let config,pool,boxes,old,free,state='',id=0,raf,previewAt,tracker,stable,round;

 function screen(next){
   state=next;
   const live=next==='play';
   if(next)root.dataset.match=next;
   else {delete root.dataset.match;delete root.dataset.game;delete root.dataset.pad}
   $('matchBar').hidden=!next;
   for(const k of ['Setup','Check','Results'])$('match'+k).hidden=next!==k.toLowerCase();
   for(const k of ['Stats','Pause','Finish','HUD'])$('match'+k).hidden=!live;
   $('matchMirror').hidden=next!=='check'&&(!live||round.tap);
   set('matchTitle',live?(free?'Freestyle':'Called mix'):'Rhythm game');
   if(next)window.scrollTo(0,0)
 }
 function options(){
   const both=role()==='both',n=chosen().length,valid=free||n>=2;
   set('matchTotal',n+' moves · '+(valid?'Choose your mix':'Choose at least two'));
   set('matchAll',n===boxes.length?'Clear all':'Select all');
   set('matchPrivacy',(both?'Both dancers must agree. Lead starts on the left in the mirror. ':'')+
     'Camera analysis stays on this device. No microphone or recording.');
   $('matchCamera').disabled=$('matchTap').disabled=!valid;
   $('matchTap').hidden=free||both
 }
 function selectMode(mode){
   free=mode==='freestyle';root.dataset.game=mode;
   press('pickMix',!free);press('pickFree',free);
   set('matchHeading',free?'You lead the dance':'Catch the next call');
   set('matchHow',free?'Music only. Dance your own mix and score on timing. See likely steps and a practice idea after the song.':
     'Follow the pair. Hear the next move a few seconds early. Land six in a row for 50 bonus points.');
   $('matchRepertoire').hidden=$('matchCoach').hidden=free;
   back()
 }
 function open(mode,settings={}){
   if(state)return;
   config=setup();
   old={focus:inFocus(),angle:$('viewAngle').value,tags:['leadTag','followTag'].map(k=>$(k).textContent)};
   focus(true);pool=moves();
   const list=$('playMoves');list.replaceChildren();
   const saved=pool.filter(m=>book.checks[m.n-1]).map(m=>m.n);
   const selection=settings.selection??(saved.length>=2?saved:[1,2,3]);
   boxes=pool.map(m=>{
     const label=el('label'),box=el('input');
     box.type='checkbox';box.checked=selection.includes(m.n);box.onchange=options;
     label.append(box,m.pt);list.append(label);return box
   });
   $('matchBasic').checked=settings.basic??true;
   $('matchRole').value=settings.partner?'both':settings.partner===false&&cast.role==='both'?'lead':cast.role;
   $('matchPace').value=settings.pace??config.pace;
   $('matchVoice').value=(settings.quiet||config.voice==='none'||!+$('coachLevel').value)?'none':config.voice==='br'?'br':'mix';
   $('matchSong').replaceChildren(...config.songs.map((s,i)=>new Option(s.title+' · '+Math.round(s.bpm)+' bpm',i)));
   $('matchSong').value=config.selected;
   $('matchRepertoire').open=!!settings.selection&&(chosen().length<2||settings.selection.length!==chosen().length);
   selectMode(mode)
 }
 function clear(){
   id++;cancelAnimationFrame(raf);
   stopAudio();camera.discard();round=tracker=null;
   const c=$('matchTrace');c.getContext('2d').clearRect(0,0,c.width,c.height)
 }
 function back(reason=''){
   if(!config)return;
   clear();screen('setup');options();set('matchError',reason);
   set('matchCamera','Check camera');set('matchTap','Play with taps or keys');
   $('matchSetup').inert=false;previewAt=clock();
   $('matchHeading').focus({preventScroll:true});tick()
 }
 function exit(){
   if(!state)return;
   clear();screen('');config=null;
   ['leadTag','followTag'].forEach((k,i)=>set(k,old.tags[i]));
   const angle=$('viewAngle');
   if(angle.value!==old.angle&&old.angle!=='custom'){
     angle.value=old.angle;angle.dispatchEvent(new Event('change'))
   }
   focus(old.focus);restore();$('playJam').focus({preventScroll:true})
 }
 $('openCalled').onclick=()=>open('mix');
 $('openFree').onclick=()=>open('freestyle');
 $('pickMix').onclick=()=>selectMode('mix');
 $('pickFree').onclick=()=>selectMode('freestyle');
 $('openSteps').onclick=()=>{exit();$('playJam').click()};
 $('matchAll').onclick=()=>{
   const all=chosen().length===boxes.length;
   for(const box of boxes)box.checked=!all;
   options()
 };
 $('matchRole').onchange=options;
 $('matchExit').onclick=exit;
 $('matchAgain').onclick=$('matchBack').onclick=()=>back();

 function observe(beat){
   return DanceObserver.create({role:role(),partner:role()==='both',pace:+$('matchPace').value,beat})
 }
 $('matchCamera').onclick=async()=>{
   const token=++id;
   cancelAnimationFrame(raf);stable=0;tracker=observe(t=>t);screen('check');
   set('matchReady','Find your frame');
   set('matchPosition',(role()==='both'?'Lead on the left in the mirror. Leave space between you. ':'')+
     'Keep shoulders, hips and shoes visible. Start facing the camera.');
   set('matchTracking','Opening camera…');
   set('matchStart','Start dancing');$('matchStart').disabled=true;
   $('matchReady').focus({preventScroll:true});
   try{await camera.open()}
   catch(e){if(token===id)back(e.message)}
 };
 function trace(result,obs){
   const c=$('matchTrace'),g=c.getContext('2d'),w=video.videoWidth,h=video.videoHeight;
   if(c.width!==w||c.height!==h){c.width=w;c.height=h}
   g.clearRect(0,0,w,h);
   for(const p of obs.dancers){
     if(!p.ok)continue;
     const body=result.landmarks[p.index];
     const color=p.role==='lead'?'#67f6ce':'#ffcc81';
     g.strokeStyle=color;g.fillStyle=color;g.lineWidth=w*.004;g.lineCap='round';
     for(const [a,b] of [[11,12],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]]){
       if(!body[a]||!body[b]||body[a].visibility<.45||body[b].visibility<.45)continue;
       g.beginPath();g.moveTo((1-body[a].x)*w,body[a].y*h);g.lineTo((1-body[b].x)*w,body[b].y*h);g.stroke()
     }
     for(const j of [27,28]){
       g.beginPath();g.arc((1-body[j].x)*w,body[j].y*h,w*.011,0,2*Math.PI);g.fill()
     }
     g.textAlign='center';g.font='bold '+Math.max(15,w*.026)+'px sans-serif';
     g.fillText(name(p.role),(1-(body[11].x+body[12].x)/2)*w,body[11].y*h-9)
   }
 }
 function onFrame(stamp,result){
   const check=state==='check';
   if(!tracker||(!check&&(!round?.playing||round.tap)))return;
   const t=check?stamp:ctx.currentTime-round.base-(clock()-stamp);
   if(!check&&t<round.resumeAt)return;
   const obs=tracker.update(t,result);
   trace(result,obs);
   set('matchTracking',obs.ok&&!check?'':obs.message);
   if(check){
     stable=obs.ok?stable+1:0;
     $('matchStart').disabled=stable<4||!!round;
     set('matchReady',stable>=4?'Ready to dance':'Find your frame')
   }else round.game.update(t,obs)
 }
 $('matchStart').onclick=()=>start(false);
 $('matchTap').onclick=()=>start(true);
 async function start(tap){
   if(round||(!free&&chosen().length<2))return;
   const token=++id,song=config.songs[+$('matchSong').value];
   const {at,beat,offset}=song,pace=+$('matchPace').value;
   const voice=free?'none':$('matchVoice').value;
   const r=round={tap,voice,at,beat,offset,pace,role:role(),t:0,nodes:[],lastRecall:-Infinity};
   $('matchStart').disabled=true;$('matchSetup').inert=true;
   set(tap?'matchTap':'matchStart','Preparing music…');
   try{
     const [,buffer]=await Promise.all([voice==='none'?wakeAudio():prepAudio(),song.load()]);
     if(token!==id)return;
     // Keep a bounded round on long imports and end only on complete phrases.
     const limit=Math.min(256,Math.floor(beat(buffer.duration-offset)+.001));
     r.buffer=buffer;
     const common={pace,role:r.role,at,beat,voice};
     if(!free){
       r.plan=DanceCalls.plan({...common,partner:true,moves:chosen(),limit,basic:pool[0],startBasic:$('matchBasic').checked});
       if(r.plan.pauses.length>=2)r.events=await DanceCalls.prepare(r.plan,decodeDrill);
       if(token!==id)return
     }
     const to=8+Math.floor((limit-8)/(4*pace))*4*pace;
     if(to<=8||(!free&&r.plan.pauses.length<2)){
       back('This song is too short for the set. Try a longer track or full time.');return
     }
     r.end=free?at(to):r.plan.end;
     r.game=DanceScore.create({...common,mode:free?'freestyle':'mix',tap,rounds:r.plan?.rounds,from:8,to,moves:['basic','lat','vir','spot']});
     if(!tap)tracker=observe(beat);
     root.dataset.pad=String(tap);screen('play');
     set('leadTag','Lead');set('followTag','Follow');
     $('matchPads').hidden=!tap;$('matchCue').hidden=voice==='none';
     $('matchUpcoming').hidden=$('matchRiver').hidden=free;
     set('matchHelp',free?'Timing only · No calls, no assigned moves':tap?
       'Match the direction at the ring · Arrow keys · Space to mark · T to turn':
       'Land at the ring · L / R = stepping foot · ◎ mark · ↻ turn');
     $('matchFinish').focus({preventScroll:true});
     resume();if(document.hidden)pause()
   }catch(e){if(token===id)back('Could not start the song or coach. Try another track or visual cues.')}
 }
 function stopAudio(){
   if(!round)return;
   for(const {node} of round.nodes){node.stop();node.disconnect()}
   round.nodes=[];round.songGain?.disconnect();round.voiceGain?.disconnect()
 }
 function schedule(r,from){
   if(!r.events?.length)return;
   const cut=r.base+from,g=r.songGain.gain;
   r.nodes=r.nodes.filter(({node,when})=>{
     if(when==null||when<cut-.001)return true;
     node.stop();node.disconnect();return false
   });
   g.cancelScheduledValues(cut);g.setValueAtTime(r.volume,cut);
   for(const e of r.events){
     const when=r.base+e.when;
     if(when<cut-.001||when<ctx.currentTime-.015)continue;
     const node=ctx.createBufferSource();node.buffer=e.buf;node.playbackRate.value=e.rate;
     node.connect(r.voiceGain);node.start(when,e.offset,e.duration);
     r.nodes.push({node,when});
     g.setTargetAtTime(r.volume*.52,Math.max(cut,when-.03),.012);
     g.setTargetAtTime(r.volume,when+e.duration/e.rate,.085)
   }
 }
 function resume(){
   const r=round;
   r.playing=true;r.resumeAt=r.t;r.base=ctx.currentTime+.08-r.t;
   r.songGain=ctx.createGain();r.songGain.connect(ctx.destination);
   r.volume=+$('songLevel').value/100;r.songGain.gain.value=r.volume;
   r.voiceGain=ctx.createGain();r.voiceGain.connect(ctx.destination);
   // A zero coach slider opens with Visual only. Re-enabling speech
   // explicitly in this game gives it a temporary audible level.
   r.voiceGain.gain.value=r.voice==='none'?0:(+$('coachLevel').value||90)/100;
   const song=ctx.createBufferSource();song.buffer=r.buffer;song.connect(r.songGain);
   song.start(r.base+Math.max(r.t,-r.offset),Math.max(0,r.t+r.offset));
   song.stop(r.base+r.end);r.nodes.push({node:song});
   schedule(r,r.t);camera.resume();
   set('matchPause','Pause');cancelAnimationFrame(raf);tick()
 }
 function pause(){
   if(!round?.playing)return;
   round.playing=false;stopAudio();camera.pause();tracker?.gap();
   cancelAnimationFrame(raf);set('matchPause','Resume');draw()
 }
 $('matchPause').onclick=async()=>{
   if(round.playing){pause();return}
   const r=round;
   try{await wakeAudio();if(round===r&&!r.playing)resume()}
   catch{if(r===round)back('Audio could not resume. Try starting again.')}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 window.addEventListener('pagehide',()=>{if(state)exit()});
 async function recall(auto){
   const r=round;
   if(!r?.playing||!r.plan||r.busy||r.voice==='none')return;
   const next=DanceCalls.recall(r.plan,r.t,auto);
   if(!next){if(!auto)r.hint=r.t+2;return}
   r.busy=true;
   try{
     const events=await DanceCalls.prepare(next,decodeDrill);
     if(r!==round||!r.playing)return;
     const cut=next.recalls.at(-1).when;
     if(cut<=ctx.currentTime-r.base)return;
     r.lastRecall=cut;r.events=events;r.plan=next;schedule(r,cut)
   }catch{r.hint=r.t+2}
   finally{r.busy=false}
 }
 $('matchCue').onclick=()=>recall(false);
 function tap(dir){if(round?.playing&&round.tap)round.game.tap(ctx.currentTime-round.base,round.role,dir)}
 for(const b of $('matchPads').children){
   b.onpointerdown=e=>{if(e.button===0){e.preventDefault();tap(b.dataset.dir)}};
   b.onclick=e=>{if(!e.detail)tap(b.dataset.dir)}
 }
 document.addEventListener('keydown',e=>{
   if(!round?.playing||!round.tap||e.metaKey||e.altKey||e.ctrlKey||e.target===$('viewAngle')||e.target===$('dance3d'))return;
   const dir=({ArrowUp:'forward',ArrowLeft:'left',ArrowDown:'back',ArrowRight:'right',KeyT:'turn',Space:'place'})[e.code];
   if(dir){e.preventDefault();e.stopPropagation();if(!e.repeat)tap(dir)}
 },true);


 function river(r,t){
   const c=$('matchRiver'),g=c.getContext('2d'),w=c.clientWidth;
   const players=r.role==='both'?['lead','follow']:[r.role],h=players.length*63;
   const ratio=Math.min(window.devicePixelRatio||1,2);
   if(c.width!==Math.round(w*ratio)||c.height!==Math.round(h*ratio)){
     c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);c.style.height=h+'px'
   }
   g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h);
   const css=getComputedStyle(root),ring=w>510?110:80;
   const bg=css.getPropertyValue('--deck'),ink=css.getPropertyValue('--ink');
   for(const [i,who] of players.entries()){
     const y=i*63+31,accent=css.getPropertyValue(who==='lead'?'--me':'--them');
     const steps=r.game.upcoming(t,who,14);
     if(!i)hud.dataset.direction=steps[0]?.dir||'';
     g.fillStyle=accent;g.strokeStyle=accent;g.textAlign='left';g.textBaseline='middle';
     g.font='bold 15px sans-serif';g.fillText(name(who),0,y);
     g.globalAlpha=.26;g.fillRect(ring,y,w-ring,1);g.globalAlpha=1;
     g.lineWidth=3;g.beginPath();g.arc(ring,y,27,0,Math.PI*2);g.stroke();
     for(const n of steps){
       const distance=stillSteps()?(n.beat-steps[0].beat):n.beat-r.beat(t);
       const x=ring+distance/r.pace*Math.max(115,(w-ring)/5);
       if(x>w+30)break;
       const hot=Math.abs(n.t-t)<.13;
       g.beginPath();g.arc(x,y,21,0,Math.PI*2);
       g.fillStyle=hot?accent:bg;g.fill();g.lineWidth=1.6;g.stroke();
       g.fillStyle=hot?bg:ink;g.textAlign='center';g.font='bold 23px sans-serif';
       g.fillText(icons[n.dir],x,y-6);
       g.font='bold 12px sans-serif';g.fillText((n.foot?'R':'L')+' '+n.label,x,y+11)
     }
   }
 }
 function draw(){
   if(state==='setup'||state==='results'){
     const basic={...pool[0],home:{closed:true,beats:0}};
     const moving=state==='setup'&&!stillSteps();
     const {idx,f,stride}=DanceFlow.previewPose(basic,moving?(clock()-previewAt)*1.13:1,true);
     drawPair(basic.scene,basic.block,idx,f,moving,{stride,gameRole:role()});
     return
   }
   if(state!=='play')return;
   const r=round,t=r.t,b=r.beat(t),s=r.game.summary();
   hud.dataset.beat=b.toFixed(3);
   $('matchProgress').value=t/r.end;
   set('matchTime',fmt(Math.ceil(r.end-t)));
   set('matchScore',String(s.points));set('matchStreak',String(s.streak));
   const recent=s.last&&t-s.last.t<1.1?s.last:null;
   const paired=r.role==='both';
   const player=paired&&recent&&recent.role!=='both'?name(recent.role)+' · ':'';
   set('matchFeedback',recent?player+(recent.points?'+'+recent.points+' ':'')+(recent.bonus?'Streak bonus!':recent.text):
     b<8?'Get ready':s.best?'Best streak · '+s.best:'Find the pulse');
   set('matchHint',paired?s.players.map(p=>name(p.role)+' '+p.points).join(' · '):
     s.total?s.hits+' / '+s.total+' in time':'Six hits · +50');
   $('matchReward').classList.toggle('earned',!!recent?.points);
   if(recent?.points&&recent!==r.flash){
     r.flash=recent;
     if(!safe.matches)$('matchFeedback').animate?.([{transform:'scale(1.09)'},{transform:'scale(1)'}],{duration:230})
   }
   if(free){
     set('matchPhase',r.playing?'Freestyle · Music only':'Paused');
     set('matchCurrent',b<8?'In '+Math.ceil(8-b)+' beats':s.ms==null?'Your dance':s.ms+' ms · median offset');
     return
   }
   const p=r.plan,status=DanceCalls.status(p,t),next=status.upcoming;
   const {pose,part,frame,idx,f,first,round:active}=DanceMix.position(p.rounds,p.parts,b,stillSteps());
   if(!stillSteps())frame.motion={track:p.track,time:t};
   frame.gameRole=r.role;
   drawPair(pose.scene,pose.block,idx,f,r.playing,frame);
   const queued=status.phase==='recall'&&p.recalls.at(-1).when>t+.2;
   set('matchPhase',!r.playing?'Paused':r.hint>t?'Wait for a free phrase':queued?'Rhythm cues queued':status.label);
   set('matchCurrent',first?'In '+Math.ceil(8-b)+' beats':part.isLink?'Into '+active.move.pt:active.move.pt);
   $('matchUpcoming').classList.toggle('calling',!!next);
   set('matchCount',next?'Up next · '+status.seconds.toFixed(1)+' s':first?'Ready on':'Next foot');
   const step=r.game.upcoming(t,paired?'lead':r.role,1)[0];
   set('matchNext',next?next.move.pt:first?'Beat 1':step?(paired?'Lead · ':'')+(step.foot?'Right ':'Left ')+icons[step.dir]:'Finish');
   $('matchCue').disabled=!r.playing||first||status.phase==='recall';
   river(r,t)
 }
 function tick(){
   if(state==='setup'){
     draw();if(!stillSteps())raf=requestAnimationFrame(tick);
     return
   }
   const r=round;
   if(!r?.playing)return;
   r.t=Math.min(r.end,Math.max(r.resumeAt,ctx.currentTime-r.base));
   r.game.update(r.t);
   if(r.t>=r.end){finish();return}
   if(!free&&r.t-r.lastRecall>6&&r.game.needsCue(r.t))recall(true);
   draw();raf=requestAnimationFrame(tick)
 }
 function finish(){
   const r=round;
   if(!r||state!=='play')return;
   const s=r.game.finish(r.t);r.playing=false;
   clear();screen('results');
   set('matchKind',(free?'Freestyle':r.tap?'Called mix · Taps':'Called mix')+' · '+fmt(r.t));
   set('matchRank',s.total?s.points+' points':'No steps scored');
   const report=$('matchReport');report.replaceChildren();
   const add=(tag,txt)=>report.append(el(tag,txt));
   if(s.total){
     add('b',s.hits+' / '+s.total+' hits · '+s.best+(s.players.length>1?' best together':' best streak')+(s.bonus?' · +'+s.bonus+' bonus':''));
     if(s.players.length>1)for(const p of s.players){
       add('p',name(p.role)+'  ·  '+p.points+' pts  ·  '+p.hits+' / '+p.total+' hits'+(p.ms==null?'':'  ·  '+p.ms+' ms'))
     }
     if(s.ms!=null)add('p',s.ms+' ms median distance from the beat'+(s.coverage!=null?' · '+s.coverage+'% visible':''));
     if(s.best>=6)add('p','You held a full six-step phrase. Keep that pulse through the next change.');
     else if(s.contacts)add('p','Aim for one connected six-step phrase. Let the slow step last twice as long as each quick.')
   }
   if(!s.contacts)add('p',r.tap?'Tap the direction when it reaches the ring.':'No clear contacts yet. Try brighter light and keep both shoes in view through the count-in.');
   if(!r.tap&&s.total){
     add('b','Likely moves · Camera estimates');
     if(s.moves.length)for(const p of s.players){
       const seen=s.moves.filter(m=>m.role===p.role);
       if(seen.length)add('p',name(p.role)+' · '+seen.map(m=>labels[m.key]+' × '+m.count).join(', '))
     }
     else add('p','No complete pattern was clear enough to name.');
     add('small','Estimates use visible steps and turns. Overlapping bodies can hide a move. A missed pattern can still earn timing points.');
     const lessons={basic:1,vir:2,lat:3};
     const idea=s.suggest.find(k=>book.checks[lessons[k]-1])??s.suggest[0];
     if(idea){
       add('b','Try next · '+labels[idea]);
       add('p','I didn’t spot this one clearly. '+ideas[idea]);
       const button=el('button',idea==='spot'?'Practice the pulse':'Practice '+labels[idea]);
       button.onclick=()=>{
         exit();openMusic(lessons[idea]??1);
         if(idea==='spot')$('drillOpen').click()
       };
       report.append(button)
     }else if(free&&s.contacts&&(!s.moves.length||s.coverage<75||s.players.some(p=>p.contacts<12))){
       add('small','Dance two full phrases in view so the coach can look for a move to add.')
     }
   }
   draw();$('matchRank').focus({preventScroll:true})
 }
 $('matchFinish').onclick=finish;
 return {open,active:()=>!!state,exit,draw}
}
