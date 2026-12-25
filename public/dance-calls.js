// Guided mixes share the same placed steps as ordinary mixes. Beat numbers
// drive the animation. Announcements reserve real seconds on the song clock.
const DanceCalls=(()=>{
 const word=(language,n)=>'call-'+language+'-'+n;
 const footId=(language,foot)=>word(language,foot==='left'?4:5);
 const nameOf=side=>side?'right':'left';
 const labels={intro:'Count in',full:'Slow · quick · quick',light:'Slows only',music:'Move calls only'};

 function plan({moves,pace=1,limit,partner=false,role='lead',voice='en',at,beat,random,basic,startBasic}){
   const language=voice==='br'?1:0,side=role==='follow'?1:0;
   const lead=3.6;
   const rounds=DanceMix.plan({moves,pace,limit,partner:partner||role==='both',random,basic,startBasic,
     repeatWhile(first,last){
       // Leave a free bar for a recovery cue and three transfers, even
       // with a short repeating move and a fast song. Open with two bars.
       const clear=first.start+(first.beat===0?8:4)*pace;
       return at(last.end)<at(clear)+lead+.1
     }
   });
   const parts=DanceMix.segments(rounds);
   const track=DanceMix.track(rounds,parts,beat);
   const end=rounds.length?at(rounds.at(-1).end):0;
   const notes=[],pauses=[],speech=[];
   const cue=(kind,id,when,index)=>speech.push({kind,id,when,at:beat(when),index});
   for(const {score,index,isLink,from} of parts){
     score.block.steps.forEach((row,step)=>{
       const b=from+pace*(2*Math.floor(step/3)+[0,1,1.5][step%3]);
       const kind=step%3?'quick':'slow';
       const foot=nameOf(score.scene.frames[step+1][side].support);
       notes.push({at:b,when:at(b),index,isLink,step,foot,kind,id:kind,action:row[side+1]})
     })
   }
   rounds.forEach((round,index)=>{
     if(round.continuation){round.call=round.beat;return}
     // The call targets the first step of the walking transition, or the
     // figure itself on a direct join. The opening call targets beat eight.
     const to=at(index?round.beat:round.start);
     // Prefer four real counts at the top. On a fast grid, save the last
     // two for the pickup so the name still has at least three seconds.
     const countFirst=!index&&to-at(3)>=3.4;
     const from=Math.max(countFirst?at(3)+.4:0,to-(index?lead:3.95));
     const score=round.link||round.move;
     const foot=nameOf(score.scene.frames[1][side].support);
     const prepare=index||countFirst?to-1.55:at(round.start-2)-.68;
     round.call=beat(from);
     pauses.push({from,to,prepare,round,index,foot,action:score.block.steps[0][side+1]});
     if(countFirst)for(let n=0;n<4;n++)cue('count',word(language,(n+(score.scene.offset?2:0))%4),at(n),index);
     cue('name',round.move.nameClip,from,index);
     cue('prepare',word(language,9),prepare,index);
     if(index||countFirst)cue('foot',footId(language,foot),to-.78,index);
     else for(const n of [2,3])cue('count',word(language,(n+(score.scene.offset?2:0))%4),at(round.start-4+n),index)
   });
   return schedule({rounds,parts,track,at,beat,end,pace,role,language,voice,notes,pauses,speech,recalls:[]})
 }

 function phaseAt(p,b,origin){
   return b<origin+8*p.pace?'full':b<origin+16*p.pace?'light':'music'
 }
 function schedule(p){
   if(p.voice==='none')return {...p,events:[]};
   const events=p.speech.slice();
   for(const cue of p.recalls){
     events.push({at:cue.at,when:cue.when,kind:'foot',foot:cue.foot,id:footId(p.language,cue.foot)})
   }
   let pause=0,recall=0,origin=8;
   for(const note of p.notes){
     while(pause<p.pauses.length&&p.pauses[pause].to<=note.when)pause++;
     const reserved=p.pauses[pause];
     if(reserved&&note.when+.22>reserved.from)continue;
     const cue=p.recalls[recall];
     if(cue&&note.at>=cue.at){
       if(note.at<cue.entry)continue;
       origin=cue.entry;recall++
     }
     const phase=phaseAt(p,note.at,origin);
     if(phase==='full'||phase==='light'&&note.kind==='slow')events.push(note)
   }
   events.sort((a,b)=>a.when-b.when);
   return {...p,events}
 }

 // A recall never redraws the bag, changes a score, or interrupts a name.
 // The returned .when is also the cancellation boundary for scheduled audio.
 function recall(p,time,automatic=false){
   if(p.voice==='none'||!Number.isFinite(time)||time<p.at(8)||time>=p.end)return null;
   const recalls=p.recalls.filter(c=>c.requested<=time);
   const previous=recalls.at(-1);
   if(previous&&time<p.at(previous.entry))return null;
   if(automatic&&phaseAt(p,p.beat(time),previous?.entry??8)==='full')return null;
   for(const note of p.notes){
     if(note.kind!=='slow'||note.when<=time)continue;
     const at=note.at-1,when=p.at(at),until=p.at(note.at+2*p.pace);
     if(when<time+.16||until>p.end+.001)continue;
     if(p.pauses.some(gap=>gap.from<until&&gap.to>when))continue;
     recalls.push({requested:time,automatic,at,when,entry:note.at,foot:note.foot});
     return schedule({...p,recalls})
   }
   return null
 }

 function status(p,time){
   const b=p.beat(time);
   const current=p.rounds.find(r=>time<p.at(r.end))??p.rounds.at(-1);
   const call=p.pauses.find(c=>time>=c.from&&time<c.to);
   const last=p.recalls.findLast(c=>c.requested<=time);
   const pending=last&&time<p.at(last.entry);
   const phase=b<8?'intro':pending?'recall':p.voice==='none'?'music':phaseAt(p,b,last?.entry??8);
   const next=call?.to??(pending?p.at(last.entry):p.at(8));
   const label=pending?'Next slow · '+last.foot+' foot':p.voice==='none'?'Visual only':labels[phase];
   return {current,phase,label,upcoming:call?.round??null,next,seconds:Math.max(0,next-time),
     preparing:!!call&&time>=call.prepare,foot:call?.foot??(pending?last.foot:null),action:call?.action}
 }

 async function prepare(p,decode){
   // Share the drill's decoded speech cache, including both possible feet
   // for a future recall. No new download is needed during the song.
   const events=await RhythmDrill.prepare(p,decode);
   const result=[];
   for(const [i,event] of events.entries()){
     const next=events[i+1]?.at??Infinity;
     const span=event.kind==='slow'?p.pace:event.kind==='quick'?p.pace/2:
       event.kind==='count'||event.kind==='foot'?1:0;
     const boundary=span?p.at(event.at+span):Infinity;
     const fit=RhythmDrill.fit(event,next,p.at,Math.min(p.end,boundary));
     if(fit)result.push({...event,...fit})
   }
   return result
 }
 return {plan,status,prepare,recall}
})();
