// The game borrows the existing 3D stage. It owns only one camera and one
// in-memory take. No frame, score, or permission is saved across visits.
function createStepJam({cast,setup,focus,inFocus,restore}){
 const video=$('jamVideo'),film=$('jamFilm'),root=$('music'),overlay=$('jamOverlay');
 const camera=createJamCamera({video,onFrame,onError:failure});
 let tracker=JamTracker.create(),calibrator,profile,measure;
 let reportURL=null;
 let warmPhase=-1,warmSince=0,skip=false,zoom=false,review=null,selected=0;
 let study=null,studyAt=0,studyPlaying=false,studyBase=0,studySpeed=1;
 const mode=()=>usingCamera?'camera':'tap';
 const demoAt=b=>b*60/88;
 const names={g:'G',kyra:'Kyra',adam:'Adam',bella:'Bella'};
 let state='',revision=0,raf=0,oldFocus=false,config,chart,score,guide=0,player=1,board=[];
 let usingCamera=false,recording=false,feet=null,warning='',samples=[],url='',t=0,base=0;
 let stable=0,lastSeen=-1,armed=false,previewStart=0,previewChart,source=null,buffer=null,offset=0,stamp='';
 const clock=()=>performance.now()/1000;
 const show=(id,visible)=>{$(id).hidden=!visible};
 const role=()=>guide?'follow':'lead';
 const footName=n=>n.foot?'Right':'Left';
 const direction=n=>n.dir===0?'in place':n.dir<0?'to the left':'to the right';
 const glyph=dir=>dir===0?'◎':dir<0?'←':'→';
 function view(next){
   state=next;
   root.dataset.jam=state;
   cancelAnimationFrame(raf);
   stamp='';
   const replay=state==='replay',checking=state==='check',play=['play','paused'].includes(state);
   show('jamTop',!!state);show('jamSetup',state==='setup'||state==='loading');
   show('jamResults',state==='results');show('jamCheck',checking);
   show('jamRound',play||replay);show('jamReview',replay);
   show('jamMirror',checking||replay&&!!url||usingCamera&&play);
   show('jamZoom',!!state&&!checking&&!$('pairStage').classList.contains('failed'));
   show('jamLegend',replay&&!!profile&&!!url);
   show('jamSix',replay&&!!study);
   if(replay&&study)root.dataset.six='';else delete root.dataset.six;
   show('jamFilm',replay);show('jamVideo',!replay);
   show('jamMetrics',play||replay&&!study);show('pauseJam',play);
   show('jamPads',play&&!usingCamera);show('jamLens',checking||replay||usingCamera&&play);
   set('jamPlayer',replay&&study?'Steps '+(study.start+1)+'–'+(study.start+6)+' · Loop':'Player '+player);
   set('jamLens',checking?'Camera check':replay?'Replay':recording?'● Recording':'Camera on');
   set('pauseJam',state==='paused'?'Resume':'Pause');
   $('jamPads').inert=state==='paused';
   $('jamSetup').inert=state==='loading';
   set('jamTap',state==='loading'?'Preparing…':'Play with taps or keys')
 }
 function silence(){
   if(source){source.stop();source.disconnect();source=null}
 }
 function erase(){
   film.pause();film.onloadedmetadata=film.onseeked=film.onerror=film.onended=null;
   if(url){film.removeAttribute('src');film.load();URL.revokeObjectURL(url);url=''}
   $('jamSave').removeAttribute('href');
   samples=[];feet=null;warning='';recording=false;show('jamTake',false)
 }
 function reset(){
   ++revision;cancelAnimationFrame(raf);silence();camera.discard();erase();tracker.reset();
   tracker=JamTracker.create();profile=null;calibrator=null;measure=JamFeedback.measure();
   if(reportURL){URL.revokeObjectURL(reportURL);reportURL=null}
   $('jamExport').removeAttribute('href');
   overlay.getContext('2d').clearRect(0,0,overlay.width,overlay.height);
   selected=0;study=null;studyPlaying=false;review=null;
   setZoom(false);$('jamQuality').open=false;
   warmPhase=-1;skip=false;stable=0;lastSeen=-1;armed=false;score=null;buffer=null;usingCamera=false
 }
 function exit(){
   if(!state)return;
   reset();view('');delete root.dataset.jam;board=[];
   focus(oldFocus);restore();$('playJam').focus({preventScroll:true})
 }
 function choose(index){
   guide=index;press('jamLead',!guide);press('jamFollow',!!guide);
   // Keep the full 24-step chart for calibration and silent rounds. The
   // preview must never begin stepping into the next, shorter figure.
   chart=JamGame.chart(guide,demoAt);
   previewChart=JamStudy.practice(chart,0);
   previewStart=clock();preview()
 }
 function preview(){
   cancelAnimationFrame(raf);
   if(state!=='setup')return;
   const sec=stillSteps()?0:(clock()-previewStart)%previewChart.end;
   stage(sec,null,previewChart);
   if(!stillSteps())raf=requestAnimationFrame(preview)
 }
 function lobby(message=''){
   reset();view('setup');
   set('jamError',message);
   $('jamRecord').disabled=!camera.canRecord();
   if($('jamRecord').disabled)$('jamRecord').checked=false;
   set('jamPrivacy',camera.canRecord()?'One dancer at a time. Video stays on this device. No microphone.':'Live tracking only. This browser can’t record a replay.');
   set('jamCamera',$('jamRecord').checked?'Set up camera & replay':'Use camera');
   choose(guide);
   window.scrollTo(0,0);
   $('jamCamera').focus({preventScroll:true})
 }
 function failure(message){
   if(state)lobby(message||'Try again or play with taps.')
 }
 $('playJam').onclick=()=>{
   oldFocus=inFocus();config=setup();focus(true);
   player=1;board=[];
   guide=cast.role==='follow'?1:0;
   for(const [i,id] of ['jamLead','jamFollow'].entries()){
     const actor=cast.characters[i],icon=el('img');
     icon.src='dancers/'+actor+'.webp';icon.alt='';icon.width=icon.height=36;
     $(id).replaceChildren(icon,el('span',names[actor]+' · '+(i?'Follow':'Lead')))
   }
   $('jamSong').disabled=!config.available;
   $('jamSong').checked=config.available&&+$('songLevel').value>0;
   $('jamRecord').checked=false;
   set('jamTrack',config.available?config.title+' · '+Math.round(config.bpm)+' BPM':'Silent round · choose local music in Practice');
   lobby()
 };
 $('jamLead').onclick=()=>choose(0);
 $('jamFollow').onclick=()=>choose(1);
 $('jamRecord').onchange=()=>set('jamCamera',$('jamRecord').checked?'Set up camera & replay':'Use camera');
 $('quitJam').onclick=exit;
 $('jamCancel').onclick=()=>lobby();
 $('jamCamera').onclick=async()=>{
   const token=++revision;
   usingCamera=true;setZoom(false);view('check');stage(0,null);
   show('jamStart',true);show('jamBypass',false);
   calibrator=JamTracker.calibrator(guide);
   set('jamWarmLabel','Camera check');set('jamDirections','Start, then copy one side step to measure your stride.');
   $('jamStart').disabled=true;
   set('jamReadiness','Opening camera…');
   set('jamStart',$('jamRecord').checked?'Record & start':'Start round');
   $('jamCancel').focus({preventScroll:true});
   try{
     await camera.open();
     if(token===revision){
       $('jamStart').disabled=false;
       set('jamStart',$('jamRecord').checked?'Record when framed':'Start when framed');
       set('jamReadiness','Step back until your shoulders and shoes fit.')
     }
   }
   catch(e){if(token===revision)failure(e.message)}
 };
 // The camera can expose far fewer samples than the display refreshes.
 // Animate the demonstration independently while using genuine camera
 // samples for the overlay and for every calibration measurement.
 function warmGuide(){
   if(state!=='check'||!armed||skip)return;
   cancelAnimationFrame(raf);
   const moving=warmPhase===1||warmPhase===2;
   const {pose,note,progress}=JamFeedback.warmup(chart,warmPhase,clock()-warmSince,stillSteps());
   renderGuide(pose,note,progress,null,0);
   drawOverlay(video,moving?note:null);
   if(moving&&progress<1)raf=requestAnimationFrame(warmGuide)
 }
 function onFrame(at,result,age){
   if(state!=='check'&&state!=='play')return;
   if(state==='check'){
     const warming=armed&&!skip;
     const read=warming?calibrator.update(at,result):tracker.update(at,result);
     feet=read.ok?read.feet:null;
     stable=read.ok?(at-lastSeen<.45?stable+1:1):0;lastSeen=at;
     if(!warming){
       drawOverlay(video,null);
       if(armed){
         if(stable>=4){start(true);return}
         set('jamReadiness',read.ok?'Hold still for a moment…':read.message)
       }else{
         set('jamStart',stable<4?($('jamRecord').checked?'Record when framed':'Start when framed'):
           $('jamRecord').checked?'Warm up & record':'Start warm-up');
         set('jamReadiness',read.ok?'Both feet visible.':read.message)
       }
       return
     }
     let phase=read.phase;
     const now=clock();
     // A fast camera response must not cut off the demonstration. Finish
     // the outward motion and return before opening the count-in.
     if(phase>warmPhase&&warmPhase>=1&&!stillSteps()){
       phase=now-warmSince<JamFeedback.warmDuration?warmPhase:warmPhase+1
     }
     if(warmPhase!==phase){warmPhase=phase;warmSince=now}
     warmGuide();
     set('jamWarmLabel',['1 / 3 · Find your stance','2 / 3 · Step out','3 / 3 · Come back','Ready'][phase]);
     set('jamReadiness',phase===read.phase?read.message:'Keep both feet in view.');
     if(phase===3&&read.profile&&stable>=4){
       profile=read.profile;
       tracker=JamTracker.create(profile);start(true)
     }
     return
   }
   const sec=at-base;
   if(sec<0||sec>chart.end)return;
   const read=tracker.update(at,result);
   warning=read.ok?'':read.message;
   feet=read.ok?read.feet:null;
   measure.add(sec,read.ok,age);
   if(recording)samples.push({t:sec,feet,warning});
   if(read.ok)score.observe(sec);
   if(read.step)score.step({...read.step,t:read.step.t-base})
 }
 $('jamBypass').onclick=()=>{
   if(!armed||state!=='check')return;
   skip=true;stable=0;tracker.reset();stage(0,null);
   show('jamBypass',false);set('jamWarmLabel','Quick start');
   set('jamDirections','Keep your shoulders and both shoes in view.')
 };
 function drawOverlay(media,note){
   const w=overlay.clientWidth,h=overlay.clientHeight,d=Math.min(2,devicePixelRatio||1);
   if(!w||!h)return;
   if(overlay.width!==Math.round(w*d)||overlay.height!==Math.round(h*d)){
     overlay.width=Math.round(w*d);overlay.height=Math.round(h*d)
   }
   const c=overlay.getContext('2d');
   c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
   if(!feet||!media.videoWidth||!media.videoHeight)return;
   const scale=Math.min(w/media.videoWidth,h/media.videoHeight);
   const rw=scale*media.videoWidth,rh=scale*media.videoHeight;
   const r=Math.max(8,Math.min(w*.038,h*.048,24));
   // On a calibrated take show the expected landing on the dancer's
   // own floor, plus the observed shoe. Do not fabricate missing points.
   const projection=note&&profile?JamFeedback.project(chart,note,profile,feet):null;
   if(projection){
     const x=(w-rw)*.5+(1-projection.goal[0])*rw;
     const y=(h-rh)*.5+projection.goal[1]*rh;
     const q=feet[note.foot];
     c.save();c.beginPath();c.moveTo((w-rw)*.5+(1-q.x)*rw,(h-rh)*.5+q.y*rh);
     c.lineTo(x,y);c.strokeStyle='#62f9d9';c.setLineDash([4,4]);c.lineWidth=2;c.stroke();
     c.setLineDash([]);c.beginPath();c.arc(x,y,r*.98,0,Math.PI*2);
     c.strokeStyle='#071f2a';c.lineWidth=5;c.stroke();c.lineWidth=3;c.strokeStyle='#62f9d9';c.stroke();c.restore()
   }
   for(const [i,p] of feet.entries()){
     const x=(w-rw)*.5+(1-p.x)*rw,y=(h-rh)*.5+p.y*rh;
     const current=note?.foot===i;
     c.beginPath();c.arc(x,y,r*.69,0,2*Math.PI);
     c.fillStyle=current?(projection?'#ffb666':'#66f1ce'):'#0e1a30dc';c.fill();
     c.strokeStyle='#efffff';c.lineWidth=1.6;c.stroke();
     c.fillStyle=current?'#0b1220':'white';
     c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.max(10,r*.8)+'px sans-serif';
     c.fillText(i?'R':'L',x,y+1);
     if(!current)continue;
     const cy=y-2.35*r,cx=Math.min(w-1.25*r,Math.max(1.25*r,x+note.dir*.75*r));
     c.beginPath();c.arc(cx,cy,r*1.12,0,Math.PI*2);c.fillStyle='#66f1ce';c.fill();
     c.lineWidth=Math.max(2,r*.18);c.strokeStyle='#0b1220';c.lineJoin=c.lineCap='round';c.beginPath();
     const a=note.dir*r*.65;
     if(a){c.moveTo(cx-a,cy);c.lineTo(cx+a,cy);c.moveTo(cx,cy-r*.54);c.lineTo(cx+a,cy);c.lineTo(cx,cy+r*.54)}
     else {c.arc(cx,cy,r*.53,0,Math.PI*2);c.moveTo(cx+r*.08,cy);c.arc(cx,cy,r*.08,0,Math.PI*2)}
     c.stroke()
   }
 }
 function setZoom(on){
   zoom=on;press('jamZoom',on);set('jamZoom',on?'Full body':'Foot view')
 }
 $('jamZoom').onclick=()=>{
   setZoom(!zoom);
   const frame=window.lastDanceFrame;
   if(frame?.jam){
     frame.jam.closeup=zoom;
     window.showDancers?.(frame)
   }
 };
 function renderGuide(pose,note,progress,award,hit){
   const reviewing=state==='replay';
   const projected=reviewing&&url?JamFeedback.project(chart,note,profile,feet):null;
   const jam={index:guide,dir:note.dir,foot:note.foot,target:note.target,progress,hit,streak:award?.streak||0,
     closeup:zoom,review:reviewing,origin:chart.frames[note.i][guide].feet[note.foot],
     actual:projected?.actual};
   window.lastDanceFrame={...pose,jam,characters:cast.characters,role:role()};
   window.showDancers?.(window.lastDanceFrame)
 }
 function stage(sec,award,sourceChart=chart){
   const {note,progress}=JamGame.target(sourceChart,sec);
   const hit=award?.base&&!safe.matches?clamp(1-(sec-award.time)/.44):0;
   renderGuide(JamGame.pose(sourceChart,sec,stillSteps()),note,progress,award,hit);
   return {note,progress}
 }
 function readReplay(sec){
   const read=JamFeedback.sampleAt(samples,sec);
   feet=read?.feet||null;warning=read?.warning||''
 }
 const rail=Array.from({length:4},()=>{
   const tile=el('span'),arrow=el('b'),label=el('small');
   tile.append(arrow,label);$('jamRail').append(tile);
   return {tile,arrow,label}
 });
 function draw(){
   const replay=state==='replay';
   const award=score.results.findLast(a=>a.time<=t+.001);
   if(replay)readReplay(t);
   const {note:n,progress}=stage(t,award);
   if(usingCamera)drawOverlay(replay?film:video,n);
   const intro=t<chart.notes[0].at-.04;
   const count=intro?Math.ceil((chart.notes[0].at-t)*8/chart.notes[0].at):0;
   const fresh=award&&t-award.time<.95?award:null;
   $('jamProgress').value=t/chart.end;
   if(replay)$('jamSeek').value=Math.round(t/chart.end*1000);
   const delta=n.at-t;
   const key=[n.i,award?.i,count,warning,!!fresh,Math.abs(delta)<=n.perfect,state].join('|');
   $('jamRail').style.setProperty('--fill',Math.round(progress*100)+'%');
   if(key===stamp)return;
   stamp=key;
   set('jamScore',String(award?.points||0));set('jamStreak',String(award?.streak||0));
   set('jamPhrase',intro?'First step · '+footName(n)+' foot':n.phrase+' · '+(n.i+1)+' / 24');
   set('jamNow',state==='paused'?'Paused':intro?'In '+count+(count===1?' beat':' beats'):footName(n)+' · '+n.action.toLowerCase());
   $('jamRail').classList.toggle('land',!intro&&Math.abs(n.at-t)<=n.perfect);
   for(const [i,item] of rail.entries()){
     const next=chart.notes[n.i+i];
     if(!next){item.tile.style.visibility='hidden';continue}
     item.tile.style.visibility='';
     item.tile.setAttribute('aria-label',footName(next)+' foot '+direction(next));
     item.arrow.textContent=glyph(next.dir);
     item.label.textContent=(next.foot?'R':'L')+' · '+next.label
   }
   for(const b of $('jamPads').children)b.classList.toggle('wanted',+b.dataset.dir===n.dir&&!intro&&delta<=.34);
   const tip=usingCamera?'Land as the arrow fills.':'Tap or press ←  ↓  →';
   $('jamMetrics').classList.toggle('bonus',!!fresh?.extra&&!warning);
   set('jamAward',warning?'Check framing':intro?'Get ready':fresh?
     fresh.extra?'★ +'+(fresh.base+fresh.extra):fresh.grade+(fresh.base?' +'+fresh.base:''):'Count '+n.label);
   $('jamAward').classList.toggle('earned',!!fresh?.base&&!warning);
   set('jamHint',warning||(intro?footName(n)+' foot '+direction(n):fresh?.extra?fresh.streak+' in a row · +50 bonus':
     fresh?.delta&&!fresh.base?'Watch the next arrow.':fresh?.base?Math.abs(Math.round(fresh.delta*1000))+' ms from beat':tip))
 }
 function tick(){
   if(state!=='play')return;
   t=Math.max(0,Math.min(chart.end,clock()-base));
   score.advance(t);draw();
   if(t>=chart.end){finish();return}
   raf=requestAnimationFrame(tick)
 }
 function run(){
   view('play');base=clock()-t;
   if(buffer){
     source=ctx.createBufferSource();source.buffer=buffer;
     const volume=ctx.createGain();volume.gain.value=(+$('songLevel').value||55)/100;
     volume.connect(ctx.destination);source.connect(volume);
     source.start(ctx.currentTime+Math.max(0,-offset-t),Math.max(0,offset+t));
     const stopAt=ctx.currentTime+chart.end-t;
     volume.gain.setValueAtTime(volume.gain.value,Math.max(ctx.currentTime,stopAt-.18));
     volume.gain.linearRampToValueAtTime(0,stopAt);source.stop(stopAt)
   }
   tick()
 }
 async function start(withCamera){
   if(withCamera&&(state!=='check'||stable<4)||!withCamera&&state!=='setup')return;
   const token=++revision;
   usingCamera=withCamera;
   if(withCamera){
     $('jamStart').disabled=true;show('jamBypass',false);state='loading';
     set('jamWarmLabel',profile?'Stride measured':'Quick start');
     set('jamReadiness','Preparing your round…');set('jamDirections','')
   }
   else view('loading');
   try{
     if($('jamSong').checked){
       const ready=wakeAudio();
       const [audio]=await Promise.all([config.load(),ready]);
       if(token!==revision||!state)return;
       buffer=audio;offset=config.at(0);
       chart=JamGame.chart(guide,b=>config.at(b)-offset);
       if(buffer.duration<chart.end+offset)throw Error('Choose a longer song in Practice or switch off music for this round.')
     }
     if(token!==revision||document.hidden)return;
     if(usingCamera&&$('jamRecord').checked){
       recording=camera.record();
       if(!recording)throw Error('Recording could not start. Uncheck replay and try live tracking.')
     }
     t=0;score=JamGame.score(chart,usingCamera);
     tracker.reset();warning='';lastSeen=-1;
     window.scrollTo(0,0);run()
   }catch(e){
     if(token===revision){
       $('jamSong').checked=false;
       failure(e.message?.includes('round')||e.message?.includes('Recording')?e.message:'The song could not play. Try a silent round or choose a different song.')
     }
   }
 }
 $('jamStart').onclick=()=>{
   if(state!=='check')return;
   if(armed)return;
   if($('jamSong').checked){
     try{wakeAudio().catch(()=>{if(state==='check')failure('Try a silent round or enable audio.')})}
     catch{failure('Try a silent round or enable audio.');return}
   }
   armed=true;stable=0;$('jamStart').disabled=true;
   show('jamStart',false);show('jamBypass',true);$('jamCancel').focus({preventScroll:true});
   set('jamReadiness','Stand still with both feet on the floor.');
   set('jamDirections',$('jamRecord').checked?'Recording starts after the warm-up.':'The round starts after the warm-up.');
 };
 $('jamTap').onclick=()=>start(false);
 $('pauseJam').onclick=()=>{
   if(state==='play'){
     t=clamp((clock()-base)/chart.end)*chart.end;
     silence();view('paused');draw();if(usingCamera)camera.pause();
   }else if(state==='paused'){
     if(usingCamera){tracker.reset();camera.resume()}
     if(state!=='paused')return;
     if(buffer)wakeAudio().catch(()=>failure('Audio could not resume. Try a silent round.'));
     run()
   }
 };
 function tap(dir){
   if(state!=='play'||usingCamera)return;
   score.step({t:clock()-base,dir})
 }
 for(const b of $('jamPads').children){
   const dir=+b.dataset.dir;
   b.append(el('b',glyph(dir)),el('span',dir<0?'Left':dir?'Right':'Mark'));
   b.onpointerdown=e=>{if(e.button===0)tap(dir)};
   b.onclick=e=>{if(!e.detail)tap(dir)}
 }
 document.addEventListener('keydown',e=>{
   if(state!=='play'&&state!=='paused'||e.metaKey||e.altKey||e.ctrlKey)return;
   if(e.code==='Space'&&e.target===document.body){
     e.preventDefault();if(!e.repeat)$('pauseJam').click();return
   }
   if(usingCamera||!['ArrowLeft','ArrowDown','ArrowRight'].includes(e.key))return;
   e.preventDefault();if(!e.repeat)tap(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0)
 });
 // Four short phrases keep a full round readable at arm’s length.
 // Replaying never changes the score or any camera consent.
 function grade(r){
   return r?.base===100?'perfect':r?.base?'near':r?.grade==='Not visible'?'blind':'miss'
 }
 function selectPhrase(start){
   const subset=score.results.slice(start,start+6);
   const tip=start===review.start?review:JamStudy.review(chart,subset,mode());
   selected=tip.index;
   for(const button of $('jamMap').children)
     button.setAttribute('aria-pressed',String(+button.dataset.start===start));
   const perfect=subset.length===6&&subset.every(a=>a.base===100);
   set('jamFocus',perfect?'All six on beat':tip.title);
   set('jamAdvice',perfect?'Try this phrase from memory. Then check it against the guide.':tip.advice);
   set('jamLoop','Loop steps '+(start+1)+'–'+(start+6));
   // Show the actual step you will study before entering the loop.
   stage(chart.notes[selected].at,null)
 }
 function report(){
   const map=$('jamMap');
   map.replaceChildren();
   for(const start of [0,6,12,18]){
     const b=el('button'),rows=score.results.slice(start,start+6);
     const hits=rows.filter(r=>r.base).length;
     const bar=el('span'),label=el('b',(start+1)+'–'+(start+6));
     b.dataset.start=start;
     for(const r of rows){
       const mark=el('i');mark.dataset.grade=grade(r);bar.append(mark)
     }
     label.append(el('small',hits===6?'★':hits+'/6'));
     if(hits===6)b.classList.add('star');
     b.setAttribute('aria-label','Steps '+(start+1)+' to '+(start+6)+', '+hits+' hits out of 6');
     b.append(label,bar);b.onclick=()=>selectPhrase(start);map.append(b)
   }
   review=JamStudy.review(chart,score.results,mode());
   selectPhrase(review.start);
   show('jamQuality',usingCamera);
   if(!usingCamera)return;
   const m=measure.summary();
   const timing=m.delay==null?'Capture delay unavailable.':'Median capture delay '+m.delay+' ms.';
   const rate=m.hz?m.hz+' samples/s. ':'';
   const quality=m.total?100-m.rejected+'% of frames clear':'No frames received';
   reportURL=URL.createObjectURL(new Blob([JamFeedback.report(chart,score.results,m,!!profile)],{type:'text/csv;charset=utf-8'}));
   $('jamExport').href=reportURL;
   set('jamSample',(profile?'Calibrated':'Quick start')+' · '+quality);
   set('jamReport',rate+timing+' '+m.lost+' of '+m.total+' sampled frames lacked a clear view. '+
     (profile?'The diamond estimates sideways travel only.':'Calibrate before playing to compare your step width.'))
 }
 async function finish(){
   const token=revision;
   silence();view('results');
   const s=score.summary(),kind=usingCamera?'Camera':'Taps';
   const key=[kind,guide,$('jamSong').checked].join('/');
   const other=board.filter(r=>r.key===key&&r.player!==player).sort((a,b)=>b.points-a.points)[0];
   const slot=board.find(r=>r.player===player&&r.key===key);
   const ranked=s.blind<=4;
   if(ranked){
     if(slot)slot.points=Math.max(slot.points,s.points);else board.push({player,key,points:s.points})
   }
   const race=!ranked?'Too many steps were out of view to compare this turn.':
     other?'Best other turn · Player '+other.player+' · '+other.points+' pts':'';
   set('jamKind',kind+' · '+(guide?'Follow':'Lead')+' · Player '+player);
   set('jamRank',s.points.toLocaleString()+' points');
   set('jamTotal',s.hits+'/24 hits · '+s.perfect+' on beat');
   set('jamBest','Best streak '+s.best+' · Bonus '+s.bonus);
   set('jamRace',recording?'Finishing your replay…':race);
   const take=usingCamera?camera.stop():null;
   $('jamLoop').disabled=recording;
   report();
   $('jamRank').focus({preventScroll:true});
   if(!usingCamera)return;
   const blob=await take;
   if(token!==revision||!recording)return;
   $('jamLoop').disabled=false;
   if(!blob||!blob.size){set('jamRace','The video was unavailable. You can still loop the 3D steps.');return}
   set('jamRace',race);
   url=URL.createObjectURL(blob);
   $('jamSave').href=url;$('jamSave').download='Zouk-step-game.'+(blob.type.startsWith('video/mp4')?'mp4':'webm');
   show('jamTake',true)
 }
 $('jamAgain').onclick=()=>lobby();
 $('jamNext').onclick=()=>{player++;$('jamRecord').checked=false;lobby()};
 $('jamDelete').onclick=()=>{erase();set('jamRace','Replay cleared.');$('jamLoop').focus()};
 function stepButtons(){
   const list=$('jamMarkers');
   list.replaceChildren();
   for(let i=study.start;i<study.start+6;i++){
     const n=chart.notes[i],row=score.results[i];
     const b=el('button');
     b.dataset.grade=grade(row);
     b.setAttribute('aria-label','Step '+(i+1)+', '+footName(n)+' foot '+direction(n)+', '+row.grade);
     b.append(el('strong',glyph(n.dir)),el('small',(n.foot?'R':'L')+' · '+n.label));
     b.onclick=()=>seekReview(study.notes[i-study.start].at);
     list.append(b)
   }
 }
 function showSix(){
   const {from,start}=study;
   const hit=JamGame.target(study,studyAt);
   const i=hit.note.i+start;
   const note=chart.notes[i];
   if(url){readReplay(studyAt+from);drawOverlay(film,note)}
   renderGuide(JamGame.pose(study,studyAt,stillSteps()),note,hit.progress,null,0);
   const active=String(i);
   if(stamp===active)return;
   stamp=active;
   const tip=JamStudy.cue(chart,score.results,i,mode());
   set('jamFinding',tip.title);set('jamTip',tip.advice);
   Array.from($('jamMarkers').children).forEach((b,j)=>{
     if(j+start===i)b.setAttribute('aria-current','step');
     else b.removeAttribute('aria-current')
   })
 }
 const reviewLength=()=>study?.end??chart.end;
 function reviewFrame(){
   if(state!=='replay')return;
   cancelAnimationFrame(raf);
   const length=reviewLength();
   if(!url){
     if(studyPlaying)studyAt=((clock()-studyBase)*studySpeed)%length
   }else{
     if(film.seeking)return;
     const start=study?.from??0;
     if(study&&studyPlaying&&(film.ended||film.currentTime>=study.to)){
       film.currentTime=start;
       if(film.paused)film.play().catch(replayError);
       return
     }
     studyAt=Math.max(0,Math.min(length,film.currentTime-start));
     if(film.ended)studyPlaying=false
   }
   if(study){
     showSix();
     $('jamProgress').value=studyAt/length;
     $('jamSeek').value=Math.round(1000*studyAt/length)
   }else {t=studyAt;draw()}
   if(studyPlaying)raf=requestAnimationFrame(reviewFrame);
   set('jamPlayback',studyPlaying?'Pause':'Play')
 }
 function playReview(){
   if(state!=='replay')return;
   studyPlaying=true;
   if(!url){
     studyBase=clock()-studyAt/studySpeed;reviewFrame()
   }else film.play().then(reviewFrame,replayError)
 }
 function pauseReview(){
   studyPlaying=false;film.pause();reviewFrame();
   set('jamPlayback','Play')
 }
 function seekReview(sec){
   pauseReview();
   studyAt=sec;
   if(url){
     film.currentTime=Math.min(Number.isFinite(film.duration)?film.duration:chart.end,sec+(study?.from??0))
   }
   reviewFrame()
 }
 function back(){
   if(state!=='replay')return;
   const target=study?'jamLoop':'jamWatch';
   film.pause();studyPlaying=false;study=null;
   film.onseeked=film.onloadedmetadata=film.onended=film.onerror=null;
   view('results');setZoom(false);stage(chart.notes[selected].at,null);$(target).focus({preventScroll:true})
 }
 function replayError(){
   if(state==='replay'){back();set('jamRace','The clip could not play. Save it or delete it to loop just the guide.')}
 }
 function openReview(loop){
   if(state!=='results')return;
   study=loop?JamStudy.practice(chart,selected,!!url):null;
   studySpeed=loop?.5:1;studyAt=0;studyPlaying=false;
   view('replay');setZoom(loop);press('jamSlow',loop);
   $('jamPlayback').disabled=$('jamSeek').disabled=true;
   $('jamSeek').value=0;
   set('jamPlayback','Loading…');
   if(loop)stepButtons();
   window.scrollTo(0,0);
   const begin=()=>{
     if(state!=='replay')return;
     $('jamPlayback').disabled=$('jamSeek').disabled=false;
     if(url){
       film.playbackRate=studySpeed;
       film.onseeked=reviewFrame;film.currentTime=study?.from??0
     }
     playReview()
   };
   if(!url){begin();return}
   film.onerror=replayError;film.onended=reviewFrame;
   film.onloadedmetadata=()=>{
     if(Number.isFinite(film.duration))begin();
     else {film.onseeked=begin;film.currentTime=1e6}
   };
   film.src=url;film.load()
 }
 $('jamBack').onclick=back;
 $('jamWatch').onclick=()=>openReview(false);
 $('jamLoop').onclick=()=>openReview(true);
 $('jamPlayback').onclick=()=>{if(studyPlaying)pauseReview();else playReview()};
 $('jamSlow').onclick=()=>{
   studySpeed=studySpeed===1?.5:1;
   studyBase=clock()-studyAt/studySpeed;
   if(url)film.playbackRate=studySpeed;
   press('jamSlow',studySpeed===.5)
 };
 $('jamSeek').oninput=()=>seekReview(reviewLength()*+$('jamSeek').value/1000);
 document.addEventListener('visibilitychange',()=>{
   if(!state||!document.hidden)return;
   if(state==='replay')pauseReview();
   else if(state==='check'||state==='loading'||usingCamera&&['play','paused'].includes(state))
     failure('The camera or setup stopped when you left the tab. Start again when ready.');
   else if(state==='play')$('pauseJam').click()
 });
 window.addEventListener('pagehide',exit);
 function motion(){
   if(state==='setup')preview();
   else if(state==='paused')draw();
   else if(state==='replay')reviewFrame()
 }
 return {active:()=>!!state,exit,motion}
}
