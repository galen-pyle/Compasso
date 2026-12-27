// Share the Practice floor, rig and checked lesson list. A session never changes
// the learner's individual lesson, selected song position, or saved practice pace.
function createDanceSession({options,pausePractice,focus,inFocus,redraw,drawPair,pulse,cast,playForPoints}){
 const panel=$('pairStage'),picker=$('viewAngle'),dialog=$('mixSetup');
 let session=null,partner=cast.role==='both',loading=false,revision=0,previousView=null;
 const expanded=()=>panel.dataset.immersive==='true';
 function map(on){
   $('studioUnit').classList.toggle('inset',on);
   press('showMap',on)
 }
 function angle(value){
   if(value==='custom'||picker.value===value)return;
   picker.value=value;picker.dispatchEvent(new Event('change'))
 }
 function expand(on,restore=true){
   if(on===expanded()||on&&panel.classList.contains('failed'))return;
   if(on)previousView={focus:inFocus(),angle:picker.value};
   panel.dataset.immersive=String(on);
   $('studioUnit').classList.toggle('immersive',on);
   press('stageExpand',on);
   const text=on?'Split view':'Immersive 3D';
   $('stageExpand').title=text;
   $('stageExpand').setAttribute('aria-label',text);
   map(on&&innerWidth>=960);
   if(on){
     focus(true);
     if(!['eyes','followLead','custom','studio','hips','hands','geometry','trio','quad'].includes(picker.value))angle('followLead')
   }else if(restore){
     if(!session)focus(previousView.focus);
     if(picker.value==='followLead')angle(previousView.angle)
   }
   redraw(true)
 }
 $('stageExpand').onclick=()=>expand(!expanded());
 $('showMap').onclick=()=>{
   const enabled=!$('studioUnit').classList.contains('inset');
   map(enabled);
   if(enabled)redraw(true)
 };
 $('dance3d').addEventListener('webglcontextlost',()=>expand(false));
 function exitView(){
   if(session){finish();return}
   if(expanded())expand(false,false);
   focus(false)
 }

 // Individual checks share the repertoire with Lessons, Practice and
 // Progress. Starting a bulk selection makes a copy for just this mix.
 const repertoireHelp=$('mixHelpText').textContent;
 let draft=null;
 function check(n,on){
   book.checks[n-1]=on;
   if(n===unit+2)$('passbox').checked=on;
   if(n===options().number)$('saveMove').checked=on;
   saveBook()
 }
 $('basicInMix').onchange=e=>check(1,e.target.checked);
 $('saveMove').onchange=e=>check(options().number,e.target.checked);
 function selected(){
   const checks=draft??book.checks;
   return method.filter(m=>checks[m.n-1]&&DanceMix.eligible(m.n,partner))
 }
 function updateSetup(){
   const n=selected().length;
   set('mixHelpText',draft?'Adjust this mix freely. Your saved repertoire stays the same.':repertoireHelp);
   set('mixListTitle',draft?'This mix only':'My repertoire');
   set('mixCount',n+' selected');
   $('selectAllMoves').disabled=loading||n===method.filter(m=>DanceMix.eligible(m.n,partner)).length;
   $('clearAllMoves').disabled=loading||!n;
   $('restoreMoves').hidden=!draft;
   $('restoreMoves').disabled=loading;
   $('mixAdvice').hidden=!!draft;
   set('mixAdvice',partner?'Choose moves you both know. Solo studies stay saved and sit out this mix.':
     'Keep moving through each change. Tap Study transition to see the handoff step by step.');
   $('soloMix').disabled=loading||cast.role==='both';
   $('flow123').disabled=loading;
   $('startMix').disabled=loading||n<2;
   $('scoreMix').disabled=loading;
   set('startMix',loading?'Preparing…':n<2?'Check at least two moves':'Start mix');
   press('soloMix',!partner);press('partnerMix',partner)
 }
 function checklist(){
   const list=$('repertoire');
   list.replaceChildren();
   for(const id of practiceOrder){
     const m=method[id-1];
     const label=el('label'),box=el('input'),text=el('span');
     box.type='checkbox';box.value=m.n;
     box.disabled=!DanceMix.eligible(m.n,partner);
     box.checked=draft?!box.disabled&&draft[m.n-1]:book.checks[m.n-1];
     box.setAttribute('aria-label',m.pt);
     text.append(el('b',m.pt),el('small',box.disabled?'Solo study':m.en));
     label.append(box,text);list.append(label);
     box.onchange=()=>{
       if(draft)draft[m.n-1]=box.checked;
       else check(m.n,box.checked);
       updateSetup()
     }
   }
   list.scrollTop=0;updateSetup()
 }
 function selectAll(on){
   draft??=book.checks.slice();
   for(const m of method)if(DanceMix.eligible(m.n,partner))draft[m.n-1]=on;
   set('mixError','');checklist()
 }
 $('selectAllMoves').onclick=()=>selectAll(true);
 $('clearAllMoves').onclick=()=>selectAll(false);
 $('restoreMoves').onclick=()=>{draft=null;set('mixError','');checklist()};
 function busy(on){
   loading=on;
   for(const node of dialog.querySelectorAll('.mixSettings button, .mixSettings select, .mixCast button'))node.disabled=on;
   $('basicFirst').disabled=on;
   $('repertoire').inert=on;updateSetup()
 }
 $('castInMix').onclick=()=>cast.open();
 $('castOpen').onclick=()=>{
   if(session?.playing)toggle();
   if(!session)pausePractice();
   cast.open(!!session?.plan.moves.some(m=>!DanceMix.eligible(m.n,true)))
 };
 cast.listen(()=>{
   if(!session&&cast.role==='both')partner=true;
   if(session&&!session.path&&cast.role==='both'&&!session.plan.partner){
     session.plan.partner=true;
     for(const round of session.rounds)round.handsFree=false
   }
   if(dialog.open)checklist();
   redraw(true)
 });
 $('mixMoves').onclick=()=>{
   draft=null;
   if(cast.role==='both')partner=true;
   pausePractice();
   const config=options();
   $('mixPace').value=config.pace;
   $('mixSong').disabled=config.video;
   set('mixSong',config.video?'Choose a local song first':'Coach + song · '+config.track.title);
   $('mixSound').value=config.voice==='none'||!+$('coachLevel').value?'quiet':'voice';
   set('mixError','');
   checklist();dialog.showModal()
 };
 $('soloMix').onclick=()=>{partner=false;checklist()};
 $('partnerMix').onclick=()=>{partner=true;checklist()};
 $('closeMix').onclick=()=>dialog.close();
 dialog.onclose=()=>{revision++;busy(false)};
 dialog.onchange=()=>set('mixError','');
 function makeMoves(selection){
   return selection.map(({n,pt,en})=>{
     const block=n===1?options().basic:course[n-2].blocks[0];
     return {n,pt,en,block,scene:mapSteps(block.key),nameClip:n===1?'nameBasic':course[n-2].sayName}
   })
 }
 async function start(flow=false){
   if(loading||(!flow&&selected().length<2))return;
   const token=++revision,config=options(),pace=+$('mixPace').value,sound=$('mixSound').value;
   const moves=makeMoves(flow?method.slice(0,3):selected()),withSong=sound==='song',quiet=sound==='quiet';
   const basic=moves.find(m=>m.n===1)??makeMoves([method[0]])[0];
   const language=config.voice==='br'?1:0;
   busy(true);set('mixError','');
   try{
     // Unlock audio in the initiating gesture. A visual run needs no audio context.
     const ready=quiet?null:wakeAudio();
     const media=withSong?config.loadSong():null;
     const ids=quiet?[]:[...new Set([basic.nameClip,...moves.map(m=>m.nameClip)]),...[0,1,2,3].map(i=>'call-'+language+'-'+i)];
     const [song,clips]=await Promise.all([media,Promise.all(ids.map(decodeSpeech)),ready]);
     if(token!==revision||!dialog.open||document.hidden)return;
     const bpm=config.track.bpm;
     const origin=withSong?config.at(0):0;
     const at=withSong?b=>config.at(b)-origin:b=>60*b/bpm;
     const beat=withSong?t=>config.beat(t+origin):t=>t*bpm/60;
     const limit=withSong?Math.min(config.beat(song.duration),1024):Infinity;
     const voice=new Map(ids.map((id,i)=>[id,clips[i]]));
     // Work backwards on the *actual* song clock, long enough to hear the
     // entire recorded name before the transition begins.
     const notice=(move,boundary)=>{
       if(quiet)return 2;
       const seconds=voice.get(move.nameClip).duration+.22;
       return Math.ceil(boundary-beat(at(boundary)-seconds))
     };
     const plan={moves,pace,partner,limit,notice,basic,startBasic:$('basicFirst').checked};
     const rounds=flow?DanceMix.foundationFlow(plan):DanceMix.plan(plan);
     if(rounds.length<(flow?3:2)){
       set('mixError','The song is too short for this sequence. Choose Coach only or a longer track.');return
     }
     const s={flow,plan,rounds,pace,at,beat,song,origin,quiet,language,voice};
     if(!score(s)){
       set('mixError','These beats leave too little time for the names. Choose a slower song.');return
     }
     dialog.close();
     begin(s,withSong?config.track.title:quiet?'Visual only':'Coach only',withSong?config.tempo:Math.round(bpm)+' BPM')
   }catch(error){
     if(token!==revision)return;
     if(session)finish();
     if(!dialog.open)dialog.showModal();
     set('mixError','Could not start audio. Try Visual only, or check the current song and audio permissions.');
     console.warn('Dance mix',error)
   }finally{if(token===revision)busy(false)}
 }
 $('startMix').onclick=()=>start();
 $('flow123').onclick=()=>start(true);
 // A shared link is a silent partner demonstration. The setup button also
 // accepts the user's current role, music, live partner and coach options.
 function watchFlow(pace){
   if(session||loading)return;
   pausePractice();
   const bpm=Number(options().track?.bpm)||88;
   const plan={moves:makeMoves(method.slice(0,3)),pace,partner:true};
   const rounds=DanceMix.foundationFlow(plan);
   const s={flow:true,quiet:true,plan,rounds,pace,at:b=>60*b/bpm,beat:t=>t*bpm/60};
   score(s);
   begin(s,'Foundation flow',Math.round(bpm)+' BPM')
 }
 $('scoreMix').onclick=()=>{
   if(loading)return;
   const settings={selection:selected().map(m=>m.n),pace:+$('mixPace').value,partner,
     basic:$('basicFirst').checked,quiet:$('mixSound').value==='quiet'};
   dialog.close();playForPoints(settings)
 };

 function begin(s,track,tempo){
   const old={focus:inFocus(),expanded:expanded(),angle:picker.value,map:$('studioUnit').classList.contains('inset'),previousView};
   session={...s,old,nodes:[],playing:false,time:0,frame:0,index:0};
   $('music').classList.add('mixing');
   $('mixBar').hidden=$('mixTimeline').hidden=$('flowCue').hidden=false;
   $('demoInspect').hidden=true;
   $('songTitle').setAttribute('lang','pt-BR');
   set('endMix',s.flow?'End flow':s.path?'End path':'End mix');
   set('mixTrack',track);set('songTempo',tempo);
   if(s.flow){
     if(!['trio','quad'].includes(picker.value))angle('pair');
     if(s.quiet)session.time=s.at(s.rounds[0].start)
   }
   focus(true);expand(!s.path&&!s.flow,false);
   if(s.path)angle('geometry');
   $('pauseMix').focus({preventScroll:true});
   if(s.flow&&s.quiet&&stillSteps())draw();else play()
 }
 function startPath(number,exitNumber){
   if(session||loading||![9,16].includes(number)||![1,3].includes(exitNumber))return;
   pausePractice();
   const config=options(),pace=config.pace,tempo=Number(config.track?.bpm);
   const bpm=Number.isFinite(tempo)&&tempo>0?tempo:88;
   const moves=makeMoves([method[number-1],method[exitNumber-1]]);
   const rounds=DanceMix.bonusPath(moves[0],moves[1],pace);
   const s={path:true,quiet:true,plan:{moves,partner:false},rounds,pace,at:b=>60*b/bpm,beat:t=>t*bpm/60};
   score(s);
   begin(s,'A → B → A · '+moves[1].pt,Math.round(bpm)+' BPM')
 }

 function score(s){
   s.parts=DanceMix.segments(s.rounds);
   s.track=DanceMix.track(s.rounds,s.parts,s.beat);
   s.duration=s.at(s.rounds.at(-1).end);
   // The middle pass has real incoming and outgoing footfalls. Carry the
   // clock through identical poses a whole phrase apart, keeping overshoot.
   // Songs stay finite and follow their recorded beat grid.
   if(s.flow&&!s.song){
     const start=s.at(s.rounds[0].start),span=s.at(s.rounds[3].start)-start;
     s.loop={start,span,wrap:start+2*span}
   }
   s.events=[];
   if(s.quiet)return true;
   for(const call of DanceMix.calls(s.rounds,s.language,s.song?0:s.pace)){
     const clip=s.voice.get(call.id),when=s.at(call.at);
     const room=s.at(call.name?call.until:call.at+(call.span||1))-when-.015;
     const rate=Math.max(1,clip.duration/room);
     if(room<=0||rate>1.22){
       if(call.name)return false;
       continue
     }
     s.events.push({when,clip,rate,until:call.until})
   }
   return true
 }
 const now=s=>s.quiet?performance.now()/1000:ctx.currentTime;
 function audio(s){
   const bus=ctx.createGain();
   bus.connect(ctx.destination);s.bus=bus;
   s.voiceOut=ctx.createGain();s.voiceOut.connect(bus);
   s.voiceOut.gain.value=(+$('coachLevel').value||90)/100;
   s.musicOut=ctx.createGain();s.musicOut.connect(bus);
   s.musicOut.gain.value=+$('songLevel').value/100;
   if(s.song){
     const start=Math.max(s.time,-s.origin);
     s.player=ctx.createBufferSource();
     s.player.buffer=s.song;s.player.connect(s.musicOut);
     s.player.start(s.base+start,Math.max(0,s.origin+start))
   }
   coach(s,s.time)
 }
 // A changed call owns a new set of voice cues and ducking ramps. Leave the
 // playing song source and its clock untouched, even if the new mix is longer.
 function coach(s,from){
   for(const node of s.nodes){node.stop();node.disconnect()}
   s.nodes=[];
   const volume=+$('songLevel').value/100,music=s.musicOut.gain;
   if(s.song){
     music.cancelScheduledValues(ctx.currentTime);
     music.setTargetAtTime(volume,ctx.currentTime,.025);
     s.bus.gain.cancelScheduledValues(ctx.currentTime);
     s.bus.gain.setValueAtTime(1,s.base+s.duration-.06);
     s.bus.gain.linearRampToValueAtTime(0,s.base+s.duration)
   }
   for(let {when,clip,rate,until} of s.events){
     if(until===s.correctedBeat&&until!=null&&when<from){
       // After an early announcement, only issue the correction if the
       // entire new name can still be spoken before the first transfer.
       const room=s.at(until)-from-.015;
       if(room<=0||clip.duration>1.22*room)continue;
       when=from;rate=Math.max(1,clip.duration/room)
     }
     const begin=Math.max(when,from),end=when+clip.duration/rate;
     if(end-begin<.008)continue;
     music.setTargetAtTime(volume*.38,Math.max(ctx.currentTime,s.base+begin-.04),.015);
     music.setTargetAtTime(volume,s.base+end,.09);
     const node=ctx.createBufferSource();
     node.buffer=clip;node.playbackRate.value=rate;node.connect(s.voiceOut);
     node.start(s.base+begin,(begin-when)*rate);
     s.nodes.push(node)
   }
 }
 function stop(){
   const s=session;
   if(!s)return;
   if(s.playing)s.time=Math.min(s.duration,Math.max(s.time,now(s)-s.base));
   s.playing=false;
   cancelAnimationFrame(s.frame);
   if(s.player){s.player.stop();s.player.disconnect();s.player=null}
   for(const node of s.nodes){node.stop();node.disconnect()}
   s.nodes=[];s.bus?.disconnect();s.bus=null
 }
 function play(){
   const s=session;
   if(s.playing)return;
   closeStudy();
   if(s.time>=s.duration){
     // A short song can fit two short moves but only one long move.
     // Keep the previous playable order if the new one cannot be narrated.
     for(let i=0;!s.path&&!s.flow&&i<6;i++){
       const candidate={...s,rounds:DanceMix.plan(s.plan)};
       const first=s.plan.startBasic?1:0;
       if(candidate.rounds.length>=2&&candidate.rounds[first].move.n!==s.rounds[first].move.n&&score(candidate)){
         Object.assign(s,candidate);break
       }
     }
     s.time=0;s.index=0;s.correctedBeat=null;s.exitMessage=null
   }
   if(!s.quiet&&ctx.state==='suspended')ctx.resume();
   s.base=now(s)-s.time+(s.quiet?0:.085);
   if(!s.quiet)audio(s);
   s.playing=true;
   function tick(){
     if(session!==s||!s.playing)return;
     s.time=Math.max(s.time,Math.min(s.duration,now(s)-s.base));
     if(s.loop&&s.time>=s.loop.wrap){
       const {span,wrap}=s.loop;
       const shift=span*(1+Math.floor((s.time-wrap)/span));
       s.time-=shift;s.base+=shift;
       // Refill the next calls on the same Web Audio clock.
       if(!s.quiet)coach(s,s.time)
     }
     if(s.time>=s.duration)stop();
     draw();
     if(s.playing)s.frame=requestAnimationFrame(tick)
   }
   tick()
 }
 function seek(time,run){
   stop();session.time=time;
   if(run)play();else draw()
 }
 function toggle(){
   if(!session)return;
   if(session.playing){stop();draw()}else play()
 }
 function inspect(step){
   const s=session;
   closeStudy();
   seek(s.at(s.part.from+timeAt(step)*s.pace),false)
 }
 function finish(){
   if(!session)return;
   const {old}=session;
   stop();closeStudy();session=null;
   $('songTitle').removeAttribute('lang');
   $('mixBar').hidden=$('mixTimeline').hidden=$('flowCue').hidden=true;
   $('music').classList.remove('mixing');
   expand(old.expanded,false);map(old.map);angle(old.angle);
   previousView=old.previousView;
   focus(old.focus);set('songTempo',options().tempo);
   redraw(true);$('mixMoves').focus({preventScroll:true})
 }
 $('endMix').onclick=finish;
 $('pauseMix').onclick=toggle;
 $('basicInstead').onclick=()=>{
   const s=session;
   if(!s||s.path||s.flow)return;
   const index=s.index+1;
   const time=s.playing?Math.max(s.time,now(s)-s.base):s.time;
   const beat=s.beat(time);
   if(!DanceMix.canReplace(s.rounds,index,beat))return;
   const rounds=DanceMix.basicInstead(s.plan,s.rounds,index,beat);
   const candidate={...s,rounds};
   if(!rounds||!score(candidate)){
     s.exitMessage={index,text:'Too little time for a complete basic. Keeping this call.'};
     draw();return
   }
   const old=DanceMix.position(s.rounds,s.parts,beat).frame;
   Object.assign(s,candidate);
   s.correctedBeat=rounds[index].beat;
   s.exitMessage={index,text:'Next · '+rounds[index].move.pt};
   s.reframe={old,beat};
   if(s.study)closeStudy();
   if(s.playing&&!s.quiet)coach(s,Math.max(time,now(s)-s.base));
   draw()
 };
 $('nextCall').onclick=()=>{
   const s=session,next=s.rounds[s.index+1];
   if(next){closeStudy();seek(s.at(s.playing?next.call:next.beat),s.playing)}
 };
 $('repeatCall').onclick=()=>{
   const r=session.rounds[session.index];
   seek(session.at(session.flow&&session.quiet?r.start:r.call),true)
 };
 function closeStudy(){
   const previous=session.study?.previousAngle;
   session.study=null;
   $('linkStudy').hidden=true;
   press('studyLink',false);set('studyLink','Study transition');
   if(previous&&picker.value==='hands')angle(previous)
 }
 // Frame the changing hands on request. Respect a manual orbit or a new
 // camera chosen by the learner, even after the transition study closes.
 $('handJump').addEventListener('click',()=>{
   const study=session?.study;
   if(!study||study.previousAngle||['custom','hands','trio','quad'].includes(picker.value))return;
   study.previousAngle=picker.value;
   angle('hands')
 });
 $('studyLink').onclick=()=>{
   const s=session;
   if(s.study){closeStudy();draw();return}
   stop();
   const i=s.change;
   const a=s.rounds[i-1],b=s.rounds[i];
   s.study={i,from:a.end-2*s.pace,to:b.start+2*s.pace};
   set('linkFrom',a.move.pt);set('linkTo',b.move.pt);
   $('linkStudy').hidden=false;
   press('studyLink',true);set('studyLink','Close study');
   seek(s.at(b.link?b.beat:b.start-.25*s.pace),false);
   $('linkSeek').focus({preventScroll:true});
   $('linkStudy').scrollIntoView({block:'nearest'})
 };
 $('linkSeek').oninput=()=>{
   const {from,to}=session.study;
   seek(session.at(blend(from,to,+$('linkSeek').value/1000)),false)
 };
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&session?.playing)toggle()
 });
 window.addEventListener('pagehide',stop);


 // Lead positioning is visible while the coach calls the name.
 // During the figure the cue instead follows the current weight transfer.
 const prepare={
   basic:'Face your partner. Keep the first step back small.',
   vir:'Face each other and leave room for the turn on your right.',
   lat:'Start in lateral, with your partner on your left ready to cross.',
   alt:'Face each other with hands free. You turn first.',
   wave:'Stand apart. Mark in place without contact.',
   orbit:'Face each other across the center. Stay on your own axis.',
   travel:'Open as in Lateral. Mark the traveling turn without contact.',
   yo:'Start side by side with hands free. Take the left side.',
   bonus:'Face the other dancer and leave a lane open on your right.',
   choice:'Start at the Lateral angle. Take the turn in place.',
   elastic:'Keep your elbows soft. Mark the distance change solo.',
   balanco:'Check the space behind your left shoulder.',
   viralat:'Face your partner. Leave a lane to your right.',
   leaderturn:'Hands free. You turn while the other dancer marks time.',
   pairturn:'Hands free. Take turns walking the circle, starting with you.',
   bonusleft:'Leave a lane on your left. Mark the path solo.',
   piao:'Choose a floor marker. Walk around it on your own axis.',
   transition:'Choose a center marker and an open diagonal to finish.'
 };

 function guidance(s,state,beat){
   const {round,part,incoming,frame,done}=state;
   const {index,isLink}=part;
   const entering=index>0&&beat<round.start+s.pace;
   const change=s.study?.i??(isLink||entering||done?index:Math.min(index+1,s.rounds.length-1));
   s.change=change;
   const target=s.rounds[change];
   const lead=cast.role!=='follow';
   const entry=target.move.scene.frames;
   const first=entry[1][lead?0:1];
   const direction=first.chest-entry[0][lead?0:1].chest;
   const turn=Math.abs(direction)>6?'Turn your chest '+(direction>0?'right':'left')+'. ':'';
   const step=target.move.block.steps[0][lead?1:2];
   let status='Now',name=round.move.pt,action=lead?'At the next call, the mint arrow shows the lead’s chest direction.':'Follow the amber feet. Wait for the lead’s change of direction.';
   if(s.study||isLink||incoming||entering){
     const beats=Math.max(0,Math.ceil(target.start-beat));
     status=beats?'Next · '+beats+(beats===1?' beat':' beats'):'Into';
     name=target.move.pt;
     action=(lead?'Lead · ':'Follow · ')+turn+step+'.';
     if(isLink&&cast.role==='both')action='Lead · '+part.score.block.steps[state.j][3];
     if(incoming===target&&target.link&&!isLink)action=(lead?'Prepare · ':'Follow · ')+target.link.block.steps[0][lead?3:4];
   }else if(done){
     status='Review';name=s.rounds[index-1].move.pt+' → '+round.move.pt;
     action=s.flow?'Review the exit or replay the flow.':s.path?'Review the exit or replay the path.':'Scrub through the last change or shuffle a new sequence.'
   }else if(state.first){
     name=cast.role==='both'?'Both dancers':cast.role==='follow'?'Follow':'Lead';
     status='Role';action=cast.role==='both'?'Mint leads. Amber follows. Keep the pulse as the figures change.':'Keep stepping when you hear the next name.'
   }
   if(s.study){
     const {from,to}=s.study;
     const progress=clamp((beat-from)/(to-from));
     $('linkSeek').value=Math.round(progress*1000);
     $('linkSeek').setAttribute('aria-valuetext',Math.round(progress*100)+'% · '+part.score.block.steps[state.j][lead?1:2])
   }
   set('flowStatus',status);set('flowName',name);set('flowAction',action);
   $('flowCue').classList.toggle('anticipating',!!frame.link)
   const next=index+1,button=$('basicInstead');
   if(s.exitMessage?.index!==next)s.exitMessage=null;
   const queued=s.exitMessage;
   const available=!s.path&&!s.flow&&!isLink&&!done&&(!s.study||s.study.i===next)&&
     DanceMix.canReplace(s.rounds,next,beat)&&!queued;
   if(button.hidden===available||button.disabled===available){
     button.hidden=!available;button.disabled=!available
   }
   if(available){
     const title='Replace '+s.rounds[next].move.pt+' with a basic';
     if(button.title!==title)button.title=title
   }
   set('basicStatus',queued?.text||'')
 }
 function draw(){
   const s=session,beat=s.beat(s.time)+1e-7;
   const reduced=stillSteps()&&!s.study;
   const state=DanceMix.position(s.rounds,s.parts,beat,reduced);
   const {part,round,pose,j,idx,f,first,done,frame}=state;
   const {index,isLink,score:current}=part,{move}=round;
   s.index=index;s.part=part;
   const {block,scene}=current,steps=block.steps;
   const follow=cast.role==='follow',both=cast.role==='both';
   let section='',title=move.pt,cue='',next='';
   if(done){
     section=s.flow?'Flow complete':s.path?'Path complete':'Mix complete';title=s.path?'Back to A': 'Ready for another?';
     cue=s.flow?'Replay the sequence or return to your lesson.':s.path?'Review the last change or replay the path from A.':'Review the change, shuffle again or end the mix to return to your lesson.';
     next='Last move · '+move.pt;
     pulse('feet',false,-1,current,s.pace)
   }else if(first){
     const remaining=Math.ceil(round.start-beat);
     section='Get ready · '+move.en;
     const side=scene.frames[0][follow?1:0].support?'right':'left';
     cue=both?'Lead · '+steps[0][1]+'   /   Follow · '+steps[0][2]:
       'Weight on your '+side+'. '+(follow?steps[0][2]+'.':prepare[block.key]);
     next='Start on '+(scene.offset?'3':'1')+' · '+steps[0][follow?2:1];
     pulse('count',remaining<=4,Math.floor(beat)%4,current,s.pace);
     set('rhythmMath',remaining===1?'In 1 beat':'In '+remaining+' beats')
   }else{
     const row=steps[j],label=counts[(j+scene.offset)%6];
     section='Count '+label+' · '+(isLink?'Transition':row[follow?2:1]);
     if(isLink)title='Into '+move.pt;
     cue=follow?(isLink||block.key==='bonusreturn'||(s.flow&&row[4])?row[4]:row[2]+'. '+followInstruction(scene,j)):row[3];
     next=(follow?'Lead · '+row[1]:'Follow · '+row[2]);
     if(both){
       cue='Lead · '+row[1]+'   /   Follow · '+row[2];
       next=isLink?'Keep alternating weight.':'Stay together on count '+label
     }
     pulse('feet',true,j,current,s.pace);
   }
   guidance(s,state,beat);
   set('songSection',section);set('songTitle',title);set('songCue',cue);set('songNext',next);
   $('songTitle').classList.toggle('longTitle',title.length>18);
   set('musicRound',s.playing||done?'':s.study?'Study':'Paused');
   set('mixRole',both?(s.path?'Both · Solo':'Both · Live'):(follow?'Follow':'Lead')+(s.plan.partner?' · Partner':' · Solo'));
   set('mixProgress',s.loop?(index%3+1)+' / 3':(index+1)+' / '+s.rounds.length);
   set('pauseMix',done?(s.flow?'Replay flow':s.path?'Replay path':'Shuffle again'):s.playing?'Pause':'Resume');
   const last=index===s.rounds.length-1;
   if($('nextCall').disabled!==last)$('nextCall').disabled=last;
   const cycling=s.loop&&s.time>=s.loop.start;
   const elapsed=cycling?(s.time-s.loop.start)%s.loop.span:s.time;
   const length=cycling?s.loop.span:s.loop?.start??s.duration;
   set('mixTime',fmt(elapsed)+' / '+fmt(length));
   const fraction=Math.round(elapsed/length*1000)/1000;
   if($('mixMeter').value!==fraction)$('mixMeter').value=fraction;
   // Scrub the same weighted pose as playback, including the lead-in.
   if(!reduced)frame.motion={track:s.track,time:s.time};
   frame.studyTransition=s.study?{from:s.study.from,to:s.study.to,beat,pace:s.pace,at:s.at}:null;
   // Replacing a call can change the camera's forward-looking bounds. Ease
   // into the new crop while the current movement keeps its original clock.
   if(s.reframe){
     const {old,beat:start}=s.reframe,t=(beat-start)/s.pace;
     if(t>=1||t<-.1)s.reframe=null;
     else{
       frame.center=lerp2(old.center,frame.center,ease(t));
       for(const k of ['width','height','extent'])frame[k]=blend(old[k],frame[k],ease(t))
     }
   }
   drawPair(pose.scene,pose.block,idx,f,s.playing,frame)
 }
 return {active:()=>!!session,draw,inspect,toggle,exitView,startPath,watchFlow,makeMoves}
}
