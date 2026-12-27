
'use strict';
const profileKey='compasso:local:';
const $=id=>document.getElementById(id), el=(name,txt,cls)=>{let a=document.createElement(name);if(txt!==undefined)a.textContent=txt;if(cls)a.className=cls;return a};
const clips={"pt0":"cues/pt0.wav","pt1":"cues/pt1.wav","pt2":"cues/pt2.wav","pt3":"cues/pt3.wav","pt4":"cues/pt4.wav","pt5":"cues/pt5.wav","pt6":"cues/pt6.wav","pt7":"cues/pt7.wav","pt8":"cues/pt8.wav","pt9":"cues/pt9.wav","pt10":"cues/pt10.wav","pt11":"cues/pt11.wav","pt12":"cues/pt12.wav","pt13":"cues/pt13.wav","pt14":"cues/pt14.wav","pt15":"cues/pt15.wav","pt16":"cues/pt16.wav","pt17":"cues/pt17.wav","pt18":"cues/pt18.wav","pt19":"cues/pt19.wav","pt20":"cues/pt20.wav","pt21":"cues/pt21.wav","pt22":"cues/pt22.wav","pt23":"cues/pt23.wav","pt24":"cues/pt24.wav","pt25":"cues/pt25.wav","pt26":"cues/pt26.wav","pt27":"cues/pt27.wav","pt28":"cues/pt28.wav","pt29":"cues/pt29.wav","pt30":"cues/pt30.wav","pt31":"cues/pt31.wav","pt32":"cues/pt32.wav","pt33":"cues/pt33.wav","pt34":"cues/pt34.wav","pt35":"cues/pt35.wav","pt36":"cues/pt36.wav","pt37":"cues/pt37.wav","pt38":"cues/pt38.wav","pt39":"cues/pt39.wav","pt40":"cues/pt40.wav","pt41":"cues/pt41.wav","back":"cues/back.wav","meet":"cues/meet.wav","shift":"cues/shift.wav","front":"cues/front.wav","left":"cues/left.wav","right":"cues/right.wav","one":"cues/one.wav","two":"cues/two.wav","three":"cues/three.wav","four":"cues/four.wav","and":"cues/and.wav","slow":"cues/slow.wav","quick":"cues/quick.wav"}, bed='music/pulse.m4a', names=["Transferência de peso","Básico no lugar","Passo básico","Frente e trás","Viradinha","Lateral","Abertura","Giro simples","Conexão","Preparação","Eixo","Projeção","Elástico","Abraço fechado","Gostosinho","Giro à esquerda","Giro à direita","Ioiô","Bônus","Soltinho","Pião","Cruzado","Caminhando","Onda","Movimento de cabeça","Chicote","Cambré","Boneca","Toalha","Corredor","Impulso","Dissociação","Abraço aberto","Esquerda","Direita","Frente","Trás","Troca de peso","Pivô","Básico girando","Giro","Lado","Básico","Base","Básico para frente e para trás","Básico para o lado","Pé de apoio","Pé livre","Meia-volta","Lado a lado","Torção","Viradinha circular","Mudança de linha","Passo para o lado","Preparação para o giro","Abertura com giro","Giro do condutor","Troca de mãos","Soltinho linear","Soltinho circular","Condução sem contato","Sentido anti-horário","Onda corporal","Ondulação","Ondulação frontal","Ondulação lateral","Isolamento do tórax","Costelas","Pelve","Movimento contínuo","Eixo vertical","Rotação","Quarto de volta","Sentido horário","Giro com deslocamento","Deslocamento","Linha de deslocamento","Giro no lugar","Iô-iô","Entrada","Saída","Pausa","Mudança de sentido","Ioiô no lugar","Ioiô invertido","Bumerangue","Bônus à direita","Bônus à esquerda","Volta completa","Uma volta e meia","Trajetória","Desaceleração","Improvisação","Condução","Resposta","Transição","Musicalidade","Frase musical","Elasticidade","Afastamento","Aproximação","Distância","Retorno","Tensão","Balanço","Base paraense","Diagonal","Deslocamento paralelo","Passo curto","Mudança de direção","Balanço do corpo","Amplitude","Vira-lateral","Passagem","Linha lateral","Passo de ligação","Redirecionamento","Espaço livre","Oposição","Giro próprio","Mãos livres","Eixo de rotação","Base de apoio","Finalização","Reencontro","Arco","Trajetória circular","Alternância","Centro da roda","Condução visual","Retomada","Giro invertido","Espelhamento","Caminho de volta","Sentido do giro","Troca de lado","Recuperação","Centro de rotação","Raio","Circunferência","Equilíbrio individual","Velocidade angular","Eixo próprio","Pião com saída em diagonal","Saída em diagonal","Linha reta","Mudança de trajetória","Básico livre","Fim de frase","Retomada do básico"];
const intro=$('lesson'), safe=matchMedia('(prefers-reduced-motion: reduce)'), noteStarts=[0,1,1.5,2,3,3.5], counts=['1','2','&','3','4','&'], labels=['Slow','Quick','Quick','Slow','Quick','Quick'];
const stillSteps=()=>safe.matches&&$('smoothDance').getAttribute('aria-pressed')!=='true';
const chapters=[[0,'Listen'],[20,'In place'],[56,'Walk it'],[80,'Connect'],[120,'Partner'],[136,'Shrink'],[152,'By ear']];
function fmt(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
let page='studio',loop=false,run=false,phase=0,pausedAt=-1,zero=0,frame=0;
const set=(id,txt)=>{if($(id).textContent!==txt)$(id).textContent=txt}, press=(id,on)=>$(id).setAttribute('aria-pressed',on);
const mod=(x,m)=>((x%m)+m)%m,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const feet=(which)=>{let a=which[0],b=a==='L'?'R':'L';return [a,b,a,b,a,b]},full=x=>x==='L'?'Left':'Right';
const cast=createCast();
const meter=counts.map((num,i)=>{let d=el('div',undefined,'cell');d.append(el('b',num),el('span',labels[i]));$('meter').append(d);return d});
const starts=chapters.map(([time,label])=>{let b=el('button');b.append(el('span',fmt(time),'num'),label);b.onclick=()=>{intro.currentTime=time;draw()};$('chapters').append(b);return b});
const style=getComputedStyle(document.documentElement),col=n=>style.getPropertyValue('--'+n).trim();
function canvas(id){let a=$(id),d=Math.min(3,window.devicePixelRatio||1),w=a.clientWidth,h=a.clientHeight;let u=Math.round(w*d),v=Math.round(h*d);if(a.width!==u||a.height!==v){a.width=u;a.height=v}let c=a.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.lineCap='round';c.lineJoin='round';return [c,w,h]}
function line(c,x,y,a,b,color,size=1,alpha=1,dash=[]){c.save();c.strokeStyle=color;c.globalAlpha=alpha;c.lineWidth=size;c.setLineDash(dash);c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();c.restore()}
function dot(c,x,y,r,color,alpha=1){c.save();c.fillStyle=color;c.globalAlpha=alpha;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore()}
function text(c,str,x,y,color,size=14,align='center',weight=500){c.fillStyle=color;c.font=weight+' '+size+'px "DM Sans", sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)}
function arrow(c,x,y,a,b,color,sz=2,alpha=1){line(c,x,y,a,b,color,sz,alpha);let t=Math.atan2(b-y,a-x);for(let k of [-.6,.6])line(c,a,b,a-8*Math.cos(t+k),b-8*Math.sin(t+k),color,sz,alpha)}
const form=new Path2D('M-3 -37 C-17 -36 -19 -23 -16 -10 C-14 0 -9 4 -10 14 C-13 31 -10 37 1 37 C12 37 14 31 13 17 C12 5 17 -8 16 -19 C16 -31 9 -38 -3 -37Z');
function shoe(c,x,y,side,other,filled,color,k,alpha=1,ghost=false){
 c.save();c.translate(x,y);c.globalAlpha=alpha;c.rotate((other?Math.PI:0)+(side==='L'?-.055:.055));c.scale(k*(side==='L'?1:-1),k);c.strokeStyle=color;c.lineWidth=2/k;
 if(ghost){c.setLineDash([4,5]);c.stroke(form);c.restore();return}
 c.fillStyle=filled?color:col('deck');c.fill(form);c.stroke(form);
 line(c,-9,17,10,17,filled?col('bg'):color,1.2,.52);
 for(let l=0;l<3;l++)line(c,-9,-24+4*l,9,-24+4*l,filled?col('bg'):color,1.3,.52);
 c.restore();text(c,side,x,y+(other?-1:1)*k*2,filled?col('bg'):color,Math.max(13,19*k),'center',600)
}
function diagram(t,dist,pair,first,mode='dance',step=null){
 let [c,w,h]=canvas('floor'),me=col('me'),them=col('them'),white=col('ink'),soft=col('soft'),cx=w*.5,cy=h*.5;
 const sc=Math.min(w/380,h/310,1.3),k=sc*(pair?.84:1.17),gap=38*sc,dir=first[1]==='B'?1:-1;
 const f=feet(first),v=mod(t,4),j=step===null?noteStarts.findLastIndex(x=>x<=v):step;
 const ready=mode==='ready',active=ready?f[1]:f[j],pos=ready?0:step===null?v:noteStarts[j]+.48;
 const dy=(pair?.235:.39)*h*dir*dist;
 let anim=!safe.matches&&step===null;
 function move(z,when,d){return anim?ease((z-when)/d):+(z>=when)}
 let p=ready?0:move(pos,0,.43)-move(pos,3,.29),q=ready?0:move(pos,1,.31)-move(pos,2,.43);
 const fp={[f[0]]:p,[f[1]]:q};
 let xold=ready?(f[1]==='R'?1:-1):(f[(j+5)%6]==='R'?1:-1),last=active==='R'?1:-1;
 let frac=(ready||!anim)?1:ease((pos-noteStarts[j])/(j%3===0?.88:.39)),weight=xold*(1-frac)+last*frac;
 for(let x=cx%26;x<w;x+=26)for(let y=cy%26;y<h;y+=26)dot(c,x,y,.8,soft,.21);
 if(mode==='listen'){
    let a=w*.26,extra=Math.min(w*.155,h*.24),on=mod(t,2),beat=on<1?0:on<1.5?1:2;
    for(let i=0;i<3;i++){let r=extra*(i===0?.92:.5),x=cx+(i-1)*a,y=h*.48;dot(c,x,y,r+(beat===i?6:0),me,beat===i?.19:.08);dot(c,x,y,r,me,beat===i?1:.18);text(c,['Tum','Tchi','Tchi'][i],x,y,beat===i?col('bg'):white,Math.min(19,w/23),'center',600);text(c,['2 spaces','1 space','1 space'][i],x,h*.48+extra+24,soft,14)}
    text(c,'Tap the rhythm',cx,h*.15,white,16);return
 }
 let anchors=[];
 for(let other of (pair?[true,false]:[false])){
    let color=other?them:me,base=cy+(pair?(other?-1:1)*h*.217:0)-dy*.5;
    let low=Math.min(base,base+dy),high=Math.max(base,base+dy);
    for(let sgn of [-1,1]){
       let x=cx+sgn*gap,own=sgn===-1?'L':'R',side=other?(sgn===-1?'R':'L'):own;
       line(c,x,low-40*k,x,high+40*k,color,1,.4,[3,4]);
       if(dy)for(let mark of [0,1])shoe(c,x,base+dy*mark,side,other,false,color,k,.28,true);
       shoe(c,x,base+dy*fp[own],side,other,own===active,color,k,1)
    }
    let wx=cx+gap*weight*.43,wy=base+dy*((1-weight)*fp.L+(1+weight)*fp.R)*.5;
    dot(c,wx,wy,9*sc,color,.15);dot(c,wx,wy,4.8*sc,color);anchors.push(wy);
    let xx=cx-77*sc,ty=cy+(pair?(other?-1:1)*h*.217:0);
    text(c,other?'Follow':'You',xx,ty-11,color,w<355?13:16,'right',600);
    text(c,other?'Faces ↓':'Face ↑',xx,ty+12,soft,w<355?12:14,'right');
    let ax=cx+78*sc;
    if(dy){let sign=(j<3?1:-1)*dir;
      if(j%3===2&&!ready){dot(c,ax,ty,5,color);text(c,'Shift',ax+10,ty,white,w<355?12:14,'left')}
      else{arrow(c,ax,ty-16*sign,ax,ty+16*sign,color,2.4);text(c,(j%3===1&&!ready)?'Meet':(sign>0)!==other?'Back':'Front',ax+10,ty,white,w<355?12:14,'left')}
    }
 }
 if(!pair){text(c,'Facing forward',cx,21,soft,14);text(c,dist?'Two parallel rails':'Same two spots',cx,h-20,soft,14)}
}
let liveTempo=1,ctx,bus,bedBuffer,voices={},loads=null,nextNote=0,baseTime=0,lap=0,generation=0;
const drate=()=>$('bpm').value/60;
async function decodeLocal(path){
 const response=await fetch(path);
 if(!response.ok)throw Error('Audio unavailable');
 return ctx.decodeAudioData(await response.arrayBuffer())
}
function wakeAudio(){
 if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
 return ctx.resume()
}
function prepAudio(){
 const ready=wakeAudio();
 if(!loads){loads=Promise.all([decodeLocal(bed).then(b=>bedBuffer=b),...['left','right','slow','quick','one','two','three','four','and'].map(n=>decodeLocal(clips[n]).then(b=>voices[n]=b))])}
 return Promise.all([ready,loads])
}
function soundAt(buf,t,vol,rate=1,offset=0,repeat=false){
 const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;s.loop=repeat;s.playbackRate.value=rate;g.gain.value=vol;
 if(repeat){s.loopStart=0;s.loopEnd=32}
 s.connect(g);g.connect(bus);s.start(t,offset);return s
}
let bedNode,timer;
function schedule(){
 if(!run||!loop||!ctx||!bus)return;
 while(zero+(4*lap+noteStarts[nextNote])/liveTempo<ctx.currentTime+.16){
 let n=nextNote,at=zero+(4*lap+noteStarts[n])/liveTempo,how=$('sound').value;
 let txt=how==='feet'?full(feet($('start').value)[n]).toLowerCase():how==='rhythm'?labels[n].toLowerCase():how==='count'?['one','two','and','three','four','and'][n]:null;
 if(txt&&at>=ctx.currentTime-.035)soundAt(voices[txt],at,1.1,Math.max(1,drate()*.88));
 nextNote=(n+1)%6;if(!nextNote)lap++
 }
}
function loopClock(){return run?Math.max(baseTime,(ctx.currentTime-zero)*liveTempo):phase}
function halt(){
 ++generation;
 if(loop&&run)phase=loopClock();run=false;clearInterval(timer);if(bus){bus.disconnect();bus=null}if(bedNode){bedNode.stop();bedNode=null}
 intro.pause();cancelAnimationFrame(frame);draw()
}
function error(){halt();$('err').hidden=false;set('err','Audio could not start. Open the file in Safari or Chrome. The Step control in Practice loop works without audio.')}
async function play(){
 stopClip()
 $('err').hidden=true;
 const stamp=++generation;
 try{
 if(loop){
 await prepAudio();if(stamp!==generation||!loop)return;
 if(phase>=32)phase=mod(phase,32);
 baseTime=phase;liveTempo=drate();zero=ctx.currentTime+.05-phase/drate();pausedAt=-1;
 bus=ctx.createGain();bus.connect(ctx.destination);
 if($('sound').value!=='off')bedNode=soundAt(bedBuffer,zero+phase/drate(),$('sound').value==='music'?1:.8,drate(),phase,true);
 lap=Math.floor(phase/4);nextNote=noteStarts.findIndex(n=>n+.0001>=mod(phase,4));if(nextNote<0){nextNote=0;lap++}
 run=true;schedule();timer=setInterval(schedule,35);
 }else{
 if(intro.ended||intro.currentTime>195.99)intro.currentTime=0;
 await intro.play();if(stamp!==generation)return;run=true
 }
 animate()
 }catch(e){if(stamp===generation)error()}
}
function animate(){cancelAnimationFrame(frame);draw();if(run)frame=requestAnimationFrame(animate)}
function draw(){
 if(page!=='practice')return;
 const t=loop?loopClock():intro.currentTime,b=Math.floor(t/4);
 let slot=chapters.findLastIndex(a=>t>=a[0]),first=loop?$('start').value:'LB',pat=loop?$('pattern').value:'line',pair=loop?$('view').value==='pair':b>=30&&b<38;
 let d=loop?(pat==='line'?1:pat==='half'?.5:0):b<16?0:b>=32?.5:1;
 let pos=mod(t,4),mode='dance',manual=loop&&pausedAt>=0?pausedAt:null;
 const f=feet(first);
 let cue='',hint='',next='',feel='',tip=['Weight transfer','The filled footprint receives your weight. The other foot becomes free.'];
 let meterOn=true;
 function coach(a,m,n){cue=a;hint=m;next=n||''}
 if(!loop){
  if(b<5){mode='listen';meterOn=b>=2;coach(b<2?'Listen first':pos<1||pos>=2&&pos<3?'Tum':'Tchi',b<2?'Stand comfortably. Let your knees soften. The low drum comes in at 0:08.':b<4?'Trace the low sound with your palm. Tap two fingers on the high sounds.':'Give the low drum as much time as both clicks together.','Hands only');tip=['Time','Each slow takes two spaces. Each quick takes one. Say “slow, quick, quick” twice.']}
  else if(b<8||b===14||b===15||b===20||b===21||b===32||b===33){mode='ready';meterOn=false;
   if([7,21,33].includes(b))coach('Count in · '+(Math.floor(pos)+1),'Keep the left foot free until the four-count ends.',b===7?'Next · left in place':'Next · left back');
   else if(b===14||b===15)coach('Find your rails',b===14?'Reset onto the right foot. Let the left foot rest lightly.':'Imagine two parallel lines. Keep each foot on its own line.','Next · left back');
   else if(b===20)coach('Link both halves','Settle onto the right. Start back with the left after the count-in.','Next · four counts');
   else if(b===32)coach('Half the distance','Reset on your right. Keep the timing and shrink the steps.','Next · four counts');
   else coach('Weight on right',b===5?'Keep your left foot light. Could you brush the floor with it?':'Básico no lugar means basic in place. After four, start on the left.','Next · left in place')
  }
  else if((b===12&&pos>=2)||b===13||(b===29&&pos>=2)){
   manual=2;coach(b===13||b===29&&pos>=3.25?'Right foot free':'Which foot is free?',b===13?'Brush the floor lightly with your right foot. No extra weight change.':'Pause after the two clicks. Test your balance before you look down.','Hold the finish');tip=['Check','If you need another step before the right foot is free, repeat more slowly. Take weight on the last quick.']
  }
  else if(b>=16&&b<=19){
   manual=b===16?0:b===17?pos<1.92?1:2:b===18?pos<1.8?3:4:5;
   tip=['Geometry','Two changes of location and one change of weight in place. Then reverse. These six transfers are spaced out for the demonstration.']
  }
  else if(b===30||b===31){pos=(t-120)*.5;coach(b===30?'You move back':'You move forward',b===30?'Your partner moves forward. Both of you travel down the screen.':'Your partner moves back. Both of you travel up the screen.','Watch both dancers');tip=['Partner view','Both dancers keep their own balance. Start small, listen for a response and keep the connection comfortable.']}
  else if(b>=48){manual=5;coach('Left foot free?','Finish on your right. Test your left foot with a light brush. You’re ready to begin again.','Finish');tip=['Next','Choose Practice loop to dance at your own tempo, or open Names to hear the vocabulary.']}
  if(b>=38&&b<48){
    tip=['Musicality','Keep the pulse through the missing drums at 2:52. Check whether your left step and the returning bass line up at 3:00.'];
    if(b===38||b===42||b===47)coach(b===38?'Trust your ear':b===42?'Keep the pulse':'Last round',b===38?'Look away if you’re steady. Keep going as the voice drops out.':b===42?'Keep dancing when the drums drop out. Hear the two quicks in your head.':'One more trip back and forward. Finish with weight on your right.','Small steps');
    if(b===43||b===44){mode='blind';meterOn=false;coach('Keep dancing','No drums for two cycles. Hear the clicks in your head.','Stay on the pulse')}
  }
  set('phase',(slot+1)+' / 7   ·   '+chapters[slot][1]);set('clock',fmt(t)+' / 3:16');$('progress').value=t;
  starts.forEach((a,i)=>a.classList.toggle('active',i===slot));set('speed',b===30||b===31?'Half speed':b>=16&&b<=19?'Walk-through':Math.round(intro.playbackRate*60)+' BPM')
 }else{
   set('phase',d===0?'Básico no lugar':'Frente e trás');set('speed',$('bpm').value+' BPM');set('bpmOut',$('bpm').value+' BPM');
   tip=['Loop drill','Start with weight on your '+full(f[1]).toLowerCase()+'. Use Step to inspect each transfer. A filled shoe receives weight. An outline is light.'];
   if(!run&&pausedAt<0&&phase===0)mode='ready'
 }
 let j=manual===null?noteStarts.findLastIndex(x=>x<=pos):manual;
 const dir=first[1]==='B'?['back','forward']:['forward','back'];
 const act=i=>d===0?'in place':i%3===0?dir[i<3?0:1]:i%3===1?'alongside':'takes weight';
 if(!cue){
   if(mode==='ready')coach(full(f[0])+' '+act(0),'Stand on your '+full(f[1]).toLowerCase()+'. Begin with your '+full(f[0]).toLowerCase()+' foot on the low drum.','First · '+full(f[0]).toLowerCase());
   else{
   let name=full(f[j]),other=full(f[(j+1)%6]).toLowerCase();cue=name+' '+act(j);
   hint=d===0?'Change weight without traveling. Let the '+other+' foot get light.':j%3===0?'Move a small distance on your own rail. Use the whole slow.':j%3===1?'Bring the '+name.toLowerCase()+' foot beside the '+other+'. Take weight on it.':'Both feet stay put. Shift onto the '+name.toLowerCase()+' so the '+other+' is free.';
   next='Next · '+full(f[(j+1)%6])+' '+act((j+1)%6);
   if(!loop&&[12,29].includes(b)&&j===2)next='Next · pause';
   if(!loop&&b===28)hint='Finish this cycle. On the next one, pause after the first two clicks.';
   if(!loop&&b>=34&&b<38)tip=['Scale','Reduce the distance by half. Keep the same number of transfers and the same time between them.'];
   }
 }
 if(mode==='blind'){
   let [c,w,h]=canvas('floor');text(c,'Two cycles by ear',w/2,h*.46,col('me'),22);text(c,'Let the melody carry the time',w/2,h*.59,col('soft'),15)
 }else diagram(pos,d,pair,first,mode,manual);
 meter.forEach((a,i)=>a.classList.toggle('on',meterOn&&i===j&&mode!=='ready'));
 $('pointer').hidden=!meterOn||mode==='ready';
 $('pointer').style.left=(manual!==null?noteStarts[j]:pos)*25+'%';
 set('cue',cue);set('hint',hint);set('next',next);
 set('feel',mode==='ready'?'Ready':mode==='blind'?'':(manual!==null&&b>=16&&b<=19&&!loop)?'Step '+(j+1)+' of 6':meterOn?labels[j]:'2 · 1 · 1');
 set('tipTitle',tip[0]);set('tipText',tip[1]);set('toggle',run?'Ⅱ Pause':!loop&&intro.ended?'↻ Replay':'▶ Play')
}
function changeMode(useLoop){
 halt();loop=useLoop;phase=0;pausedAt=-1;
 for(let n of ['chapters','clock','progress','rate'])$(n).hidden=loop;
 for(let n of ['loopSettings','prev','step','restart'])$(n).hidden=!loop;
 press('guided',!loop);press('repeat',loop);draw()
}
$('guided').onclick=()=>changeMode(false);$('repeat').onclick=()=>changeMode(true);
$('toggle').onclick=()=>run?halt():play();
$('rate').onchange=()=>{intro.playbackRate=+$('rate').value;draw()};$('progress').oninput=()=>{intro.currentTime=+$('progress').value;draw()};
intro.onended=()=>{run=false;draw()};intro.onseeked=()=>draw();
function inspect(k){
 let from=pausedAt>=0?pausedAt:!run&&phase===0?(k===1?-1:0):noteStarts.findLastIndex(v=>v<=mod(loopClock(),4));
 halt();pausedAt=mod(from+k,6);phase=noteStarts[pausedAt];draw()
}
$('step').onclick=()=>inspect(1);$('prev').onclick=()=>inspect(-1);$('restart').onclick=()=>{halt();pausedAt=-1;phase=0;draw()};
for(let id of ['start','pattern','view','sound','bpm'])$(id).onchange=()=>{let was=run;halt();if(id==='start'||id==='pattern'){phase=0;pausedAt=-1}draw();if(was)play()};
$('bpm').oninput=()=>set('bpmOut',$('bpm').value+' BPM');
const groups=['Foundations','Partner skills','Fundamentals','Directions','Later studio work',"Passo básico","Viradinha","Lateral","Soltinho","Onda","Básico girando","Giro com deslocamento","Ioiô","Bônus","Improvisação","Elástico","Balanço","Vira-lateral","Giro do condutor","Soltinho circular","Bônus à esquerda","Pião","Pião com saída em diagonal"]
const wordKeys=[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,"alias-0-0","alias-0-1","word-0-1","word-0-2","word-0-4","word-0-5","word-1-0","word-1-2","word-1-3","word-1-4","word-1-5","word-2-0","word-2-2","word-2-4","word-3-0","word-3-1","word-3-2","word-3-3","word-3-4","word-3-5","alias-4-0","alias-4-1","word-4-0","word-4-1","word-4-2","word-4-3","word-4-4","word-4-5","word-5-0","word-5-1","word-5-2","word-5-3","3229dbf3b4d2","word-6-0","word-6-1","word-6-2","alias-7-0","word-7-0","word-7-1","word-7-2","word-7-3","word-7-4","word-7-5","alias-8-0","word-8-0","word-8-1","word-8-2","word-8-3","word-8-4","word-8-5","608bdfde7a6e","word-9-0","word-9-1","word-9-3","word-9-4","word-9-5","word-10-0","word-10-1","word-10-2","word-10-3","word-10-4","word-10-5","n12","alias-11-0","word-11-0","word-11-1","word-11-2","word-11-3","word-11-4","word-11-5","n13","word-12-0","word-12-1","word-12-2","word-12-3","word-12-4","word-12-5","word-13-0","word-13-1","word-13-2","word-13-3","word-13-4","word-13-5","word-14-0","word-14-1","word-14-2","word-14-3","word-14-4","word-14-5","word-15-0","word-15-1","word-15-2","word-15-3","word-15-4","word-15-5","word-16-0","word-16-1","word-16-2","word-16-3","word-16-4","word-16-5","n18","word-17-0","word-17-1","word-17-2","word-17-3","word-17-4","word-17-5"];
const bank=[
[1,0,'Basic in place','Transfer weight between the same two spots. One long pulse and two short ones start on a different foot each half.','spot'],
[2,0,'Basic step','The repeating step you can return to. In this traveling version, move, meet and shift. Then reverse.','line'],
[3,0,'Forward and back','A direction label for the traveling basic. Your facing can stay the same while your direction of travel reverses.','line'],
[0,0,'Weight transfer','The support moves from one foot to the other. At a pause, the old supporting foot should be light enough to brush the floor.','spot'],
[39,0,'Rotating basic','Imagine your two parallel rails turning together. Your facing changes while the rhythm stays steady. Follow the size of rotation from class.','rotate'],
[4,0,'Little turn','In one common version, the follower changes facing by half a turn. Watch the facing arrow separately from the travel line. Learn the entry and the exit together.','halfturn'],
[5,0,'Lateral pattern','The follower travels across a lane and redirects. As lead, make space for that path. The two dancers use different footwork.','lane'],
[29,0,'Corridor','Another name some schools use for lateral. The useful image is a clear path across the floor.','lane'],
[6,0,'Opening','An opening can prepare a turn. Listen for “side step” or “lunge” in class. Teachers differ in how they name the preparation.','open'],
[7,0,'Simple turn','Picture an arrow making one complete revolution and returning to its original heading. Notice what happens before and after the turn.','turn'],
[8,1,'Connection','The communication between you and your partner. Ask whether the change of direction felt clear and comfortable.','pair'],
[9,1,'Preparation','The information your partner receives before the next action. Find the moment the direction becomes readable.','open'],
[10,1,'Axis','An imaginary line around which you rotate. Keep track of where you balance as the facing changes.','turn'],
[11,1,'Projection','Send your intention in a direction before completing a weight transfer. Compare a reach with the moment of taking weight.','line'],
[30,1,'Impulse','The start of a change in motion. Try a smaller start while maintaining clarity and your own balance.','impulse'],
[38,1,'Pivot','A change of facing around a support point. Let Ashé check how the foot and the rest of your body turn together.','halfturn'],
[31,1,'Dissociation','Two parts of the body can change orientation by different amounts. Watch how chest and pelvis coordinate in a demonstration.','rotate'],
[32,1,'Open embrace','A connection with more space between partners. Notice how much room each person has to take a step.','pair'],
[12,2,'Elastic','Look for increasing distance followed by a return. Allow a response and keep the hands easy.','elastic'],
[13,2,'Close embrace','A closer connection by mutual agreement. Either dancer can choose more space.','close'],
[14,2,'Gostosinho · a cozy groove','A name associated with a comfortable close-embrace groove. Ask what variation Ashé means. Check that closeness is welcome.','close'],
[15,2,'Left turn','The dancer turns to their own left. From overhead that is counterclockwise.','left'],
[16,2,'Right turn','The dancer turns to their own right. From overhead that is clockwise.','turn'],
[17,2,'Yo-yo','Also written Io-io. Look for a turn in and a turn out in the reverse direction after the opening.','yoyo'],
[18,2,'Bonus · boomerang','A traveling turn with a return or redirection. Watch where the follower finishes and compare the two sides in class.','travel'],
[19,2,'Alternating turns','Recognize the exchange. One dancer turns, then the other. Listen for where each change of role begins.','alternate'],
[20,2,'Spinning top','A turn named for a spinning toy. Follow the center of rotation with your eyes.','turn'],
[21,2,'Crossed','Look for a crossing relationship. Use the class version to identify whose feet or line cross and which foot is free afterward.','cross'],
[22,2,'Walking','Sierra Zouk lists “Caminando.” The Brazilian Portuguese word you hear here is caminhando. Trace the walking pathway taught in class.','line'],
[33,3,'Left','Your own left when you are the dancer. Across from you, your partner’s left appears on your right.','west'],
[34,3,'Right','Your own right. Remember to change reference frames when you describe your partner’s direction.','east'],
[35,3,'Forward','In the direction you face. In the lead view, forward is up the screen.','north'],
[36,3,'Back','Opposite the direction you face. In the lead view, back is down the screen.','south'],
[41,3,'Side','A direction at right angles to the direction you face. A side step alone is different from the named lateral pattern.','west'],
[40,3,'Turn','A change of facing. Ask who turns, in which direction and whether the center also travels.','turn'],
[23,4,'Wave','Recognize movement that unfolds in sequence through the body. Learn the mechanics with your instructor.','wave'],
[24,4,'Head movement','An umbrella term for a family of movements. Learn it in supervised training. Never move someone by the head or neck.','study'],
[25,4,'Whip','A name in the Study Group vocabulary. Recognition only here. Ask Ashé to identify the preparation and recovery.','study'],
[26,4,'Backbend','An advanced shape to recognize in a demonstration. Leave the range and support mechanics to supervised training.','study'],
[27,4,'Doll','A name for a head movement pattern. Learn to identify it in a teacher demonstration before attempting it.','study'],
[28,4,'Towel','A Study Group name. Treat it as a vocabulary item here and learn the mechanics with Ashé.','study'],
[37,5,"Weight change","Another way to describe shifting your support between feet.","spot"],[42,5,"Basic step · alias","Another name or spelling for Passo básico. Confirm the exact version used in class.","phrase"],[43,5,"Basic step · alias","Another name or spelling for Passo básico. Confirm the exact version used in class.","phrase"],[44,5,"Forward and back basic","Passo básico. Start on your right. Mark left, right, left on one, two, and. Reverse the feet on three, four, and. Repeat four times.","line"],[45,5,"Side basic","Passo básico. Move back on your left and forward on your right. On the next pass, halve the distance and keep the same rhythm.","phrase"],[46,5,"Supporting foot","Passo básico. Turn off the voice. Alternate one cycle in place with one traveling. Keep marking through a quiet passage and listen for the drums to return.","spot"],[47,5,"Free foot","Passo básico. Turn off the voice. Alternate one cycle in place with one traveling. Keep marking through a quiet passage and listen for the drums to return.","spot"],[48,6,"Half-turn","Viradinha. Mark your left step back and slightly left. Turn your chest a little right. Pause before your partner’s first pivot and name the foot they will turn on.","halfturn"],[49,6,"Side by side","Viradinha. Practice the first three transfers alone. On one run, pause beside your imaginary partner. On the next, take the right step and rehearse the return.","phrase"],[50,6,"Twist through the torso","Viradinha. Practice the first three transfers alone. On one run, pause beside your imaginary partner. On the next, take the right step and rehearse the return.","phrase"],[51,6,"Circular variation of the little turn","Viradinha. In class, alternate a plain basic with a little turn. Use the same first step size. Let your chest offer the choice while your left hand stays quiet.","phrase"],[52,6,"Change of line","Viradinha. In class, alternate a plain basic with a little turn. Use the same first step size. Let your chest offer the choice while your left hand stays quiet.","phrase"],[53,7,"Step to the side","Lateral. Mark two parallel lanes. Step left on yours while tracing your partner’s path to the right with a finger. Reverse after the two quicks.","phrase"],[54,7,"Turn preparation","Lateral. Compare the first three transfers in both versions. Try them solo. Freeze on the first “and” and point your chest where each version finishes.","phrase"],[55,7,"Opening with a turn","Lateral. With your instructor, alternate repeating the lateral and offering the opening. After an opening, wait for balance before proposing a simple turn.","open"],[56,8,"Leader’s turn","Soltinho. Without contact, mark your three steps and imagine your own turn. Mark the next three in place while your partner takes a turn. Say “me, then you.”","phrase"],[57,8,"Hand change","Soltinho. Without contact, mark your three steps and imagine your own turn. Mark the next three in place while your partner takes a turn. Say “me, then you.”","phrase"],[58,8,"Linear variation of soltinho","Soltinho. Use a floor mark. Walk your own rotation slowly in small sections. Pause facing the original wall, then mark your partner’s three steps.","alternate"],[59,8,"Circular variation of soltinho","Soltinho. Use a floor mark. Walk your own rotation slowly in small sections. Pause facing the original wall, then mark your partner’s three steps.","phrase"],[60,8,"Leading without touch","Soltinho. Ask your teacher to demonstrate linear and circular soltinho. Sketch both paths, then mark the lead’s path without hand changes. Keep the alternating turns clear.","phrase"],[61,8,"Counterclockwise direction","Soltinho. Ask your teacher to demonstrate linear and circular soltinho. Sketch both paths, then mark the lead’s path without hand changes. Keep the alternating turns clear.","left"],[62,9,"Body wave · alias","Another name or spelling for Onda. Confirm the exact version used in class.","phrase"],[63,9,"Body wave · alias","Another name or spelling for Onda. Confirm the exact version used in class.","phrase"],[64,9,"Front-facing body wave","Onda. Watch the side view. Trace chest, ribs, then pelvis with your finger as the points move. Mark the steps in place with your own torso quiet.","wave"],[65,9,"Sideways body wave","Onda. Watch the side view. Trace chest, ribs, then pelvis with your finger as the points move. Mark the steps in place with your own torso quiet.","phrase"],[66,9,"Chest isolation","Onda. Solo, try a small wave you learned in class over the first three transfers. Leave the next three plain. Keep your head neutral and the movement easy.","phrase"],[67,9,"Ribs","Onda. Solo, try a small wave you learned in class over the first three transfers. Leave the next three plain. Keep your head neutral and the movement easy.","phrase"],[68,9,"Pelvis","Onda. Choose a sustained note. Let your own small wave unfold for the length of that note while your feet follow the percussion. Leave the next sustained note plain.","phrase"],[69,9,"Continuous movement","Onda. Choose a sustained note. Let your own small wave unfold for the length of that note while your feet follow the percussion. Leave the next sustained note plain.","phrase"],[70,10,"Vertical axis","Básico girando. Imagine a clock on the floor. Start at six facing twelve. Trace your six transfers clockwise toward nine, keeping your chest toward the clock’s center.","phrase"],[71,10,"Rotation","Básico girando. Imagine a clock on the floor. Start at six facing twelve. Trace your six transfers clockwise toward nine, keeping your chest toward the clock’s center.","rotate"],[72,10,"Quarter-turn","Básico girando. Mark six transfers through a small arc. Start again and use a larger arc over the same counts. Aim for about 45 degrees, then 90, in the floor diagram.","phrase"],[73,10,"Clockwise direction","Básico girando. Mark six transfers through a small arc. Start again and use a larger arc over the same counts. Aim for about 45 degrees, then 90, in the floor diagram.","turn"],[74,11,"Traveling turn","Separate travel from rotation. Offer the line first. Add the turning cue only once your partner is moving along it.","travel"],[75,11,"Travel across the floor","Giro com deslocamento. Start in the opening with your left foot supporting you. Mark three steps back, right, left, right, starting on count three. Leave out the turn.","line"],[76,11,"Line of travel","Giro com deslocamento. Start in the opening with your left foot supporting you. Mark three steps back, right, left, right, starting on count three. Leave out the turn.","line"],[77,11,"Turn in place","Giro com deslocamento. Scrub the first slow step. First show the retreat. Then add the small rightward chest opening you learned in class. Trace the follower’s left turn with a finger.","turn"],[78,12,"Yo-yo · alias","Another name or spelling for Ioiô. Confirm the exact version used in class.","phrase"],[79,12,"Entry","Ioiô. Trace the partner’s two half-turns on the screen. Say “right, pause, left.” Mark only your own steps and leave the arms free.","phrase"],[80,12,"Exit","Ioiô. Trace the partner’s two half-turns on the screen. Say “right, pause, left.” Mark only your own steps and leave the arms free.","phrase"],[81,12,"Pause","Ioiô. Without contact, stop side by side after three transfers. Hold for a breath. Check your balance and the exit lane before marking the return.","phrase"],[82,12,"Reversal of direction","Ioiô. Without contact, stop side by side after three transfers. Hold for a breath. Check your balance and the exit lane before marking the return.","phrase"],[83,12,"Yo-yo in place","Ioiô. With your teacher, practice the no-contact version. At the midpoint choose to wait or offer the return, depending on your partner’s readiness. Keep wraps out of the drill.","yoyo"],[84,12,"Inverted yo-yo","Ioiô. With your teacher, practice the no-contact version. At the midpoint choose to wait or offer the return, depending on your partner’s readiness. Keep wraps out of the drill.","phrase"],[85,13,"Bonus turn · alias","Another name or spelling for Bônus. Confirm the exact version used in class.","phrase"],[86,13,"Right bonus turn","Bônus. Use the diagram first. Stop after three transfers and read the partner’s turn total. Then move to the end. Trace the extra half-turn with a finger.","phrase"],[87,13,"Left bonus turn","Bônus. Use the diagram first. Stop after three transfers and read the partner’s turn total. Then move to the end. Trace the extra half-turn with a finger.","phrase"],[88,13,"Full revolution","Bônus. Mark your own bypass slowly, hands free. Imagine a straight lane on your right. Rehearse where you stand after the first half and where you face at the end.","turn"],[89,13,"One and a half turns","Bônus. Mark your own bypass slowly, hands free. Imagine a straight lane on your right. Rehearse where you stand after the first half and where you face at the end.","phrase"],[90,13,"Path through space","Bônus. Watch the Council’s right and left versions with your teacher. Draw both partner paths. Identify the second invitation and a safe place to finish if the extra rotation is skipped.","phrase"],[91,13,"Slowing down","Bônus. Watch the Council’s right and left versions with your teacher. Draw both partner paths. Identify the second invitation and a safe place to finish if the extra rotation is skipped.","phrase"],[92,14,"Improvisation","Use the same preparation to offer a choice. Change one variable, the travel distance, then reconnect to a basic on the new line.","phrase"],[93,14,"Leading","Improvisação. Mark the opening. Freeze just before the pivot on count three. Switch routes and compare the position of your right foot and the partner’s left.","phrase"],[94,14,"Response","Improvisação. Mark the opening. Freeze just before the pivot on count three. Switch routes and compare the position of your right foot and the partner’s left.","phrase"],[95,14,"Transition","Improvisação. Solo, call out “stay,” “travel” or “basic” as you approach the opening. Choose a different option each time. Return to a basic and keep listening.","phrase"],[96,14,"Musicality","Improvisação. In supervised practice, use only familiar turns. Choose your exit from the space, the music and your partner’s response. Leave one whole musical phrase for basics.","phrase"],[97,14,"Musical phrase","Improvisação. In supervised practice, use only familiar turns. Choose your exit from the space, the music and your partner’s response. Leave one whole musical phrase for basics.","phrase"],[98,15,"Elasticity","Elástico. Set two floor markers a short step apart. Leave the front mark on one and return on three. Keep your arms loose.","phrase"],[99,15,"Moving apart","Elástico. Set two floor markers a short step apart. Leave the front mark on one and return on three. Keep your arms loose.","phrase"],[100,15,"Coming closer","Elástico. Try the same six changes again at half the distance. Keep the duration of the two slows identical.","phrase"],[101,15,"Distance","Elástico. Try the same six changes again at half the distance. Keep the duration of the two slows identical.","phrase"],[102,15,"Return","Elástico. In class, invite an easy separation. Ask your partner to vary the size. Wait for their response before choosing your return distance.","phrase"],[103,15,"Tension","Elástico. In class, invite an easy separation. Ask your partner to vary the size. Wait for their response before choosing your return distance.","phrase"],[104,16,"Rocking basic","Carry the rhythm through three traveling steps on each diagonal, then reverse without an extra step.","phrase"],[105,16,"Rocking basic · alias","Another name or spelling for Balanço. Confirm the exact version used in class.","phrase"],[106,16,"Diagonal","Balanço. Mark three small steps back and three forward. Pause the video on the first and second quicks to compare your heel positions.","phrase"],[107,16,"Parallel travel","Balanço. Mark three small steps back and three forward. Pause the video on the first and second quicks to compare your heel positions.","phrase"],[108,16,"Short step","Balanço. Practice solo on the opposite diagonal. Keep the foot order. Turn both the travel line and the small chest accent toward the new path.","phrase"],[109,16,"Change of direction","Balanço. Practice solo on the opposite diagonal. Keep the foot order. Turn both the travel line and the small chest accent toward the new path.","phrase"],[110,16,"Body swing","Balanço. Choose one instrument. Take longer traveling steps during its strong phrase, then make the next phrase compact without losing the two quicks.","phrase"],[111,16,"Range of movement","Balanço. Choose one instrument. Take longer traveling steps during its strong phrase, then make the next phrase compact without losing the two quicks.","phrase"],[112,17,"Little turn into lateral","Change from a little turn to a lateral without closing the lane or interrupting the rhythm.","phrase"],[113,17,"Passage","Vira-lateral. Imagine floor tape in the shape of a T. Walk the stem into the opening. Travel along the crosspiece on three.","phrase"],[114,17,"Sideways line","Vira-lateral. Imagine floor tape in the shape of a T. Walk the stem into the opening. Travel along the crosspiece on three.","phrase"],[115,17,"Linking step","Vira-lateral. Alternate the regular little turn and this lateral exit. Freeze just before count three to name your intended next direction.","phrase"],[116,17,"Redirection","Vira-lateral. Alternate the regular little turn and this lateral exit. Freeze just before count three to name your intended next direction.","phrase"],[117,17,"Free space","Vira-lateral. With a teacher and a willing partner, offer the lateral only when the side lane stays open. Otherwise mark the familiar basic.","phrase"],[118,17,"Opposition","Vira-lateral. With a teacher and a willing partner, offer the lateral only when the side lane stays open. Otherwise mark the familiar basic.","phrase"],[119,18,"Your own turn","Giro do condutor. Mark all six steps. On three turn just a quarter to your right. Finish the quicks facing the new wall.","phrase"],[120,18,"Free hands","Giro do condutor. Mark all six steps. On three turn just a quarter to your right. Finish the quicks facing the new wall.","phrase"],[121,18,"Axis of rotation","Giro do condutor. Try a half-turn spread over the last three steps. Release the rotation whenever you reach the opposite wall.","phrase"],[122,18,"Base of support","Giro do condutor. Try a half-turn spread over the last three steps. Release the rotation whenever you reach the opposite wall.","phrase"],[123,18,"Finish","Giro do condutor. After a comfortable half-turn, try the full upright turn with free hands at a slower pace. Stop early if you lose the beat or feel resistance.","phrase"],[124,18,"Reconnection","Giro do condutor. After a comfortable half-turn, try the full upright turn with free hands at a slower pace. Stop early if you lose the beat or feel resistance.","phrase"],[125,19,"Arc","Soltinho circular. Replace both solo turns with weight changes. Walk the two clockwise curves, finishing a quarter-turn from your first wall.","phrase"],[126,19,"Circular path","Soltinho circular. Replace both solo turns with weight changes. Walk the two clockwise curves, finishing a quarter-turn from your first wall.","phrase"],[127,19,"Alternation","Soltinho circular. Solo, add only your left turn. On the other dancer’s turn, mark in place. Count all four groups of three aloud.","phrase"],[128,19,"Center of the circle","Soltinho circular. Solo, add only your left turn. On the other dancer’s turn, mark in place. Count all four groups of three aloud.","phrase"],[129,19,"Visual lead","Soltinho circular. In supervised practice agree on the visual invitation and dance without hands. Let your partner decide whether to turn. Continue the curve only after they settle.","phrase"],[130,19,"Resumption","Soltinho circular. In supervised practice agree on the visual invitation and dance without hands. Let your partner decide whether to turn. Continue the curve only after they settle.","phrase"],[131,20,"Reversed turn","Bônus à esquerda. Study the first step of lesson nine. Switch to this version and point to the open side. Walk the first three changes slowly with your right foot first.","phrase"],[132,20,"Mirroring","Bônus à esquerda. Study the first step of lesson nine. Switch to this version and point to the open side. Walk the first three changes slowly with your right foot first.","phrase"],[133,20,"Return path","Bônus à esquerda. Use a strip of tape as your partner’s line. Move around the strip while counting three, four, and, one, two, and. Stay on your side.","phrase"],[134,20,"Turn direction","Bônus à esquerda. Use a strip of tape as your partner’s line. Move around the strip while counting three, four, and, one, two, and. Stay on your side.","phrase"],[135,20,"Side change","Bônus à esquerda. In class, walk the two paths without hand contact. Ask your partner to leave out the last half-turn once. Give them space and agree on an easy recovery.","phrase"],[136,20,"Recovery","Bônus à esquerda. In class, walk the two paths without hand contact. Ask your partner to leave out the last half-turn once. Give them space and agree on an easy recovery.","phrase"],[137,21,"Center of rotation","Pião. Set a marker down and walk only a quarter-circle. Take six small steps and keep the marker in front of you. The animation shows the larger option.","phrase"],[138,21,"Radius","Pião. Set a marker down and walk only a quarter-circle. Take six small steps and keep the marker in front of you. The animation shows the larger option.","phrase"],[139,21,"Circumference","Pião. Try the illustrated half-circle. Pause on the first and second sets of quicks to name the wall you are facing. Avoid twisting on a planted foot.","phrase"],[140,21,"Individual balance","Pião. Try the illustrated half-circle. Pause on the first and second sets of quicks to name the wall you are facing. Avoid twisting on a planted foot.","phrase"],[141,21,"Angular speed","Pião. In class, have Ashé check your stepping radius and the entry before using a close hold. Agree on how to stop. Walk the smallest comfortable shared curve.","phrase"],[142,21,"Personal axis","Pião. In class, have Ashé check your stepping radius and the entry before using a close hold. Agree on how to stop. Walk the smallest comfortable shared curve.","phrase"],[143,22,"Circle to diagonal","Move from circular travel to a straight traveling basic on a newly selected diagonal. Adapt the exit to the available room.","phrase"],[144,22,"Diagonal exit","Pião com saída em diagonal. Trace the first bar around a marker. Freeze at the last quick. Say the direction of the next step, then walk a basic along it.","phrase"],[145,22,"Straight line","Pião com saída em diagonal. Trace the first bar around a marker. Freeze at the last quick. Say the direction of the next step, then walk a basic along it.","phrase"],[146,22,"Change of path","Pião com saída em diagonal. Choose a different exit on three solo runs. Use a quarter-turn, the pictured diagonal and a smaller arc. Keep the walking bar the same length each time.","phrase"],[147,22,"Free basic","Pião com saída em diagonal. Choose a different exit on three solo runs. Use a quarter-turn, the pictured diagonal and a smaller arc. Keep the walking bar the same length each time.","phrase"],[148,22,"End of a phrase","Pião com saída em diagonal. In supervised practice choose a small curve. Use a familiar straight basic, a basic in place or an agreed stop depending on the music, available space and your partner’s response. Ask what they felt change first.","phrase"],[149,22,"Return to basic","Pião com saída em diagonal. In supervised practice choose a small curve. Use a familiar straight basic, a basic in place or an agreed stop depending on the music, available space and your partner’s response. Ask what they felt change first.","phrase"]
];
let at=0,voice=null,quizOn=false,question=0,asked=[],correct=0,diagramStart=0;
function listen(i){let key=wordKeys[bank[i][0]];if(key){playClip(key);return}if(voice)voice.pause();voice=new Audio(clips['pt'+bank[i][0]]);voice.play().catch(()=>{set('speak','Replay audio')})}
const listbuttons=bank.map(([n,g],i)=>{
 if(!i||g!==bank[i-1][1])$('vocab').append(el('div',groups[g],'collection'));
 const a=el('button',names[n]);a.lang='pt-BR';a.onclick=()=>{openTerm(i);listen(i);if(innerWidth<=660)$('entry').scrollIntoView({block:'start'})};$('vocab').append(a);return a
});
function openTerm(i){
 at=mod(i,bank.length);let [n,g,m,h]=bank[at];set('term',names[n]);set('meaning',m);set('definition',h);set('family',groups[g]+' · '+(at+1)+' / '+bank.length);
 listbuttons.forEach((x,j)=>{x.classList.toggle('active',j===at);x.setAttribute('aria-pressed',j===at)});
 diagramStart=performance.now();paintTerm()
}
function paintTerm(){
 cancelAnimationFrame(frame);if(page!=='names'||quizOn)return;
 let [c,w,h]=canvas('termAnim'),me=col('me'),them=col('them'),soft=col('soft'),ink=col('ink'),cx=w/2,cy=h*.48,r=Math.min(h*.31,w*.2),key=bank[at][4];
 const tau=Math.PI*2,t=safe.matches?.385:mod((performance.now()-diagramStart)/4800,1),a=(1-Math.cos(t*tau))/2;
 function avatar(x,y,angle,color,tag){
    dot(c,x,y,18,color,.16);dot(c,x,y,9,color);arrow(c,x,y,x+Math.sin(angle)*27,y-Math.cos(angle)*27,color,2.4);
    if(tag)text(c,tag,x,y+33,ink,14)
 }
 function arc(x,y,start,length,color,rad=r){
    c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.arc(x,y,rad,start,start+length,length<0);c.stroke();
    let z=start+length,d=Math.sign(length);arrow(c,x+rad*Math.cos(z-d*.15),y+rad*Math.sin(z-d*.15),x+rad*Math.cos(z),y+rad*Math.sin(z),color,2)
 }
 function path(points,color,alpha=1){for(let i=1;i<points.length;i++)line(c,...points[i-1],...points[i],color,2,alpha)}
 if(['line','spot','rotate'].includes(key)){
    let k=key==='rotate'?t*tau:0; c.save();c.translate(cx,cy);c.rotate(k);
    for(let i of [-1,1]){let x=r*.66*i,y=key==='spot'?0:(a*2-1)*r*.8;
      line(c,x,-r,x,r,soft,1,.55,[4,5]);dot(c,x,y,18,me,(i===1)===(noteStarts.findLastIndex(v=>v<=t*4)%2===1)?1:.18)}
    arrow(c,0,18,0,-18,ink);c.restore()
 }else if(['turn','left','halfturn','travel','yoyo','alternate'].includes(key)){
    let len=key==='halfturn'?Math.PI:key==='left'?-tau:tau;
    if(key==='alternate'){
      for(let i of [0,1]){let x=cx+(2*i-1)*r*1.14;arc(x,cy,-1.57,tau-.14,i?them:me,r*.86);avatar(x,cy,tau*ease(2*t-i),i?them:me)}
    }else{
     let x=cx+(key==='travel'||key==='yoyo'?(a-.5)*r*2:0);
     arc(x,cy,-1.57,len*.98,soft,r*.92);avatar(x,cy,len*(key==='yoyo'?a:t),them);
     text(c,key==='halfturn'?'180°':key==='travel'?'Travel + turn':key==='yoyo'?'In · out':key==='left'?'360° left':'360° right',cx,h-13,ink,14)
    }
 }else if(key==='lane'||key==='open'){
    for(let i of [-1,1])line(c,cx-1.86*r,cy-r*.55+i*23,cx+1.86*r,cy-r*.55+i*23,soft,1.2,.65,[5,5]);
    let x=cx+(2*a-1)*1.42*r;avatar(x,cy-r*.55,key==='lane'?Math.PI*(t>.5?1.5:.5):Math.PI*.75,them);avatar(cx+(a-.5)*r,cy+r*.72,(a-.5)*.9,me);
    if(key==='open')arrow(c,cx+30,cy+r*.72,cx+1.7*r,cy+r*.72,me,2)
 }else if(['pair','close','elastic'].includes(key)){
    let d=key==='pair'?r:key==='close'?r*.53:r*(.6+a*.87),y=cy+(a-.5)*r*.4;
    line(c,cx-d,y,cx+d,y,soft,2,.6,[4,4]);avatar(cx-d,y,Math.PI/2,me,'Lead');avatar(cx+d,y,-Math.PI/2,them,'Follow')
 }else if(key==='phrase'){
    let n=bank[at][1]-4;
    text(c,'Lesson '+lessonNumber(n),cx,cy-20,me,16);
    text(c,method[n-1].pt,cx,cy+14,ink,Math.min(26,w*1.65/method[n-1].pt.length));
 }else if(key==='study'){
    text(c,names[bank[at][0]],cx,cy-14,them,26);text(c,'Recognize in class',cx,cy+20,ink,15)
 }else if(key==='wave'||key==='cross'){
   for(let i of [-1,1]){
    let fn=u=>[cx+(u-.5)*r*3.5,cy+i*r*(key==='cross'?u*1.5-.75:Math.sin((u+t)*tau)*.6)];
    path(Array.from({length:81},(_,n)=>fn(n/80)),i===1?them:me,.8);dot(c,...fn(a),7,i===1?them:me)
   }
 }else{
    let [dx,dy]=({east:[1,0],west:[-1,0],north:[0,-1],south:[0,1],impulse:[0,-1]})[key]||[0,-1];
    arrow(c,cx-dx*r,cy-dy*r,cx+dx*r,cy+dy*r,soft);dot(c,cx+dx*r*(2*a-1),cy+dy*r*(2*a-1),11,me)
 }
 if(!safe.matches)frame=requestAnimationFrame(paintTerm)
}
$('earPrev').onclick=()=>{openTerm(at-1);listen(at)};$('earNext').onclick=()=>{openTerm(at+1);listen(at)};$('speak').onclick=()=>listen(at);
function shuffled(a){let b=a.slice();for(let i=b.length-1;i>0;i--){let k=Math.floor(Math.random()*(i+1));[b[i],b[k]]=[b[k],b[i]]}return b}
function ask(){
 let i=asked[question];$('another').hidden=true;set('response','');set('qno','All names · '+(question+1)+' of 6');
 set('quizPrompt','Which meaning did you hear?');$('choices').replaceChildren();
 for(let k of shuffled([i,...shuffled([...new Map(bank.map((a,x)=>[a[2],x])).values()].filter(x=>bank[x][2]!==bank[i][2])).slice(0,3)])){
   let opt=el('button',bank[k][2]);opt.onclick=()=>{
    if(!$('another').hidden)return;
    if(k===i)correct++;else opt.style.borderColor=col('them');
    [...$('choices').children].forEach(o=>{o.classList.toggle('active',o.textContent===bank[i][2]);o.disabled=true});
    set('response',(k===i?'Yes. ':'Listen once more. ')+names[bank[i][0]]+' — '+bank[i][2]+'. '+bank[i][3]);
    set('another',question===5?'Finish':'Next name');$('another').hidden=false;listen(i)
   };$('choices').append(opt)
 }
 listen(i)
}
function switchQuiz(x){
 quizOn=x;press('quiz',x);press('browse',!x);$('test').hidden=!x;$('nameBody').hidden=x;if(voice)voice.pause();
 $('dictionaryTools').hidden=x;if(x){question=0;correct=0;asked=shuffled(bank.map((_,i)=>i)).slice(0,6);$('replay').hidden=false;ask()}else openTerm(at)
}
$('quiz').onclick=()=>switchQuiz(true);$('browse').onclick=()=>switchQuiz(false);$('replay').onclick=()=>listen(asked[question]);
$('another').onclick=()=>{if(question===6){switchQuiz(true);return}question++;if(question<6){ask();return}
 $('choices').replaceChildren();$('replay').hidden=true;set('quizPrompt',correct+' of 6 names recognized');set('response','Now try saying the names while you picture the movement.');set('another','New round')
};
const plan=[
 ['Hear the two quicks','Play the lesson once. Tap “long, short, short” with your fingers. Spend the remaining time changing weight in place.','I can repeat eight cycles and free the correct foot at either pause.','In place','place'],
 ['Change the distance','Practice four minutes on two rails. Alternate two minutes of tiny steps with two minutes of normal steps. Spend two minutes with the voice off.','I can halve the distance without speeding up or adding a step.','Two rails','line'],
 ['See both dancers','Watch the partner view for two minutes. Practice the basic solo for four. Use four minutes to say the Foundations names and take the listening quiz.','I can explain why my step back and their step forward go the same way.','Practice names','names'],
 ['Lead a choice','Spend two minutes on the beat. For four minutes, mix in-place and traveling basics. For four more, return to the basic from a move Ashé has already taught you.','I can keep time, return to basic and restart calmly if I miss a cue.','Music alone','music']
];
let marks=[false,false,false,false];try{let saved=JSON.parse(localStorage.getItem(profileKey+'zoukForLeads01'));if(Array.isArray(saved)&&saved.length===4)marks=saved.map(Boolean)}catch{}
function done(){set('complete',marks.filter(Boolean).length+' of 4 checks')}
plan.forEach(([title,drill,check,go,where],i)=>{
 let part=el('article'),h=el('h2',(i+1)+'. '+title),label=el('label'),checkBox=el('input'),b=el('button',go),row=el('div','', 'flex');
 checkBox.type='checkbox';checkBox.checked=marks[i];checkBox.onchange=()=>{marks[i]=checkBox.checked;done();try{localStorage.setItem(profileKey+'zoukForLeads01',JSON.stringify(marks))}catch{}};
 label.append(checkBox,el('span',check,'muted'));row.append(b);part.append(h,el('p',drill),label,row);$('playlist').append(part);
 b.onclick=()=>{if(where==='names'){navigate('names');switchQuiz(false);openTerm(0)}else{
  navigate('practice');$('pattern').value=where==='place'?'place':'line';$('view').value=where==='place'?'solo':'pair';$('sound').value=where==='music'?'music':'feet';changeMode(true)
 }}
});
function navigate(dest){
 if(dest==='names'&&page!=='names')lessonBeforeNames=page==='practice'?'practice':'studio';
 if(dest==='practice')rememberLesson(1);
 if(dest==='studio'&&page!=='music')rememberLesson(unit+2);
 const previous=page;if(previous==='joins')joinsLab.leave();if(previous==='coachRoom'&&dest===previous)return;if(previous==='coachRoom')leadCoach.leave();
 if(previous==='music'){
  if(dest!=='music')rhythmRoom.exitFocus();
  silencePractice();videoReview.stop();
  if(dest==='studio'&&rhythmRoom.number()>1)loadUnit(rhythmRoom.number(),rhythmRoom.part());
 }
 stopClip();
 stopStudio();
 halt();if(voice)voice.pause();page=dest;
 const section=sectionFor(dest);
 for(const id of Object.keys(sections))$(id).hidden=id!==dest;
 $('lessonNav').hidden=section!=='studio';
 $('progressNav').hidden=section!=='plan';
 for(const button of document.querySelectorAll('[data-section],[data-nav]')){
   const active=button.dataset.section===section||button.dataset.nav===dest;
   if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current')
 }
 window.scrollTo(0,0);if(page==='music')enterMusic(previous);if(page==='practice'){$('basicInMix').checked=book.checks[0];draw();buildSteps(1)}if(page==='names'){resetSearch();openTerm(at)}if(page==='plan'){done();practicePlan();renderPath();roundLab.path()}if(page==='coachRoom')leadCoach.enter(previous);if(page==='joins')joinsLab.enter();if(page==='studio')refreshBoard();if(page==='log')buildLedger()
}
const sections={music:'music',joins:'music',studio:'studio',practice:'studio',names:'studio',coachRoom:'coachRoom',plan:'plan',log:'plan'};
const sectionFor=id=>sections[id];
let lessonBeforeNames='studio';
for(const button of document.querySelectorAll('[data-section],[data-nav]')){
 button.onclick=()=>{
   const dest=button.dataset.section||button.dataset.nav;
   if(dest===page)return;
   if(button.dataset.section==='studio'){
     if(page==='music'){ rhythmRoom.study();return }
     if(page==='practice')return;
     if(page==='names'){navigate(lessonBeforeNames);return}
     if(lastLesson()===1){navigate('practice');return}
   }
   navigate(dest)
 }
}
window.addEventListener('resize',()=>{if(page==='practice')draw();else if(page==='names')paintTerm()});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{draw();if(page==='names')paintTerm()});
document.addEventListener('keydown',e=>{if(e.target!==document.body||page!=='practice')return;if(e.code==='Space'){e.preventDefault();$('toggle').click()}if(loop&&['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();inspect(e.code==='ArrowRight'?1:-1)}});
draw()
// Positions use the ball of each foot. Headings are unwrapped clockwise angles from screen up.
const rad=Math.PI/180;
const vadd=(p,q)=>[p[0]+q[0],p[1]+q[1]], vsub=(p,q)=>[p[0]-q[0],p[1]-q[1]], mul=(p,m)=>p.map(n=>n*m);
const mag=v=>Math.hypot(...v),blend=(a,b,t)=>a+(b-a)*t,lerp2=(a,b,t)=>a.map((n,i)=>blend(n,b[i],t));
const rot=(p,a)=>[p[0]*Math.cos(a*rad)-p[1]*Math.sin(a*rad),p[0]*Math.sin(a*rad)+p[1]*Math.cos(a*rad)];
const nearest=a=>((a%360+540)%360)-180;
function stand(x,y,angle,support,chest=angle){
 const c=[x,y],s=rot([12,0],angle);
 return {feet:[vsub(c,s),vadd(c,s)],angle,chest,support}
}
function middle(p){return lerp2(p.feet[0],p.feet[1],.5)}
function axis(p){return lerp2(middle(p),p.feet[p.support],.44)}
const spot=[null,null,0,0,0];
function landing(p,d=spot){
 const [x,y,pre=0,pivot=0,open=0,width=24,depth=0,delay=0]=d;
 const old=p.support,foot=1-old,arrive=x==null?p.feet[foot]:[x,y],angle=p.angle+pre+pivot;
 let feet=p.feet.slice();feet[foot]=arrive;
 if(pivot)feet[old]=vadd(arrive,rot([old?width:-width,depth],angle));
 return {feet,angle,chest:angle+open,support:foot,pre,pivot,open,delay}
}
// The loaded ball stays planted. For a pivot, the light foot follows an arc around the new support.
function arcBetween(origin,p0,p1,a0,a1,f){
 let u=vsub(p0,origin),v=vsub(p1,origin),old=Math.atan2(u[1],u[0])/rad;
 let delta=a1-a0+nearest(Math.atan2(v[1],v[0])/rad-old-(a1-a0));
 // Collect the free leg under the hips on long arcs. A fixed-radius
 // sweep throws the shoe far outside the turn and then stops it abruptly.
 const radius=blend(mag(u),mag(v),f);
 const collect=clamp((Math.abs(delta)-40)/90)*4*f*(1-f);
 const tuck=Math.max(0,radius-15)*.76*collect;
 return vadd(origin,rot([radius-tuck,0],old+delta*f))
}
function between(p,q,t,landOnBeat=false,flowing=false){
 const foot=q.support,old=p.support,pivot=q.pivot||0,apex=pivot?.47:.89;
 const musical=t;
 if(landOnBeat)t=t<.5?2*t*apex:apex+(t*2-1)*(1-apex);
 const f=ease(t/apex),g=ease((t-apex)/(1-apex)),a=p.angle+q.pre,base=p.feet[old],target=q.feet[foot];
 const feet=[];
 feet[foot]=arcBetween(base,p.feet[foot],target,p.angle,a,f);
 feet[old]=pivot?arcBetween(target,base,q.feet[old],a,q.angle,g):base;
 const angle=p.angle+q.pre*f+pivot*g;
 // Chest headings are independent. A change of heading into the landing
 // and a pivot on support are two successive parts of one transfer.
 const advance=pivot?(Math.abs(q.pre)*f+Math.abs(pivot)*g)/(Math.abs(q.pre)+Math.abs(pivot)):ease((t-q.delay)/(.68-q.delay));
 // In motion the upper body prepares the turn before the pivot. A
 // paused geometric breakdown can still isolate its two rotations.
 const lead=pivot?.13:0;
 const start=(q.delay||0)+lead;
 const chest=blend(p.chest,q.chest,flowing?ease((musical-start)/(1-start)):advance);
 const load=landOnBeat?ease((musical-.38)/.24):ease((t-(apex-.11))/.22);
 const bearings=[angle,angle];
 bearings[old]-=q.pre*(f-g);
 return {feet,angle,chest,support:load<.5?old:foot,load,from:old,bearings}
}
// Cubic Hermite time warp. The exit speed of one half-transfer is
// the entry speed of the next, including a quick after a slow count.
// Every authored contact still lands at exactly the same instant.
function glide(u,span,unit){
 const x=clamp(u),slope=Math.min(2.5,span/unit);
 return x+(slope-1)*x*(1-x)*(1-2*x)
}
function dancePhase(row,u,duration){
 // Give a pivot its own time on the loaded ball. On a walking step the
 // next shoe can leave earlier, before half the count has elapsed.
 const turn=Math.max(...row.map(p=>Math.abs(p.pivot||0)));
 const split=.31+.29*Math.min(1,turn/120);
 // Limit the inner speed peak on the quick counts. The shoe already
 // accelerates out of the floor and brakes on contact in arcBetween.
 const half=(x,span)=>.5*glide(x,Math.min(.43,Math.max(.29,span)),.34);
 return u<split?.5+half(u/split,duration*split):
   half((u-split)/(1-split),duration*(1-split))
}
// Captured shoe curves. Generated by scripts/dance/measure-feet.mjs.
const measuredFloor={"reach":56,"pass":23,"width":64,"collect":13,"retreat":42,"entry":47};
const measuredSteps={
 basic:[
  [[2,12,30,52,75,87,91],[-12,-5,16,23,13,-2,-2],[1,9,21,21,11,10,3],[19,33,32,32,31,14,6]],
  [null,[-3,-6,-11,-10,-7,-4,-3],[-4,-7,-7,-6,-5,-4,-2],[9,16,21,24,23,19,11]],
  [[1,4,8,18,38,61,86],[4,5,34,56,56,33,15],[6,14,25,33,34,20,3],[6,7,7,10,14,12,8]],
  [[1,7,22,49,79,86,94],[3,15,20,12,1,9,13],[-1,3,10,4,-1,8,5],[-19,-34,-40,-60,-61,-41,-20]],
  [null,[-11,-17,-19,-19,-18,-18,-15],[0,0,0,1,1,2,2],[-5,-12,-16,-18,-17,-17,-13]],
  [[16,25,30,30,41,90,97],[14,18,13,36,37,13,5],[-6,-9,-5,13,18,5,1],[-4,-17,-56,-100,-95,-28,-12]],
 ],
 lat:[
  [[1,5,22,44,67,85,94],[4,9,10,5,-2,-5,-2],[-6,-12,-13,-7,-3,-2,-1],[-15,-38,-58,-55,-47,-37,-18]],
  [null,[3,3,0,-1,0,0,-1],[3,6,12,15,13,7,4],[-8,-11,-12,-10,-9,-5,-2]],
  [[1,5,10,21,43,69,92],[2,6,14,15,16,14,10],[-3,-1,-2,-12,-15,-13,-11],[-16,-32,-44,-56,-62,-57,-38]],
  [[4,12,25,44,67,87,97],[1,2,1,-2,-7,-10,-6],[-3,-4,-4,-5,-5,-2,1],[18,33,42,41,37,29,18]],
  [null,[2,7,7,5,3,3,3],[1,-1,-2,0,1,0,-1],[6,13,16,13,9,10,7]],
  [[1,2,9,17,32,62,88],[-10,-16,-10,-6,10,10,5],[4,6,2,15,18,7,0],[5,18,34,45,53,49,34]],
 ],
 vir:[
  [[0,0,1,3,30,80,97],[0,1,-2,7,15,-11,-2],[-8,-20,-22,-27,-17,-4,9],[26,43,37,23,13,7,1]],
  [null,[-10,-9,-8,-5,0,14,10],[-10,-12,-8,-5,-5,-3,-3],[11,31,48,51,50,41,21]],
  null,
  [[0,0,0,0,0,28,88],[-18,-26,-32,-36,-31,29,30],[-4,-9,-2,6,0,20,4],[4,22,42,48,30,12,12]],
  [null,[-3,3,8,9,9,5,1],[-3,-3,-5,-8,-12,-7,-2],[-8,-20,-29,-39,-44,-38,-21]],
  [[4,4,4,4,4,45,99],[15,34,49,49,54,43,18],[11,17,6,1,6,12,14],[-13,-14,-2,14,25,19,10]],
 ],
 response:[
  [[0,0,0,0,0,0,51],[-12,-19,-23,-21,-11,15,32],[-5,-7,-3,12,29,42,28],[1,-15,-41,-55,-43,-4,7]],
  [null,[-3,2,-3,-5,4,18,20],[-6,-1,3,1,-1,0,-1],[-9,-5,6,14,20,20,17]],
  [[0,2,19,29,46,71,96],[-43,-43,-42,7,46,37,1],[-1,-2,-16,-2,19,-3,-17],[22,25,13,9,14,16,10]],
  [[1,1,1,2,19,59,97],[-4,-17,-24,-18,18,44,8],[17,4,-14,-1,15,7,3],[-8,-15,-20,-25,-20,0,13]],
  [null,[-2,-5,0,26,43,39,13],[-2,-1,-2,-3,-2,-1,3],[-17,-38,-51,-62,-71,-71,-52]],
  [[2,13,34,61,88,100,100],[19,98,100,100,53,19,6],[-2,10,27,25,6,2,0],[27,43,43,40,31,21,11]],
 ],
 opening:[
  [null,[6,11,17,19,18,14,7],[3,6,9,11,10,8,4],[4,4,4,4,1,-3,-2]],
  null,
  [null,[-1,-2,-4,-5,-7,-8,-9],[-2,-2,1,1,1,0,-1],[-3,-6,-8,-8,-7,-5,-2]],
 ],
 turn:[
  [[6,12,19,25,47,77,92],[-1,-1,-2,-3,-4,-4,-3],[-2,-4,-6,-8,-8,-5,-2],[4,16,23,24,22,16,9]],
  [null,[22,27,30,14,-10,-9,-8],[5,7,9,6,-1,-2,-2],[9,18,27,14,-8,-4,0]],
  [null,[2,3,4,5,4,7,5],[3,4,7,9,11,8,4],[-6,-10,-15,-16,-15,-11,-6]],
 ],
};

// Contact targets in cm. Keep the initial stagger at the far end too,
// so the right foot passes the left going back and the left passes the
// right going forward. The & takes weight on the nearer shoe.
function travellingBasic(add,lead,follow){
 const {reach,pass}=measuredFloor;
 const contacts=[[-16,reach-pass],[9,reach],[-13,reach-pass],
                 [13,0],[-13,-pass],[10,0]];
 for(const [x,z] of contacts)add([lead[0]+x,lead[1]+z],[follow[0]+x,follow[1]+z])
}
function mapSteps(key){
 let a=stand(0,51,0,1),b=stand(0,-51,180,0),steps=[],offset=0;
 const add=(x=spot,y=spot)=>steps.push([x,y]);
 // x, y, rotation into landing, rotation on support, chest angle relative to toes
 const stay=(chest=0)=>[null,null,0,0,chest];
 const launch=()=>{
  a=stand(0,55,0,1,-20);b=stand(-52,-36,90,0,137);
  add([-23,33,0,0,-12],[-20,-24,0,0,54]);
  add([12,34],[6,-48,0,90,0]);
  add([-12,34],[-13,-48]);
 };
 // Share one revolution between the slow and both quicks. Leaving 90°
 // for the last approach pointed the old heel into the new support.
 // Start opening earlier, keep the ball planted through the pivot and
 // leave 30° to complete. The landing coordinates stay the same.
 const middleTurn=[-30,-210],finishTurn=-30;
 function turn(travel){
  let y=travel?32:0;
  add([12,34+y,0,0,24,24,0,travel?.24:0],[6,-48+y,0,-90]);
  add([-12,34+y*1.8,0,0,13],[-6,-30+y*1.5,...middleTurn,0,18]);
  add([12,34+y*2.35],[16,-40+y*2.35,finishTurn,0]);
 }
 if(key==='basic'){
  travellingBasic(add,[0,46],[7,-40]);
  // Closing contacts also define the opening stance of the next cycle.
  a.feet=[steps[4][0],steps[5][0]];b.feet=[steps[5][1],steps[4][1]];
 }else if(key==='spotbasic'){
   // Keep each shoe above its original mark. The pressure shift, heel
   // release and knee flexion come from the in-place movement study.
   for(let i=0;i<6;i++)add(stay(),stay());
 }else if(key==='simple'){
   // Facing start. Settle into the opening over a compact basic, with
   // no approach from Lateral. The second slow stays on the same axis.
   add([-12,52],[-12,-12]);
   add([12,46,0,0,-5],[6,-48,0,0,5]);
   add([-12,34,0,0,-9],[-13,-48,0,0,9]);
   turn(false);
   // Carry the finishing stance through the loop including the
   // stagger of the follow's feet. No resetting walk between turns.
   a=stand(0,34,0,1);b=stand(5,-35,180,0);
   b.feet=[steps[5][1].slice(0,2),steps[4][1].slice(0,2)];
 }else if(key==='vir'){
  const {retreat,entry}=measuredFloor;
  // The paired recording returns to its opening support. Match the
  // exit stance so the next Viradinha starts on the very next contact.
  a=stand(0,37,0,1,9);b=stand(5,-43,180,0,190);
  add([-39,61,0,0,30],[-1,-43+entry,0,0,18]);
  add([-21,32+retreat,0,0,36],[14,entry-8,0,180,-32]);
  add([-40,62,0,0,32],[35,entry-5,0,0,-30]);
  add([6,32,0,0,19],[5,-8,-23,0,-14]);
  add([-20,24,0,0,11],[14,-43,-16,-141,-8]);
  add([10,37,0,0,9],[30,-43,0,0,10]);
  a.feet=[steps[4][0].slice(0,2),steps[5][0].slice(0,2)];
  b.feet=[steps[5][1].slice(0,2),steps[4][1].slice(0,2)];
 }else if(key==='lat'){
  const half=measuredFloor.width/2,inside=half-measuredFloor.collect;
  const edge=half+17;
  a=stand(half-12,38,0,1,-27);b=stand(-edge,-42,90,0,148);
  a.feet[0]=[inside,15];b.feet[0]=[-edge+22,-54];
  add([-half,38,0,0,-4],[5,-30,0,0,65]);
  add([-inside,15,0,0,25],[edge,-30,90,90,-64]);
  add(stay(28),[edge-22,-54,0,0,-58]);
  add([half,38,0,0,4],[-5,-30,0,0,-65]);
  add([inside,15,0,0,-25],[-edge,-30,-90,-90,64]);
  add(stay(-27),[-edge+22,-54,0,0,58]);
 }else if(['open','choice','move','travel'].includes(key)){
   launch();
   if(key==='travel'){
     for(let [x,y] of steps){a=landing(a,x);b=landing(b,y)}
     steps=[];offset=3;
   }
   turn(key==='move'||key==='travel');
   if(key!=='open'){
     if(key==='travel'){
       add([-12,138.2],[-6,64.2]);
       add([12,138.2],[23,64.2]);
       add(stay(),stay())
     }else{
       const dy=key==='choice'?0:75.2;
       travellingBasic(add,[0,34+dy],[6,-40+dy])
     }
   }
 }else if(key==='alt'){
   add([null,null,0,-90],stay());
   add([1,24,...middleTurn,0,19],stay());
   add([-22,44,finishTurn,0,-5],stay());
   add(stay(20),[null,null,0,-90]);
   add(stay(12),[-1,-24,...middleTurn,0,19]);
   add(stay(),[22,-44,finishTurn,0,5]);
 }else if(key==='wave'){
   for(let i=0;i<6;i++)add();
 }else if(key==='orbit'){
   a=stand(0,51,0,1);b=stand(0,-51,180,0);
   for(let i=1;i<=6;i++){
     const ang=15*i;
     let side=i%2===1?-1:1;
     let pa=rot([side*17,51],ang),pb=rot([side*17,-51],ang);
     add([...pa,15,0,6*Math.sin(Math.PI*i/6)],[...pb,15,0,6*Math.sin(Math.PI*i/6)])
   }
 }else if(key==='yo'){
   a=stand(-33,35,3,1,3);b=stand(9,-62,180,0,200);
   add([-56,42,0,0,28],[2,-25,0,0,16]);
   add([-33,40,0,0,46],[23,6,0,180,-43]);
   add(stay(45),[47,10,0,0,-40]);
   add([-23,40,0,0,28],[17,-27,0,0,-27]);
   add([-47,39,0,0,21],[27,-56,0,-180,21]);
   add([-21,39,0,0,17],[49,-59,0,0,22]);
 }else if(key==='bonus'){
   a=stand(-12,46,0,1,9);b=stand(15,-75,180,0,198);
   add([-55,24,15,0,20],[5,-43,0,90,0]);
   add([-26,5,12,0,43],[28,-14,32,158,0,18]);
   add([-43,-29,45,0,29],[9,17,80,0,15]);
   add([-45,-5,46,0,10],[14,40,16,164,-24]);
   add([-13,-32,62,0,-19],[34,62,0,0,-22]);
   add([-39,-32,0,0,-17],[14,40,0,0,-24]);
  }else if(key==='elastic'){
   a=stand(0,43,0,1);b=stand(0,-43,180,0);
   add([-12,61],[-12,-61]);
   add([12,64],[12,-64]);
   add([-12,64],[-12,-64]);
   add([12,46],[12,-46]);
   add([-12,43],[-12,-43]);
   add([12,43],[12,-43]);
 }else if(key==='balanco'){
   const offsets=[[-9,20],[-15,34],[-22,48],[-15,34],[-9,20],[0,0]];
   offsets.forEach(([dx,dy],i)=>{
     const foot=i%2?12:-12,turn=[12,15,18,12,6,0][i];
     add([foot+dx,51+dy,0,0,turn],[foot+dx,-51+dy,0,0,turn])
   });
 }else if(key==='viralat'){
   // Reuse Viradinha's first two landing targets, from a more compact
   // start. Keep the follow's left shoulder in reach through the pivot.
   // On the next slow, stagger the sideways lanes so the turning left
   // shoe clears the planted right heel as the lead steps across.
   const {retreat,entry}=measuredFloor;
   a=stand(0,37,0,1,9);b=stand(5,-30,180,0,190);
   add([-39,61,0,0,30],[-1,-43+entry,0,0,18]);
   add([-21,32+retreat,0,0,36],[14,entry-8,0,180,-32]);
   add([-40,62,0,0,32],[43,16,0,0,-34]);
   add([25,83,0,0,4],[-8,41,-90,0,-58]);
   add([13,60,0,0,-25],[-42,8,-90,-90,64]);
   add(stay(-28),[-12,-17,0,0,58]);
 }else if(key==='leaderturn'){
   add([-12,69],[-12,-33]);
   add([12,69],[12,-33]);
   add(stay(-15),stay());
   add([12,97,0,90,0,14],stay());
   add([12,83,0,180,0,14],stay());
   add([12,69,0,90],stay());
 }else if(key==='pairturn'){
   add([-12,79,0,-90,0,14],stay());
   add([-12,65,0,-180,0,14],stay());
   add([-12,51,0,-90],stay());
   const linkArc=base=>{
     for(let i=1;i<=3;i++){
       const theta=base+15*i,dx=i%2?16:-16;
       add([...rot([dx,51],theta),15],[...rot([dx,-51],theta),15])
     }
   };
   linkArc(0);
   add([...rot([-15,51],45),0,0,8],[...rot([-12,-79],45),0,90,0,14]);
   add(stay(4),[...rot([-12,-65],45),0,180,0,14]);
   add(stay(),[...rot([-12,-51],45),0,90]);
   linkArc(45);
 }else if(key==='bonusleft'){
   a=stand(12,46,0,0,-9);b=stand(-15,-75,180,1,162);offset=3;
   add([55,24,-15,0,-20],[-5,-43,0,-90,0]);
   add([26,5,-12,0,-43],[-28,-14,-32,-158,0,18]);
   add([43,-29,-45,0,-29],[-9,17,-80,0,-15]);
   add([45,-5,-46,0,-10],[-14,40,-16,-164,-24]);
   add([13,-32,-62,0,19],[-34,62,0,0,22]);
   add([39,-32,0,0,17],[-14,40,0,0,24]);
 }else if(key==='piao'||key==='transition'){
   const delta=key==='piao'?30:20;
   a=stand(0,36,0,1);b=stand(0,-36,180,0);
   // Offset both opening supports together. Leave the follow's right
   // heel room for the first 30° while keeping the same shared axis.
   if(key==='piao'){a.feet[1][0]+=10;b.feet[0][0]+=10}
   for(let i=1;i<=6;i++){
     const theta=i*delta,dx=i%2?-20:20;
     add([...rot([dx,36],theta),delta],[...rot([dx,-36],theta),delta])
   }
   if(key==='transition'){
     const exit=(dx,dy,turn=0)=>add([...rot([dx,36+dy],135),turn],[...rot([dx,-36+dy],135),turn]);
     exit(-12,24,15);exit(12,24);add();exit(12,0);exit(-12,0);add();
   }

 }else throw Error('Unknown pattern '+key);
 let frames=[[a,b]];
 for(let [x,y] of steps){a=landing(a,x);b=landing(b,y);frames.push([a,b])}
 return {frames,offset,clearReturn:['open','travel','choice','move','piao'].includes(key)};
}

const floorTheme=()=>[col('me'),col('them')];
function polar(p,a,r){return vadd(p,rot([0,-r],a))}
function trace(c,points,color,width=1,alpha=.55,dash=[]){
 if(!points.length)return;
 c.save();c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=alpha;c.setLineDash(dash);c.beginPath();c.moveTo(...points[0]);for(let p of points.slice(1))c.lineTo(...p);c.stroke();c.restore()
}
function head(c,p,a,color,d=6){
 c.save();c.fillStyle=color;c.beginPath();c.moveTo(...polar(p,a,d));c.lineTo(...polar(p,a+137,d));c.lineTo(...polar(p,a-137,d));c.closePath();c.fill();c.restore()
}
function curved(c,p,r,start,d,color,alpha=.65){
 if(Math.abs(d)<6)return;
 let arr=Array.from({length:37},(_,i)=>polar(p,start+d*i/36,r));trace(c,arr,color,2.2,alpha);
 head(c,arr.at(-1),start+d+Math.sign(d)*90,color,4.6)
}
function marker(c,center,rad,color,width,alpha,dashes=[]){
 c.save();c.lineWidth=width;c.strokeStyle=color;c.setLineDash(dashes);c.globalAlpha=alpha;c.beginPath();c.arc(...center,rad,0,Math.PI*2);c.stroke();c.restore()
}
function shoeMark(c,ball,angle,color,r,loaded,ghost,side){
 const pos=polar(ball,angle+180,r*.42);
 c.save();c.translate(...pos);c.rotate(rad*angle);c.scale((side?-1:1)*r/37,r/37);
 if(ghost)c.setLineDash([5*37/r,3*37/r]);
 c.strokeStyle=color;c.lineWidth=(ghost?1.1:1.8)*37/r;c.globalAlpha=ghost?.45:1;
 if(!ghost){c.fillStyle=loaded?color:col('deck');c.fill(form)}
 c.stroke(form);
 if(!ghost){
   for(let y of [-25,-19,19])line(c,-9,y,9,y,loaded?col('bg'):color,1.2*37/r,.6)
 }
 c.restore();
 return pos
}
function shoulders(c,mid,ang,tone,R,large){
 let back=polar(mid,ang+180,R*.13),tip=polar(mid,ang,R*1.09),rear=polar(mid,ang+180,R*.48);
 if(large){
   c.save();c.translate(...mid);c.rotate(rad*ang);c.beginPath();c.ellipse(0,0,R*.95,R*.55,0,0,Math.PI*2);c.fillStyle=col('deck');c.fill();c.fillStyle=tone;c.globalAlpha=.14;c.fill();c.globalAlpha=.6;c.lineWidth=1.5;c.strokeStyle=tone;c.stroke();c.restore()
 }
 let ends=[polar(back,ang-90,R*.82),polar(back,ang+90,R*.82)];
 if(large){line(c,...ends[0],...ends[1],tone,5,.92);for(let z of ends)dot(c,...z,5,tone)}
 else{
   for(let sign of [-1,1]){
    let start=polar(back,ang+sign*90,R*.53),end=polar(back,ang+sign*90,R*.9);
    line(c,...start,...end,tone,2.5,.85);dot(c,...end,2.1,tone)
   }
 }
 line(c,...mid,...tip,col('bg'),6,.88);line(c,...mid,...tip,tone,3.4);
 head(c,tip,ang,tone,6.7);dot(c,...mid,5.3,col('bg'));dot(c,...mid,3.5,tone)
}
function waveMeter(c,cx,cy,h,phase,color,muted){
 const d=Math.min(h*.173,58);
 const st=[0,.24,.49].map((lead,i)=>{
 let u=clamp((phase-lead)/.5);return [cx+Math.sin(u*Math.PI)**2*17,cy+(i-1)*d]});
 trace(c,st,muted,3,.8);
 for(let j=0;j<3;j++){
  const p=st[j];dot(c,...p,5+(p[0]-cx)*.2,color);text(c,['Chest','Ribs','Pelvis'][j],cx+32,p[1],col('ink'),12,'left')
 }
 text(c,'Side view',cx+23,cy-d-28,muted,12)
}
// A transfer's two trails share the same 25 poses. Cache world coordinates
// with the landing pose so each canvas can project them at its own scale.
const footPaths=new WeakMap();
function sampledFootPaths(from,to){
 const cached=footPaths.get(to);
 if(cached?.from===from)return cached.paths;
 const paths=[[],[]];
 for(let k=0;k<=24;k++){
   const [left,right]=between(from,to,k/24).feet;
   paths[0].push(left);paths[1].push(right)
 }
 footPaths.set(to,{from,paths});
 return paths
}
// The ribbons are teaching guides through the midpoints of the two shoes.
// Only the dots are scored contacts. The numbered pointer follows the ball
// of the planted shoe in the solved 3D pose, even while its heel turns.
function laneDrawing(c,frames,proj,tones,lane,small){
 for(let i of [0,1]){
   const color=tones[i],route=frames.map(row=>proj(middle(row[i])));
   c.save();c.lineCap='round';c.lineJoin='round';c.beginPath();
   c.moveTo(...route[0]);
   for(let k=1;k<route.length-1;k++)c.quadraticCurveTo(...route[k],...lerp2(route[k],route[k+1],.5));
   c.lineTo(...route.at(-1));
   c.strokeStyle=color;c.globalAlpha=.12;c.lineWidth=small?10:22;c.stroke();
   c.globalAlpha=.85;c.lineWidth=small?1.5:2;
   if(i)c.setLineDash([5,4]);
   c.stroke();c.restore();
   // Put the arrow on the guide, clear of the numbered foot markers.
   const a=route[1],b=route[2];
   head(c,lerp2(a,b,.5),90+Math.atan2(b[1]-a[1],b[0]-a[0])/rad,color,small?4:6);
   for(let k=1;k<frames.length;k++){
     const body=frames[k][i],p=proj(body.feet[body.support]);
     dot(c,...p,small?3:4,col('deck'));marker(c,p,small?3:4,color,1.7,.94);
     if(lane.flags.includes(k))marker(c,p,small?6:8,col('ink'),2,1,[3,2])
   }
 }
}
function lanePins(c,proj,tones,study,w,h,small){
 const {lane,bodies}=study;
 if(!lane.number)return;
 const radius=small?8:11;
 bodies.forEach(({ball},i)=>{
   const p=proj(ball),side=(i?1:-1)*(lane.left?-1:1);
   const x=Math.max(radius+2,Math.min(w-radius-2,p[0]+side*(small?22:40)));
   const y=Math.max(radius+2,Math.min(h-radius-2,p[1]-radius));
   line(c,...p,x,y,tones[i],1.6);
   dot(c,...p,4,col('deck'));dot(c,...p,2.5,tones[i]);
   dot(c,x,y,radius+1.5,col('deck'));dot(c,x,y,radius,tones[i]);
   text(c,String(lane.number),x,y,col('bg'),small?11:14,'center',750)
 })
}
function renderFloor(scene,view,idx,frac,isPlaying,whichBlock=null,target='map',settings={}){
 const {characters,role}=settings;
 const flow=settings.flow?.center?settings.flow:null;
 const hiddenMap=target==='songFloor'&&$('studioUnit').classList?.contains('immersive')&&
   !$('studioUnit').classList.contains('inset')&&!$('pairStage').classList.contains('failed');
 const [c,w,h]=hiddenMap?[null,1,1]:canvas(target);
 if(!w||!h)return;
 let ink=col('ink'),muted=col('soft'),tones=floorTheme(),frames=scene.frames,block=whichBlock||activeBlock(),key=block.key,
 showBoth=view==='both',isBody=view==='body',paths=target==='songFloor'?$('songPaths').checked:['reviewFloor','coFloor','joinFloor','paFloor','prFirst','prLast'].includes(target)?true:$('trails').checked;
 let n=Math.max(0,idx),ready=idx===0,t=ready?1:frac;
 const a=frames[Math.max(n-1,0)],b=frames[n],pose=settings.flow?.stride??(ready?b:b.map((p,i)=>between(a[i],p,t,target==='songFloor'||target==='coFloor'||target==='joinFloor'||target==='paFloor',target==='songFloor'&&settings.flowing)));
 const isMini=w<380;
 const pts=(scene.scope||frames).flatMap(row=>row.flatMap(p=>p.feet)),xr=pts.map(p=>p[0]),yr=pts.map(p=>p[1]);
 let x0=Math.min(...xr),x1=Math.max(...xr),y0=Math.min(...yr),y1=Math.max(...yr);
 let cx=w*.5,cy=h*.5,anchor=[(x0+x1)/2,(y0+y1)/2];if(flow?.center){
   anchor=flow.center;x0=y0=0;x1=flow.width;y1=flow.height
 }else if(key==='wave'){cx=w*.30;anchor=[0,0]}
 let study;
 if(target==='songFloor'){
   const center=[anchor[0]*.01,anchor[1]*.01];
   const extent=Math.max(1.29,...pts.map(([x,z])=>2*Math.hypot(x*.01-center[0],z*.01-center[1])));
   const index=scene.practiceSource?DanceFlow.rigIndex(scene,n):n;
   const footprint=flow?[flow.width*.01,flow.height*.01]:
     [Math.max(anchor[0]-x0,x1-anchor[0])*.02,Math.max(anchor[1]-y0,y1-anchor[1])*.02];
   window.lastDanceFrame={...settings.flow,characters,role,paths,pair:pose,from:a,to:b,index,t:ready?0:t,key,musical:true,center,footprint,extent:flow?.extent??extent};
   study=window.showDancers?.(window.lastDanceFrame)
 }
 // The plan supplies footprints. In Geometry the displayed chest and hip
 // bearings come back from the actual solved rig, including anticipation.
 const display=study?pose.map((p,i)=>({...p,chest:study.bodies[i].chest})):pose;
 if(hiddenMap)return display;
 let z=Math.min((w-(isMini?18:85))/(x1-x0+66),(h-6)/(y1-y0+60),3.35);
 let proj=p=>[cx+(p[0]-anchor[0])*z,cy+(p[1]-anchor[1])*z];
 let R=Math.min(54,Math.max(24,23*z)),r=Math.max(12.8,Math.min(34,12.5*z));
 for(let x=cx%(z*16);x<w;x+=z*16)for(let y=cy%(z*16);y<h;y+=z*16)dot(c,x,y,.84,muted,.18);
 if(!flow&&['orbit','piao','transition'].includes(key)){
  let center=proj([0,0]);marker(c,center,(key==='orbit'?51:36)*z,muted,1.2,.52,[4,5]);
  for(let k of [-1,1])line(c,center[0]-5*(k===1),center[1]-5*(k===-1),center[0]+5*(k===1),center[1]+5*(k===-1),muted,1.3);
  line(c,...proj(axis(pose[0])),...proj(axis(pose[1])),muted,1.1,.5,[3,5])
 }
 if(!flow&&key==='lat')for(let i of [0,1]){
  let y=proj([0,i?-42:30])[1],x=Math.min(w*.37,100*z);
  line(c,cx-x,y,cx+x,y,tones[i],1.4,.38,[8,6])
 }
 if(key==='wave'&&!flow)waveMeter(c,w*.605,cy,h,Math.min(1,(idx-1+t)/3),tones[0],muted);
 const lane=study?.lane&&paths;
 if(key!=='wave'&&!lane){
  let m=w>380?32:20;
  arrow(c,m,37,m,15,muted,1.5);text(c,'0°',m,49,muted,12);
 }
 if(lane)laneDrawing(c,frames,proj,tones,study.lane,isMini);
 if(paths){
   for(let i of [0,1]){
     const hue=tones[i];
     const curve=frames.map(row=>proj(middle(row[i])));
     if(!lane&&key!=='wave'&&key!=='orbit'){
       trace(c,curve,hue,1.35,.38,[3,6]);
       if(!ready)trace(c,[...curve.slice(0,idx),proj(middle(pose[i]))],hue,1.85,.4);
       for(let p of curve)dot(c,...p,2.3,hue,.46)
     }
     if(!lane&&key!=='wave'&&key!=='orbit'&&idx>0&&mag(vsub(middle(pose[i]),middle(frames[0][i])))>23){
       let p=proj(middle(frames[0][i]));marker(c,p,6,hue,1.5,.65,[2,3])
     }
     const from=ready?b[i]:a[i],to=ready?frames[1][i]:b[i];
     const trails=pose[i].swing?.trail()??sampledFootPaths(from,to);
     for(let side of [0,1]){
      const path=trails[side].map(proj);
      if(mag(vsub(path[0],path.at(-1)))<7)continue;
      trace(c,path,hue,1.75,.65,[3,4]);
      let k=ready||t<.5?16:9,delta=vsub(path[k+1],path[k-1]);
      if(mag(delta)>2.8)head(c,path[k],90+Math.atan2(delta[1],delta[0])/rad,hue,3.6);
      if(ready&&!isBody)shoeMark(c,path.at(-1),to.angle,hue,r,false,true,side)
     }
   }
 }
 const intent=ready||block.steps[n-1][0].startsWith('!');
 if(isBody&&key!=='wave'){
   const both=pose.map(p=>proj(middle(p)));
   const u=vsub(both[1],both[0]),len=mag(u),unit=mul(u,1/len);
   if(len>2*R)trace(c,[vadd(both[0],mul(unit,R*.67)),vadd(both[1],mul(unit,-R*.67))],intent?tones[0]:muted,1.65,.72,[5,6])
 }
 for(let i of [1,0]){
   const p=display[i],tone=tones[i],center=proj(middle(p));
   const start=ready?p:a[i],end=ready?frames[1][i]:b[i];
   let change=end.chest-start.chest;
   if(view!=='floor'&&key!=='wave'&&(intent||isBody||Math.abs(change)>65)&&Math.abs(change)>6)
     curved(c,center,Math.min(R*1.32,34*z),start.chest,change,tone,.68);
   let stamps=[];
   if(!isBody){
     for(let side of [1-p.support,p.support]){
       let point=proj(p.feet[side]),loaded=side===p.support;
       let pp=shoeMark(c,point,p.bearings?.[side]??p.angle,tone,r,loaded,false,side);
       stamps.push([pp,side,loaded]);
       if(!ready&&p.support===side&&b[i].pivot&&side===b[i].support&&view==='floor')
          marker(c,point,r*1.1,tone,1.35,.66,[3,3])
     }
   }
   if(study?.mode==='rotation'){
     const {hips,twist}=study.bodies[i];
     const tip=polar(center,hips,R*1.37);
     trace(c,[center,tip],ink,2,.95,[4,4]);head(c,tip,hips,ink,4.2);
     curved(c,center,R*.93,hips,twist,tone,.94)
   }
   if(isBody||showBoth)shoulders(c,center,p.chest,tone,R,isBody);
   if(study?.mode==='weight'){
     const body=study.bodies[i],pos=proj(body.center);
     marker(c,pos,6,tone,2,1);dot(c,...pos,3,ink)
   }
   if(isBody){
     const pFeet=polar(center,p.angle,R*.65);
     line(c,...center,...pFeet,ink,1.4,.84,[3,4]);head(c,pFeet,p.angle,ink,4.3);
     dot(c,...center,5,tone);
   }else for(let [point,side,loaded] of stamps){
      const fs=Math.max(isMini?10:11,Math.min(17,r*.58));
      dot(c,...point,fs*.58,loaded?tone:col('deck'));
      text(c,side?'R':'L',...point,loaded?col('bg'):tone,fs,'center',650)
   }
   if(!isMini&&key!=='wave'){
    const x1=i?w-14:14,align=i?'right':'left',x2=i?w-98:98;
    let y=clamp(center[1]/h)*h;y=Math.max(i?47:65,Math.min(h-22,y));
    if(Math.abs(center[0]-x1)>120){
      text(c,role?(i?'Follow':'Lead'):(i?'Partner':'You'),x1,y-7,tone,14,align,600);
      text(c,heading(p.chest)+' chest',x1,y+12,muted,12,align);
      if(Math.abs(center[0]-x2)>R*1.48)line(c,x2,y,center[0]+(i?1:-1)*R*1.35,center[1],tone,1,.4,[2,4])
    }
   }
 }
 if(lane)lanePins(c,proj,tones,study,w,h,isMini);
 if(key==='orbit')text(c,Math.round(pose[0].angle-frames[0][0].angle)+'° orbit',w-6,15,muted,isMini?11:13,'right');
 if(key!=='orbit'&&key!=='wave'){
   const start=['open','simple','choice','move'].includes(key)&&idx>=4?3:0;
   const who=key==='alt'&&idx<4?0:1;
   const deg=Math.round(pose[who].angle-frames[start][who].angle);
   const tip=deg>0?' ↻ ':deg<0?' ↺ ':' ';
   if(deg&&!(study&&isMini))text(c,(role?(who?'Follow':'Lead'):(who?'Partner':'You'))+tip+Math.abs(deg)+'°',w-6,14,tones[who],isMini?11:13,'right')
 }

 return display
}

// Each link selects a particular moment in the corresponding phrase.
const landmarks={
 vir:[[1,1,'Open','As your left foot moves back and left, let your sternum turn right. In a familiar closed hold, your right arm follows your ribs. Keep the open left hand quiet.'],
 [2,.47,'Wait','Their left foot has just arrived. The change in your chest direction was the invitation. Let their right foot become free.'],
 [2,1,'Observe','Their right foot travels around the left. If they simply walk forward, make room for that step. Keep the basic rhythm.']],
 lat:[[1,1,'Clear','Step sideways and leave an open track. Keep your upper body available to the person walking across.'],
 [2,.47,'Check','Look along the far end of the partner’s lane. Your small forward step stays outside it.'],
 [2,1,'Redirect','Watch the partner’s feet turn back along their track. The chest can still point partly toward you.']],
 open:[[3,1,'Prepare','Face each other with weight on your left and their right. Keep your next step under you.'],
 [4,.47,'Invite','Open your chest right to suggest their left turn. If you learned the raised connection, let the joined hands float over their turning axis. Keep your elbow easy.'],
 [6,1,'Receive','Allow them to finish at their own speed. Lower the connection together when the space is clear.']],
 alt:[[1,.47,'Your turn','Start with your own balance. Mark left with both arms free. Your partner keeps the pulse in place.'],
 [3,1,'Check','Finish on your left and find their eyes. Check that you can stop here.'],
 [4,.47,'Their turn','In this no-contact drill, the agreed cue is a small opening of your chest to the right. Wait for their response.']],
 wave:[[1,.75,'Chest','Mark the left step. Watch the top point in the side view move a little ahead of the other two.'],
 [2,.5,'Ribs','The middle point reaches its peak later. Maintain the beat underneath.'],
 [3,.23,'Pelvis','The last point follows. Let the motion fade. Your partner is free to keep marking in place.']],
 orbit:[[1,1,'Set the curve','Move your left foot along the arc and turn gently toward your partner. Let your frame travel with you.'],
 [3,1,'Check the gap','Both chest arrows still aim toward each other. Check that neither person has to lean.'],
 [6,1,'Exit','Your old right is your new forward. Use the new direction for the next basic.']],
 travel:[[1,.24,'Line','Make space with a right step back. Let the connection travel with your body so the first information is forward movement.'],
 [1,.47,'Curve','As the partner travels, add a small opening to your right. Imagine a J with a straight stem and a curved end. Let the hand follow your torso without pulling.'],
 [3,1,'Receive','Compare their finish with the starting circle. Their feet have turned 360° and the whole turn has traveled.']],
 yo:[[1,1,'Invite in','Clear the space beside you. Let your chest turn toward that space so your partner can approach.'],
 [3,1,'Pause','Keep your hands free and test the stop. Both of you should be able to choose to wait.'],
 [4,1,'Invite out','Make room again before unwinding. Their next support changes from left to right.']],
 bonus:[[1,.47,'Bypass','Leave a passing lane to your right. Mark only your own path.'],
 [3,1,'Check','Look at the turn total. The follower has already completed a full revolution. Where are you standing relative to their path?'],
 [4,.47,'Reorient','Let your new position and chest direction suggest a return. Watch the last half-turn from here. Study the contact with Ashé.']],
 choice:[[3,1,'Opening','Both routes look the same here. Check your balance and the space behind you.'],
 [4,.47,'Stay','Take weight locally. Open your chest right. Switch to Travel down the line at this exact moment to compare foot positions.'],
 [6,1,'Check','See where the follower finishes relative to the opening. Try matching their finish before resuming the basic.']],
 move:[[3,1,'Opening','Both routes look the same here. Check your balance and the space behind you.'],
 [4,.47,'Travel','Start with a retreat down the line. Let the turn follow that travel. Switch to Stay on the spot to see which positions change.'],
 [6,1,'Check','The turn total matches the other route. The pair finishes farther down the floor. Leave space to reconnect.']]
};
landmarks.spotbasic=[
 [1,1,'Settle','Find the lead’s left shoe and follow’s right. Keep the other knee free.'],
 [3,1,'First triple','Your shoulders stay over your own feet. Avoid steering the hands from side to side.'],
 [4,1,'Reverse','Change the supporting leg without traveling. Compare the two hip lines.']
];
landmarks.simple=[
 [1,1,'Prepare','Give the follow room. Establish the first slow together before lifting the hand.'],
 [4,.47,'Turn','Offer an arc over the follow’s axis. Leave the other hand free.'],
 [6,1,'Return','Wait to face one another before lowering the joined hand.']
];
let showTip='';
function makeLandmarks(){
 const strip=$('landmarks');strip.replaceChildren();
 for(const [n,t,title,tip] of landmarks[activeBlock().key]){
    let b=el('button',title);b.onclick=()=>{
      manual(n,true,t);set('leadTip',tip);
      if($('map').getBoundingClientRect().top<0){
        $('map').scrollIntoView({block:'center'});set('instructions',tip);showTip=tip;refreshBoard()
      }
      for(let x of strip.children)x.setAttribute('aria-pressed',x===b);
    };strip.append(b)
 }
 set('leadTip','Select a moment to see it on the floor.');
}
// Keep the original IDs for the repertoire, saved notes, voice clips and
// camera tags. Only the order of instruction changes.
const studyGroups=[
 [[19,1,12],'Beginner · Weight transfers','Mark six changes in place, take them forward and back, then move sideways.'],
 [[2,3,20],'Beginner · Partner basics','Open a lane, travel across it, then offer a turn on the spot.'],
 [[6,5,13,11],'Improver · Connection','Move around a center, isolate a wave, link two figures and vary the distance.'],
 [[14,4,7,8],'Intermediate · Turns','Turn solo before alternating roles. Add travel, then change direction in Ioiô.'],
 [[9,16,10,15],'Advanced · Combinations','Compare both Bônus directions, choose an exit, then alternate around the circle.'],
 [[17,18],'Advanced · Axis and exit','Study the shared axis with an instructor before adding a diagonal exit.']
];
// The ID travels with saved notes, drills, takes and instructor references.
// Only the visible lesson number follows the teaching sequence.
const practiceOrder=studyGroups.flatMap(([ids])=>ids);
const lessonNumber=id=>practiceOrder.indexOf(Number(id))+1;
const lessonStage=id=>studyGroups.find(([ids])=>ids.includes(id))[1].split(' · ')[0];
window.orderMotionLibrary?.(practiceOrder);
function adjacentLesson(n,delta=1){return practiceOrder[practiceOrder.indexOf(n)+delta]}
function fillLessonMenu(select,label){
 select.replaceChildren();
 for(const [ids,title] of studyGroups){
   const group=el('optgroup');group.label=title;
   for(const n of ids)group.append(new Option(label(n),n));
   select.append(group)
 }
}
function practicePlan(){
 let n=lastLesson(),l=n===1?{title:method[0].pt,check:method[0].levels[skill(1)].check,practice:method[0].levels[skill(1)].drill}:course[n-2];
 set('focusName',lessonNumber(n)+' · '+l.title);set('focusCheck',l.check);
 set('focusNote',book.notes[n-1]?'Your note · '+book.notes[n-1]:l.practice);
 $('returnLesson').onclick=()=>toLesson(n);
 $('nextFocus').hidden=!adjacentLesson(n)||!book.checks[n-1];
 $('nextFocus').onclick=()=>toLesson(adjacentLesson(n));
}

Object.assign(landmarks,{"elastic":[[1,0.62,"Offer","Your center has begun moving away. Keep your hands available and your shoulders easy."],[3,1,"Limit","The gap is largest here. You should be able to release both hands and stay upright."],[4,0.75,"Return","Watch both arrows travel inward. If your partner waits, keep your next steps small."]],"balanco":[[1,0.6,"Direction","Lead with a clear diagonal through your center. Both dancers change position together."],[3,1,"Third step","Your left is now farther back than your right. Notice the small turn in the arrows."],[6,1,"Compare","You should be facing your partner again. Measure the difference between your starting and finishing footprints."]],"viralat":[[1,0.72,"Clear","Your chest opens right while your left foot moves away from the lane. The direction and the foot are independent."],[2,0.47,"Wait","Their left foot has arrived. Let the pivot finish before asking for another direction."],[4,0.72,"Redirect","Your right steps across your own line. Their left moves across their line in the opposite direction."]],"leaderturn":[[3,1,"Prepare","You are on your left. Your right foot is free and the other dancer has room to mark in place."],[4,0.47,"Land","The right foot arrives before the pivot. Keep your hands to yourself as the turn starts."],[6,1,"Reconnect","Complete the final quarter only if balanced. Return your attention to the other dancer before offering contact."]],"pairturn":[[3,1,"Finish first","You have completed your own turn. Both people face each other before moving around the center."],[7,0.62,"Make room","You are marking a tiny step while your partner chooses how much to turn. Let your chest stay available."],[12,1,"New wall","Your final heading comes from the two walking arcs. Point to your starting wall and compare."]],"bonusleft":[[1,0.56,"Bypass","Step away from the line on your right foot. The lane on your left belongs to your partner."],[3,1,"One revolution","The other dancer’s feet have turned through 360°. Check your own side of the lane before changing direction."],[4,0.47,"Extra half","Their right foot is down. The last half-turn comes after that landing in this version. Study the hand connection in class."]],"piao":[[1,1,"Locate","The center is the midpoint between you. Your own balance stays over your feet."],[3,1,"Quarter","Your chest points to the right. The other chest points left. Both face the same center marker."],[6,1,"Half","The two dancers have changed places around the center. Check that each can stop here independently."]],"transition":[[4,1,"Scan","The curve is still developing. Choose an exit you can see is clear. Use tiny steps in place if you cannot see a safe route."],[7,1,"Straight exit","Here your first back step follows the new chest line. Both dancers start moving in the same direction."],[10,1,"Reverse","You now travel forward along the same line. The arrows stay fixed while both centers move together."]]});
const course=[{"id":2,"title":"Viradinha","english":"The little turn","term":4,"level":"Foundations","goal":"Create a lane, then invite a half-turn. The follower changes facing while you stay mostly forward.","model":"Half a turn changes the heading by 180°. The follower’s right turn passes through the left side of the screen because they begin facing you.","practice":"First, walk just your own three steps. Next, imagine the follower’s left foot landing. Pause there and point to the open space. Try the second half only when the first feels easy.","check":"My partner can sense the opening before the first quick, without my left hand pulling.","question":"Which foot supports the follower’s first pivot here?","answer":"Their left. The right foot is then available to finish beside you. Compare this with the second half, where the support switches.","refs":["viradinha","compass-step","communicating-intention"],"blocks":[{"key":"vir","title":"Enter and return","opening":"Face each other. Your weight starts on the right, theirs on the left. Leave room to your right. Use the light frame from class.","steps":[["!Make room","Back and left","Forward into space","Step slightly back and left. As you travel, open your chest to the right. Offer the lane before their left foot lands.","42fabd66a6ad"],["Pivot on support","Right foot back","Left foot, pivot right","Receive weight on your right. Let your partner turn right on their left foot. Keep your open hand quiet.","7af56355cef8"],["Finish together","Return weight to left","Right foot beside you","Take weight on your left again. Pause side by side. Both of you now face up the floor.","648a318af491"],["!Offer the return","Small right forward","Left foot forward","Take a small right step. Let your chest turn back toward center. Leave a clear path ahead for your partner.","08d6df1f1db4"],["Wait for the pivot","Left foot collects","Right foot, pivot left","As they take the right foot, allow the leftward return. Keep your elbow soft and give the turn time.","c74fca63becb"],["Find each other","Weight onto right","Settle on left","Meet face to face. If the turn has not finished, wait. Reconnect before taking another basic.","f73d201f9b36"]],"sayStart":"7b7963ee84f5"}],"sayName":"69dccd6aeba8"},{"id":3,"title":"Lateral","english":"Two lanes and an opening","term":5,"level":"Foundations","goal":"Follow two separate lines. You travel sideways. Your partner walks along their own line and turns at each end.","model":"Compare the shoulder bar with the shoes. In this study the follower’s feet reverse at the ends of a horizontal lane while the chest turns partway toward you.","practice":"Trace two parallel paths with your finger. Walk your side steps alone. Then study the opening separately and freeze before the turn. Ask Ashé to check the approach from lateral.","check":"I can distinguish an ordinary change of direction from a turn preparation and keep the other lane clear.","question":"What makes the opening different from another lateral?","answer":"You change your approach and finish facing your partner. The free feet are already placed for the next transfer. You can stay here instead of turning.","refs":["lateral","lunge","simple-turn"],"blocks":[{"key":"lat","title":"Two lanes","opening":"Begin in an established lateral. Your left and their right are free. Your partner starts on the left of the screen, ready to walk right.","steps":[["!Open the lane","Left to the side","Right along the lane","Step left. Invite travel across the open lane to your right. Keep your chest available to your partner.","47f297511801"],["Redirect","Right slightly in front","Left foot, pivot right","Place the right just in front of your left. Keep the connection light as their left foot receives the turn.","b0dfc4c704cd"],["Settle","Return to left","Replace on right","Take weight on the left. The follower faces back along the line. Their chest can still angle toward you.","8a2aa6437f84"],["!Change direction","Right to the side","Left along the lane","Travel right as they go left. Let your change of direction be visible before the next quick.","08a0d7a1dab2"],["Second pivot","Left slightly in front","Right foot, pivot left","Place your left just in front. Leave the far end of their path clear as they pivot left.","c272bce9754c"],["Repeat or exit","Return to right","Replace on left","Transfer to the right. The same two feet are free as at the start. Choose another lateral or study the opening.","932ffb93bbe3"]],"sayStart":"85d21be383b6"},{"key":"open","title":"Opening → simple turn","opening":"Isolated exit from a lateral. Start facing your partner at an angle. Mark the opening before adding the turn. Use a familiar open connection.","steps":[["!Change the approach","Left diagonally in","Right on the line","Step diagonally toward the near edge of their lane. Offer a change of facing through your torso, leaving their feet clear.","ec54b4a3a949"],["Meet the direction","Right foot gathers","Left foot redirects","Accept weight on your right. Let your partner finish facing you. Slow down if either person feels crowded.","7d7cb4a83072"],["Prepare the opening","Left foot opens","Right foot opens","Settle on your left and their right. The other feet are already placed. This is the opening, or lunge.","916f4f492629"],["!Invite a left turn","Right takes weight","Left takes weight","Open your chest to your right as they take their left. If using the taught handhold, allow space above their axis. They choose the turn.","1551a029ba17"],["Allow the rotation","Mark left in place","Right foot around","Stay on your own spot. Let their right foot take weight and the pivot continue left. Avoid drawing their hand sideways.","3e54de6d41da"],["Receive the finish","Settle on right","Left finishes","Let your partner finish independently. Lower the connection only when you are facing each other again.","0814f8ac9962"]],"sayStart":"e489f02be686"}],"sayName":"be91aabd6d3e"},{"id":4,"title":"Soltinho","english":"Alternating turns","term":19,"level":"Rotation","goal":"Learn whose turn it is. Finish your own rotation, recover eye contact, then offer your partner a turn.","model":"Two separate 360° turns, one at a time. This compact no-contact exercise isolates the exchange of roles. The traveling class figure has additional pathways and hand changes.","practice":"Mark the other person’s counts in place. Walk your turn in slow sections. For a visual partner exercise, agree on no touch and replace either turn with simple weight changes at will.","check":"I can stop after my turn, recover my balance and offer the next action without borrowing my partner’s arm.","question":"When do you invite your partner’s turn?","answer":"Once you have your own balance and can face them again. If they are still arriving, spend another phrase marking time.","refs":["soltinho","travelling-turn","communicating-intention"],"blocks":[{"key":"alt","title":"Trade turns","opening":"Face each other without holding hands. Agree to take turns. You move first. Your partner marks time. This is a preparation drill for soltinho.","steps":[["!Start your turn","Left opens left","Right marks time","Turn your own chest left with the left step. Leave your partner on their own spot. Keep your hands free.","d5cd118b6847"],["Pass through halfway","Right steps around","Left marks time","Take weight on the right as you turn. Keep your steps compact and your head comfortably aligned with your body.","f0919df6b69e"],["Find your partner","Left finishes","Right marks time","Return to your left and face your partner again. Check your balance before offering anything else.","97ea613bc59c"],["!Pass the turn","Right in place","Left opens left","Open your chest slightly right to offer their left turn. In this exercise, use the visual cue you agreed on.","d309d4d3fd4a"],["Stay available","Left in place","Right steps around","Keep your own feet moving in place. Give your partner room to complete their rotation.","6a46194dc140"],["Reconnect","Right in place","Left finishes","Return to neutral together. If either turn drifts, practice one half at a time without contact.","7d2e6fd39334"]],"sayStart":"3e1845e918d2"}],"sayName":"9652973717db"},{"id":5,"title":"Onda","english":"A wave across the beat","term":23,"level":"Musicality","goal":"Hold the basic rhythm while one small movement travels through your own body. Your partner can keep the plain basic.","model":"Think of a delay. In this solo study, chest, ribs and pelvis respond in sequence. The side diagram shows timing only. Its amplitude is exaggerated.","practice":"Play the body timing view. First tap the three pulses. Next, in place, let a small motion travel down your own torso. Keep your head quiet. Stop if it feels strained.","check":"I can mark the same six transfers with or without the wave, and I can leave my partner’s movement to them.","question":"Which part changes time when you add the wave?","answer":"The accents in your torso are staggered. The feet keep exactly the same timing. The partner has no obligation to echo you.","refs":["stepping","body"],"blocks":[{"key":"wave","title":"Stagger the accents","opening":"Mark in place with no contact. This is an individual coordination exercise. The partner is shown as a timing reference.","steps":[["!Start on the bass","Left in place","Right in place","Step left. Start a very small forward motion in your own chest, with easy knees. Keep your neck neutral.","b24849f6b5c1"],["Let it travel","Right in place","Left in place","Take the right. Allow your ribs to follow the chest. Keep breathing and stay within a comfortable range.","1dcd4c7b3ba4"],["Finish the ripple","Left in place","Right in place","Return to your left. Let the motion reach the pelvis and fade. Keep the weight change small.","de5724ef8274"],["!Leave space","Right in place","Left in place","Use the next slow to return to neutral. Offer only the basic rhythm. Your partner can choose their own expression.","ed2dc9550824"],["Keep the clicks","Left in place","Right in place","Step left. Notice whether the wave made you rush this quick. The percussion is your reference.","352de7be17b1"],["Stay grounded","Right in place","Left in place","Finish on the right. Try the same phrase without a wave, then add it back on a longer note.","67f61c5f0f6a"]],"sayStart":"157553eb1f0a"}],"sayName":"9fc625238053"},{"id":6,"title":"Básico girando","english":"Moving axes","term":39,"level":"Spatial control","goal":"Change the direction of the basic without changing the distance between you. Each dancer keeps their own balance.","model":"The midpoint stays still in this idealized orbit. Both headings rotate clockwise by a quarter-turn over six transfers. The 15° divisions help you see the arc. They are not target joint angles.","practice":"Place an imaginary point between you. Solo, trace your half of the arc. In class, try an even smaller arc first. Keep the gap comfortable and make space for either partner to stop.","check":"We can stop at any point without leaning on each other. I can begin a basic along the new heading.","question":"After a quarter-turn, which way is your new forward?","answer":"To the right of the screen. Your partner faces left. Your new forward direction and their new backward direction coincide.","refs":["lines","stepping","communicating-intention"],"blocks":[{"key":"orbit","title":"Quarter orbit","opening":"You face up and your partner faces down. Mark this on separate, upright axes. The cross is the shared midpoint. There is no shared weight.","steps":[["!Aim around the center","Left on the arc","Right on the arc","Step a little left around the midpoint. Turn your chest gently to your right, staying oriented toward your partner.","7298ffbabe0c"],["Keep the gap","Right follows","Left follows","Let the right foot follow the arc. Leave room for your partner to turn through their own steps.","efcec954b95c"],["Measure the angle","Left receives","Right receives","Arrive on the left, about an eighth of a turn from the start in this model. Check the gap.","f8900180c624"],["!Continue the orbit","Right on the arc","Left on the arc","Continue the curved path with a small right step. Keep your arms responsive. Resist any urge to pull inward.","34e44bb82e47"],["Track the center","Left follows","Right follows","Allow the left foot to follow. Both dancers are still upright over their own feet.","178a40ab03c5"],["New forward","Right settles","Left settles","Settle on your right. Your new forward is across the screen. Try a basic in this new direction.","644b93aa3cc2"]],"sayStart":"70a601702fe0"}],"sayName":"5c2bc309c173"},{"id":7,"title":"Giro com deslocamento","english":"Traveling turn","term":7,"level":"Advanced study","goal":"Separate travel from rotation. Offer the line first. Add the turning cue only once your partner is moving along it.","model":"Compare the Lateral turn with this one. Both end facing the same direction, but here the follower’s axis has moved along the floor. The J describes the order of the cues.","practice":"Walk the track with no turns. Say “line, then turn.” With your instructor, compare this with the in-place turn from the same preparation. Practice the no-turn option too.","check":"I can offer forward travel on its own, leave room for the exit and absorb a smaller step without pulling.","question":"What does a follower feel before the invitation to rotate?","answer":"An unobstructed direction of travel. The rotational cue follows while they can still organize their next support.","refs":["travelling-turn","simple-turn","communicating-intention"],"blocks":[{"key":"travel","title":"Line → rotation","opening":"Start at the opening from Lateral. Weight on your left and their right. The next slow is count 3. Rehearse the path without contact first.","steps":[["!Make a straight path","Right retreats","Left advances","Step back on your right. Offer a straight path first. As they move, open your chest to your right before their right foot lands.","d49af986e3a1"],["Let the turn travel","Left retreats","Right turns through","Keep moving back, leaving the lane clear. Their right foot receives weight as the leftward turn continues.","209880c6c253"],["Face across the gap","Right receives","Left finishes forward","Settle on your right. Allow the turn to finish before changing the connection. Adjust to the distance they actually traveled.","741050f3698d"],["!Return to basic","Left back","Right forward","Reestablish the basic by stepping back on your left. If they need time, stay in place together.","b68e97794649"],["Collect","Right alongside","Left alongside","Bring the right alongside and receive the weight. Keep both paths narrow.","8a0d641e9b22"],["Check the exit","Return to left","Return to right","Settle left. Your right foot is free to continue. Compare the new location with the starting marks.","a556306a720a"]],"sayStart":"9ca0e2640321"}],"sayName":"3229dbf3b4d2"},{"id":8,"title":"Ioiô","english":"Turn in and unwind","term":17,"level":"Advanced study","goal":"Study the reversal. A traveling turn approaches the lead. A separate invitation takes the follower back out in the opposite rotation.","model":"Two opposite half-turns cancel. In Practice, the lead’s right hand stays with the follow’s left through the reversal. The path is simplified for this exercise.","practice":"Mark each half alone. Pause in the middle, keeping both dancers on their own feet. Practice returning without wrapping arms. Learn the connected version from Ashé.","check":"I can leave a pause between invitations and change the exit if the space behind my partner is no longer clear.","question":"What separates the two halves?","answer":"A balanced arrival and a new invitation. The first turn does not commit your partner to an immediate reversal.","refs":["ioio","compass-step","communicating-intention"],"blocks":[{"key":"yo","title":"In → pause → out","opening":"Begin in a side opening. You are on the left of the screen. Offer your right hand to their left, or choose Footwork only in Practice. Keep room for the reversal.","steps":[["!Invite the approach","Left makes space","Right travels in","Move left to create room. Turn your chest toward the space beside you. Offer a path in before the rightward turn.","f366fc50a927"],["Receive the approach","Right marks time","Left receives turn","Stay out of the lane. Let the follower take the left foot and pivot right under their own power.","f9352979c0c5"],["Allow a pause","Left settles","Right settles","Arrive side by side. Both of you should be able to stop. Let the first action finish completely.","34890f41b3ab"],["!Reopen the path","Right marks a new line","Left travels out","Check the space. Open your chest toward the free lane and invite a leftward return. Let the hand follow the turn.","492e0813b497"],["Reverse the rotation","Left marks time","Right receives turn","Leave room for the follower to rotate left on the right foot. The direction changed, not the speed.","7bc6d815d893"],["Recover the opening","Right settles","Left settles","Face one another across the opening. Let the partner choose the finishing distance.","72556d5346b6"]],"sayStart":"ce88f83b21c7"}],"sayName":"6ac6a2c497e0"},{"id":9,"title":"Bônus","english":"The extra half-turn","term":18,"level":"Advanced study","goal":"Compare one rotation with one and a half. The position you take relative to the follower’s path changes where they can finish.","model":"The right bônus study splits 540° into a full traveling turn and an additional 180° in the following half. Watch the cumulative turn value. Exact landing angles vary.","practice":"Use Step first. Trace only your own bypass without a partner. Compare the first three transfers with the last three. Learn the connected turn, hand changes and deceleration with an instructor.","check":"I can point out the bypass, the first complete rotation and the place where a second invitation could be declined.","question":"Why is this different from making the first turn faster?","answer":"The follower travels past you. Your position and a new cue offer a half-turn back toward you. Speed alone cannot communicate that choice.","refs":["bonus","travelling-turn","ioio"],"blocks":[{"key":"bonus","title":"Right bônus","opening":"Begin facing your partner. In this version, offer your left hand to their right, release for the turn and offer it again on exit. Leave a lane on your right.","steps":[["!Step out of the way","Left clears the lane","Right travels forward","Step left to let your partner pass on your right. Offer travel, then allow a right turn. Keep the exit lane open.","da63daccd22f"],["Track the pass","Right steps through","Left receives turn","Walk beside their path while they turn on their own support. You stay clear of the turning axis.","cdd06ce83c0d"],["One full turn","Left passes the axis","Right finishes the turn","Arrive to the side and behind their direction of travel. They have turned once. Check the space before offering more.","cb3eb08174df"],["!Offer the extra half","Right arcs to face","Left receives the return","Turn your own chest back toward them. Offer a return only if they are balanced and responsive. Do not speed them up by hand.","217e3e9f49cc"],["Let it settle","Left balances","Right steps back","Give the follower room to take a back step after the half-turn. Keep your own steps small.","c1fe95354bd0"],["Face the new way","Right receives","Return onto left","Finish facing one another with your left foot and their right foot free. Let the next basic begin from here.","3a5243b6441d"]],"sayStart":"fee32ba205c6"}],"sayName":"c5f761c85f6d"},{"id":10,"title":"Improvisação","english":"One opening, two exits","term":9,"level":"Advanced integration","goal":"Use the same preparation to offer a choice. Change one variable, the travel distance, then reconnect to a basic on the new line.","model":"Both versions begin identically. At count 3, hold your spot or move back. Both followers complete one left turn, with different displacement. The last six transfers return to a familiar basic.","practice":"Walk both routes. Hide the prompt from a willing partner and use only the taught cue. Ask which path they felt. On a crowded floor, replace either turn with small in-place basics. Repeat with the music alone.","check":"I can choose a smaller option, allow a different response, and recover the pulse during a full song without memorizing a fixed sequence.","question":"If your partner does not start the turn, what is the next move?","answer":"Drop the turning idea. Keep enough room, match the movement you actually feel and return to simple transfers. The two printed routes are examples, not commands.","refs":["lunge","simple-turn","travelling-turn","communicating-intention"],"blocks":[{"key":"choice","title":"Stay on the spot","opening":"Begin in the same angled approach as Lateral. Compare the two routes at count 3, after the opening. Only use connected turns that you have learned together.","steps":[["!Choose the opening","Left diagonally in","Right on the line","Aim your first step toward the near edge of the lane. Read the space behind you before choosing the exit.","8f2c4d9ca075"],["Meet the line","Right gathers","Left redirects","Take weight on your right. Let their left redirect so you can face each other.","df36f0d92002"],["Read the room","Left opens","Right opens","Settle in the opening. Is the lane behind you clear? You can also decline both turns and mark time.","4e7a79a52ef7"],["!Keep the axis local","Right in place","Left in place","Stay over your own spot. Open to your right for a left turn without inviting forward travel.","dc2acbe3d401"],["Give it time","Left in place","Right turns around","Keep the next step small. Allow your partner to carry the turn.","9b91a61d340b"],["Receive first","Right settles","Left finishes","Find the connection again before going anywhere. Wait for both of you to be balanced.","65522ff910a3"],["!Resume the basic","Left back","Right forward","Step back left along the new line. Listen for the low drum.","63f4ea5930dc"],["Continue moving","Right travels back","Left travels forward","Your right goes a little farther back. Keep each foot on its own track.","step12-1"],["Leave a foot free","Return to left","Return to right","Shift left. The right foot is available without taking another step.","c8132ff44376"],["!Change direction","Right forward","Left back","Offer a small forward step. Match your partner’s distance.","0cf7a8f963fd"],["Stay parallel","Left travels forward","Right travels back","Slide the left forward a little more. Keep the gap steady.","step12-4"],["Finish the phrase","Right takes weight","Left takes weight","Return weight to your right. You can begin again with a basic. Let your partner help shape the next phrase.","afbc084cf0d1"]],"sayStart":"59731a9904c7"},{"key":"move","title":"Travel down the line","opening":"Begin in the same angled approach as Lateral. Compare the two routes at count 3, after the opening. Only use connected turns that you have learned together.","steps":[["!Choose the opening","Left diagonally in","Right on the line","Aim your first step toward the near edge of the lane. Read the space behind you before choosing the exit.","8f2c4d9ca075"],["Meet the line","Right gathers","Left redirects","Take weight on your right. Let their left redirect so you can face each other.","df36f0d92002"],["Read the room","Left opens","Right opens","Settle in the opening. Is the lane behind you clear? You can also decline both turns and mark time.","4e7a79a52ef7"],["!Make a straight path","Right retreats","Left advances","Step back on your right. Offer a straight path first. As they move, open your chest to your right before their right foot lands.","d49af986e3a1"],["Let the turn travel","Left retreats","Right turns through","Keep moving back, leaving the lane clear. Their right foot receives weight as the leftward turn continues.","209880c6c253"],["Face across the gap","Right receives","Left finishes forward","Settle on your right. Allow the turn to finish before changing the connection. Adjust to the distance they actually traveled.","741050f3698d"],["!Resume the basic","Left back","Right forward","Step back left along the new line. Listen for the low drum.","63f4ea5930dc"],["Continue moving","Right travels back","Left travels forward","Your right goes a little farther back. Keep each foot on its own track.","step12-1"],["Leave a foot free","Return to left","Return to right","Shift left. The right foot is available without taking another step.","c8132ff44376"],["!Change direction","Right forward","Left back","Offer a small forward step. Match your partner’s distance.","0cf7a8f963fd"],["Stay parallel","Left travels forward","Right travels back","Slide the left forward a little more. Keep the gap steady.","step12-4"],["Finish the phrase","Right takes weight","Left takes weight","Return weight to your right. You can begin again with a basic. Let your partner help shape the next phrase.","afbc084cf0d1"]],"sayStart":"59731a9904c7"}],"sayName":"608bdfde7a6e"},{"id":11,"title":"Elástico","english":"Stretch and return","term":12,"level":"Intermediate connection","goal":"Vary the distance between you and your partner while keeping your own balance.","model":"Picture two points moving apart on a line. The midpoint stays still. If both dancers move back one shoe length, the gap grows by two. In this study the chest arrows stay opposite.","practice":"Place a marker under each starting foot. Travel back less than one shoe length, then return. Compare your first and last footprints. With Ashé, test a smaller response in a familiar open hold.","check":"I can slow the separation, wait for my partner and return without snapping my elbows straight.","question":"If your partner takes a shorter step away than expected, what changes?","answer":"Reduce your travel. Keep a bend in your elbows. Start the return from a position where both of you can stand independently.","refs":["stepping","communicating-intention"],"blocks":[{"key":"elastic","title":"Out and back","opening":"Face each other at an easy distance. Keep your weight on the right. Practice the change of distance solo, with your elbows soft.","steps":[["!Offer distance","Left back","Right back","Take a small left step back. Let the distance open gradually. Keep your elbow soft.","step11-0"],["Slow the travel","Right comes back","Left comes back","Bring your right near your left. Let this step be shorter than the first.","step11-1"],["Feel the limit","Left settles","Right settles","Settle onto your left. Check that you could stand here with both hands free.","step11-2"],["!Offer the return","Right forward","Left forward","Move forward a little on your right. Wait to see how much space your partner wants to close.","step11-3"],["Match the distance","Left comes forward","Right comes forward","Match the return with a smaller left step. Keep your shoulders quiet.","step11-4"],["Stand independently","Right settles","Left settles","Finish on your right. Check the gap and keep the next left foot free.","step11-5"]],"sayStart":"intro11"}],"sayName":"n11"},{"id":12,"title":"Balanço","english":"Rocking basic","term":104,"level":"Foundation travel","goal":"Carry the rhythm through three traveling steps on each diagonal, then reverse without an extra step.","model":"The two centers translate along parallel diagonals. Add the three short vectors and reverse them in the second half. The total displacement is zero. The small change in chest direction suggests a swing.","practice":"Compare with lesson one. On the second quick, keep the left foot traveling a little farther back. Repeat the path at two sizes and listen for an even return.","check":"I can show three distinct traveling steps in each direction and return to my starting place.","question":"What distinguishes this study from a forward and back basic?","answer":"The third weight change continues the diagonal. In the lesson one model it happens in place.","refs":["free-basic","stepping","lines"],"blocks":[{"key":"balanco","title":"Three steps each way","opening":"Start on your right foot. Choose a short diagonal behind your left shoulder. Check the space before stepping back.","steps":[["!Choose the diagonal","Left back and left","Right forward on diagonal","Begin back and left. Turn your chest just a little to your right as you travel.","step12-0"],["Continue moving","Right travels back","Left travels forward","Your right goes a little farther back. Keep each foot on its own track.","step12-1"],["Complete the swing","Left travels back","Right travels forward","Take one more small step back on your left. Finish the travel before you reverse it.","step12-2"],["!Reverse the path","Right forward and right","Left back on diagonal","Send your center forward and right on the same diagonal. Let the chest ease toward the starting direction.","step12-3"],["Stay parallel","Left travels forward","Right travels back","Slide the left forward a little more. Keep the gap steady.","step12-4"],["Find home","Right returns","Left returns","Finish on your right. Face your partner and check where both feet landed.","step12-5"]],"sayStart":"intro12"}],"sayName":"n12"},{"id":13,"title":"Vira-lateral","english":"Little turn into lateral","term":112,"level":"Partner connection","goal":"Change from a little turn to a lateral without closing the lane or interrupting the rhythm.","model":"The approach travels up and down the screen. After the partner’s half-turn, the next slow changes the line by a quarter-turn. Your right foot travels to your right while your partner’s left travels across the screen to the left.","practice":"Use lesson two to prepare the opening, then stop on the first pair of quicks. Compare your next right step with lesson three. In class, ask which path your partner felt available.","check":"I can open a lane on the first slow, maintain it during the pivot and choose a lateral on the second slow.","question":"What do you change to reach the lateral on count three?","answer":"Let your right foot travel sideways and turn your chest back toward the partner’s lane. Leave the space in front of them clear.","refs":["viradinha","lateral","lines"],"blocks":[{"key":"viralat","title":"Change the traveling line","opening":"Start facing your partner, weight on your right. Rehearse your side of the little turn and leave a clear lane to your right.","steps":[["!Make room first","Left back and left","Right advances","Step back and left. Your chest opens to the right while your feet clear the lane.","step13-0"],["Wait for the pivot","Right gathers","Left takes the pivot","Bring the right under you. Give your partner time to step onto their left and turn.","step13-1"],["See the opening","Left takes weight","Right moves away","Change weight onto the left. Look across the open lane before choosing the side step.","step13-2"],["!Change the line","Right to the side","Left travels across","Step right. Let your chest track your partner as their left takes the new line.","step13-3"],["Stay off the track","Left slightly forward","Right redirects","Take a small left step forward on your own side. Their right receives the change of direction.","step13-4"],["Finish the lateral","Right takes weight","Left settles","Settle on your right. Keep your chest available across the lane. Your next left step is free.","step13-5"]],"sayStart":"intro13"}],"sayName":"n13"},{"id":14,"title":"Giro do condutor","english":"Leader’s turn","term":56,"level":"Intermediate rotation","goal":"Make a compact right turn while keeping the partner’s space and the musical pulse intact.","model":"From count three, the diagram uses a quarter, a half and a quarter turn clockwise. Ninety plus one hundred and eighty plus ninety gives one full turn. The turn begins and ends on the right foot.","practice":"First walk the changes with no spin. Add one quarter at a time on a floor that permits easy turning. Stop if the foot sticks. Keep your arms free until you study contact in class.","check":"I can finish a compact right turn on my right foot and face my partner without an extra correction.","question":"Your first right step turns only a little. How do you handle the remaining turn?","answer":"Take smaller increments or finish the phrase facing a different direction. Let the turn stay incomplete if that is what your balance allows.","refs":["soltinho","compass-step","stepping"],"blocks":[{"key":"leaderturn","title":"Right turn with free hands","opening":"Practice solo. Start on your right foot. The animated partner marks time during your turn. Keep both hands free.","steps":[["!Make space","Left back","Right forward","Take a small left step back. Make room behind you before planning your own turn.","step14-0"],["Collect","Right beside","Left beside","Bring your right alongside. Check that you can stand without leaning.","step14-1"],["Prepare your right","Left takes weight","Right takes weight","Settle left. Allow a small opening to your left. Keep the next right step free.","step14-2"],["!Turn yourself","Right steps and turns","Left marks time","Place your right foot and turn a little to the right. Let your foot and body turn together.","step14-3"],["Keep it compact","Left receives","Right marks time","Step onto your left and continue right. Use only as much rotation as you can control.","step14-4"],["Face your partner","Right finishes","Left marks time","Finish on your right. Find your partner again before reaching for any connection.","step14-5"]],"sayStart":"intro14"}],"sayName":"n14"},{"id":15,"title":"Soltinho circular","english":"Alternating turns on an arc","term":59,"level":"Advanced coordination","goal":"Separate your own turn, the shared path and the invitation for your partner to turn.","model":"This two-bar practice pattern alternates a leader turn, a shared arc, a partner turn and another shared arc. Each arc changes your common heading by 45°. The two arcs carry you to a new wall even though each individual turn is a full revolution.","practice":"Walk the twelve transfers with the solo turns reduced to three changes in place. Add one turn at a time. In class, practice reading a partner who chooses to mark rather than turn.","check":"I can take my own turn, share the curved path, wait through the partner’s turn and leave facing a new wall.","question":"Why can your final heading differ from your starting heading after a full turn?","answer":"The solo rotation ends facing the original wall. Two shared 45° arcs carry the partnership through a separate 90° direction change.","refs":["soltinho","lines","compass-step"],"blocks":[{"key":"pairturn","title":"Two turns and a shared curve","opening":"Begin solo with both hands free. You turn first. Mark the other dancer’s turn in place. Walk each curve before adding any rotation.","steps":[["!Your own turn","Left turns left","Right marks time","Place the left foot and turn left on your own axis. Keep your hands free and the turn small.","step15-0"],["Change support","Right receives","Left marks time","Transfer to your right under your body. Continue the turn only as far as feels easy.","step15-1"],["Find the other dancer","Left finishes","Right marks time","Settle left and find your partner again. Let your own turn finish before you travel.","step15-2"],["!Begin the curve","Right under you","Left along the arc","Step right under your body. Turn gently clockwise toward the new line while facing your partner.","step15-3"],["Travel together","Left along the arc","Right collects","Walk your left around the shared center. Leave the same amount of room between you.","step15-4"],["Complete the first arc","Right settles","Left settles","Settle right. You have changed the shared direction by about forty-five degrees.","step15-5"],["!Leave room to turn","Left adjusts","Right turns right","Take a small left step and offer room. In this free-hand drill your partner may turn right or keep marking.","step15-6"],["Wait through the pivot","Right marks time","Left receives","Take weight on the right. Stay on your spot while the other dancer turns.","step15-7"],["Meet again","Left marks time","Right finishes","Settle on your left. Wait until your partner is available for the next path.","step15-8"],["!Continue the curve","Right under you","Left along the arc","Offer the next section of the clockwise curve. Shorten your step if the other dancer is still turning.","step15-9"],["Track the center","Left along the arc","Right collects","Take a left step along the curve. Keep the other dancer in front of you.","step15-10"],["Finish on a new line","Right settles","Left settles","Arrive on your right. You now face the wall that was on your right at the start.","step15-11"]],"sayStart":"intro15"}],"sayName":"n15"},{"id":16,"title":"Bônus à esquerda","english":"Leftward bônus","term":87,"level":"Advanced redirection","goal":"Rehearse the opposite passing lane and support order from lesson nine while allowing the partner’s turn to finish.","model":"Reflect the path from lesson nine across the vertical axis. Exchange the starting feet. In this version the partner turns left through one revolution and another half. Your six steps carry you around the outside of that route.","practice":"First draw the lane and walk your own right, left, right without a partner. Compare with lesson nine. With Ashé, check the entry count and which side the local name describes before attempting any connected turn.","check":"I can identify my starting foot, stay clear of the passing lane and wait through the final half-turn.","question":"If the travel reflects to the other side, which foot and which count begin this particular drill?","answer":"The right foot starts on three. The partner starts on the left. Here left describes the partner’s rotation. Studios can name a variation by a different feature.","refs":["bonus","travelling-turn","lines"],"blocks":[{"key":"bonusleft","title":"Mirror the passing lane","opening":"Enter on count three with your right foot free. Offer your right hand to their left. Leave the lane open on your left, release and rejoin.","steps":[["!Leave the left lane","Right diagonally out","Left enters","Begin on three. Place your right foot diagonally forward and right. Open your chest left to offer the lane.","step16-0"],["Walk around the track","Left steps through","Right continues left","Take a small left step around the outside. Keep the path in front of your partner clear.","step16-1"],["Check the first turn","Right steps through","Left completes a turn","Move onto the right and look along the lane. The animated partner has finished one full turn.","step16-2"],["!Offer the return","Left changes direction","Right turns another half","Take the left step around the bend. Leave time for the final half-turn. Never steer a partner through it.","step16-3"],["Match the finish","Right adjusts","Left continues","Reorient on your right. Give the other dancer space to find their own balance.","step16-4"],["Receive","Left takes weight","Right settles","Finish on your left. Your right foot is available on the next three. Mark time if the return needs longer.","step16-5"]],"sayStart":"intro16"}],"sayName":"n16"},{"id":17,"title":"Pião","english":"Shared-center turn","term":20,"level":"Advanced rotation","goal":"Follow a shared circular path with two independent balances. Study the closed connection with an instructor.","model":"The center marker lies halfway between the two dancers. The six headings in this slow study advance by 30° each. At 90° you face the right wall. At 180° you face the starting wall behind you. These are reference angles for the drill.","practice":"Trace a half-circle without a partner. Keep the marker in front of you and take small steps. Start with a smaller arc if you need one. Learn the timing, entry and close hold for pião in class.","check":"I can walk a small arc with my own balance, recognize the center and come to a controlled stop at either quarter.","question":"What happens if one dancer walks a much larger radius in the same time?","answer":"They travel farther for the same angular change. Shorten the curve together if either person needs to hurry or reach.","refs":["lines","compass-step","communicating-intention"],"blocks":[{"key":"piao","title":"A half-circle study","opening":"Use a floor marker for the center and practice alone. Start with your right foot supporting you. Keep your own upright axis as you walk around the marker.","steps":[["!Start the shared curve","Left along the arc","Right receives","Take a small left step along the curve. Let your chest follow the center marker. Keep your own balance.","step17-0"],["Bring the right under","Right collects","Left walks the arc","Bring your right closer and let your feet change direction with your body. Stay upright.","step17-1"],["Reach a quarter","Left along the arc","Right receives","Take your next left step. Check the direction of your chest. The diagram faces the right wall.","step17-2"],["!Continue or finish","Right collects","Left walks the arc","Settle on your right. Continue only if you have room. Otherwise make the remaining steps in place.","step17-3"],["Keep the radius","Left along the arc","Right receives","Take a small left along the circle. Keep your distance from the marker as even as you can.","step17-4"],["Stop the curve","Right settles","Left settles","Stand on your right and let the rotation finish. The diagram has reached the opposite side of the circle.","step17-5"]],"sayStart":"intro17"}],"sayName":"n17"},{"id":18,"title":"Pião com saída em diagonal","english":"Circle to diagonal","term":143,"level":"Advanced integration","goal":"Move from circular travel to a straight traveling basic on a newly selected diagonal. Adapt the exit to the available room.","model":"In the first bar, rotate the facing direction by six increments of 20°. Add a final 15° to reach 135°. Now keep the arrows fixed while changing position along the diagonal. The line changes from an arc to parallel tracks.","practice":"Mark all twelve transfers slowly. Point to your exit before the last quick of the first bar. Choose another exit wall on the next run. In class, compare how clearly your partner can sense the change from rotation to travel.","check":"I can select an exit, let the rotation finish, and return to the basic without losing the quicks or relying on my partner for balance.","question":"What evidence in the animation tells you the turn has ended?","answer":"The chest arrows settle on opposite headings. Both centers then move in the same direction along parallel lines. If the lane is occupied, stay on the spot.","refs":["free-basic","lines","communicating-intention"],"blocks":[{"key":"transition","title":"Curve into a free basic","opening":"Practice this two-bar study solo. Place a center marker in front of you. Choose an open diagonal where you could finish with a basic.","steps":[["!Set a small curve","Left along the arc","Right receives","Start with a small left step around your marker. Aim for a shallower curve than the last lesson.","step18-0"],["Maintain the radius","Right collects","Left steps around","Bring the right foot under you. Keep the center in front as you change direction.","step18-1"],["Find the first angle","Left steps around","Right receives","Settle left. In the diagram you have turned sixty degrees. Listen for the next slow.","step18-2"],["!Choose the exit","Right collects","Left steps around","Take weight on the right. Check the space for the next diagonal before deciding how far to turn.","step18-3"],["Reduce the turn","Left steps around","Right receives","Continue on your left. Picture the new line and prepare to finish the curve.","step18-4"],["Prepare to travel","Right settles","Left settles","Complete the first bar on your right. Your next left step will lead away from the center.","step18-5"],["!Exit on a diagonal","Left back on new line","Right forward on new line","Finish the small change of direction. Step back on the left along the new line and let your chest settle.","step18-6"],["Keep the heading","Right comes alongside","Left comes alongside","Gather your right on the diagonal. Keep your chest arrow pointing in the same direction.","step18-7"],["Check the pause","Left takes weight","Right takes weight","Take weight on the left in place. Your right foot is ready to come forward.","step18-8"],["!Return along the line","Right forward","Left back","Move forward on the right, retracing the diagonal. Leave the shared turn behind you.","step18-9"],["Collect on the line","Left comes alongside","Right comes alongside","Gather the left foot on its own track. Keep your partner’s side clear.","step18-10"],["Choose what follows","Right takes weight","Left takes weight","Settle right. Choose a basic, an easy stop, or another familiar figure if the space allows.","step18-11"]],"sayStart":"intro18"}],"sayName":"n18"},{"id":19,"title":"Básico no lugar","english":"Basic in place","term":1,"level":"Beginner","goal":"Change feet six times over two slow–quick–quick groups. Stay on the same two floor marks.","model":"Each shoe keeps its own spot. Follow the hips toward the new supporting foot as the opposite heel gets light.","practice":"Start solo. Say left, right, left. Pause. Say right, left, right. Repeat without the pause. With a partner, compare your two slow steps in a light hold.","check":"I can stop after either group, name my free foot and begin the next group without shuffling.","question":"If both shoes stay on their marks, how can you tell which foot has the weight?","answer":"Check which foot you can brush freely. On the first slow the lead moves onto the left and the follow onto the right. On the next slow these roles reverse.","refs":["basic-on-the-spot","stepping"],"blocks":[{"key":"spotbasic","title":"Six changes in place","opening":"Face one another with the lead on the right foot and the follow on the left. Stand tall, soften the knees and leave both free feet easy to move.","steps":[["!First slow","Left takes weight","Right takes weight","Use the full slow to move your center over your left foot. Let your right heel release.","call-0-4"],["Control","Right in place","Left in place","Transfer to your right on the first quick. Keep your chest facing your partner.","call-0-5"],["Settle","Left in place","Right in place","Return to your left. Can you brush your right shoe without another shift?","step11-2"],["!Other side","Right takes weight","Left takes weight","Take the second slow on your right. Let the motion pass through your frame with the elbows soft.","call-0-5"],["Control","Left in place","Right in place","Mark the short transfer to your left. Keep the two spots the same distance apart.","call-0-4"],["Ready to repeat","Right in place","Left in place","Finish over your right foot. Your left and your partner’s right are ready to begin again.","step11-5"]],"sayStart":"7b7963ee84f5"}],"sayName":"word-0-0"},{"id":20,"title":"Giro simples","english":"Simple turn in place","term":7,"level":"Partner skills","goal":"Prepare a left turn from a facing basic. Keep the lead on the spot while the follow completes one rotation.","model":"Compare the two chest arrows. The lead stays facing the same side of the room. The follow turns through a full circle and faces the lead again.","practice":"First mark the six foot changes solo. Pause after the first three. Practice the turn independently before offering a light hand connection with your partner.","check":"I can leave the turning lane free, keep my own steps compact and wait for the return before lowering my hand.","question":"What keeps this turn on the spot?","answer":"The lead marks the last three steps in place. The turning hand traces a small arc over the follow’s own base. The follow can finish without chasing the lead.","refs":["simple-turn","lunge","compass-step"],"blocks":[{"key":"simple","title":"Facing basic → left turn","opening":"Face your partner. Start on your right and their left. Offer your left hand to their right. Keep enough space to step and turn independently.","steps":[["!Prepare","Left steps back","Right steps forward","Take a small step back. Leave space in front of your partner and keep the connection low.","step14-0"],["Regain balance","Right gathers","Left steps back","Bring your right foot under you. Your partner settles back onto their left.","step14-1"],["Open","Left receives weight","Right receives weight","Settle on your left and open slightly left. As your partner takes their right foot, let the joined hand start to rise.","step14-2"],["!Invite a left turn","Mark on right","Left starts the turn","Open your chest right. Offer space above the follow’s turning axis. The follow chooses whether to turn left.","1551a029ba17"],["Keep the axis free","Mark on left","Right comes around","Keep marking in place. Trace a small arc as the follow pivots around the new support. Let the follow set the speed.","3e54de6d41da"],["Face each other","Settle on right","Finish on left","Let your partner complete the circle over their own feet. Lower the hand as you face each other again.","0814f8ac9962"]],"sayStart":"7b7963ee84f5"}],"sayName":"word-2-3"}],speeches={"bella":"cues/bella.mp3","dora":"cues/dora.mp3","69dccd6aeba8":"cues/69dccd6aeba8.mp3","7b7963ee84f5":"cues/7b7963ee84f5.mp3","42fabd66a6ad":"cues/42fabd66a6ad.mp3","7af56355cef8":"cues/7af56355cef8.mp3","648a318af491":"cues/648a318af491.mp3","08d6df1f1db4":"cues/08d6df1f1db4.mp3","c74fca63becb":"cues/c74fca63becb.mp3","f73d201f9b36":"cues/f73d201f9b36.mp3","be91aabd6d3e":"cues/be91aabd6d3e.mp3","85d21be383b6":"cues/85d21be383b6.mp3","47f297511801":"cues/47f297511801.mp3","b0dfc4c704cd":"cues/b0dfc4c704cd.mp3","8a2aa6437f84":"cues/8a2aa6437f84.mp3","08a0d7a1dab2":"cues/08a0d7a1dab2.mp3","c272bce9754c":"cues/c272bce9754c.mp3","932ffb93bbe3":"cues/932ffb93bbe3.mp3","e489f02be686":"cues/e489f02be686.mp3","ec54b4a3a949":"cues/ec54b4a3a949.mp3","7d7cb4a83072":"cues/7d7cb4a83072.mp3","916f4f492629":"cues/916f4f492629.mp3","1551a029ba17":"cues/1551a029ba17.mp3","3e54de6d41da":"cues/3e54de6d41da.mp3","0814f8ac9962":"cues/0814f8ac9962.mp3","9652973717db":"cues/9652973717db.mp3","3e1845e918d2":"cues/3e1845e918d2.mp3","d5cd118b6847":"cues/d5cd118b6847.mp3","f0919df6b69e":"cues/f0919df6b69e.mp3","97ea613bc59c":"cues/97ea613bc59c.mp3","d309d4d3fd4a":"cues/d309d4d3fd4a.mp3","6a46194dc140":"cues/6a46194dc140.mp3","7d2e6fd39334":"cues/7d2e6fd39334.mp3","9fc625238053":"cues/9fc625238053.mp3","157553eb1f0a":"cues/157553eb1f0a.mp3","b24849f6b5c1":"cues/b24849f6b5c1.mp3","1dcd4c7b3ba4":"cues/1dcd4c7b3ba4.mp3","de5724ef8274":"cues/de5724ef8274.mp3","ed2dc9550824":"cues/ed2dc9550824.mp3","352de7be17b1":"cues/352de7be17b1.mp3","67f61c5f0f6a":"cues/67f61c5f0f6a.mp3","5c2bc309c173":"cues/5c2bc309c173.mp3","70a601702fe0":"cues/70a601702fe0.mp3","7298ffbabe0c":"cues/7298ffbabe0c.mp3","efcec954b95c":"cues/efcec954b95c.mp3","f8900180c624":"cues/f8900180c624.mp3","34e44bb82e47":"cues/34e44bb82e47.mp3","178a40ab03c5":"cues/178a40ab03c5.mp3","644b93aa3cc2":"cues/644b93aa3cc2.mp3","3229dbf3b4d2":"cues/3229dbf3b4d2.mp3","9ca0e2640321":"cues/9ca0e2640321.mp3","d49af986e3a1":"cues/d49af986e3a1.mp3","209880c6c253":"cues/209880c6c253.mp3","741050f3698d":"cues/741050f3698d.mp3","b68e97794649":"cues/b68e97794649.mp3","8a0d641e9b22":"cues/8a0d641e9b22.mp3","a556306a720a":"cues/a556306a720a.mp3","6ac6a2c497e0":"cues/6ac6a2c497e0.mp3","ce88f83b21c7":"cues/ce88f83b21c7.mp3","f366fc50a927":"cues/f366fc50a927.mp3","f9352979c0c5":"cues/f9352979c0c5.mp3","34890f41b3ab":"cues/34890f41b3ab.mp3","492e0813b497":"cues/492e0813b497.mp3","7bc6d815d893":"cues/7bc6d815d893.mp3","72556d5346b6":"cues/72556d5346b6.mp3","c5f761c85f6d":"cues/c5f761c85f6d.mp3","fee32ba205c6":"cues/fee32ba205c6.mp3","da63daccd22f":"cues/da63daccd22f.mp3","cdd06ce83c0d":"cues/cdd06ce83c0d.mp3","cb3eb08174df":"cues/cb3eb08174df.mp3","217e3e9f49cc":"cues/217e3e9f49cc.mp3","c1fe95354bd0":"cues/c1fe95354bd0.mp3","3a5243b6441d":"cues/3a5243b6441d.mp3","608bdfde7a6e":"cues/608bdfde7a6e.mp3","59731a9904c7":"cues/59731a9904c7.mp3","8f2c4d9ca075":"cues/8f2c4d9ca075.mp3","df36f0d92002":"cues/df36f0d92002.mp3","4e7a79a52ef7":"cues/4e7a79a52ef7.mp3","dc2acbe3d401":"cues/dc2acbe3d401.mp3","9b91a61d340b":"cues/9b91a61d340b.mp3","65522ff910a3":"cues/65522ff910a3.mp3","63f4ea5930dc":"cues/63f4ea5930dc.mp3","e2282c570c9f":"cues/e2282c570c9f.mp3","c8132ff44376":"cues/c8132ff44376.mp3","0cf7a8f963fd":"cues/0cf7a8f963fd.mp3","aa7bebd9eb46":"cues/aa7bebd9eb46.mp3","afbc084cf0d1":"cues/afbc084cf0d1.mp3","basic-0-0":"cues/basic-0-0.mp3","basic-0-1":"cues/basic-0-1.mp3","basic-0-2":"cues/basic-0-2.mp3","basic-0-3":"cues/basic-0-3.mp3","basic-0-4":"cues/basic-0-4.mp3","basic-1-0":"cues/basic-1-0.mp3","basic-1-1":"cues/basic-1-1.mp3","basic-1-2":"cues/basic-1-2.mp3","basic-1-3":"cues/basic-1-3.mp3","basic-1-4":"cues/basic-1-4.mp3","vir-0-0":"cues/vir-0-0.mp3","vir-0-1":"cues/vir-0-1.mp3","vir-0-2":"cues/vir-0-2.mp3","vir-0-3":"cues/vir-0-3.mp3","vir-0-4":"cues/vir-0-4.mp3","vir-1-0":"cues/vir-1-0.mp3","vir-1-1":"cues/vir-1-1.mp3","vir-1-2":"cues/vir-1-2.mp3","vir-1-3":"cues/vir-1-3.mp3","vir-1-4":"cues/vir-1-4.mp3","lat-0-0":"cues/lat-0-0.mp3","lat-0-1":"cues/lat-0-1.mp3","lat-0-2":"cues/lat-0-2.mp3","lat-0-3":"cues/lat-0-3.mp3","lat-0-4":"cues/lat-0-4.mp3","lat-1-0":"cues/lat-1-0.mp3","lat-1-1":"cues/lat-1-1.mp3","lat-1-2":"cues/lat-1-2.mp3","lat-1-3":"cues/lat-1-3.mp3","lat-1-4":"cues/lat-1-4.mp3","open-0-0":"cues/open-0-0.mp3","open-0-1":"cues/open-0-1.mp3","open-0-2":"cues/open-0-2.mp3","open-0-3":"cues/open-0-3.mp3","open-0-4":"cues/open-0-4.mp3","open-1-0":"cues/open-1-0.mp3","open-1-1":"cues/open-1-1.mp3","open-1-2":"cues/open-1-2.mp3","open-1-3":"cues/open-1-3.mp3","open-1-4":"cues/open-1-4.mp3","alt-0-0":"cues/alt-0-0.mp3","alt-0-1":"cues/alt-0-1.mp3","alt-0-2":"cues/alt-0-2.mp3","alt-0-3":"cues/alt-0-3.mp3","alt-0-4":"cues/alt-0-4.mp3","alt-1-0":"cues/alt-1-0.mp3","alt-1-1":"cues/alt-1-1.mp3","alt-1-2":"cues/alt-1-2.mp3","alt-1-3":"cues/alt-1-3.mp3","alt-1-4":"cues/alt-1-4.mp3","wave-0-0":"cues/wave-0-0.mp3","wave-0-1":"cues/wave-0-1.mp3","wave-0-2":"cues/wave-0-2.mp3","wave-0-3":"cues/wave-0-3.mp3","wave-0-4":"cues/wave-0-4.mp3","wave-1-0":"cues/wave-1-0.mp3","wave-1-1":"cues/wave-1-1.mp3","wave-1-2":"cues/wave-1-2.mp3","wave-1-3":"cues/wave-1-3.mp3","wave-1-4":"cues/wave-1-4.mp3","orbit-0-0":"cues/orbit-0-0.mp3","orbit-0-1":"cues/orbit-0-1.mp3","orbit-0-2":"cues/orbit-0-2.mp3","orbit-0-3":"cues/orbit-0-3.mp3","orbit-0-4":"cues/orbit-0-4.mp3","orbit-1-0":"cues/orbit-1-0.mp3","orbit-1-1":"cues/orbit-1-1.mp3","orbit-1-2":"cues/orbit-1-2.mp3","orbit-1-3":"cues/orbit-1-3.mp3","orbit-1-4":"cues/orbit-1-4.mp3","travel-0-0":"cues/travel-0-0.mp3","travel-0-1":"cues/travel-0-1.mp3","travel-0-2":"cues/travel-0-2.mp3","travel-0-3":"cues/travel-0-3.mp3","travel-0-4":"cues/travel-0-4.mp3","travel-1-0":"cues/travel-1-0.mp3","travel-1-1":"cues/travel-1-1.mp3","travel-1-2":"cues/travel-1-2.mp3","travel-1-3":"cues/travel-1-3.mp3","travel-1-4":"cues/travel-1-4.mp3","yo-0-0":"cues/yo-0-0.mp3","yo-0-1":"cues/yo-0-1.mp3","yo-0-2":"cues/yo-0-2.mp3","yo-0-3":"cues/yo-0-3.mp3","yo-0-4":"cues/yo-0-4.mp3","yo-1-0":"cues/yo-1-0.mp3","yo-1-1":"cues/yo-1-1.mp3","yo-1-2":"cues/yo-1-2.mp3","yo-1-3":"cues/yo-1-3.mp3","yo-1-4":"cues/yo-1-4.mp3","bonus-0-0":"cues/bonus-0-0.mp3","bonus-0-1":"cues/bonus-0-1.mp3","bonus-0-2":"cues/bonus-0-2.mp3","bonus-0-3":"cues/bonus-0-3.mp3","bonus-0-4":"cues/bonus-0-4.mp3","bonus-1-0":"cues/bonus-1-0.mp3","bonus-1-1":"cues/bonus-1-1.mp3","bonus-1-2":"cues/bonus-1-2.mp3","bonus-1-3":"cues/bonus-1-3.mp3","bonus-1-4":"cues/bonus-1-4.mp3","choice-0-0":"cues/choice-0-0.mp3","choice-0-1":"cues/choice-0-1.mp3","choice-0-2":"cues/choice-0-2.mp3","choice-0-3":"cues/choice-0-3.mp3","choice-0-4":"cues/choice-0-4.mp3","choice-0-5":"cues/choice-0-5.mp3","choice-0-6":"cues/choice-0-6.mp3","choice-1-0":"cues/choice-1-0.mp3","choice-1-1":"cues/choice-1-1.mp3","choice-1-2":"cues/choice-1-2.mp3","choice-1-3":"cues/choice-1-3.mp3","choice-1-4":"cues/choice-1-4.mp3","choice-1-5":"cues/choice-1-5.mp3","choice-1-6":"cues/choice-1-6.mp3","move-0-0":"cues/move-0-0.mp3","move-0-1":"cues/move-0-1.mp3","move-0-2":"cues/move-0-2.mp3","move-0-3":"cues/move-0-3.mp3","move-0-4":"cues/move-0-4.mp3","move-0-5":"cues/move-0-5.mp3","move-0-6":"cues/move-0-6.mp3","move-1-0":"cues/move-1-0.mp3","move-1-1":"cues/move-1-1.mp3","move-1-2":"cues/move-1-2.mp3","move-1-3":"cues/move-1-3.mp3","move-1-4":"cues/move-1-4.mp3","move-1-5":"cues/move-1-5.mp3","move-1-6":"cues/move-1-6.mp3","call-0-0":"cues/call-0-0.mp3","call-0-1":"cues/call-0-1.mp3","call-0-2":"cues/call-0-2.mp3","call-0-3":"cues/call-0-3.mp3","call-0-4":"cues/call-0-4.mp3","call-0-5":"cues/call-0-5.mp3","call-0-6":"cues/call-0-6.mp3","call-0-7":"cues/call-0-7.mp3","call-0-8":"cues/call-0-8.mp3","call-0-9":"cues/call-0-9.mp3","call-1-0":"cues/call-1-0.mp3","call-1-1":"cues/call-1-1.mp3","call-1-2":"cues/call-1-2.mp3","call-1-3":"cues/call-1-3.mp3","call-1-4":"cues/call-1-4.mp3","call-1-5":"cues/call-1-5.mp3","call-1-6":"cues/call-1-6.mp3","call-1-7":"cues/call-1-7.mp3","call-1-8":"cues/call-1-8.mp3","call-1-9":"cues/call-1-9.mp3","word-0-0":"cues/word-0-0.mp3","word-0-1":"cues/word-0-1.mp3","word-0-2":"cues/word-0-2.mp3","word-0-3":"cues/word-0-3.mp3","word-0-4":"cues/word-0-4.mp3","word-0-5":"cues/word-0-5.mp3","alias-0-0":"cues/alias-0-0.mp3","alias-0-1":"cues/alias-0-1.mp3","word-1-0":"cues/word-1-0.mp3","word-1-1":"cues/word-1-1.mp3","word-1-2":"cues/word-1-2.mp3","word-1-3":"cues/word-1-3.mp3","word-1-4":"cues/word-1-4.mp3","word-1-5":"cues/word-1-5.mp3","word-2-0":"cues/word-2-0.mp3","word-2-1":"cues/word-2-1.mp3","word-2-2":"cues/word-2-2.mp3","word-2-3":"cues/word-2-3.mp3","word-2-4":"cues/word-2-4.mp3","word-2-5":"cues/word-2-5.mp3","alias-2-0":"cues/alias-2-0.mp3","word-3-0":"cues/word-3-0.mp3","word-3-1":"cues/word-3-1.mp3","word-3-2":"cues/word-3-2.mp3","word-3-3":"cues/word-3-3.mp3","word-3-4":"cues/word-3-4.mp3","word-3-5":"cues/word-3-5.mp3","word-4-0":"cues/word-4-0.mp3","word-4-1":"cues/word-4-1.mp3","word-4-2":"cues/word-4-2.mp3","word-4-3":"cues/word-4-3.mp3","word-4-4":"cues/word-4-4.mp3","word-4-5":"cues/word-4-5.mp3","alias-4-0":"cues/alias-4-0.mp3","alias-4-1":"cues/alias-4-1.mp3","word-5-0":"cues/word-5-0.mp3","word-5-1":"cues/word-5-1.mp3","word-5-2":"cues/word-5-2.mp3","word-5-3":"cues/word-5-3.mp3","word-5-4":"cues/word-5-4.mp3","word-5-5":"cues/word-5-5.mp3","word-6-0":"cues/word-6-0.mp3","word-6-1":"cues/word-6-1.mp3","word-6-2":"cues/word-6-2.mp3","word-6-3":"cues/word-6-3.mp3","word-6-4":"cues/word-6-4.mp3","word-6-5":"cues/word-6-5.mp3","word-7-0":"cues/word-7-0.mp3","word-7-1":"cues/word-7-1.mp3","word-7-2":"cues/word-7-2.mp3","word-7-3":"cues/word-7-3.mp3","word-7-4":"cues/word-7-4.mp3","word-7-5":"cues/word-7-5.mp3","alias-7-0":"cues/alias-7-0.mp3","word-8-0":"cues/word-8-0.mp3","word-8-1":"cues/word-8-1.mp3","word-8-2":"cues/word-8-2.mp3","word-8-3":"cues/word-8-3.mp3","word-8-4":"cues/word-8-4.mp3","word-8-5":"cues/word-8-5.mp3","alias-8-0":"cues/alias-8-0.mp3","word-9-0":"cues/word-9-0.mp3","word-9-1":"cues/word-9-1.mp3","word-9-2":"cues/word-9-2.mp3","word-9-3":"cues/word-9-3.mp3","word-9-4":"cues/word-9-4.mp3","word-9-5":"cues/word-9-5.mp3","drill-0-0":"cues/drill-0-0.mp3","drill-0-1":"cues/drill-0-1.mp3","drill-0-2":"cues/drill-0-2.mp3","drill-1-0":"cues/drill-1-0.mp3","drill-1-1":"cues/drill-1-1.mp3","drill-1-2":"cues/drill-1-2.mp3","drill-2-0":"cues/drill-2-0.mp3","drill-2-1":"cues/drill-2-1.mp3","drill-2-2":"cues/drill-2-2.mp3","drill-3-0":"cues/drill-3-0.mp3","drill-3-1":"cues/drill-3-1.mp3","drill-3-2":"cues/drill-3-2.mp3","drill-4-0":"cues/drill-4-0.mp3","drill-4-1":"cues/drill-4-1.mp3","drill-4-2":"cues/drill-4-2.mp3","drill-5-0":"cues/drill-5-0.mp3","drill-5-1":"cues/drill-5-1.mp3","drill-5-2":"cues/drill-5-2.mp3","drill-6-0":"cues/drill-6-0.mp3","drill-6-1":"cues/drill-6-1.mp3","drill-6-2":"cues/drill-6-2.mp3","drill-7-0":"cues/drill-7-0.mp3","drill-7-1":"cues/drill-7-1.mp3","drill-7-2":"cues/drill-7-2.mp3","drill-8-0":"cues/drill-8-0.mp3","drill-8-1":"cues/drill-8-1.mp3","drill-8-2":"cues/drill-8-2.mp3","drill-9-0":"cues/drill-9-0.mp3","drill-9-1":"cues/drill-9-1.mp3","drill-9-2":"cues/drill-9-2.mp3","nameBasic":"cues/nameBasic.wav","n11":"cues/n11.mp3","intro11":"cues/intro11.mp3","step11-0":"cues/step11-0.mp3","step11-1":"cues/step11-1.mp3","step11-2":"cues/step11-2.mp3","step11-3":"cues/step11-3.mp3","step11-4":"cues/step11-4.mp3","step11-5":"cues/step11-5.mp3","n12":"cues/n12.mp3","intro12":"cues/intro12.mp3","step12-0":"cues/step12-0.mp3","step12-1":"cues/step12-1.mp3","step12-2":"cues/step12-2.mp3","step12-3":"cues/step12-3.mp3","step12-4":"cues/step12-4.mp3","step12-5":"cues/step12-5.mp3","n13":"cues/n13.mp3","intro13":"cues/intro13.mp3","step13-0":"cues/step13-0.mp3","step13-1":"cues/step13-1.mp3","step13-2":"cues/step13-2.mp3","step13-3":"cues/step13-3.mp3","step13-4":"cues/step13-4.mp3","step13-5":"cues/step13-5.mp3","n14":"cues/n14.mp3","intro14":"cues/intro14.mp3","step14-0":"cues/step14-0.mp3","step14-1":"cues/step14-1.mp3","step14-2":"cues/step14-2.mp3","step14-3":"cues/step14-3.mp3","step14-4":"cues/step14-4.mp3","step14-5":"cues/step14-5.mp3","n15":"cues/n15.mp3","intro15":"cues/intro15.mp3","step15-0":"cues/step15-0.mp3","step15-1":"cues/step15-1.mp3","step15-2":"cues/step15-2.mp3","step15-3":"cues/step15-3.mp3","step15-4":"cues/step15-4.mp3","step15-5":"cues/step15-5.mp3","step15-6":"cues/step15-6.mp3","step15-7":"cues/step15-7.mp3","step15-8":"cues/step15-8.mp3","step15-9":"cues/step15-9.mp3","step15-10":"cues/step15-10.mp3","step15-11":"cues/step15-11.mp3","n16":"cues/n16.mp3","intro16":"cues/intro16.mp3","step16-0":"cues/step16-0.mp3","step16-1":"cues/step16-1.mp3","step16-2":"cues/step16-2.mp3","step16-3":"cues/step16-3.mp3","step16-4":"cues/step16-4.mp3","step16-5":"cues/step16-5.mp3","n17":"cues/n17.mp3","intro17":"cues/intro17.mp3","step17-0":"cues/step17-0.mp3","step17-1":"cues/step17-1.mp3","step17-2":"cues/step17-2.mp3","step17-3":"cues/step17-3.mp3","step17-4":"cues/step17-4.mp3","step17-5":"cues/step17-5.mp3","n18":"cues/n18.mp3","intro18":"cues/intro18.mp3","step18-0":"cues/step18-0.mp3","step18-1":"cues/step18-1.mp3","step18-2":"cues/step18-2.mp3","step18-3":"cues/step18-3.mp3","step18-4":"cues/step18-4.mp3","step18-5":"cues/step18-5.mp3","step18-6":"cues/step18-6.mp3","step18-7":"cues/step18-7.mp3","step18-8":"cues/step18-8.mp3","step18-9":"cues/step18-9.mp3","step18-10":"cues/step18-10.mp3","step18-11":"cues/step18-11.mp3","elastic-0-0":"cues/elastic-0-0.mp3","elastic-0-1":"cues/elastic-0-1.mp3","elastic-0-2":"cues/elastic-0-2.mp3","elastic-0-3":"cues/elastic-0-3.mp3","elastic-0-4":"cues/elastic-0-4.mp3","elastic-1-0":"cues/elastic-1-0.mp3","elastic-1-1":"cues/elastic-1-1.mp3","elastic-1-2":"cues/elastic-1-2.mp3","elastic-1-3":"cues/elastic-1-3.mp3","elastic-1-4":"cues/elastic-1-4.mp3","balanco-0-0":"cues/balanco-0-0.mp3","balanco-0-1":"cues/balanco-0-1.mp3","balanco-0-2":"cues/balanco-0-2.mp3","balanco-0-3":"cues/balanco-0-3.mp3","balanco-0-4":"cues/balanco-0-4.mp3","balanco-1-0":"cues/balanco-1-0.mp3","balanco-1-1":"cues/balanco-1-1.mp3","balanco-1-2":"cues/balanco-1-2.mp3","balanco-1-3":"cues/balanco-1-3.mp3","balanco-1-4":"cues/balanco-1-4.mp3","viralat-0-0":"cues/viralat-0-0.mp3","viralat-0-1":"cues/viralat-0-1.mp3","viralat-0-2":"cues/viralat-0-2.mp3","viralat-0-3":"cues/viralat-0-3.mp3","viralat-0-4":"cues/viralat-0-4.mp3","viralat-1-0":"cues/viralat-1-0.mp3","viralat-1-1":"cues/viralat-1-1.mp3","viralat-1-2":"cues/viralat-1-2.mp3","viralat-1-3":"cues/viralat-1-3.mp3","viralat-1-4":"cues/viralat-1-4.mp3","leaderturn-0-0":"cues/leaderturn-0-0.mp3","leaderturn-0-1":"cues/leaderturn-0-1.mp3","leaderturn-0-2":"cues/leaderturn-0-2.mp3","leaderturn-0-3":"cues/leaderturn-0-3.mp3","leaderturn-0-4":"cues/leaderturn-0-4.mp3","leaderturn-1-0":"cues/leaderturn-1-0.mp3","leaderturn-1-1":"cues/leaderturn-1-1.mp3","leaderturn-1-2":"cues/leaderturn-1-2.mp3","leaderturn-1-3":"cues/leaderturn-1-3.mp3","leaderturn-1-4":"cues/leaderturn-1-4.mp3","pairturn-0-0":"cues/pairturn-0-0.mp3","pairturn-0-1":"cues/pairturn-0-1.mp3","pairturn-0-2":"cues/pairturn-0-2.mp3","pairturn-0-3":"cues/pairturn-0-3.mp3","pairturn-0-4":"cues/pairturn-0-4.mp3","pairturn-0-5":"cues/pairturn-0-5.mp3","pairturn-0-6":"cues/pairturn-0-6.mp3","pairturn-1-0":"cues/pairturn-1-0.mp3","pairturn-1-1":"cues/pairturn-1-1.mp3","pairturn-1-2":"cues/pairturn-1-2.mp3","pairturn-1-3":"cues/pairturn-1-3.mp3","pairturn-1-4":"cues/pairturn-1-4.mp3","pairturn-1-5":"cues/pairturn-1-5.mp3","pairturn-1-6":"cues/pairturn-1-6.mp3","bonusleft-0-0":"cues/bonusleft-0-0.mp3","bonusleft-0-1":"cues/bonusleft-0-1.mp3","bonusleft-0-2":"cues/bonusleft-0-2.mp3","bonusleft-0-3":"cues/bonusleft-0-3.mp3","bonusleft-0-4":"cues/bonusleft-0-4.mp3","bonusleft-1-0":"cues/bonusleft-1-0.mp3","bonusleft-1-1":"cues/bonusleft-1-1.mp3","bonusleft-1-2":"cues/bonusleft-1-2.mp3","bonusleft-1-3":"cues/bonusleft-1-3.mp3","bonusleft-1-4":"cues/bonusleft-1-4.mp3","piao-0-0":"cues/piao-0-0.mp3","piao-0-1":"cues/piao-0-1.mp3","piao-0-2":"cues/piao-0-2.mp3","piao-0-3":"cues/piao-0-3.mp3","piao-0-4":"cues/piao-0-4.mp3","piao-1-0":"cues/piao-1-0.mp3","piao-1-1":"cues/piao-1-1.mp3","piao-1-2":"cues/piao-1-2.mp3","piao-1-3":"cues/piao-1-3.mp3","piao-1-4":"cues/piao-1-4.mp3","transition-0-0":"cues/transition-0-0.mp3","transition-0-1":"cues/transition-0-1.mp3","transition-0-2":"cues/transition-0-2.mp3","transition-0-3":"cues/transition-0-3.mp3","transition-0-4":"cues/transition-0-4.mp3","transition-0-5":"cues/transition-0-5.mp3","transition-0-6":"cues/transition-0-6.mp3","transition-1-0":"cues/transition-1-0.mp3","transition-1-1":"cues/transition-1-1.mp3","transition-1-2":"cues/transition-1-2.mp3","transition-1-3":"cues/transition-1-3.mp3","transition-1-4":"cues/transition-1-4.mp3","transition-1-5":"cues/transition-1-5.mp3","transition-1-6":"cues/transition-1-6.mp3","word-10-0":"cues/word-10-0.mp3","word-10-1":"cues/word-10-1.mp3","word-10-2":"cues/word-10-2.mp3","word-10-3":"cues/word-10-3.mp3","word-10-4":"cues/word-10-4.mp3","word-10-5":"cues/word-10-5.mp3","drill-10-0":"cues/drill-10-0.mp3","drill-10-1":"cues/drill-10-1.mp3","drill-10-2":"cues/drill-10-2.mp3","word-11-0":"cues/word-11-0.mp3","word-11-1":"cues/word-11-1.mp3","word-11-2":"cues/word-11-2.mp3","word-11-3":"cues/word-11-3.mp3","word-11-4":"cues/word-11-4.mp3","word-11-5":"cues/word-11-5.mp3","alias-11-0":"cues/alias-11-0.mp3","drill-11-0":"cues/drill-11-0.mp3","drill-11-1":"cues/drill-11-1.mp3","drill-11-2":"cues/drill-11-2.mp3","word-12-0":"cues/word-12-0.mp3","word-12-1":"cues/word-12-1.mp3","word-12-2":"cues/word-12-2.mp3","word-12-3":"cues/word-12-3.mp3","word-12-4":"cues/word-12-4.mp3","word-12-5":"cues/word-12-5.mp3","drill-12-0":"cues/drill-12-0.mp3","drill-12-1":"cues/drill-12-1.mp3","drill-12-2":"cues/drill-12-2.mp3","word-13-0":"cues/word-13-0.mp3","word-13-1":"cues/word-13-1.mp3","word-13-2":"cues/word-13-2.mp3","word-13-3":"cues/word-13-3.mp3","word-13-4":"cues/word-13-4.mp3","word-13-5":"cues/word-13-5.mp3","drill-13-0":"cues/drill-13-0.mp3","drill-13-1":"cues/drill-13-1.mp3","drill-13-2":"cues/drill-13-2.mp3","word-14-0":"cues/word-14-0.mp3","word-14-1":"cues/word-14-1.mp3","word-14-2":"cues/word-14-2.mp3","word-14-3":"cues/word-14-3.mp3","word-14-4":"cues/word-14-4.mp3","word-14-5":"cues/word-14-5.mp3","drill-14-0":"cues/drill-14-0.mp3","drill-14-1":"cues/drill-14-1.mp3","drill-14-2":"cues/drill-14-2.mp3","word-15-0":"cues/word-15-0.mp3","word-15-1":"cues/word-15-1.mp3","word-15-2":"cues/word-15-2.mp3","word-15-3":"cues/word-15-3.mp3","word-15-4":"cues/word-15-4.mp3","word-15-5":"cues/word-15-5.mp3","drill-15-0":"cues/drill-15-0.mp3","drill-15-1":"cues/drill-15-1.mp3","drill-15-2":"cues/drill-15-2.mp3","word-16-0":"cues/word-16-0.mp3","word-16-1":"cues/word-16-1.mp3","word-16-2":"cues/word-16-2.mp3","word-16-3":"cues/word-16-3.mp3","word-16-4":"cues/word-16-4.mp3","word-16-5":"cues/word-16-5.mp3","drill-16-0":"cues/drill-16-0.mp3","drill-16-1":"cues/drill-16-1.mp3","drill-16-2":"cues/drill-16-2.mp3","word-17-0":"cues/word-17-0.mp3","word-17-1":"cues/word-17-1.mp3","word-17-2":"cues/word-17-2.mp3","word-17-3":"cues/word-17-3.mp3","word-17-4":"cues/word-17-4.mp3","word-17-5":"cues/word-17-5.mp3","drill-17-0":"cues/drill-17-0.mp3","drill-17-1":"cues/drill-17-1.mp3","drill-17-2":"cues/drill-17-2.mp3","joins-0-home":"cues/joins-0-home.mp3","joins-1-home":"cues/joins-1-home.mp3","joins-0-lanes":"cues/joins-0-lanes.mp3","joins-1-lanes":"cues/joins-1-lanes.mp3","joins-0-listen":"cues/joins-0-listen.mp3","joins-1-listen":"cues/joins-1-listen.mp3","joins-0-reset":"cues/joins-0-reset.mp3","joins-1-reset":"cues/joins-1-reset.mp3","joins-0-face":"cues/joins-0-face.mp3","joins-1-face":"cues/joins-1-face.mp3","joins-0-again":"cues/joins-0-again.mp3","joins-1-again":"cues/joins-1-again.mp3","joins-0-back":"cues/joins-0-back.mp3","joins-1-back":"cues/joins-1-back.mp3","joins-0-along":"cues/joins-0-along.mp3","joins-1-along":"cues/joins-1-along.mp3","joins-0-turn":"cues/joins-0-turn.mp3","joins-1-turn":"cues/joins-1-turn.mp3"};
let unit=0,part=0,idx=0,scene,view='both',raf2=0,cueBus=null,version=0,state='idle',frac=1,pausedMode='',buttons=[],total=6,latest=0;
const unitNow=()=>course[unit],activeBlock=()=>course[unit].blocks[part],timing=i=>mod(i+scene.offset,6);
const heading=a=>Math.round(mod(a,360))%360+'°';
const stepLabel=i=>counts[timing(i)].replace('&','and');
const angleLabel=a=>['↑','↗','→','↘','↓','↙','←','↖'][mod(Math.round(a/45),8)]+' '+heading(a);
const timeAt=i=>4*Math.floor(i/6)+noteStarts[i%6];
const lengthAt=i=>i%3===0?1:.5;
const decoded={},logsKey='practice.v2';
let book={rounds:[],notes:Array(course.length+1).fill(''),checks:Array(course.length+1).fill(false),lesson:2,...cleanSkill(null)};
function cleanLog(x){
 if(!x||!Array.isArray(x.notes)||!Array.isArray(x.checks)||![10,18,course.length+1].includes(x.notes.length)||x.checks.length!==x.notes.length||!x.notes.every(v=>typeof v==='string')||!x.checks.every(v=>typeof v==='boolean'))return null;
 return {...cleanSkill(x),rounds:validRounds(x.rounds),notes:Array.from({length:course.length+1},(_,i)=>(x.notes[i]||'').slice(0,6000)),checks:Array.from({length:course.length+1},(_,i)=>x.checks[i]===true),lesson:Number.isInteger(x.lesson)&&x.lesson>=2&&x.lesson<=course.length+1?x.lesson:2}
}
try{book=cleanLog(JSON.parse(localStorage.getItem(profileKey+logsKey)))||book}catch{}
function refreshRepertoire(){
 let saved;
 try{saved=cleanLog(JSON.parse(localStorage.getItem(profileKey+logsKey)))}catch{return}
 if(!saved||saved.checks.every((v,i)=>v===book.checks[i]))return;
 book.checks=saved.checks;
 $('basicInMix').checked=book.checks[0];
 $('passbox').checked=book.checks[unit+1];
 if(page==='music')$('saveMove').checked=book.checks[rhythmRoom.number()-1];
 if(page==='plan'){practicePlan();renderPath()}
 if(page==='log'){
   $('ledger').querySelectorAll('input[type=checkbox]').forEach((box,i)=>box.checked=book.checks[practiceOrder[i]-1]);
   set('statusCount',book.checks.filter(Boolean).length+' of '+book.checks.length+' lessons · '+book.skills.filter(Boolean).length+' of '+book.skills.length+' drills');
 }
}
window.addEventListener('pageshow',e=>{if(e.persisted)refreshRepertoire()});
window.addEventListener('storage',e=>{if(e.key===profileKey+logsKey)refreshRepertoire()});
function saveBook(){
 try{localStorage.setItem(profileKey+logsKey,JSON.stringify(book));set('saveText','Saved in this browser. Save a copy to carry your notes to another browser or a future lesson file.')}
 catch{set('saveText','Local storage is unavailable. Save a copy before closing the lesson.')}
 set('statusCount',book.checks.filter(Boolean).length+' of '+book.checks.length+' lessons · '+book.skills.filter(Boolean).length+' of '+book.skills.length+' drills')
}
const links={
'body':['Body coordination','https://brazilianzoukfreiburg.com/en/blog/kopfbewegungen-im-brazilian-zouk'],
'ioio':['AmoZouk dictionary','https://amozouk.com/zouk-move-dictionary']
};
function references(){
 $('citations').replaceChildren();
 for(let name of unitNow().refs){
   let type=['communicating-intention','compass-step','lines','stepping'].includes(name)?'concepts':'moves';
   let [title,url]=links[name]||[name.replaceAll('-',' '),'https://bathzouk.co.uk/library/fundamentals/'+type+'/'+name+'/'];
   let item=el('a',title[0].toUpperCase()+title.slice(1));item.href=url;item.target='_blank';item.rel='noopener';$('citations').append(item)
 }
}
function refreshBoard(){
 if(page!=='studio'||!scene)return;
 let from=activeBlock(),row=from.steps[idx-1],start=idx===0,step=timing(idx-1),lead=!start&&row[0].startsWith('!');
 let moving=state==='dance'||state==='intro';
 const t=safe.matches&&(state==='dance'||state==='coach'||state==='line')?1:frac;
 let pair=renderFloor(scene,view,idx,t,moving);if(!pair)return;
 const pivot=!start&&scene.frames[idx].some(a=>a.pivot);
 const moment=start?'Pick a count':t<.01?'Start':t>=1?'Finish':pivot?(t<.445?'Approach':t<=.47?'Before pivot':'Turning'):(lead&&t<.76?'Invitation':t<.76?'Moving':'Receiving');
 $('scrub').value=start?0:Math.round(100*t);$('scrub').disabled=start;
 $('scrub').setAttribute('aria-valuetext',moment+' · '+$('scrub').value+'%');
 set('moment',moment);$('moment').classList.toggle('accent',moment==='Before pivot'||moment==='Invitation');
 let label=start?'Starting position':(lead?'◆ Lead cue':'Transfer')+'   '+idx+' / '+total;
 set('position',label);$('position').classList.toggle('me',lead);
 set('pulse',start?'Ready':(total>6?'Bar '+Math.ceil(idx/6)+'  ·  ':'')+'Count '+stepLabel(idx-1)+'  ·  '+labels[step]);
 set('beatTitle',start?unitNow().english:row[0].replace('!',''));
 set('instructions',showTip||(start?from.opening:row[3]));
 let desc=[];
 pair.forEach((p,i)=>{
   let prefix=i?'their':'my';
   let loaded=p.support?'R':'L';
   set(prefix+'Foot',scene.frames[idx][i].support?'R':'L');
   $(prefix+'Foot').title=start?'Initial weight':'Foot taking this step';
   set(prefix+'Line',start?(i?'Partner':'You')+' · '+full(loaded).toLowerCase()+' loaded':row[1+i]);
   set(prefix+'Angle',(i?'Partner':'You')+'  '+angleLabel(p.chest)+'  ·  '+(start||t===1?(p.support?'L':'R')+' free':loaded+' loaded'));
   desc.push((i?'Partner':'Lead')+' on '+full(loaded)+' foot. Chest '+heading(p.chest)+'.');
 });
 $('map').setAttribute('aria-label',desc.join(' '));
 set('keytext',view==='body'?'Long arrow = chest · Short = feet':view==='floor'?'Filled shoe = weight · Ring = pivot':'Filled = weight · Arrow = chest');
 $('backOne').disabled=idx===0;$('forwardOne').disabled=idx===total&&frac>=1;
 set('forwardOne',idx&&frac<1&&state==='idle'&&!manualRunning?'Finish ›':'Step ›');
 buttons.forEach((x,i)=>{
   if(i+1===idx){x.setAttribute('aria-current','step');x.style.setProperty('--progress',frac*100+'%')}
   else{x.removeAttribute('aria-current');x.style.removeProperty('--progress')}
 });
 if(!moving)set('modeTip',idx&&frac<1&&state==='idle'&&!manualRunning?'Drag to inspect or choose Finish':idx<total?'Next · '+from.steps[idx][0].replace('!',''):'End of phrase · reset before repeating');
}
function setMode(m){
 state=m;set('coach',m==='coach'?'Ⅱ Pause':pausedMode==='coach'?'▶ Continue':'▶ Walk through');
 set('dance',m==='dance'||m==='intro'?'■ Stop':'♫ Dance');
 set('hearThis',m==='line'?'Stop cue':'Hear cue');
 $('rhythm').disabled=$('pace').disabled=['dance','intro'].includes(m);
}
function stopStudio(clear=true){
 manualRunning=false;++version;cancelAnimationFrame(raf2);if(cueBus){cueBus.disconnect();cueBus=null}
 if(clear){
    pausedMode='';showTip='';
    set('leadTip','Select a moment to see it on the floor.');
    for(let x of $('landmarks').children)x.removeAttribute('aria-pressed')
 }
 if(clear)set('announce','');
 setMode('idle')
}
let manualRunning=false;
function manual(i,animateIt=true,dest=1){
 stopClip()
 const initial=i===idx&&frac<dest?frac:0;
 stopStudio();idx=Math.max(0,Math.min(total,i));frac=dest;
 if(!idx||safe.matches||!animateIt){refreshBoard();return}
 let then=performance.now(),epoch=version;
 function paint(now){
   if(epoch!==version||page!=='studio')return;
   const progress=clamp((now-then)/Math.max(480,(dest-initial)*1050));
   manualRunning=progress<1;frac=manualRunning?blend(initial,dest,progress):dest;
   refreshBoard();if(manualRunning)raf2=requestAnimationFrame(paint)
 }
 paint(then)
}
function oneMore(){manual(frac<1&&idx&&!manualRunning&&state==='idle'?idx:idx+1)}
$('scrub').oninput=()=>{let val=+$('scrub').value;stopStudio();frac=val/100;refreshBoard()};
$('enlarge').onclick=()=>{
 const bigger=$('map').closest('.mat').classList.toggle('large');
 $('enlarge').setAttribute('aria-pressed',bigger);
 const title=bigger?'Shrink diagram':'Enlarge diagram';
 $('enlarge').setAttribute('aria-label',title);$('enlarge').title=title;
 set('enlarge',bigger?'⤡':'⤢');refreshBoard()
};
function pickBeat(n,portion=1){
 const b=activeBlock();buttons=[];$('beats').replaceChildren();
 let lineRow;
 b.steps.forEach((s,i)=>{
   if(i%6===0){lineRow=el('div',undefined,'beatrow');$('beats').append(lineRow)}
   const x=el('button');let j=timing(i),lead=s[0].startsWith('!');
   if(lead)x.append(el('i','◆'));x.append(el('b',counts[j]),el('em',j%2?'R / L':'L / R'));
   x.setAttribute('aria-label','Transfer '+(i+1)+', '+stepLabel(i)+', '+s[0].replace('!',''));
   x.onclick=()=>manual(i+1);buttons.push(x);lineRow.append(x)
 });
 manual(n,false,portion)
}
function selectBlock(i,keep=false){
 stopStudio();part=i;scene=mapSteps(activeBlock().key);total=activeBlock().steps.length;
 if(keep){
    // Both paths must share the same camera so travel is visible at the same scale.
    scene.scope=[...scene.frames,...mapSteps(unitNow().blocks[1-i].key).frames]
 }
 if(scene.frames.length!==total+1)throw Error('Missing position');
 [...$('blockPick').children].forEach((button,j)=>button.setAttribute('aria-pressed',i===j));
 makeLandmarks();set('setup',activeBlock().opening);pickBeat(keep?idx:0,keep?frac:1);
}
function loadUnit(number,p=0){
 stopStudio();unit=number-2;part=p;
 let current=unitNow();$('leadStudy').open=false;
 book.lesson=number;saveBook();if(page==='studio')rememberLesson(number);
 $('lessonPick').value=number;
 set('stName',current.title);set('subtitle',current.english);set('level',lessonStage(number)+' · Lesson '+lessonNumber(number)+' of '+practiceOrder.length);
 set('goal',current.goal);set('math',current.model);set('drill',current.practice);set('passText',current.check);set('promptQ',current.question);set('solution',current.answer);
 set('limit',lessonNumber(number)>=6?'Partner practice. Mark your own steps first. Learn connected turns and hand changes with Ashé. If the response is unclear, stay upright and return to the basic together.':'Use small steps and a comfortable range. Agree on contact first. If a turn is unclear, stay with the basic. Leave neck, dip and shared-weight work for supervised training.');
 $('prevUnit').disabled=!adjacentLesson(number,-1);
 $('nextUnit').disabled=!adjacentLesson(number);
 $('passbox').checked=book.checks[number-1];$('why').open=false;$('geom').open=false;
 $('blockRow').hidden=current.blocks.length<2;$('blockPick').replaceChildren();
 set('blockHint',number===10?'Switch routes at the same count':'Study each phrase separately');
 current.blocks.forEach((b,i)=>{let x=el('button',b.title);x.onclick=()=>selectBlock(i,number===10);$('blockPick').append(x)});
 set('continueUnit',!adjacentLesson(number)?'Open practice log':'Lesson '+lessonNumber(adjacentLesson(number))+' ›');
 references();selectBlock(p);buildSteps(number)
}
function decodeSpeech(k){
 if(!decoded[k])decoded[k]=decodeLocal(speeches[k]).catch(e=>{delete decoded[k];throw e});
 return decoded[k]
}
function playSound(buf,start,rate=1,volume=1,duration=0){
 const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buf;src.playbackRate.value=rate;src.connect(gain);gain.connect(cueBus);gain.gain.value=volume;
 if(duration){gain.gain.setValueAtTime(volume,start+duration-.1);gain.gain.linearRampToValueAtTime(0,start+duration);src.start(start);src.stop(start+duration)}
 else src.start(start);
 return src
}
function makeBus(){cueBus=ctx.createGain();cueBus.connect(ctx.destination)}
function playbackError(epoch){
 if(epoch!==version)return;
 stopStudio();set('announce','Audio could not start. Try opening the lesson in Safari or Chrome. Step and the floor views still work.');refreshBoard()
}
async function narrate(mode='coach'){
 stopClip()
 if(state===mode){stopStudio(false);if(mode==='coach')pausedMode='coach';setMode('idle');refreshBoard();return}
 const old=pausedMode;stopStudio();let epoch=version,block=activeBlock();
 if(mode==='coach'&&idx===total&&old!=='coach')idx=0;
 let first=idx;
 if(mode==='name')first=-1;
 let last=mode==='coach'?total:first;
 const frozen=mode==='name'||(mode==='line'&&idx>0&&frac<1);
 setMode(mode);refreshBoard();
 try{
  await prepAudio();if(epoch!==version)return;
  let sequence=[];
  for(let k=first;k<=last;k++)sequence.push(k<0?unitNow().sayName:k===0?([7,10,19,20].includes(unitNow().id)?unitNow().sayName:block.sayStart):block.steps[k-1][4]);
  let segments=await Promise.all(sequence.map(decodeSpeech));if(epoch!==version)return;
  makeBus();
  let cursor=ctx.currentTime+.04;
  const events=segments.map((buffer,j)=>{
   let event={time:cursor,id:first+j,d:buffer.duration};
   playSound(buffer,cursor,1,1);cursor+=buffer.duration+.27;return event
  });
  function read(){
   if(version!==epoch)return;
   const now=ctx.currentTime,e=events[Math.max(0,events.findLastIndex(k=>k.time<=now))];
   if(!frozen&&e.id>=0){idx=e.id;frac=idx?clamp((now-e.time)/Math.min(e.d*.71,2.55)):1;refreshBoard()}
   if(now<cursor){raf2=requestAnimationFrame(read)}
   else{stopStudio();if(!frozen)frac=1;refreshBoard();if(mode==='coach')set('announce','Walkthrough complete. Choose Dance to try the phrase in time.')}
  } read()
 }catch(e){playbackError(epoch)}
}
async function dancePhrase(){
 stopClip()
 if(['dance','intro'].includes(state)){stopStudio();frac=1;refreshBoard();return}
 stopStudio();const epoch=version;idx=0;frac=1;setMode('intro');refreshBoard();
 let speed=+$('pace').value/60,audioMode=$('rhythm').value;
 try{
  let begin=performance.now()/1000+.08;
  const clockNow=()=>audioMode==='silent'?performance.now()/1000:ctx.currentTime;
  let duration=timeAt(total);
  if(audioMode!=='silent'){
    await prepAudio();if(epoch!==version)return;makeBus();
    begin=ctx.currentTime+.1;
    const words=scene.offset?['three','four','one','two']:['one','two','three','four'];
    const calls=['one','two','and','three','four','and'];
    for(let j=0;j<4;j++)playSound(voices[words[j]],begin+j/speed,1,.88);
    let down=begin+4/speed;
    playSound(bedBuffer,down,speed,audioMode==='beat'?1:.72,duration/speed);
    if(audioMode!=='beat')for(let j=0;j<total;j++){
      let k=timing(j),voiceName=audioMode==='feet'?k%2?'right':'left':calls[k];
      playSound(voices[voiceName],down+timeAt(j)/speed,Math.max(1,speed*.94),.88);
    }
  }
  function playFrame(){
   if(epoch!==version)return;
   let at=(clockNow()-begin)*speed-4;
   if(at<0){
     set('beatTitle','Count in · '+(1+mod(Math.max(0,Math.floor(at)+4)+(scene.offset?2:0),4)));set('instructions',scene.offset?'Weight on your left. After the count-in, step on your right on count 3.':'Weight on your right. After four counts, start with your left on count 1.');set('modeTip','Get ready · '+$('pace').value+' BPM')
   }else if(at<duration){
    if(state!=='dance')setMode('dance');let i=0;while(i+1<total&&timeAt(i+1)<=at)i++;
    idx=i+1;frac=clamp((at-timeAt(i))/lengthAt(i));refreshBoard();set('modeTip','Dancing · '+$('pace').value+' BPM')
   }else{
    stopStudio();idx=total;frac=1;refreshBoard();set('announce','Finish where you landed. Return to the starting marks before another pass.');return
   }
   raf2=requestAnimationFrame(playFrame)
  }
  playFrame()
 }catch(e){playbackError(epoch)}
}
$('coach').onclick=()=>narrate();$('hearThis').onclick=()=>narrate('line');$('sayName').onclick=()=>narrate('name');$('dance').onclick=dancePhrase;
$('init').onclick=()=>{
 let candidates=activeBlock().steps.map((r,i)=>r[0].startsWith('!')?i+1:0).filter(Boolean);
 let selected=candidates.find(x=>x>idx)||candidates[0];
 const hold=!!scene.frames[selected][1].pivot;
 const stopAt=hold ? .47 : 1;
 manual(selected,true,stopAt);
 $('leadStudy').open=true;
 const which=landmarks[activeBlock().key].findIndex(r=>r[0]===selected&&r[1]===stopAt);
 if(which!==-1){
   $('landmarks').children[which].setAttribute('aria-pressed','true');
   set('leadTip',landmarks[activeBlock().key][which][3]);
 }else set('leadTip',activeBlock().steps[selected-1][3]);
 let prompt=hold?'Paused just before the pivot. Choose Finish to see the turn.':activeBlock().key==='wave'?'Watch the side view as you step in place.':'Watch the chest arrow, then choose Step to see the response.';
 set('announce','Lead cue '+(candidates.indexOf(selected)+1)+' of '+candidates.length+' · '+prompt);
};
$('forwardOne').onclick=oneMore;$('backOne').onclick=()=>manual(idx-1);$('toStart').onclick=()=>manual(0);
$('trails').onchange=refreshBoard;
document.querySelectorAll('[data-view]').forEach(x=>x.onclick=()=>{
 view=x.dataset.view;document.querySelectorAll('[data-view]').forEach(y=>y.setAttribute('aria-pressed',x===y));refreshBoard()
});
function toLesson(n){
 if(n===1){navigate('practice');return}
 if(page!=='studio')navigate('studio');
 loadUnit(n);window.scrollTo(0,0)
}
$('prevUnit').onclick=()=>toLesson(adjacentLesson(unit+2,-1));$('nextUnit').onclick=()=>toLesson(adjacentLesson(unit+2));
$('continueUnit').onclick=()=>!adjacentLesson(unit+2)?navigate('log'):toLesson(adjacentLesson(unit+2));
$('openTerm').onclick=()=>{let pos=bank.findIndex(v=>names[v[0]]===unitNow().title);navigate('names');switchQuiz(false);openTerm(pos);listen(pos)};
$('passbox').onchange=()=>{book.checks[unit+1]=$('passbox').checked;saveBook()};
$('openLog').onclick=()=>{navigate('log');let box=$('note'+(unit+2));box.focus();box.scrollIntoView({block:'center'})};
function buildLedger(){
 roundLab.history();
 $('ledger').replaceChildren();
 practiceOrder.forEach(id=>{
  const i=id-1,name=method[i].pt;
  let line=el('div',undefined,'logRow'),h=el('div','', 'row'),x=el('input'),b=el('button',lessonNumber(id)+' · '+name),n=el('textarea');
  x.type='checkbox';x.checked=book.checks[i];x.setAttribute('aria-label','Checked '+name);
  x.onchange=()=>{book.checks[i]=x.checked;saveBook();if(i===unit+1)$('passbox').checked=x.checked};
  b.onclick=()=>toLesson(i+1);n.value=book.notes[i];n.id='note'+(i+1);n.rows=2;n.maxLength=6000;n.placeholder='Class correction or next question';n.setAttribute('aria-label','Notes on '+name);
  n.oninput=()=>{book.notes[i]=n.value;saveBook()};h.append(x,b);line.append(h,n);$('ledger').append(line)
 });saveBook()
}
$('export').onclick=()=>{
 let out={...book,titles:['Passo básico',...course.map(x=>x.title)]};
 let blob=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));let a=el('a');a.download='Zouk-practice-log.json';a.href=blob;a.click();setTimeout(()=>URL.revokeObjectURL(blob),3000)
};
$('import').onclick=()=>$('inputNotes').click();
$('inputNotes').onchange=async e=>{
 try{const file=e.target.files[0];if(!file)return;if(file.size>8*1024*1024){set('saveText','This log exceeds 8 MB. Your notes are unchanged.');return}
 const raw=JSON.parse(await file.text());
 const data=cleanLog(raw);if(!data)throw Error();
 const merged=book.notes.map((v,i)=>!data.notes[i]||(' · '+v+' · ').includes(' · '+data.notes[i]+' · ')?v:[v,data.notes[i]].filter(Boolean).join(' · '));
 if(merged.some((v,i)=>v.length>6000||raw.notes[i]?.length>6000)){
   set('saveText','A combined lesson note would exceed 6,000 characters. Shorten the note and try again. Your log is unchanged.');return
 }
 const next={...book,notes:merged,checks:book.checks.map((v,i)=>v||data.checks[i]),
  rounds:validRounds([...book.rounds,...data.rounds]),skills:book.skills.map((v,i)=>v||data.skills[i]),
  tiers:book.tiers.map((v,i)=>Math.max(v,data.tiers[i]))};
 try{localStorage.setItem(profileKey+logsKey,JSON.stringify(next))}
 catch{set('saveText','Storage is full or unavailable. Your log is unchanged.');return}
 book=next;buildSteps(unit+2);buildSteps(1);buildLedger();$('passbox').checked=book.checks[unit+1];
 set('saveText','Imported your log and kept your existing progress.')
 }catch{set('saveText','Select a JSON practice log. Your notes are unchanged.')}
 finally{e.target.value=''}
};
fillLessonMenu($('lessonPick'),n=>lessonNumber(n)+'  /  '+(n===1?'Passo básico':course[n-2].title));
$('lessonPick').onchange=()=>{let v=+$('lessonPick').value;if(v===1)$('lessonPick').value=unit+2;toLesson(v)};
$('advanceFromOne').onclick=()=>toLesson(adjacentLesson(1));
$('backToSpot').onclick=()=>toLesson(adjacentLesson(1,-1));
document.addEventListener('keydown',e=>{
 if(page!=='studio'||e.target!==document.body)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.key==='ArrowRight'?oneMore():manual(idx-1)}
 if(e.code==='Space'){e.preventDefault();if(['dance','intro'].includes(state))dancePhrase();else narrate()}
});
new ResizeObserver(()=>{if(page==='studio')refreshBoard()}).observe($('map'));
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',refreshBoard);
// Offline timing analysis. Everything lives inside this function so it can run in a Worker.
// Input is mono floating-point PCM. All output times refer to the original recording.
// Offline pose landmarks. Apache 2.0, Google MediaPipe and contributors.
// The binary assets are unchanged after decompression. This loader uses only local blobs.
const compassoPose=(()=>{
  let pending;
  // Keep the actual loader self-contained. The game can run it on a
  // private worker, while Coach and the fallback share a page instance.
  async function start(base,release){
    if(typeof WebAssembly==='undefined'||typeof DecompressionStream==='undefined')
      throw new Error('Open the trainer in a recent version of Safari, Chrome or Firefox to use movement analysis.');
    const urls=[];
    const asset=async(data,type)=>{
      const response=await fetch(new URL(data,base));
      if(!response.ok)throw Error('Pose asset unavailable');
      const compressed=await response.blob();
      const stream=compressed.stream().pipeThrough(new DecompressionStream('gzip'));
      const decompressed=await new Response(stream).arrayBuffer();
      if(!type)return new Uint8Array(decompressed);
      const url=URL.createObjectURL(new Blob([decompressed],{type}));urls.push(url);return url
    };
    try{
      const sdk=await import(await asset('model/vision.bin','text/javascript'));
      if(!await sdk.FilesetResolver.isSimdSupported())
        throw new Error('This browser lacks WebAssembly SIMD. Try an updated browser for movement analysis.');
      const [wasmLoaderPath,wasmBinaryPath,modelAssetBuffer]=await Promise.all([
        asset('model/loader.bin','text/javascript'),
        asset('model/wasm.bin','application/wasm'),
        asset('model/pose.bin')
      ]);
      const task=await sdk.PoseLandmarker.createFromOptions({wasmLoaderPath,wasmBinaryPath},{
        baseOptions:{modelAssetBuffer,delegate:'CPU'},
        runningMode:'IMAGE',numPoses:2,
        minPoseDetectionConfidence:0.5,minPosePresenceConfidence:0.5,
        outputSegmentationMasks:false
      });
      let closed=false;
      return {
        detect(image){
          if(closed)throw new Error('The pose detector has been released.');
          const result=task.detect(image);
          return {landmarks:result.landmarks,worldLandmarks:result.worldLandmarks}
        },
        close(){
          if(closed)return;closed=true;release?.();task.close()
        }
      }
    }finally{
      for(const url of urls)URL.revokeObjectURL(url)
    }
  }
  async function shared(){
    pending??=start(document.baseURI,()=>{pending=null}).catch(err=>{pending=null;throw err});
    return pending
  }
  shared.load=start;
  return shared
})();

function trackPulse(samples, sampleRate, tempoHint=null) {
  const min=52,max=110,rate=200;
  const clip=(n,l,h)=>n<l?l:n>h?h:n;
  let hint=Number(tempoHint);
  if(!isFinite(hint)||hint<25||hint>260)hint=0;
  if(hint>max)hint/=2;
  if(hint&&hint<min)hint*=2;
  if(hint<min||hint>max)hint=0;
  const fallback={bpm:hint||72,offset:0,confidence:0,beatTimes:[]};
  if(!samples||!(sampleRate>=4000)||samples.length<sampleRate*5)return fallback;
  // Use up to seven minutes of music. Long tails continue at the fitted tempo.
  const duration=samples.length/sampleRate,n=Math.floor(Math.min(420,duration)*rate);
  const zeros=n=>new Float32Array(n);
  const energies=[zeros(n),zeros(n),zeros(n)];
  const dec=Math.max(1,Math.floor(sampleRate/11500)),sr=sampleRate/dec;
  const pole=hz=>1-Math.exp(-2*Math.PI*hz/sr);
  const a=pole(140),b=pole(1650),d=pole(24);
  let lf=0,ll=0,mid=0,mm=0,dc=0,k=0;
  for(let j=0;j<n;j++){
    const end=Math.floor((j+1)*sampleRate/rate);
    let l=0,m=0,h=0,c=0;
    while(k+dec<=end){
      let v=0;
      for(let q=0;q<dec;q++)v+=samples[k++];
      v/=dec;dc+=d*(v-dc);v-=dc;
      lf+=a*(v-lf);ll+=a*(lf-ll);
      mid+=b*(v-mid);mm+=b*(mid-mm);
      const lo=ll,md=mm-lf,hi=v-mid;
      l+=lo*lo;m+=md*md;h+=hi*hi;c++;
    }
    energies[0][j]=l/c;energies[1][j]=m/c;energies[2][j]=h/c;
  }
  let top=0,power=0;
  for(let i=0;i<n;i++){
    const p=energies[0][i]+energies[1][i]+energies[2][i];
    top=Math.max(top,p);power+=p;
  }
  if(!(power>1e-9*n)||!isFinite(power))return fallback;
  // Normalize locally over 5s, while ignoring the noise floor of quiet openings.
  const events=[],acf=zeros(480);
  let active=0,weightTotal=0;
  for(let band=0;band<3;band++){
    const E=energies[band],prefix=new Float64Array(n+1),flux=zeros(n);
    for(let i=0;i<n;i++)prefix[i+1]=prefix[i]+E[i];
    const win=[5,2,2][band],lag=[6,3,3][band];
    const rms=(end,W)=>Math.sqrt(Math.max(0,prefix[end]-prefix[Math.max(0,end-W)])/W);
    const norm=Math.sqrt(prefix[n]/n),floor=Math.max(norm*.14,Math.sqrt(top)*.0015);
    for(let i=1;i<=n;i++){
      const local=Math.sqrt((prefix[Math.min(n,i+500)]-prefix[Math.max(0,i-500)])/1000);
      const f=Math.max(0,rms(i,win)-1.12*rms(Math.max(0,i-lag),win));
      // Offset the detector's integration delay.
      const j=i-[4,2,2][band];
      if(j>=0)flux[j]=Math.min(5,f/(local+floor));
      else flux[0]=Math.max(flux[0],Math.min(5,f/(local+floor)));
    }
    let activity=0;
    for(let i=0;i<n;i++)activity+=flux[i]*flux[i];
    const use=[1,.78,.92][band]*clip(Math.sqrt(activity/n)*7,0,1)*clip(norm/Math.sqrt(power/n)*10,0,1);
    const peaks=zeros(n);
    let prev=-100;
    for(let i=0;i<n;i++){
      const z=flux[i];
      if(z<.155||z<(flux[i-1]||0)||z<=(flux[i+1]||0))continue;
      if(i-prev<10){if(peaks[prev]>=z)continue;peaks[prev]=0}
      prev=i;peaks[i]=z;
    }
    const N=Math.floor(n/2),env=zeros(N);
    let energy=0;
    for(let i=0;i<n;i++)if(peaks[i]){
      const time=i/rate,strength=Math.pow(peaks[i],.79)*use;
      events.push({time,strength,band});
      active+=strength;
      for(let t=Math.max(0,Math.floor(i/2)-4);t<=Math.min(N-1,Math.ceil(i/2)+4);t++){
        const x=t-i/2;
        env[t]+=Math.exp(-.5*x*x/2.25)*strength;
      }
    }
    for(let i=0;i<N;i++)energy+=env[i]**2;
    if(energy<=1e-4)continue;
    weightTotal+=use;
    for(let lag=22;lag<acf.length&&lag<N-15;lag++){
      let sum=0;
      for(let i=lag;i<N;i++)sum+=env[i]*env[i-lag];
      acf[lag]+=use*sum/energy*Math.min(1.28,N/(N-lag));
    }
  }
  if(events.length<6||weightTotal<.15||!active)return fallback;
  function corr(x){
    const i=Math.floor(x),f=x-i;
    return (acf[i]*(1-f)+acf[i+1]*f)/weightTotal;
  }
  // The low pulse often occurs only on beats 1 & 3, with quicker sounds on 2-and,4-and.
  function periodicity(bpm){
    const t=6000/bpm;
    return (.21*corr(t)+.39*corr(2*t)+.26*corr(4*t)+.075*corr(t/2)+.065*corr(3*t))*
      (1+.025*Math.exp(-((bpm-77)**2)/500)+(hint ? .13*Math.exp(-((bpm-hint)**2)/3) : 0));
  }
  const choices=[];
  for(let b=min;b<=max;b+=.0625)choices.push({b,p:periodicity(b)});
  choices.sort((a,b)=>b.p-a.p);
  const candidates=[];
  for(const v of choices){
    if(v.p<choices[0].p*.55||candidates.length===5)break;
    if(candidates.every(c=>Math.abs(v.b-c.b)>1.2))candidates.push(v);
  }
  if(hint&&candidates.every(c=>Math.abs(hint-c.b)>.7))candidates.push({b:hint,p:periodicity(hint)});
  // Fold isolated attacks over a four-beat bar, retaining bass and upper percussion
  // separately. Search tempo and phase together for sub-frame accuracy over long songs.
  const cells=48,M=4*cells,low=zeros(M),upper=zeros(M),blur=zeros(M),bass=zeros(M);
  const hist=(v,i)=>v[(i+M)%M];
  function grid(bpm){
    const t=60/bpm,ratio=cells/t;
    low.fill(0);upper.fill(0);
    for(const e of events){
      const at=(e.time*ratio)%M,j=at|0,f=at-j;
      const v=e.band===0?low:upper;
      v[j]+=e.strength*(1-f);v[(j+1)%M]+=e.strength*f;
    }
    for(let j=0;j<M;j++){
      let l=0,u=0;
      for(let h=-4;h<=4;h++){
        const w=[1,.838,.488,.202,.058][Math.abs(h)];
        l+=w*hist(low,j+h);u+=w*hist(upper,j+h);
      }
      bass[j]=l;blur[j]=u;
    }
    let s=-1,index=0;
    for(let j=0;j<M;j++){
      let score=0;
      for(let p=0;p<4;p++){
        const a=(j+p*cells)%M;
        score+=bass[a]*(p===0?1.88:p===2?1.69:.53)+blur[a]*(p===0?1.12:1);
        if(p%2===1)score+=blur[(a+cells/2)%M]*.44;
      }
      if(score>s){s=score;index=j}
    }
    return {bpm,phase:index*t/cells,concentration:s/active};
  }
  let best=null;
  for(const candidate of candidates){
    const width=Math.max(.68,candidate.b*.008),inc=Math.max(.008,Math.min(.06,1.8/Math.min(duration,420)));
    for(let i=-Math.ceil(width/inc);i<=Math.ceil(width/inc);i++){
      const bpm=candidate.b+i*inc;
      if(bpm<min||bpm>max)continue;
      const result=grid(bpm);
      const value=.60*periodicity(bpm)+.40*result.concentration;
      if(!best||value>best.value)best={...result,value};
    }
  }
  if(!best)return fallback;
  const durationUsed=n/rate,period=60/best.bpm;
  const hits=[zeros(n),zeros(n)];
  // Locate local timing deviations so recordings with gentle tempo drift stay aligned.
  for(const {time,strength,band} of events){
    const index=Math.round(time*rate);
    for(let h=-15;h<=15;h++){
      const pos=index+h;if(pos<0||pos>=n)continue;
      const w=strength*Math.exp(-.5*h*h/23);
      hits[0][pos]+=w*(band===0?1.9:1);
      hits[1][pos]+=w*(band===0 ? .47 : 1);
    }
  }
  const origin=best.phase>3*period?best.phase-4*period:best.phase;
  const at=(beat,delta=0)=>hits[beat&1][Math.round((origin+period*beat)*rate)+delta]||0;
  const beatCount=Math.ceil((durationUsed-origin)/period),anchors=[];
  let last=0;
  const bound=Math.floor(.28*rate*period);
  for(let beat=0;beat<beatCount;beat+=4){
    let peak=-1,offset=0;
    for(let delta=-bound;delta<=bound;delta++){
      let strength=0;
      for(let i=-3;i<5;i++)strength+=at(beat+i,delta)*(1-Math.abs(i-.5)*.125);
      strength*=.62+.23*Math.exp(-.5*(delta-last)**2/225)+.15*Math.exp(-.5*delta**2/625);
      if(strength>peak){peak=strength;offset=delta}
    }
    anchors.push({beat,d:offset/rate,w:peak});
    last=offset;
  }
  const scale=anchors.map(e=>e.w).sort((a,b)=>a-b)[Math.floor(anchors.length*.65)]||1;
  const smooth=anchors.map((e,i)=>{
    let num=0,den=0;
    for(let k=Math.max(0,i-1);k<=Math.min(anchors.length-1,i+1);k++){
      const pt=anchors[k],w=pt.w*(k===i?3:1);
      den+=w;num+=w*pt.d;
    }
    return num/(den+.025*scale);
  });
  function shift(beat){
    const i=clip(Math.floor(beat/4),0,anchors.length-1),j=Math.min(i+1,anchors.length-1);
    return smooth[i]+clip(beat/4-i,0,1)*(smooth[j]-smooth[i]);
  }
  const locate=beat=>origin+beat*period+shift(beat);
  const evidence=[];
  for(let beat=0;beat<beatCount;beat+=2){
    const dt=Math.round(shift(beat)*rate);
    const strength=at(beat,dt);
    let following=0;
    for(let k=0;k<8;k++)following+=at(beat+k,Math.round(shift(beat+k)*rate));
    evidence.push({beat,strength,following})
  }
  const percentile=(arr,f)=>arr.sort((a,b)=>a-b)[Math.floor(f*arr.length)]||0;
  const normalHit=percentile(evidence.map(e=>e.strength),.7);
  const normalBar=percentile(evidence.map(e=>e.following),.72);
  // Reject isolated pickup sounds before a sustained groove. Prefer a bar's first
  // beat; either low pulse starts a valid slow-quick-quick drill.
  const good=evidence.filter(e=>locate(e.beat)>=-.045&&e.strength>=normalHit*.34&&e.following>=normalBar*.43);
  const first=good[0]||evidence.find(e=>locate(e.beat)>=-.045)||{beat:0};
  const start=first.beat,beatTimes=[];
  for(let beat=start;beat<=Math.min(100000,Math.ceil((duration-origin)/period)+1);beat++){
    const t=locate(beat);
    beatTimes.push(Math.max(0,Math.round(t*10000)/10000));
    if(t>=duration)break;
  }
  const confidence=clip((best.value-.155)*1.85,0,1)*clip(duration/22,.3,1);
  return {bpm:Math.round(best.bpm*1000)/1000,offset:beatTimes[0]||0,confidence:Math.round(confidence*100)/100,beatTimes};
}

const method=[{"n":1,"pt":"Passo básico","en":"Basic step","aliases":["Básico","Base"],"vocab":[{"pt":"Básico no lugar","en":"Basic in place"},{"pt":"Básico para frente e para trás","en":"Forward and back basic"},{"pt":"Básico para o lado","en":"Side basic"},{"pt":"Transferência de peso","en":"Weight transfer"},{"pt":"Pé de apoio","en":"Supporting foot"},{"pt":"Pé livre","en":"Free foot"}],"levels":[{"pt":"No lugar","en":"In place","drill":"Start on your right. Mark left, right, left on one, two, and. Reverse the feet on three, four, and. Repeat four times.","check":"After the first three transfers, can your right foot brush the floor? After six, can your left?"},{"pt":"Frente e trás","en":"Forward and back","drill":"Move back on your left and forward on your right. On the next pass, halve the distance and keep the same rhythm.","check":"Can you make the step smaller without making either quick arrive early?"},{"pt":"Pulso sem contagem","en":"Keep the pulse","drill":"Turn off the voice. Alternate one cycle in place with one traveling. Keep marking through a quiet passage and listen for the drums to return.","check":"Record two cycles. Do you land on the slow beat when the drum returns?"}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/frente-e-tras","https://www.brazilianzoukcouncil.com/educational/movement/basico-no-lugar","https://www.embracezoukonline.com/courses/glossary-fundamentals","https://www.rachelandlaura.net/pt/challenge-page/ebd68b61-6898-4bf4-a82e-7f8ae5996a42"]},{"n":2,"pt":"Viradinha","en":"Little turn","aliases":[],"vocab":[{"pt":"Meia-volta","en":"Half-turn"},{"pt":"Pivô","en":"Pivot"},{"pt":"Lado a lado","en":"Side by side"},{"pt":"Torção","en":"Twist through the torso"},{"pt":"Viradinha circular","en":"Circular variation of the little turn"},{"pt":"Mudança de linha","en":"Change of line"}],"levels":[{"pt":"Antes do pivô","en":"Before the pivot","drill":"Mark your left step back and slightly left. Turn your chest a little right. Pause before your partner’s first pivot and name the foot they will turn on.","check":"Does your chest begin to open before their left foot receives the turn in this version?"},{"pt":"Duas saídas","en":"Two exits","drill":"Practice the first three transfers alone. On one run, pause beside your imaginary partner. On the next, take the right step and rehearse the return.","check":"Can you show the side-by-side position, then finish face to face with your left foot free?"},{"pt":"Escolha da direção","en":"Choose a direction","drill":"In class, alternate a plain basic with a little turn. Use the same first step size. Let your chest offer the choice while your left hand stays quiet.","check":"Ask your partner when the direction became clear. Could they feel the choice before pivoting?"}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/viradinha","https://bathzouk.co.uk/library/fundamentals/moves/viradinha/","https://www.districtzouk.com/courses/Variations-of-Fundamentals"]},{"n":3,"pt":"Lateral","en":"Lateral pattern","aliases":["Corredor"],"vocab":[{"pt":"Passo para o lado","en":"Step to the side"},{"pt":"Abertura","en":"Opening"},{"pt":"Preparação para o giro","en":"Turn preparation"},{"pt":"Giro simples","en":"Simple turn"},{"pt":"Abertura com giro","en":"Opening with a turn"},{"pt":"Dissociação","en":"Independent movement of body regions"}],"levels":[{"pt":"Duas linhas","en":"Two lines","drill":"Mark two parallel lanes. Step left on yours while tracing your partner’s path to the right with a finger. Reverse after the two quicks.","check":"Can you name who travels sideways and who walks along a lane and pivots?"},{"pt":"Da lateral à abertura","en":"From lateral to opening","drill":"Compare the first three transfers in both versions. Try them solo. Freeze on the first “and” and point your chest where each version finishes.","check":"In the opening, are you facing your partner with your right foot free?"},{"pt":"Repetir ou sair","en":"Repeat or exit","drill":"With your instructor, alternate repeating the lateral and offering the opening. After an opening, wait for balance before proposing a simple turn.","check":"Can your partner tell which path you offered without hearing the name? Can you both stop at the opening?"}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/lateral","https://www.brazilianzoukcouncil.com/educational/movement/abertura-com-giro","https://www.embracezoukonline.com/courses/glossary-fundamentals","https://bathzouk.co.uk/library/fundamentals/moves/lateral/","https://bathzouk.co.uk/library/fundamentals/moves/lunge/"]},{"n":4,"pt":"Soltinho","en":"Alternating turns","aliases":[],"vocab":[{"pt":"Giro do condutor","en":"Leader’s turn"},{"pt":"Troca de mãos","en":"Hand change"},{"pt":"Soltinho linear","en":"Linear variation of soltinho"},{"pt":"Soltinho circular","en":"Circular variation of soltinho"},{"pt":"Condução sem contato","en":"Leading without touch"},{"pt":"Sentido anti-horário","en":"Counterclockwise direction"}],"levels":[{"pt":"Uma vez cada","en":"One at a time","drill":"Without contact, mark your three steps and imagine your own turn. Mark the next three in place while your partner takes a turn. Say “me, then you.”","check":"Can you keep all six transfers going while only one dancer turns at a time?"},{"pt":"Volta ao ponto de partida","en":"Return to your spot","drill":"Use a floor mark. Walk your own rotation slowly in small sections. Pause facing the original wall, then mark your partner’s three steps.","check":"Can you finish balanced on the left and see your partner before the next slow?"},{"pt":"Linha e círculo","en":"Line and circle","drill":"Ask your teacher to demonstrate linear and circular soltinho. Sketch both paths, then mark the lead’s path without hand changes. Keep the alternating turns clear.","check":"Can you tell which path changes the couple’s direction and who turns first in each example?"}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/soltinho","https://alexdecarvalho.com.br/brazilianzoukmac/","https://www.districtzouk.com/courses/Variations-of-Fundamentals","https://amozouk.com/zouk-move-dictionary"]},{"n":5,"pt":"Onda","en":"Body wave","aliases":["Onda corporal","Ondulação"],"vocab":[{"pt":"Ondulação frontal","en":"Front-facing body wave"},{"pt":"Ondulação lateral","en":"Sideways body wave"},{"pt":"Isolamento do tórax","en":"Chest isolation"},{"pt":"Costelas","en":"Ribs"},{"pt":"Pelve","en":"Pelvis"},{"pt":"Movimento contínuo","en":"Continuous movement"}],"levels":[{"pt":"Em sequência","en":"In sequence","drill":"Watch the side view. Trace chest, ribs, then pelvis with your finger as the points move. Mark the steps in place with your own torso quiet.","check":"Can you predict which point will move next while keeping the rhythm in your feet?"},{"pt":"Com e sem onda","en":"With and without a wave","drill":"Solo, try a small wave you learned in class over the first three transfers. Leave the next three plain. Keep your head neutral and the movement easy.","check":"Does each region start at a different moment while your feet keep the same timing?"},{"pt":"Acompanhar a melodia","en":"Follow the melody","drill":"Choose a sustained note. Let your own small wave unfold for the length of that note while your feet follow the percussion. Leave the next sustained note plain.","check":"On a side-view recording, does the wave follow the melody without speeding up your steps?"}],"sources":["https://alexdecarvalho.com.br/brazilianzoukmac/","https://brazilianzoukfreiburg.com/en/blog/footwork-isolationen-und-koerperwellen","https://www.brazilianzoukworldchampionships.com/wp-content/uploads/2020/01/BZWC-REGRAS-DOS-COMPETIDORES.pdf#page=4"]},{"n":6,"pt":"Básico girando","en":"Rotating basic","aliases":[],"vocab":[{"pt":"Eixo vertical","en":"Vertical axis"},{"pt":"Rotação","en":"Rotation"},{"pt":"Quarto de volta","en":"Quarter-turn"},{"pt":"Sentido horário","en":"Clockwise direction"},{"pt":"Abraço aberto","en":"Open embrace"},{"pt":"Abraço fechado","en":"Closed embrace"}],"levels":[{"pt":"Um quarto de volta","en":"One quarter-turn","drill":"Imagine a clock on the floor. Start at six facing twelve. Trace your six transfers clockwise toward nine, keeping your chest toward the clock’s center.","check":"At nine, are you facing three? That is a quarter-turn from your starting direction."},{"pt":"Dois tamanhos de arco","en":"Two arc sizes","drill":"Mark six transfers through a small arc. Start again and use a larger arc over the same counts. Aim for about 45 degrees, then 90, in the floor diagram.","check":"Can you change the heading without adding weight changes or leaning toward the middle?"},{"pt":"Nova direção","en":"A new direction","drill":"In class, move from a rotating basic into a straight basic. Choose the exit after a small or larger arc, depending on the clear space behind you.","check":"Can both dancers walk along the new line without one pulling the other closer?"}],"sources":["https://alexdecarvalho.com.br/brazilianzoukmac/","https://bathzouk.co.uk/library/fundamentals/moves/basic-back-and-forth/","https://bathzouk.co.uk/library/fundamentals/concepts/lines/"]},{"n":7,"pt":"Giro com deslocamento","en":"Traveling turn","aliases":[],"vocab":[{"pt":"Deslocamento","en":"Travel across the floor"},{"pt":"Linha de deslocamento","en":"Line of travel"},{"pt":"Giro no lugar","en":"Turn in place"},{"pt":"Giro à esquerda","en":"Left turn"},{"pt":"Giro à direita","en":"Right turn"},{"pt":"Projeção","en":"Projection into a step"}],"levels":[{"pt":"Primeiro a linha","en":"Line first","drill":"Start in the opening with your left foot supporting you. Mark three steps back, right, left, right, starting on count three. Leave out the turn.","check":"Can you point to a clear route for your partner before your chest turns?"},{"pt":"Linha e rotação","en":"Line and rotation","drill":"Scrub the first slow step. First show the retreat. Then add the small rightward chest opening you learned in class. Trace the follower’s left turn with a finger.","check":"Can you stop at the moment when travel has started and the pivot has yet to begin?"},{"pt":"Ajustar a distância","en":"Adapt the distance","drill":"In class, offer a short traveling turn. Let your partner choose a comfortable distance. Match their actual finish before returning to a basic.","check":"Could you shorten your own retreat if your partner took less space than expected?"}],"sources":["https://bathzouk.co.uk/library/fundamentals/moves/travelling-turn/","https://arthurssantos.com/wp-content/uploads/2020/12/Arthur-DICAS.pdf#page=36","https://bathzouk.co.uk/library/fundamentals/moves/simple-turn/"]},{"n":8,"pt":"Ioiô","en":"Yo-yo","aliases":["Iô-iô"],"vocab":[{"pt":"Entrada","en":"Entry"},{"pt":"Saída","en":"Exit"},{"pt":"Pausa","en":"Pause"},{"pt":"Mudança de sentido","en":"Reversal of direction"},{"pt":"Ioiô no lugar","en":"Yo-yo in place"},{"pt":"Ioiô invertido","en":"Inverted yo-yo"}],"levels":[{"pt":"Ida e volta","en":"Out and back","drill":"Trace the partner’s two half-turns on the screen. Say “right, pause, left.” Mark only your own steps and leave the arms free.","check":"Do the two opposite half-turns restore the starting foot direction in this drill?"},{"pt":"Pausa no meio","en":"Pause in the middle","drill":"Without contact, stop side by side after three transfers. Hold for a breath. Check your balance and the exit lane before marking the return.","check":"At the pause, can you name your next foot and your partner’s next foot?"},{"pt":"Uma nova intenção","en":"A fresh invitation","drill":"With your teacher, practice the no-contact version. At the midpoint choose to wait or offer the return, depending on your partner’s readiness. Keep wraps out of the drill.","check":"Can you wait without losing your balance and offer the return as a separate decision?"}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/io-io","https://amozouk.com/zouk-move-dictionary","https://www.embracezoukonline.com/courses/glossary-fundamentals","https://www.districtzouk.com/courses/Variations-of-Fundamentals"]},{"n":9,"pt":"Bônus","en":"Bonus turn","aliases":["Bumerangue"],"vocab":[{"pt":"Bônus à direita","en":"Right bonus turn"},{"pt":"Bônus à esquerda","en":"Left bonus turn"},{"pt":"Volta completa","en":"Full revolution"},{"pt":"Uma volta e meia","en":"One and a half turns"},{"pt":"Trajetória","en":"Path through space"},{"pt":"Desaceleração","en":"Slowing down"}],"levels":[{"pt":"Uma volta e meia","en":"One and a half turns","drill":"Use the diagram first. Stop after three transfers and read the partner’s turn total. Then move to the end. Trace the extra half-turn with a finger.","check":"Can you identify 360 degrees and 540 degrees separately, even as the chest arrow crosses zero?"},{"pt":"Passagem livre","en":"Clear the path","drill":"Mark your own bypass slowly, hands free. Imagine a straight lane on your right. Rehearse where you stand after the first half and where you face at the end.","check":"Can you leave room for the pass and finish facing the partner’s new position?"},{"pt":"Comparar os lados","en":"Compare both sides","drill":"Watch the Council’s right and left versions with your teacher. Draw both partner paths. Identify the second invitation and a safe place to finish if the extra rotation is skipped.","check":"Can you explain how your position changes the exit? Check your proposed stopping point with your teacher."}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/bonus-direita","https://www.brazilianzoukcouncil.com/educational/movement/bonus-esquerda","https://bathzouk.co.uk/library/fundamentals/moves/bonus/","https://www.rachelandlaura.net/pt/challenge-page/ebd68b61-6898-4bf4-a82e-7f8ae5996a42"]},{"n":10,"pt":"Improvisação","en":"Improvisation","aliases":[],"vocab":[{"pt":"Condução","en":"Leading"},{"pt":"Resposta","en":"Response"},{"pt":"Conexão","en":"Connection"},{"pt":"Transição","en":"Transition"},{"pt":"Musicalidade","en":"Musicality"},{"pt":"Frase musical","en":"Musical phrase"}],"levels":[{"pt":"A mesma abertura","en":"The same opening","drill":"Mark the opening. Freeze just before the pivot on count three. Switch routes and compare the position of your right foot and the partner’s left.","check":"Which version starts traveling before the turn? Which foot of yours makes the choice visible?"},{"pt":"Três escolhas","en":"Three choices","drill":"Solo, call out “stay,” “travel” or “basic” as you approach the opening. Choose a different option each time. Return to a basic and keep listening.","check":"Can you change the route without adding a step or missing the next slow?"},{"pt":"Dançar e responder","en":"Dance and respond","drill":"In supervised practice, use only familiar turns. Choose your exit from the space, the music and your partner’s response. Leave one whole musical phrase for basics.","check":"Ask which invitation felt clearest. Can you name one choice you changed because of your partner?"}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/abertura-com-giro","https://www.brazilianzoukcouncil.com/educational/movement/giro-simples","https://www.districtzouk.com/pages/progressive-classes-for-brazilian-zouk","https://www.brazilianzoukcouncil.com/rules/judge-criteria"]},{"n":11,"pt":"Elástico","en":"Stretch and return","aliases":[],"vocab":[{"pt":"Elasticidade","en":"Elasticity"},{"pt":"Afastamento","en":"Moving apart"},{"pt":"Aproximação","en":"Coming closer"},{"pt":"Distância","en":"Distance"},{"pt":"Retorno","en":"Return"},{"pt":"Tensão","en":"Tension"}],"levels":[{"pt":"Sem contato","en":"Without contact","drill":"Set two floor markers a short step apart. Leave the front mark on one and return on three. Keep your arms loose.","check":"Can you pause on the last quick without reaching for support?"},{"pt":"Menos distância","en":"Less distance","drill":"Try the same six changes again at half the distance. Keep the duration of the two slows identical.","check":"Did your steps get smaller while the rhythm stayed clear?"},{"pt":"Escuta","en":"Listening","drill":"In class, invite an easy separation. Ask your partner to vary the size. Wait for their response before choosing your return distance.","check":"Could your partner choose a smaller return without needing to brace?"}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/elastico","https://www.districtzouk.com/pages/progressive-classes-for-brazilian-zouk","https://bathzouk.co.uk/library/fundamentals/concepts/elasticity/"]},{"n":12,"pt":"Balanço","en":"Rocking basic","aliases":["Base paraense"],"vocab":[{"pt":"Diagonal","en":"Diagonal"},{"pt":"Deslocamento paralelo","en":"Parallel travel"},{"pt":"Passo curto","en":"Short step"},{"pt":"Mudança de direção","en":"Change of direction"},{"pt":"Balanço do corpo","en":"Body swing"},{"pt":"Amplitude","en":"Range of movement"}],"levels":[{"pt":"Três passos","en":"Three steps","drill":"Mark three small steps back and three forward. Pause the video on the first and second quicks to compare your heel positions.","check":"Did the third foot continue past the second?"},{"pt":"Outra diagonal","en":"Other diagonal","drill":"Practice solo on the opposite diagonal. Keep the foot order. Turn both the travel line and the small chest accent toward the new path.","check":"Can you mirror the floor path without switching your starting foot?"},{"pt":"Contraste musical","en":"Musical contrast","drill":"Choose one instrument. Take longer traveling steps during its strong phrase, then make the next phrase compact without losing the two quicks.","check":"Can you identify the exact sound that changed your step size?"}],"sources":["https://www.districtzouk.com/pages/progressive-classes-for-brazilian-zouk","https://dancewiki.com/figure/brazilian-zouk/balanco","https://jettence.com/blog/names-of-brazilian-zouk-moves-in-portuguese-with-gifs-part-2/"]},{"n":13,"pt":"Vira-lateral","en":"Little turn into lateral","aliases":[],"vocab":[{"pt":"Passagem","en":"Passage"},{"pt":"Linha lateral","en":"Sideways line"},{"pt":"Passo de ligação","en":"Linking step"},{"pt":"Redirecionamento","en":"Redirection"},{"pt":"Espaço livre","en":"Free space"},{"pt":"Oposição","en":"Opposition"}],"levels":[{"pt":"Duas linhas","en":"Two lines","drill":"Imagine floor tape in the shape of a T. Walk the stem into the opening. Travel along the crosspiece on three.","check":"Which foot is free as you reach the junction?"},{"pt":"Duas saídas","en":"Two exits","drill":"Alternate the regular little turn and this lateral exit. Freeze just before count three to name your intended next direction.","check":"Can you show both exits with the same first three weight changes?"},{"pt":"Escolha em tempo real","en":"Choose in real time","drill":"With a teacher and a willing partner, offer the lateral only when the side lane stays open. Otherwise mark the familiar basic.","check":"Can your partner describe the new direction before your arms move?"}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/viradinha","https://www.brazilianzoukcouncil.com/educational/movement/lateral","https://www.districtzouk.com/pages/progressive-classes-for-brazilian-zouk"]},{"n":14,"pt":"Giro do condutor","en":"Leader’s turn","aliases":[],"vocab":[{"pt":"Giro próprio","en":"Your own turn"},{"pt":"Mãos livres","en":"Free hands"},{"pt":"Eixo de rotação","en":"Axis of rotation"},{"pt":"Base de apoio","en":"Base of support"},{"pt":"Finalização","en":"Finish"},{"pt":"Reencontro","en":"Reconnection"}],"levels":[{"pt":"Um quarto","en":"One quarter","drill":"Mark all six steps. On three turn just a quarter to your right. Finish the quicks facing the new wall.","check":"Can you stay still on the last right without a balancing step?"},{"pt":"Meia-volta controlada","en":"Controlled half-turn","drill":"Try a half-turn spread over the last three steps. Release the rotation whenever you reach the opposite wall.","check":"Can you keep both quicks even when the turn ends early?"},{"pt":"Uma volta","en":"One revolution","drill":"After a comfortable half-turn, try the full upright turn with free hands at a slower pace. Stop early if you lose the beat or feel resistance.","check":"Do you finish facing the starting wall with weight on your right?"}],"sources":["https://bathzouk.co.uk/library/fundamentals/moves/soltinho/","https://bathzouk.co.uk/library/fundamentals/concepts/compass-step/","https://www.districtzouk.com/pages/progressive-classes-for-brazilian-zouk"]},{"n":15,"pt":"Soltinho circular","en":"Alternating turns on an arc","aliases":[],"vocab":[{"pt":"Arco","en":"Arc"},{"pt":"Trajetória circular","en":"Circular path"},{"pt":"Alternância","en":"Alternation"},{"pt":"Centro da roda","en":"Center of the circle"},{"pt":"Condução visual","en":"Visual lead"},{"pt":"Retomada","en":"Resumption"}],"levels":[{"pt":"Sem giros","en":"Without turns","drill":"Replace both solo turns with weight changes. Walk the two clockwise curves, finishing a quarter-turn from your first wall.","check":"Did the shared travel change your heading by about ninety degrees?"},{"pt":"Uma pessoa por vez","en":"One dancer at a time","drill":"Solo, add only your left turn. On the other dancer’s turn, mark in place. Count all four groups of three aloud.","check":"Does your own turn finish before your next traveling step?"},{"pt":"Convite visual","en":"Visual invitation","drill":"In supervised practice agree on the visual invitation and dance without hands. Let your partner decide whether to turn. Continue the curve only after they settle.","check":"Could you accept either response without shortening their time?"}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/soltinho","https://bathzouk.co.uk/library/fundamentals/moves/soltinho/","https://amozouk.com/zouk-move-dictionary"]},{"n":16,"pt":"Bônus à esquerda","en":"Leftward bônus","aliases":[],"vocab":[{"pt":"Giro invertido","en":"Reversed turn"},{"pt":"Espelhamento","en":"Mirroring"},{"pt":"Caminho de volta","en":"Return path"},{"pt":"Sentido do giro","en":"Turn direction"},{"pt":"Troca de lado","en":"Side change"},{"pt":"Recuperação","en":"Recovery"}],"levels":[{"pt":"Troca do pé inicial","en":"Change of starting foot","drill":"Study the first step of lesson nine. Switch to this version and point to the open side. Walk the first three changes slowly with your right foot first.","check":"Which two features flipped when you changed sides?"},{"pt":"Pela esquerda","en":"Past the left side","drill":"Use a strip of tape as your partner’s line. Move around the strip while counting three, four, and, one, two, and. Stay on your side.","check":"Do you leave a clear lane even when you shorten the route?"},{"pt":"Antes da conexão","en":"Before contact","drill":"In class, walk the two paths without hand contact. Ask your partner to leave out the last half-turn once. Give them space and agree on an easy recovery.","check":"Can you recognize the shorter response before offering another direction?"}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/bonus-esquerda","https://www.brazilianzoukcouncil.com/educational/movement/bonus-direita","https://amozouk.com/zouk-move-dictionary"]},{"n":17,"pt":"Pião","en":"Shared-center turn","aliases":[],"vocab":[{"pt":"Centro de rotação","en":"Center of rotation"},{"pt":"Raio","en":"Radius"},{"pt":"Circunferência","en":"Circumference"},{"pt":"Equilíbrio individual","en":"Individual balance"},{"pt":"Velocidade angular","en":"Angular speed"},{"pt":"Eixo próprio","en":"Personal axis"}],"levels":[{"pt":"Centro fixo","en":"Fixed center","drill":"Set a marker down and walk only a quarter-circle. Take six small steps and keep the marker in front of you. The animation shows the larger option.","check":"Can you point to the same spot after every step?"},{"pt":"Meia circunferência","en":"Half-circle","drill":"Try the illustrated half-circle. Pause on the first and second sets of quicks to name the wall you are facing. Avoid twisting on a planted foot.","check":"Do you face the right wall on the first “and” and the opposite wall on the last “and”?"},{"pt":"Dois eixos","en":"Two axes","drill":"In class, have Ashé check your stepping radius and the entry before using a close hold. Agree on how to stop. Walk the smallest comfortable shared curve.","check":"Could both dancers stop independently without hanging on to each other?"}],"sources":["https://www.districtzouk.com/pages/progressive-classes-for-brazilian-zouk","https://dancewiki.com/figure/brazilian-zouk/piao","https://jettence.com/blog/names-of-brazilian-zouk-moves-in-portuguese-with-gifs-part-2/","https://www.sierra-zouk.com/about?tab=schedule"]},{"n":18,"pt":"Pião com saída em diagonal","en":"Circle to diagonal","aliases":[],"vocab":[{"pt":"Saída em diagonal","en":"Diagonal exit"},{"pt":"Linha reta","en":"Straight line"},{"pt":"Mudança de trajetória","en":"Change of path"},{"pt":"Básico livre","en":"Free basic"},{"pt":"Fim de frase","en":"End of a phrase"},{"pt":"Retomada do básico","en":"Return to basic"}],"levels":[{"pt":"Do arco à reta","en":"From arc to line","drill":"Trace the first bar around a marker. Freeze at the last quick. Say the direction of the next step, then walk a basic along it.","check":"Did the direction of your chest stop changing as the second bar began?"},{"pt":"Três destinos","en":"Three destinations","drill":"Choose a different exit on three solo runs. Use a quarter-turn, the pictured diagonal and a smaller arc. Keep the walking bar the same length each time.","check":"Can you finish six transfers on a new line without a corrective step?"},{"pt":"Dança social","en":"Social dance","drill":"In supervised practice choose a small curve. Use a familiar straight basic, a basic in place or an agreed stop depending on the music, available space and your partner’s response. Ask what they felt change first.","check":"Can you give one example of an exit you changed to accommodate the other person?"}],"sources":["https://www.districtzouk.com/pages/progressive-classes-for-brazilian-zouk","https://bathzouk.co.uk/library/fundamentals/moves/free-basic/","https://www.brazilianzoukcouncil.com/rules/judge-criteria","https://www.sierra-zouk.com/about?tab=schedule"]},{"n":19,"pt":"Básico no lugar","en":"Basic in place","aliases":[],"vocab":[{"pt":"Transferência de peso","en":"Weight transfer"},{"pt":"Pé de apoio","en":"Supporting foot"},{"pt":"Pé livre","en":"Free foot"}],"levels":[{"pt":"Duas marcas","en":"Two marks","drill":"Pick two floor marks under your shoes. Count a slow and two quicks on alternating feet. Repeat starting on the opposite side.","check":"Do both shoes finish above the same marks?"},{"pt":"Troca de apoio","en":"Change of support","drill":"Pause after the first three transfers. Brush the free shoe forward and back. Repeat after the other three.","check":"Can you move the free foot without shifting again?"},{"pt":"Pulso em dupla","en":"Shared pulse","drill":"Face a partner and mark two groups with a light hand connection. Take turns calling a pause after either group.","check":"Can both dancers name the next free foot without looking down?"}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/basico-no-lugar","https://bathzouk.co.uk/library/fundamentals/moves/basic-on-the-spot/","https://bathzouk.co.uk/library/fundamentals/concepts/stepping/"]},{"n":20,"pt":"Giro simples","en":"Simple turn","aliases":[],"vocab":[{"pt":"Abertura","en":"Opening"},{"pt":"Eixo","en":"Axis"},{"pt":"Giro à esquerda","en":"Left turn"}],"levels":[{"pt":"Preparação","en":"Preparation","drill":"Mark the first three steps. Pause facing your partner. In the 3D view, find the hand that will rise.","check":"Are the lead’s right and follow’s left free before the next slow?"},{"pt":"Volta completa","en":"Full revolution","drill":"Trace the follow’s chest arrow through the second group. Walk the route separately. Finish facing your starting direction.","check":"Can you mark left, right, left through the follow’s turn without traveling down the lane?"},{"pt":"Retorno à base","en":"Return to basic","drill":"Compare the raised hand to the follow’s support in Geometry. With a teacher, alternate a turn and a simple basic from the same preparation.","check":"Can the follow choose to stay facing you while both people continue the rhythm?"}],"sources":["https://www.brazilianzoukcouncil.com/educational/movement/giro-simples","https://bathzouk.co.uk/library/fundamentals/moves/simple-turn/","https://bathzouk.co.uk/library/fundamentals/concepts/compass-step/"]}],records=[{"file":"mare.mp3","title":"Maré Mansa","bpm":68,"beats":96,"style":"Warm keys & mallets","data":"music/5.mp3","length":84.70588235294117,"offset":0,"peaks":[100,58,37,45,84,45,34,43,92,64,42,43,80,36,39,42,93,82,48,39,70,83,39,37,29,98,56,37,42,83,33,33,51,92,62,50,43,79,52,31,44,75,75,51,38,69,57,39,29,34,94,58,36,49,77,42,34,40,87,60,42,41,80,41,44,43,74,74,51,39,65,68,40,38,31,100,56,44,44,82,35,35,40,86,66,48,46,72,50,39,45,80,68,58,39,67,63,37,28,36,97,56,37,46,81,45,35,39,100,63,50,39,80,44,41,35,70,78,53,43,68,60,42,41,36,94,55,39,42,80,32,33,35,90,65,46,46,80,49,38,46,76,74,46,35,67,60,36,45,43,100,55,46,59,98,47,34,39,89,64,45,43,80,41,37,44,82,72,49,34,68,68,42,38,41,99,57,34,50,79,36,34,37,87,63,50,49,76,51,28,45,76,70,51,36,68,60,46,31,47]},{"file":"janela.mp3","title":"Janela de Sol","bpm":78,"beats":96,"style":"Guitar & hand drums","data":"music/6.mp3","length":73.84615384615384,"offset":0,"peaks":[96,53,33,41,85,45,41,43,91,51,40,41,80,47,46,32,89,52,47,33,70,64,49,34,38,98,47,35,44,82,44,36,39,94,56,40,40,85,45,44,36,84,65,44,36,67,66,42,25,42,100,49,30,44,84,49,44,36,95,54,46,41,79,47,38,44,86,69,52,39,73,66,56,53,52,99,54,43,45,86,61,52,38,94,58,49,44,89,52,62,56,87,67,49,45,67,71,50,48,33,99,56,41,45,86,45,60,58,96,54,52,42,81,58,58,41,94,59,56,39,71,68,49,38,43,100,57,48,46,84,40,34,40,91,54,58,43,81,44,65,48,86,67,46,53,74,69,51,32,41,100,58,35,46,84,52,45,62,98,54,44,57,89,52,40,39,83,72,54,37,72,72,53,28,55,100,52,38,41,86,47,37,43,95,55,52,54,89,52,53,34,83,81,56,35,65,68,42,41,38]},{"file":"chuva.mp3","title":"Depois da Chuva","bpm":88,"beats":96,"style":"Electronic percussion & synths","data":"music/7.mp3","length":65.45454545454545,"offset":0,"peaks":[97,69,50,42,86,55,45,46,98,65,47,50,86,58,54,40,83,75,58,47,58,78,50,47,33,89,67,50,45,78,58,55,48,89,70,53,54,76,59,48,49,81,78,58,49,60,82,56,39,46,100,68,50,43,90,51,40,42,93,68,49,49,84,61,55,36,84,82,59,49,59,82,56,47,36,89,66,47,41,79,52,45,41,90,71,52,56,77,58,57,52,81,76,69,56,62,82,52,39,44,100,68,50,47,92,52,52,49,82,68,57,51,68,65,58,36,84,77,63,52,65,81,63,45,36,100,70,52,46,90,56,46,44,91,66,53,52,77,60,54,52,80,82,62,50,60,83,49,36,41,99,68,49,42,87,50,47,49,82,68,52,48,67,64,54,40,76,78,62,52,60,76,52,39,40,100,64,51,46,92,55,49,47,93,71,53,53,81,64,54,47,81,77,67,53,59,82,51,43,45]}],spokenScore={"basic":[["Feel both quicks.","Keep your feet on two rails.","Halve the distance.","Back.","Forward."],["Sinta os dois rápidos.","Mantenha os pés nos trilhos.","Encurte o passo.","Trás.","Frente."]],"vir":[["Make room on your right.","Open from your chest.","Wait for their balance.","Open.","Return."],["Dê espaço à direita.","Abra o peito.","Espere o equilíbrio.","Abra.","Volte."]],"lat":[["Leave their lane clear.","Keep your chest available.","Change the width.","Left.","Right."],["Deixe a passagem livre.","Acompanhe com o peito.","Varie a distância.","Esquerda.","Direita."]],"open":[["Prepare the opening.","Turn on your own axis.","Leave a choice to stay.","Approach.","Invite."],["Prepare a abertura.","Gire no seu eixo.","Permita uma pausa.","Chegue.","Convide."]],"alt":[["Turn without contact.","Find your balance first.","Trade turns on the bass.","Your turn.","Their turn."],["Gire sem contato.","Ache seu equilíbrio.","Alterne no grave.","Sua vez.","Agora você."]],"wave":[["Let your knees soften.","Let your ribs follow.","Keep the steps in time.","Ripple.","Release."],["Relaxe os joelhos.","Solte as costelas.","Mantenha o ritmo.","Onda.","Solte."]],"orbit":[["Trace a small arc.","Keep the gap steady.","Exit on a new line.","Around.","Face in."],["Faça um arco curto.","Mantenha a distância.","Saia em outra linha.","Gire.","De frente."]],"travel":[["Right foot free.","Travel, then turn.","Check the exit lane.","Retreat.","Basic."],["Pé direito livre.","Primeiro, desloque.","Confira a saída.","Recue.","Básico."]],"yo":[["Start with no contact.","Find the pause.","Let the exit breathe.","Make room.","Unwind."],["Comece sem contato.","Sinta a pausa.","Espere a saída.","Espaço.","Volte."]],"bonus":[["Mark this one solo.","Trace the passing lane.","Wait for the extra half.","Pass.","Return."],["Pratique sem contato.","Libere a passagem.","Espere a meia-volta.","Passe.","Volte."]],"choice":[["Keep the turn in place.","Wait for the finish.","Choose the smaller path.","Approach.","Stay.","Back.","Forward."],["Mantenha o giro no lugar.","Espere o fim.","Escolha o menor caminho.","Chegue.","Fique.","Trás.","Frente."]],"move":[["Let the turn travel.","Make room behind you.","Choose the longer path.","Approach.","Travel.","Back.","Forward."],["Deixe o giro viajar.","Dê espaço atrás.","Escolha o caminho longo.","Chegue.","Recue.","Trás.","Frente."]],"elastic":[["Let the gap grow.","Use soft elbows.","Wait for the return.","Away.","Return."],["Abra o espaço.","Relaxe os braços.","Espere a volta.","Afaste.","Volte."]],"balanco":[["Three steps each way.","Choose a diagonal.","Keep the gap steady.","Travel back.","Travel forward."],["Três passos.","Na diagonal.","Mantenha o espaço.","Recue.","Avance."]],"viralat":[["Clear the track.","Wait for the pivot.","Choose the side step.","Open.","Side."],["Libere a linha.","Espere o pivô.","Escolha o lado.","Abra.","Lado."]],"leaderturn":[["Keep hands free.","Turn on your own.","Find your partner.","Prepare.","Turn right."],["Mãos livres.","Gire no seu eixo.","Olhe à frente.","Prepare.","Direita."]],"pairturn":[["Turn then travel.","Leave hands free.","Wait for the finish.","Your turn.","Together.","Their turn.","Together."],["Gire e caminhe.","Mãos livres.","Espere o fim.","Sua vez.","Juntos.","Espere.","Juntos."]],"bonusleft":[["Start on three.","Clear the left lane.","Wait for the finish.","Pass.","Return."],["Comece no três.","Espaço à esquerda.","Espere o fim.","Passe.","Volte."]],"piao":[["Keep your own axis.","Face the center.","Check the space.","Around.","Finish."],["Mantenha seu eixo.","Olhe para o centro.","Veja o espaço.","Gire.","Conclua."]],"transition":[["Pick an exit.","Keep both quicks.","Find a clear line.","Circle.","Choose.","Back.","Forward."],["Escolha a saída.","Marque os rápidos.","Libere a linha.","Gire.","Escolha.","Trás.","Frente."]]};
const levelNames=['Foundation','Variation','Advanced'];
function skill(n){return book.tiers[n-1]||0}
function changeSkill(n,l){book.tiers[n-1]=l;saveBook();if(n===1||n===unit+2)buildSteps(n)}
let lastClip=0;
function stopClip(){++lastClip;if(voice)voice.pause()}
function playClip(k){
  stopClip();const id=lastClip;
  if(!speeches[k])return;
  voice=new Audio(speeches[k]);
  voice.play().catch(()=>{if(id===lastClip&&page==='music')set('musicInfo','Open this file in a browser with audio enabled.')})
}
function wordClip(t){let index=names.findIndex(x=>x===t);return index>=0?wordKeys[index]:null}
function pronounceIt(t){
 if(page==='studio')stopStudio();if(page==='practice')halt();stopClip();
 const pos=bank.findIndex(a=>names[a[0]]===t);
 if(pos>=0)listen(pos);else if(wordClip(t))playClip(wordClip(t))
}
function buildSteps(n){
 const l=method[n-1],target=$(n===1?'basicLadder':'studyLadder'),k=skill(n),v=l.levels[k];
 target.replaceChildren();
 const hd=el('div',undefined,'between'),tabs=el('div',undefined,'segment');
 levelNames.forEach((txt,i)=>{
   let b=el('button',txt+(book.skills[3*(n-1)+i]?' ✓':''));b.setAttribute('aria-pressed',k===i);
   b.onclick=()=>changeSkill(n,i);tabs.append(b);
 });
 hd.append(el('h3','Your practice level'),tabs);target.append(hd);
 const line1=el('div',undefined,'row titleline'),cols=el('div',undefined,'minilearn');
 const tag=el('strong',v.pt,'me');tag.lang='pt-BR';line1.append(tag,el('span',v.en,'small'));
 const first=el('div'),second=el('div'),check=el('input'),label=el('label',undefined,'pass');
 check.type='checkbox';check.checked=book.skills[(n-1)*3+k];
 check.onchange=()=>{book.skills[(n-1)*3+k]=check.checked;saveBook();tabs.children[k].textContent=levelNames[k]+(check.checked?' ✓':'')};
 label.append(check,el('span',v.check));first.append(line1,el('p',v.drill),label);
 let go=el('button','Practice with music ›','txtlink');go.onclick=()=>openMusic(n,n===1?0:part);const ear=el('button','▷ Hear drill','txtlink');
 const drillKey='drill-'+(n-1)+'-'+k;
 if(!speeches[drillKey])ear.textContent='▷ Hear name';
 ear.onclick=()=>{if(page==='studio')stopStudio();else halt();playClip(speeches[drillKey]?drillKey:course[n-2]?.sayName)};
 const actions=el('div',undefined,'row');actions.append(ear,go);first.append(actions);
 second.append(el('div','Português do Brasil · Tap to hear','small titleline'));
 const tags=el('div',undefined,'row tags'),feedback=el('p','Listen, say the name, then trace its shape.','small answer');
 let all=[{pt:l.pt,en:l.en},...l.aliases.map(pt=>({pt,en:l.en+' · alternate name'})),...l.vocab];
 for(const w of all){
  let b=el('button',w.pt);b.lang='pt-BR';b.title=w.en;b.onclick=()=>{
   pronounceIt(w.pt);feedback.textContent=w.pt+'  ·  '+w.en;
   for(const button of tags.children)button.setAttribute('aria-pressed',b===button)
  };tags.append(b)
 }
 second.append(tags,feedback);
 const demo=l.sources.filter(url=>url.includes('/educational/movement/'));
 for(let link of demo){
   let a=el('a','Council demo · '+link.split('/').pop().replaceAll('-',' ')+' ↗');a.href=link;a.target='_blank';a.rel='noopener';second.append(a)
 }
 let refs=el('details');refs.append(el('summary','Sources and variations'));
 for(let url of l.sources.filter(u=>!demo.includes(u))){
   let ref=el('a',new URL(url).hostname.replace(/^www\./,'')+' ↗');ref.href=url;ref.rel='noopener';ref.target='_blank';refs.append(ref)
 }
 refs.append(el('p','This sequence is a practice model. Names, timing and entries vary by school. Use your instructor’s handholds and work on unfamiliar partnered options in class.','small'));
 second.append(refs);cols.append(first,second);target.append(cols)
}
function cleanSkill(x){return {tiers:Array.from({length:course.length+1},(_,i)=>[0,1,2].includes(x?.tiers?.[i])?x.tiers[i]:0),skills:Array.from({length:(course.length+1)*3},(_,i)=>x?.skills?.[i]===true)}}
function filterWords(){
 const fold=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const key=fold($('nameSearch').value.trim());
 let number=0,top=-1;
 listbuttons.forEach((b,i)=>{let row=bank[i];let match=fold(names[row[0]]+' '+row[2]).includes(key);b.hidden=!match;if(match){number++;if(top===-1)top=i}});
 for(let c of $('vocab').querySelectorAll('.collection')){let j=c.nextElementSibling;c.hidden=true;while(j&&j.tagName==='BUTTON'){if(!j.hidden){c.hidden=false;break}j=j.nextElementSibling}}
 set('wordTotal',number+' of '+bank.length+' entries');$('vocab').scrollTop=0;
 if(top!==-1&&key)openTerm(top)
}
$('nameSearch').oninput=filterWords;
$('mxStudy').onclick=()=>openMusic(unit+2,part);
$('mxBasic').onclick=()=>openMusic(1,0);
function resetSearch(){$('nameSearch').value='';filterWords()}

const videoReview=(()=>{
  const panel=$('reviewPane'), clip=$('rvVideo'), input=$('rvFile'), range=$('rvScrub');
  const welcome='Use a clip with your feet and shoulders visible. Choose the matching lesson, tempo and practice mode above.';
  let url='', spec=null, start=0, span=0, frame=0, onePhrase=false, quieting=false;
  const ready=()=>!!url && clip.readyState>=1 && Number.isFinite(clip.duration) && clip.duration>0 && !clip.error;
  const end=()=>Math.min(clip.duration,start+span);
  const clock=t=>{
    const cs=Math.round(t*100);
    return Math.floor(cs/6000)+':'+String(Math.floor(cs/100)%60).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0');
  };
  function draw(pos=clip.currentTime){
    if(!spec||!ready()||!panel.open||!$('reviewFloor').clientWidth)return;
    const {scene,block,bpm,stretch}=spec, n=block.steps.length;
    const rel=pos-start, beat=rel*bpm/(60*stretch);
    const limit=end()-start;
    let i=0;
    while(i+1<n && timeAt(i+1)<=beat+1e-6)i++;
    const idx=rel<-.0001?0:i+1;
    const fraction=idx?clamp((beat-timeAt(i))/lengthAt(i)):1;
    const offset=scene.offset||0, count=counts[(i+offset)%6];
    const where=idx===0?'Before start':rel>=span-.0001?'Phrase end':'Count '+count+' · '+idx+' / '+n;
    set('rvCount',where);
    const support=scene.frames[idx].map(p=>p.support?'R':'L').join(' / ');
    set('rvFeet',support);
    $('reviewFloor').setAttribute('aria-label',where+'. '+(idx?'Stepping feet':'Starting weight')+' for you and your partner, '+support+'.');
    range.value=limit>0?Math.round(clamp(rel/limit)*1000):0;
    const elapsed=Math.max(0,Math.min(limit,rel)).toFixed(2)+' / '+span.toFixed(2)+' s';
    set('rvElapsed',elapsed);
    range.setAttribute('aria-valuetext',where+', '+elapsed);
    renderFloor(scene,'both',idx,fraction,false,block,'reviewFloor');
  }
  function controls(){
    const playing=!clip.paused&&!clip.ended;
    set('rvPlay',playing?'Ⅱ Pause':'▶ Play phrase');
    if(!ready()||!spec)return;
    set('rvStart','First step at '+clock(start));
    $('rvEarlier').disabled=start<.0001;
    $('rvLater').disabled=clip.duration-start<=.051;
    const short=end()-start<span-.025;
    set('rvHint',short?'The recording ends early. Move the first step earlier to see the whole phrase.':'Compare your stepping foot and chest direction at each count.');
  }
  function stop(){
    if(quieting)return;
    onePhrase=false;
    cancelAnimationFrame(frame);
    clip.pause();
    controls();
  }
  function tick(){
    if(clip.paused||clip.ended||!ready())return;
    if(onePhrase && clip.currentTime>=end()){
      stop();
      clip.currentTime=end();
      draw(end());
      return;
    }
    draw();
    frame=requestAnimationFrame(tick);
  }
  function update(){
    stop();
    if(!ready() || !panel.open)return;
    spec=reviewSpec();
    if(!spec)return;
    const {block,bpm,stretch,scene,label}=spec;
    span=timeAt(block.steps.length)*60*stretch/bpm;
    const first=counts[scene.offset||0];
    set('rvLesson',label+' · '+(stretch===2?'Basic':'Dance')+' · '+Number((bpm/stretch).toFixed(1))+' BPM');
    set('rvNotice','Pause the video where your first step begins on count '+first+'. Choose “Set first step here”, then play the phrase or drag the slider.');
    controls();draw();
  }
  function setStart(t){
    stop();
    start=Math.min(Math.max(0,clip.duration-.05),Math.max(0,t));
    clip.currentTime=start;
    controls();draw(start);
  }
  function clear(message=welcome){
    stop();spec=null;start=0;span=0;
    const prev=url;url='';
    clip.removeAttribute('src');clip.load();
    if(prev)URL.revokeObjectURL(prev);
    $('rvWork').hidden=$('rvClear').hidden=true;
    set('rvChoose','Choose a video');set('rvNotice',message);
  }
  $('rvChoose').onclick=()=>input.click();
  $('rvClear').onclick=()=>clear();
  input.onchange=()=>{
    const file=input.files[0];
    if(!file)return;
    input.value='';
    clear('Opening your clip…');
    url=URL.createObjectURL(file);
    $('rvClear').hidden=false;
    clip.src=url;
    clip.load();
  };
  clip.onloadedmetadata=()=>{
    if(!url)return;
    if(!ready()){
      clear('This recording has no readable duration. Try a standard MP4 file.');
      return;
    }
    $('rvWork').hidden=false;
    set('rvChoose','Change video');
    clip.playbackRate=+$('rvSpeed').value;
    update();
  };
  clip.onerror=()=>{
    if(url && clip.error)clear('This browser could not play the clip. Try exporting an MP4 with H.264 video.');
  };
  clip.onplay=()=>{
    if(!panel.open || !ready()){stop();return}
    quieting=true;
    try{silencePractice()}finally{quieting=false}
    controls();cancelAnimationFrame(frame);tick();
  };
  clip.onpause=()=>{cancelAnimationFrame(frame);if(clip.paused)onePhrase=false;controls();draw()};
  clip.onseeked=clip.ontimeupdate=()=>draw();
  clip.onended=()=>{stop();draw()};
  $('rvSpeed').onchange=()=>{clip.playbackRate=+$('rvSpeed').value};
  $('rvAnchor').onclick=()=>setStart(clip.currentTime);
  $('rvEarlier').onclick=()=>setStart(start-.05);
  $('rvLater').onclick=()=>setStart(start+.05);
  $('rvPlay').onclick=async()=>{
    if(!ready()||!spec)return;
    if(!clip.paused){stop();return}
    if(clip.currentTime<start || clip.currentTime>=end()-.025)clip.currentTime=start;
    clip.playbackRate=+$('rvSpeed').value;
    onePhrase=true;
    try{await clip.play()}catch(e){
      if(e.name!=='AbortError' && ready()){
        stop();set('rvNotice','Playback was interrupted. Try the video’s own play button.');
      }
    }
  };
  range.oninput=()=>{
    if(!ready()||!spec)return;
    const pos=start+(end()-start)*Number(range.value)/1000;
    stop();clip.currentTime=pos;draw(pos);
  };
  panel.ontoggle=()=>{if(panel.open)update();else stop()};
  new ResizeObserver(()=>draw()).observe($('reviewFloor'));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>draw());
  window.addEventListener('pagehide',e=>{if(e.persisted)stop();else if(url)clear()});
  return {update,stop};
})();

const rhythmRoom=(()=>{
const defaults=[[2,0,8],[2,4,7],[0,5,11],[1,8,9],[3,7,10],[4,6,12],[2,8,11],[0,9,13],[1,5,6],[6,11,14]];
const basicBlock={key:'basic',title:'Passo básico',steps:[
 ['!Step back','Left back','Right forward','Let your weight travel a little back on your left.'],
 ['Keep traveling','Right farther back','Left farther forward','Pass your left with the right. Keep the feet on separate tracks.'],
 ['Change weight','Left in place','Right in place','Shift left. Your right is free.'],
 ['!Step forward','Right forward','Left back','Return forward on your right.'],
 ['Keep traveling','Left farther forward','Right farther back','Let the left pass the right, then settle.'],
 ['Change weight','Right in place','Left in place','Change weight onto your right. Start again on your left.']
]};

let sequence=[],num=2,route=0,trackIndex=0,source=0,stretch=2,spec,phaseB=0,running=false,waiting=false,lastDraw=-1,raf=0,epoch=0,musicOut,narrator,nodes=[],preparedEvents=[],pattern='',ticker=0;
let musicDuck=null;
let drill=null;
let cursor=0,baseClock=0,full=0,ended=false,loaded=null,audioCache=null,imported=null,original=null,worker=null,importVersion=0,tab=0;
const current=()=>method[num-1], tracks=()=>num===1?[basicBlock]:course[num-2].blocks;
// Only local practice choices survive a reload. Media files, transport and focus stay transient.
const practiceKey=profileKey+'practiceOptions';
try{
 const prefs=JSON.parse(localStorage.getItem(practiceKey))||{};
 if(prefs.pace===1)stretch=1;
 if(typeof prefs.paths==='boolean')$('songPaths').checked=prefs.paths;
 if([...$('mxVoice').options].some(o=>o.value===prefs.voice))$('mxVoice').value=prefs.voice;
 if(Number.isInteger(prefs.track)&&records[prefs.track])trackIndex=prefs.track
}catch{}
let localTrack=trackIndex;
function savePractice(){
 if(source===0)localTrack=trackIndex;
 const prefs={pace:stretch,paths:$('songPaths').checked,voice:nn(),track:localTrack};
 try{localStorage.setItem(practiceKey,JSON.stringify(prefs))}catch{}
}
function showPace(){
 press('slowMx',stretch===2);press('fastMx',stretch===1)
}
showPace();

// One silent clock for the single pass, Continuous and Focus. An explicit
// choice takes precedence over Focus's default for this preview only.
let preview=null, demoHandle=0;
const inFocus=()=>document.documentElement.hasAttribute('data-dance-focus');
const repeating=()=>preview?.continuous??inFocus();
const cycling=()=>repeating()||!!preview?.returning;
function updateDemoButton(){
 const active=!!preview?.playing;
 const resume=preview&&preview.beat>0&&preview.beat<timeAt(spec.block.steps.length);
 press('demoMove',active);
 const loop=repeating();
 const selected=loop&&!!preview&&(preview.playing||preview.paused);
 press('continuous',selected);
 $('continuous').title=selected?'Finish the current pass without repeating':'Play the whole figure on repeat without sound';
 set('demoLabel',active?'Pause steps':preview?.paused?'Resume':loop?'Loop steps':resume?'Continue':preview?'Replay steps':'Watch steps');
 $('demoMove').title=active?'Pause the animation':loop?'Keep dancing through each repeat':'Watch one phrase without sound'
}
function setPracticeFocus(on){
 if(on)videoReview.stop();
 document.documentElement.toggleAttribute('data-dance-focus',on);
 press('focusPractice',on);
 set('handsFreeLabel',on?'Exit':'Focus');
 $('focusPractice').setAttribute('aria-label',on?'Exit focus':'Focus');
 $('focusPractice').title=on?'Show navigation (Escape)':'Hide navigation and repeat the steps';
 updateDemoButton();
 window.scrollTo(0,0)
}
setPracticeFocus(false);
$('focusPractice').onclick=()=>inFocus()?mix.exitView():setPracticeFocus(true);
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&inFocus()&&!event.defaultPrevented&&!document.querySelector('dialog[open]')){
   if(game.active()){game.exit();return}
   if(jam.active()){jam.exit();return}
   const dancing=mix.active();
   mix.exitView();$(dancing?'mixMoves':'focusPractice').focus()
 }
});
$('soundToggle').onclick=()=>{
 const panel=$('soundSettings');
 panel.hidden=!panel.hidden;
 $('soundToggle').setAttribute('aria-expanded',String(!panel.hidden));
 if(!panel.hidden)panel.scrollIntoView({block:'nearest'})
};
function cancelDemo(){
 cancelAnimationFrame(demoHandle);preview=null;
 $('demoInspect').hidden=true;updateDemoButton()
}
function inspectBeat(step,back=!!shownLane?.back){
 if(mix.active()){mix.inspect(step);return}
 if(drill){
   stopIt();videoReview.stop();
   const beat=drill.landing(beatAt(cursor),step,beatAt(full));
   if(atBeat(beat)<full)seekTo(atBeat(beat));
   return
 }
 stopIt();videoReview.stop();
 const count=spec.block.steps.length;
 const j=Math.max(0,Math.min(count-1,step));
 preview={beat:timeAt(j+1),manual:j,playing:false,back};
 updateDemoButton();
 paintNow(true)
}
$('demoSeek').oninput=()=>{
 if(preview?.manual==null)return;
 const step=preview.manual;
 preview.paused=false;
 preview.beat=timeAt(step)+lengthAt(step)*(+$('demoSeek').value/100);
 updateDemoButton();
 paintNow(true)
};
function demoTick(now){
 if(!preview?.playing||page!=='music')return;
 const end=timeAt(spec.block.steps.length);
 const elapsed=Math.max(0,now-preview.since)/1000/span();
 const beat=preview.start+elapsed/stretch;
 const cycle=end+(spec.home.closed?0:spec.home.beats);
 if(cycling()){
   if(beat>=cycle){
     preview.fresh=false;
     if(preview.returning){
       // Turning repeat off during the walk back completes the incoming
       // pass. Keep the same clock across the return, including a pause.
       preview.returning=false;
       preview.start=beat%cycle;
       preview.since=now
     }
   }
   preview.beat=beat%cycle
 }
 else{
   preview.beat=Math.min(end,beat);
   if(beat>=end){preview.playing=false;updateDemoButton()}
 }
 paintNow(true);
 if(preview.playing)demoHandle=requestAnimationFrame(demoTick)
}
$('demoMove').onclick=()=>{
 if(preview?.playing){
   preview.playing=false;cancelAnimationFrame(demoHandle);
   preview.paused=true;
   updateDemoButton();
   const pose=DanceFlow.previewPose(spec,preview.beat,cycling(),preview.fresh);
   preview.back=pose.score.block.key==='bonusreturn';
   if(preview.back||pose.score===spec&&pose.stride?.[0].swing.figure!=='mark'&&preview.beat<timeAt(spec.block.steps.length)){
     preview.manual=pose.idx-1;
     preview.pausePoint=stillSteps()?1:pose.f
   }
   paintNow(true);return
 }
 startDemo(preview?.continuous)
};
function startDemo(continuous,restart=false){
 let start=restart?0:preview?.beat||0;
 if(!restart&&preview?.manual!=null&&!preview.paused){
   const j=preview.manual;
   start=DanceFlow.previewBeat(spec,j,clamp((start-timeAt(j))/lengthAt(j)),preview.back)
 }
 const returning=!restart&&!!(preview?.returning||preview?.back&&!(continuous??inFocus()));
 if(start>=timeAt(spec.block.steps.length)&&!returning&&!(continuous??inFocus()))start=0;
 const fresh=restart||!preview||preview.fresh!==false;
 stopIt();videoReview.stop();set('musicInfo','');
 preview={beat:start,since:performance.now(),start,playing:true,fresh,continuous,returning};
 updateDemoButton();demoTick(preview.since)
}
$('continuous').onclick=()=>{
 if(!preview?.playing&&!preview?.paused){startDemo(true,true);return}
 preview.continuous=!repeating();
 preview.returning=!preview.continuous&&preview.beat>=timeAt(spec.block.steps.length);
 if(preview.continuous&&!preview.playing){startDemo(true);return}
 updateDemoButton()
};
const playingTrack=()=>source===0?records[trackIndex]:imported;
const tempo=()=>playingTrack().bpm, span=()=>60/tempo();
const nn=()=>$('mxVoice').value,blockHere=()=>tracks()[route];
const prettyBpm=b=>Math.round(b*10)/10+' BPM';
const grid=()=>playingTrack().beatTimes;
function beatAt(sec){
 const g=grid(),dt=span(),off=playingTrack().offset||0;
 if(!g?.length||sec<=g[0])return (sec-off)/dt;
 const last=g.length-1;
 if(sec>=g[last])return last+(sec-g[last])/dt;
 let a=0,b=last;
 while(b-a>1){let m=(a+b)>>1;if(g[m]>sec)b=m;else a=m}
 return a+(sec-g[a])/(g[a+1]-g[a])
}
function atBeat(b){
 const g=grid(),k=Math.floor(b),off=playingTrack().offset||0;
 if(!g?.length||b<0)return off+b*span();
 if(k>=g.length-1)return g.at(-1)+(b-g.length+1)*span();
 return g[k]+(b-k)*(g[k+1]-g[k])
}
function setButton(){
 const tag=waiting?'Cancel':running?'Pause':ended?'Replay':cursor?'Resume':'Play';
 const button=$('mxPlay');button.title=tag;button.setAttribute('aria-label',tag);button.dataset.state=waiting?'wait':running?'run':'idle';
 
 if(drill){
   set('drillPlay',tag==='Play'?'Play drill':tag);
   $('drillPlay').setAttribute('aria-pressed',String(running))
 }
}
function levels(){
 if(musicOut)musicOut.gain.setTargetAtTime(+$('songLevel').value/100,ctx.currentTime,.024);
 if(narrator)narrator.gain.setTargetAtTime(+$('coachLevel').value/100,ctx.currentTime,.024);
 if(drill&&!running)paintNow(true)
}
function clockPosition(){
 
 return running?Math.max(0,Math.min(full,ctx.currentTime-baseClock)):cursor
}
function cutNodes(){
 let old=nodes;nodes=[];
 if(drill)drill.voices=[];
 for(let x of old){x.onended=null;try{x.stop()}catch{}x.disconnect()}
}
function stopIt(reset=false){
 cancelDemo();
 if(running)cursor=clockPosition();
 ++epoch;cancelAnimationFrame(raf);clearInterval(ticker);stopClip();
 running=waiting=false;
 cutNodes();musicDuck?.disconnect();musicDuck=null;musicOut?.disconnect();narrator?.disconnect();musicOut=narrator=null;
 if(reset){cursor=phaseB=0;ended=false}
 setButton()
}
function cleanEnd(){
 stopIt();cursor=full;ended=true;setButton();redraw(true);
 if($('songLoop').getAttribute('aria-pressed')==='true'){begin();return}
 set('musicInfo','Song complete. Check your balance and save one observation.')
}
async function prepareCoach(){
 if(drill)return RhythmDrill.prepare(drillPlan(),decodeDrill);
 const cueList=calls();
 return Promise.all(cueList.map(async c=>({...c,buf:await decodeSpeech(c.id)})))
}
function createBus(){
 narrator=ctx.createGain();narrator.connect(ctx.destination);narrator.gain.value=+$('coachLevel').value/100
}
function cueAt(index,cycle,when,speed=1){
 const p=preparedEvents[index],b=cycle*96+p.at,next=(preparedEvents[index+1]?.at??96)+cycle*96;
 let gap=(Math.min(atBeat(next),full||Infinity)-atBeat(b))/speed-.023,rate=Math.max(1,p.buf.duration/gap);
 if(gap<=0||rate>1.22||when<ctx.currentTime-.13)return;
 if(musicDuck){
  const g=musicDuck.gain;
  g.setTargetAtTime(.49,Math.max(ctx.currentTime,when-.042),.014);
  g.setTargetAtTime(1,when+p.buf.duration/rate-.008,.14)
 }
 playPiece(p.buf,Math.max(ctx.currentTime,when),rate,narrator)
}
function scheduleSong(){
 if(drill){scheduleDrill(preparedEvents,cursor);return}
 // Everything in a local session is scheduled against the same sample clock.
 for(let cycle=0;cycle*96<beatAt(full);cycle++){
   for(let i=0;i<preparedEvents.length;i++){
    const sec=atBeat(96*cycle+preparedEvents[i].at);
    if(sec<cursor-.002||sec+preparedEvents[i].buf.duration/1.22>full)continue;
    cueAt(i,cycle,baseClock+sec)
   }
 }
}
function tick(){
 if(!running)return;
 cursor=clockPosition();
 
 redraw();raf=requestAnimationFrame(tick)
}
function loadTrack(item){
 if(loaded!==item){
   loaded=item;
   audioCache=source===2?Promise.resolve(original):decodeLocal(item.data).catch(error=>{
     if(loaded===item)loaded=null;
     throw error
   })
 }
 return audioCache
}
async function begin(){
 cancelDemo();
 if(waiting||running){stopIt();redraw(true);return}
 if(ended){ended=false;cursor=0;if(drill)resetDrill(drill.right)}
 videoReview.stop();stopClip();set('musicInfo','');
 const stage=$('studioUnit'),bounds=stage.getBoundingClientRect?.();
 if(bounds&&(bounds.top<0||bounds.bottom>window.innerHeight)&&bounds.height<=window.innerHeight)stage.scrollIntoView({block:'center'});
 const id=++epoch;waiting=true;setButton();
 try{
   const awake=prepAudio(),item=playingTrack();
   const [song,lines]=await Promise.all([loadTrack(item),prepareCoach(),awake]);
   if(id!==epoch)return;
   full=song.duration;if(cursor>=full-.005)cursor=0;
   preparedEvents=lines;createBus();musicOut=ctx.createGain();musicOut.connect(ctx.destination);
   musicOut.gain.value=+$('songLevel').value/100;
   baseClock=ctx.currentTime+.065-cursor;
   musicDuck=ctx.createGain();musicDuck.connect(musicOut);
   const music=playPiece(song,baseClock+cursor,1,musicDuck,cursor);
   music.onended=()=>{if(id===epoch&&running)cleanEnd()};
   scheduleSong();running=true;waiting=false;setButton();tick()
 }catch(e){
   if(id!==epoch)return;
   loaded=null;stopIt(true);set('musicInfo','Could not play this track. Check your browser’s audio settings or choose another file.');redraw(true);console.warn(e)
 }
}
function seekTo(sec){
 const resume=running||waiting;stopIt();cursor=Math.max(0,Math.min(full-.03,sec));ended=false;
 set('musicInfo','');setButton();redraw(true);
 if(resume)begin()
}
function redraw(force=false){
 phaseB=ended?96:mod(Math.max(0,beatAt(cursor))+1e-8,96);
 paintNow(force);
 if(!dragging)set('elapsed',fmt(cursor));set('songTimer',fmt(full));
 if(!dragging){
   $('songSeek').value=Math.round(cursor/Math.max(.1,full)*10000);
   $('songSeek').setAttribute('aria-valuetext',fmt(cursor)+' of '+fmt(full))
 }
 drawWave()
}
let dragging=false,previousWave='';
function drawWave(){
 if(page!=='music')return;
 const val=+$('songSeek').value/10000,key=Math.floor(val*600)+'/'+$('waveform').clientWidth;
 if(previousWave===key)return;
 previousWave=key;
 const [c,w,h]=canvas('waveform'),wave=playingTrack().peaks;
 if(!w||!h||!wave)return;
 const bars=Math.min(wave.length,Math.floor(w/3)),step=w/bars;
 let light=col('me'),dark=col('soft');
 for(let i=0;i<bars;i++){
  let y=wave[Math.floor(i/bars*wave.length)]*.008*h;
  c.fillStyle=i/bars<val?light:dark;c.globalAlpha=i/bars<val?1:.65;
  c.fillRect(i*step,(h-y)/2,Math.max(1,step-1.25),y)
 }
 c.fillStyle=light;c.globalAlpha=1;c.fillRect(Math.min(w-2,val*w),0,2,h)
}
// Rhythm drills keep the selected track and its transport. Only the score
// and the spoken events change. No animation, fade or cue uses a second timer.
const drillAvailable=()=>['basic','vir','lat'].includes(spec.block.key);
function resetDrill(right){
 drill=right==null?null:{...Foundation.create(spec,right,stretch,beatAt),requests:[],voices:[]};
 const enabled=!!drill;
 $('music').classList.toggle('drilling',enabled);
 $('drillBar').hidden=$('drillPlay').hidden=$('drillExit').hidden=!enabled;
 $('drillOpen').hidden=enabled||!drillAvailable();
 $('demoMove').hidden=$('continuous').hidden=enabled;
 for(const button of $('drillBar').querySelectorAll('[data-start-foot]')){
   button.setAttribute('aria-pressed',String((button.dataset.startFoot==='R')===!!right))
 }
 if(enabled)setButton()
}
function drillPlan(){
 const size=beatAt(full);
 if(!drill.plan||drill.plan.role!==cast.role||drill.plan.voice!==nn()||drill.plan.until!==size){
   drill.plan=RhythmDrill.plan({scene:drill.score.scene,pace:stretch,voice:nn(),role:cast.role,
     countIn:drill.first,until:size,recall:drill.requests})
 }
 return drill.plan
}
// prepAudio has already started loading the two rhythm words. Share the
// same decoded buffers, including during a cold first play.
const decodeDrill=id=>id==='slow'||id==='quick'?loads.then(()=>voices[id]):decodeSpeech(id);
function scheduleDrill(events,from){
 const gain=musicDuck.gain;
 const cut=baseClock+from;
 // Keep the song node and any word already in progress. A recall only
 // replaces cues from the announcing foot onward.
 for(const item of drill.voices)if(item.when>=cut-.001){
   item.node.stop();item.node.disconnect()
 }
 drill.voices=drill.voices.filter(v=>v.when<cut-.001);
 gain.cancelScheduledValues(cut);
 gain.setTargetAtTime(1,cut,.025);
 events.forEach((e,i)=>{
   const sec=atBeat(e.at),when=baseClock+sec;
   if(sec<from-.001||sec>=full||when<ctx.currentTime-.015)return;
   const fit=RhythmDrill.fit(e,events[i+1]?.at??Infinity,atBeat,full);
   if(!fit)return;
   const {rate,offset,duration}=fit;
   const node=playPiece(e.buf,when,rate,narrator,offset,duration);
   drill.voices.push({node,when});
   if(+$('coachLevel').value){
     gain.setTargetAtTime(.55,Math.max(cut,when-.025),.012);
     gain.setTargetAtTime(1,when+duration/rate,.095)
   }
 })
}
$('drillRecall').onclick=async()=>{
 if(!drill||waiting||nn()==='none')return;
 const active=drill,token=epoch,beat=beatAt(clockPosition());
 const old=drillPlan();
 const requests=active.requests.filter(t=>t<beat);
 const next=RhythmDrill.plan({scene:active.score.scene,pace:stretch,role:cast.role,
   voice:nn(),countIn:active.first,until:old.until,recall:[...requests,beat]});
 const cue=next.recalls.at(-1);
 if(cue?.requested!==beat){set('musicInfo','The track is almost over. Restart for the full count-in.');return}
 if(running){
   const events=await RhythmDrill.prepare(next,decodeDrill);
   if(token!==epoch||active!==drill||!running)return;
   scheduleDrill(events,atBeat(cue.at))
 }
 active.requests=[...requests,beat];active.plan=next;
 redraw(true)
};
function chooseDrill(right){
 const resume=running||waiting;
 stopIt(true);videoReview.stop();set('musicInfo','');
 resetDrill(right);redraw(true);
 if(resume)begin()
}
$('drillOpen').onclick=()=>{
 chooseDrill(false);
 $('drillPlay').focus({preventScroll:true});
 $('music').querySelector('.stepPlayback').scrollIntoView({block:'nearest'})
};
$('drillExit').onclick=()=>{
 stopIt(true);resetDrill(null);redraw(true);
 $('drillOpen').focus({preventScroll:true})
};
$('drillPlay').onclick=()=>begin();
$('startHelp').onclick=()=>{
 if(running||waiting){stopIt();redraw(true)}
 $('startGuide').showModal()
};
for(const button of $('drillBar').querySelectorAll('[data-start-foot]')){
 button.onclick=()=>{
   const right=button.dataset.startFoot==='R';
   if(drill&&drill.right!==right)chooseDrill(right)
 }
}
function paintDrill(){
 const plan=drillPlan(),beat=beatAt(cursor)+1e-8,pose=drill.at(cursor);
 const {score,step}=pose,{scene,block}=score;
 const intro=beat<plan.first,j=step??0,follow=cast.role==='follow',both=cast.role==='both';
 const row=block.steps[j],cue=RhythmDrill.status(plan,beat);
 const next=Math.max(0,Math.ceil(cue.next-beat));
 const number=Math.floor((beat-plan.first)/plan.bar)+1;
 const muted=nn()==='none'||!+$('coachLevel').value;
 const counting=intro&&next<=4;
 const first=plan.intro.foot;
 const name=both?current().pt:row[follow?2:1];
 const side=drill.right?'Timing comparison':'Rhythm drill';
 const count=j%3===2?counts[j-1]+' &':counts[j];
 set('songSection',intro?side:labels[j]+' · Count '+count+' · '+(both?'Both':follow?'Follow':'Lead'));
 set('musicRound',ended?'Finished':intro?(running||cursor?'Start in '+next+(next===1?' beat':' beats'):'8-beat count-in'):'Repeat '+number);
 set('songTitle',ended?'Drill complete':counting?'Count in · '+(5-next):intro?'Slow · quick · quick':name);
 $('songTitle').classList.toggle('longTitle',!intro&&name.length>18);
 const ready=drill.right?(block.key==='vir'?'Start side by side for the return. ':'Start on the second half. '):'';
 const firstStep=both?'Lead '+row[1].toLowerCase()+' · Follow '+row[2].toLowerCase():
   'Free your '+first+' foot. '+name+' on 1.';
 const instruction=both?'Lead · '+row[1]+'   /   Follow · '+row[2]:follow?followInstruction(scene,j):row[3];
 set('songCue',ended?'Try the other starting foot or repeat without the voice.':intro?ready+firstStep:instruction);
 set('songNext',intro?'Tap a count to pause at its landing. Solid shoes take the step.':
   both?'Next · '+block.steps[(j+1)%6].slice(1,3).join(' / '):follow?'Lead · '+row[1]:'Follow · '+row[2]);
 set('drillStatus',muted?'Voice off · see Sound':intro?'Coach fades over four repeats':
   cue.phase==='recall'?'Next slow · '+(both?'lead ':'')+cue.foot+' foot':cue.label);
 if($('drillBar').dataset.phase!==cue.phase)$('drillBar').dataset.phase=cue.phase;
 const disable=muted||intro||waiting||ended||cue.phase==='recall';
 if($('drillRecall').disabled!==disable)$('drillRecall').disabled=disable;
 pulse('feet',!intro&&!ended,j,score);
 const reduced=stillSteps();
 if(!reduced&&pose.stride)$('mpulse').style.setProperty('--elapsed',pose.stride[0].swing.u.toFixed(3));
 const flow={drill:true};
 if(!reduced){
   flow.motion={time:cursor,track:drill.track};
   flow.stride=pose.stride
 }
 drawPair(scene,block,reduced?(intro?0:j+1):pose.idx,reduced?1:pose.f,running,flow)
}

function newSetting(change){
 const again=running||waiting;
 stopIt();change();refresh();;if(again)begin()
}
function adjustStretch(v){
 if(preview&&v!==stretch){
   stretch=v;preview.start=preview.beat;preview.since=performance.now();
   showPace();savePractice();
   sequence=lessonPlan(stretch,spec.block.steps.length);
   spec.timeline=DanceFlow.schedule(spec,sequence,stretch);paintNow(true);return
 }
 if(v!==stretch)newSetting(()=>{stretch=v;showPace();savePractice()})
}
// Connection variants are attached to a compatible figure. Selecting a
// new figure restores its teaching hold, never a forced grip from the last one.
const holdChoice=$('holdChoice');
const embraceKeys=new Set(['basic','spotbasic','orbit','balanco']);
const separateKeys=new Set(['wave','alt','pairturn','leaderturn']);
const holdNames={embrace:'Open embrace',hands:'Two hands',single:'One hand',free:'Footwork only'};
let holdFigure='';
function prepareHolds(){
 const key=blockHere().key;
 if(holdFigure===key)return;
 holdFigure=key;
 const options=embraceKeys.has(key)?['embrace','hands','single','free']:
   separateKeys.has(key)?['free']:key==='lat'?['hands','single','free']:['auto','free'];
 const label={vir:'Guided turn',viralat:'Change hold',yo:'One hand',bonus:'Release & return',bonusleft:'Release & return',
   elastic:'Two hands',wave:'Solo wave',open:'Turn arch',simple:'Turn arch',choice:'Turn arch',move:'Turn arch',travel:'Turn arch'}[key];
 holdChoice.replaceChildren(...options.map(mode=>new Option(mode==='auto'?label||'Partner hold':
   key==='wave'?'Solo wave':holdNames[mode],mode)));
 holdChoice.disabled=options.length<2;
 describeHold(-1)
}
function describeHold(mask){
 const key=holdFigure,mode=holdChoice.value;
 let cue=mask===5?'Left to right · Right palm on upper back':mask===4?'Lead’s right palm at follow’s upper back':
   mask===3?'Two hands · Let both elbows bend':mask===1?'Lead left to follow right':mask===2?'Lead right to follow left':'Hands apart · Give the turn space';
 if(mode==='free')cue=key==='wave'?'Solo wave · Chest, ribs, then pelvis':'No contact · Mark your own path';
 else if(mask===-1)cue='Choose Hand view to check the connection';
 else if(key==='yo'&&mask===2)cue+=' · In, then out';
 else if((key==='bonus'||key==='bonusleft')&&!mask)cue='Release for the turn · Rejoin at the exit';
 if($('holdCue').textContent!==cue)set('holdCue',cue);
 const guide=mode==='free'||mask===0?'wifi':mode==='embrace'||mask===4||mask===5?'embrace':
   mask===2?'right':mode==='single'||mask===1?'single':'hands';
 const href='holds.html?hold='+guide;
 if($('holdGuide').getAttribute('href')!==href)$('holdGuide').setAttribute('href',href)
}
window.describeHold=describeHold;
function rebuildFloor(){
 prepareHolds();spec=getScene();sequence=lessonPlan(stretch,spec.block.steps.length);
 spec.home=[9,16].includes(num)?DanceFlow.bonusReturn(spec.scene):DanceFlow.recovery(spec.scene);
 spec.timeline=DanceFlow.schedule(spec,sequence,stretch);
}
// A hold edit retains the music clock, paused count and scrub fraction.
window.refreshHolds=holdChoice.onchange=()=>{
 if(!spec||drill||jam.active()||game.active()||mix.active())return;
 rebuildFloor();describeHold(-1);paintNow(true)
};
function refresh(){
 $('saveMove').checked=book.checks[num-1];
 rebuildFloor();
 [...$('routes').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===route));
 let choice=skill(num),challenge=current().levels[choice];$('musicLevel').value=choice;
 set('goalLabel',levelNames[choice]);
 $('soundToggle').classList.toggle('musicOnly',nn()==='none');
 $('soundToggle').setAttribute('aria-label',nn()==='none'?'Sound, voice off':'Sound');
 set('challengeTitle',challenge.pt+' · '+challenge.en);set('challengeBody',challenge.drill+' '+challenge.check);
 $('previewVoice').disabled=nn()==='none';$('coachLevel').disabled=nn()==='none';
 set('musicInfo','');videoReview.update();updateDeck();
 resetDrill(drillAvailable()?drill?.right:null);
 redraw(true)
}


function getScene(){
 const block=blockHere();
 let scene=mapSteps(block.key);
 if(holdChoice.value==='embrace'&&window.embraceScene)scene=window.embraceScene(scene,block.key);
 if(num===10)scene.scope=[...scene.frames,...mapSteps(tracks()[1-route].key).frames];
 return {scene,block,bpm:tempo(),stretch,label:current().pt+' · '+block.title}
}
function open(n=num,r=route){
 stopIt(true);num=n;rememberLesson(n);route=Math.min(r,tracks().length-1);phaseB=0;
 $('songlesson').value=num;$('routes').replaceChildren();$('mxRoute').hidden=tracks().length<2;
 set('routeNote',num===10?'Switch exits to compare the paths':'Choose one phrase');
 tracks().forEach((item,i)=>{let btn=el('button',item.title);btn.onclick=()=>{stopIt(true);route=i;refresh();};$('routes').append(btn)});
 refresh();
}

function lessonPlan(mode,n){
 const feature=mode===1&&n===6;
 const length=mode===2&&n===12?32:16;
 const starts=feature?[8,16,24,40,48,56,72,80,88]:Array.from({length:96/length},(_,i)=>length*i+8);
 return starts.map((start,i)=>({start,intro:feature?start%32===8:true,until:starts[i+1]??96}));
}
function calls(){
 const voiceId=nn(),br=voiceId==='br'?1:0,plan=[],key=spec.block.key,off=spec.scene.offset;
 if(voiceId==='none')return [];
 const add=(at,id)=>plan.push({at,id}),line=(at,k)=>add(at,key+'-'+br+'-'+k),word=(at,k)=>add(at,'call-'+br+'-'+k);
 const level=skill(num);
 sequence.forEach(({start,intro,until},round)=>{
  const s=start-8,focus=(Math.floor(round/Math.max(1,sequence.length/3))+level)%3;
  if(cast.role!=='lead'||key==='spotbasic'||key==='simple'){
    // Single-lesson narration was recorded from the lead's perspective.
    // Use the shared name and counts plus the follow's actual foot on slow runs.
    if(intro){
      add(s,num===1?'nameBasic':course[num-2].sayName);
      for(let i=0;i<4;i++)word(s+4+i,(i+(off?2:0))%4)
    }
    for(let j=0;j<spec.block.steps.length;j++){
      const k=(j+off)%6,at=start+timeAt(j)*stretch;
      if(cast.role==='follow'&&stretch===2)word(at,4+(k+1)%2);
      else if(k%3!==2)word(at,Math.floor(k/3)*2+k%3)
    }
    return
  }
  if(intro){
    if((voiceId==='mix'||br)&&(round===0||round===3)){
      add(s,num===1?'nameBasic':course[num-2].sayName);
      if(!['travel','transition'].includes(key)&&tempo()<=88)line(s+2,focus)
    }else line(s,focus);
    if(level===0||round===0)for(let i=0;i<4;i++)word(s+4+i,(i+(off?2:0))%4);
    else if(level===1)word(s+6,9);
  }
  for(let j=0;j<spec.block.steps.length;j++){
   let at=start+timeAt(j)*stretch;
   if(level===2&&round>0)continue;
   if(stretch===2&&level===0&&round%2===0)word(at,4+(j+off)%2);
   else if(j%3===0&&(level===0||level===1&&j===0||!round))line(at,3+j/3)
  }
  const end=start+timeAt(spec.block.steps.length)*stretch;
  if(end<until&&level<2&&(!sequence[round+1]?.intro||until-end>=12)){
    if(stretch===1&&spec.block.steps.length===6&&round%3===1)line(end,(focus+1)%3);
    else word(end,round===0?7:6)
  }
 });
 return plan.sort((a,b)=>a.at-b.at)
}
function playPiece(buf,when,rate,g,offset=0,duration=0){
 let src=ctx.createBufferSource();src.buffer=buf;src.playbackRate.value=rate;src.connect(g);
 if(duration)src.start(when,offset,duration);else src.start(when,offset);
 nodes.push(src);src.onended=()=>{let i=nodes.indexOf(src);if(i>=0)nodes.splice(i,1);src.disconnect()};return src
}

let visibleBar=0,lastPulse='';
$('moreBeats').onclick=()=>inspectBeat(((visibleBar+1)*6)%spec.block.steps.length);
function pulse(which,loud,n,score=spec,pace=stretch){
 const countIn=which==='count', size=score.block.steps.length;
 const cards=!!drill&&score===drill.score;
 const mode=cards?[score.block.key,drill.right,document.documentElement.dataset.theme].join('-'):'';
 const state=[cast.role,which,loud,n,score.scene.offset,size,pace,mode].join('/');
 if(state===lastPulse)return;
 lastPulse=state;
 visibleBar=Math.max(0,Math.floor(n/6));
 const bars=Math.ceil(size/6),short=size===3&&!countIn;
 $('moreBeats').hidden=countIn||bars<=1;
 if(bars>1)set('moreBeats','Bar '+(visibleBar+1)+' / '+bars+' ›');
 set('rhythmMath',countIn?'Count in':short?(2*pace)+' beats · 3 steps':pace===2?'8 beats · 6 steps':'4 beats · 6 steps');
 set('rhythmFormula',countIn?'':short?(pace===2?'2 + 1 + 1':'1 + ½ + ½'):pace===2?'(2 + 1 + 1) × 2':'(1 + ½ + ½) × 2');
 let flow=[cast.role,which,score.scene.offset,size,visibleBar,pace,mode].join('-');
 if(pattern!==flow){
  pattern=flow;$('mpulse').replaceChildren();$('mpulse').classList.toggle('counting',countIn);
  $('mpulse').classList.toggle('contactCards',cards);
  $('mpulse').classList.toggle('halfBar',short);
  for(let i=0;i<(countIn?4:short?3:6);i++){
    const j=(i+score.scene.offset)%6, k=visibleBar*6+i;
    const label=countIn?1+(i+(score.scene.offset?2:0))%4:counts[j],box=el(countIn?'span':'button',countIn?String(label):'');
    if(!countIn){
      const left=cards?score.scene.frames[k+1][0].support===0:j%2===0;
      const lead=el('small',left?'L':'R','me'),follow=el('small',left?'R':'L','them');
      box.append(el('b',String(label),'beatNumber'),...(cast.role==='follow'?[follow,lead]:[lead,follow]));
      const len=lengthAt(k)*pace;
      const feet=cast.role==='follow'?'follow '+(left?'right':'left')+', lead '+(left?'left':'right'):
        'lead '+(left?'left':'right')+', '+(cast.role==='both'?'follow ':'partner ')+(left?'right':'left');
      const desc='Count '+label+', '+feet+', '+len+(len===1?' beat':' beats')+
        (cards?'. '+score.block.steps[k].slice(1,3).join(' / '):'');
      if(cards){
        box.querySelector('b').after(drill.diagram(k));
        box.dataset.contact=String(k+1)
      }
      box.setAttribute('aria-label',desc);box.title=desc;
      box.onclick=()=>inspectBeat(k);
    }else box.append(el('small','Beat'));
    $('mpulse').append(box)
  }
 }
 for(const [i,box] of [...$('mpulse').children].entries()){
   const current=loud&&i===(countIn?n:n%6);
   box.classList.toggle('lit',current);
   if(current)box.setAttribute('aria-current','step');else box.removeAttribute('aria-current')
 }
}
function previewStep(contact){
 // The visual count belongs to the supporting shoe through the pickup,
 // including the quarter beat on either side of the loop boundary.
 // Pausing opens the transfer inspector. Its slider can be showing
 // the approach to the next landing while the previous shoe is loaded.
 if(preview.manual!=null)return preview.manual;
 if(contact)return contact.practiceStep??contact.step;
 let j=0;
 while(j+1<spec.block.steps.length&&timeAt(j+1)<=preview.beat)j++;
 return j
}
function paintNow(force=false){
 if(page!=='music'||!spec)return;
 if(jam.active())return;
 if(game.active()){game.draw();return}
 if(mix.active()){mix.draw();return}
 if(drill){paintDrill();return}
 const {block,scene}=spec,t=phaseB,round=Math.max(0,sequence.findLastIndex(a=>t>=a.start-(a.intro?8:0))),b=t-sequence[round].start+8,
 idle=!running&&cursor===0,complete=t>=96,down=(b-8)/stretch,spanB=timeAt(block.steps.length);
 let marking=false,idx=0,f=1,section='',title='',cue='',next='',s=scene.offset;
 const first=s?'right':'left';
 if(!preview)set('musicRound','Round '+(round+1)+' of '+sequence.length);
 const hideSlider=preview?.manual==null;
 if($('demoInspect').hidden!==hideSlider)$('demoInspect').hidden=hideSlider;
 const livePreview=preview&&(preview.manual==null||preview.paused)
   ?DanceFlow.previewPose(spec,preview.beat,cycling(),preview.fresh):null;
 const contact=livePreview?.stride?.[0].swing;
 const returning=contact?.figure==='mark';
 const back=preview?.manual!=null?preview.back:contact?.figure==='bonusreturn';
 if(returning){
   section='Keep moving';title='Walk back together';cue='Take '+spec.home.block.steps.length+' small steps to your opening marks. Finish on your '+(s?'left':'right')+' foot.';
   next='Next · '+block.steps[0][1];pulse('feet',false,-1);set('musicRound','Repeat')
 }else if(preview){
   const j=previewStep(contact);
   idx=j+1;f=preview.paused?preview.pausePoint:clamp((preview.beat-timeAt(j))/lengthAt(j));
   if(preview.manual!=null){
     const pivot=(back?spec.home.scene:scene).frames[idx].some(d=>d.pivot);
     const moment=f===0?'Start':f<.48?'Approach':f<=.52?'Landing':f===1?'Finish':pivot?'Pivot':'Settle';
     $('demoSeek').value=Math.round(f*100);set('demoMoment',moment);
     $('demoSeek').setAttribute('aria-valuetext',moment+' · '+Math.round(f*100)+'%')
   }
   const cur=block.steps[j],k=mod(j+s,6);
   section='Count '+counts[k]+' · '+labels[k]+(cur[0].startsWith('!')?' · Lead cue':'');
   title=cur[1];cue=cur[3];next='Partner · '+cur[2];pulse('feet',true,j);
   set('musicRound',idx+' / '+block.steps.length)
 }else if(complete){
  section='End of set';title='How did it feel?';cue=current().levels[skill(num)].check;next='Replay or save a note';idx=block.steps.length;pulse('feet',false,-1)
  }else if(!idle&&beatAt(cursor)<0&&playingTrack().offset>.35){
  section='Intro';title='Find the pulse';cue='Listen to the groove. The count-in will start automatically.';next='Coach in '+Math.ceil(-beatAt(cursor)*span())+' s';pulse('feet',false,-1)
 }else if(idle){
  section=current().en+' · Drill '+(skill(num)+1)+' of 3';title=s?'Weight on your left':'Weight on your right';
  cue=num===1?'Step back left on 1. On 2, take the right a little farther back. Return weight to the left on &.':block.key==='vir'?'Face each other. Your partner starts on their left. Leave room on your right for the turn. Keep the frame light.':block.opening;
  if(holdChoice.value==='free'&&!separateKeys.has(block.key))cue='Mark your own steps without contact. Watch which foot takes weight on each quick.';
  next='Tap a count to study the step';pulse('feet',false,-1)
 }else if(b<4){
  section=round?'Keep moving':'Listen · Mark time';title=current().pt;
  cue=spokenScore[block.key][0][(Math.floor(round/Math.max(1,sequence.length/3))+skill(num))%3]+' '+(s?'Set weight on your left.':'Set weight on your right.');
  next='Next · Count in';pulse('count',true,Math.floor(b))
 }else if(b<8){
  section='Count in';title=String(1+(Math.floor(b)+(s?2:0))%4);
  cue='Your '+first+' foot goes first. '+block.steps[0][3];
  next='Start on '+(s?'3':'1');pulse('count',true,Math.floor(b)-4)
 }else if(down<spanB){
  let j=0;while(j+1<block.steps.length&&timeAt(j+1)<=down)j++;
  idx=j+1;f=clamp((down-timeAt(j))/lengthAt(j));
  const cur=block.steps[j],k=mod(j+s,6);
  section='Count '+counts[k]+' · '+labels[k]+(cur[0].startsWith('!')?' · Lead cue':'');
  title=cur[1];cue=cur[3];next='Partner · '+cur[2];pulse('feet',true,j)
 }else{
  section='Recover · Mark time';title='Find the start';cue='Keep the pulse in place. Take small steps back to the starting marks before repeating.';next='Next · '+current().pt;
  const v=mod(b,4),k=noteStarts.findLastIndex(t0=>v>=t0);
  marking=true;idx=k+1;f=clamp((v-noteStarts[k])/lengthAt(k));pulse('feet',true,k)
 }
 if(cast.role!=='lead'&&!complete){
   const both=cast.role==='both',followWeight=s?'right':'left';
   if(idx&&!marking){
     const row=block.steps[idx-1];
     section=section.replace(' · Lead cue','');
     title=both?current().pt:row[2];
     cue=both?'Lead · '+row[1]+'   /   Follow · '+row[2]:followInstruction(scene,idx-1);
     next=both?row[3]:'Lead · '+row[1]
   }else if(idle||returning||b<4){
     title=both?current().pt:'Weight on your '+followWeight;
     cue=both?'Lead · '+block.steps[0][1]+'   /   Follow · '+block.steps[0][2]:'Start with your '+(s?'left':'right')+' foot free. '+block.steps[0][2]+'.'
   }else if(b<8){
     cue=both?'Lead · '+block.steps[0][1]+'   /   Follow · '+block.steps[0][2]:'Follow · '+block.steps[0][2]
   }
 }
 if(back){
   const j=previewStep(contact),row=spec.home.block.steps[j];
   section='Return · '+counts[mod(s+j,6)];
   title='Bônus · Back to A';
   cue=cast.role==='follow'?row[4]:row[3];
   next=cast.role==='follow'?'Lead · '+row[1]:'Follow · '+row[2]
 }
 set('songSection',section);set('songTitle',title);$('songTitle').classList.toggle('longTitle',title.length>18);set('songCue',cue);set('songNext',next);

 let visually=spec,motion,stride;
 const reduced=stillSteps();
 if(preview){
   // A dragged count must show the identical hands, shoes and weight
   // as playback. Only the inspector slider runs in linear step time.
   const manual=preview.manual!=null&&!preview.paused;
   const seconds=span()*stretch,loop=manual?!!back:cycling(),lesson=spec;
   const fresh=preview.fresh;
   const at=t=>DanceFlow.previewPose(lesson,t/seconds,loop,fresh);
   const time=(manual?DanceFlow.previewBeat(lesson,preview.manual,f,back):preview.beat)*seconds;
   const pose=livePreview??at(time);
   visually=pose.score;idx=pose.idx;f=pose.f;
   if(!reduced)stride=pose.stride;
   if(!reduced)motion={track:DanceFlow.track(lesson,at),time}
 }else if(!preview&&!idle&&beatAt(cursor)>=0){
   const lesson=spec;
   const at=t=>DanceFlow.songPose(lesson.timeline,Math.max(0,beatAt(t)),reduced);
   const pose=at(cursor);
   visually=pose.score;idx=pose.idx;f=pose.f;
   const swing=pose.stride?.[0].swing;
   if((swing?.figure??visually.block.key)==='bonusreturn'){
     const j=swing?.step??idx-1;
     const row=spec.home.block.steps[j];
     set('songSection','Return · '+counts[mod(s+j,6)]);
     set('songTitle','Bônus · Back to A');
     set('songCue',cast.role==='follow'?row[4]:row[3]);
     set('songNext',cast.role==='follow'?'Lead · '+row[1]:'Follow · '+row[2]);
     pulse('feet',true,j,spec.home,1)
   }
   if(!reduced)stride=pose.stride;
   if(!reduced)motion={track:DanceFlow.track(lesson,at),time:cursor}
 }

 if(lastDraw===0&&idx===0&&!force)return;
 lastDraw=idx;
 // A free-arm lesson keeps arms free while both dancers walk home.
 const continuity=visually.block.key==='mark'?{linkFrom:block.key,linkTo:block.key,motion,stride}:{motion,stride};
 drawPair(visually.scene,visually.block,idx,stillSteps()&&preview?.manual==null?1:f,running,continuity)
}
// Review flags belong to a role pair, side and passage, independent of
// the order of any mixed set. They never change the student's repertoire.
const laneKey=profileKey+'laneFlags';
let flags={},shownLane=null;
try{
 const saved=JSON.parse(localStorage.getItem(laneKey));
 if(saved&&typeof saved==='object'&&!Array.isArray(saved))flags=saved
}catch{}
function studyLane(scene,key,idx,flow){
 const back=key==='bonusreturn',left=back?scene.offset===3:key==='bonusleft';
 const id=(left?'left':'right')+(back?'Back':'Out');
 const number=flow.stride?.[0].swing.figure===key?flow.stride[0].swing.step+1:
   Math.max(0,idx-(flow.stride?1:0));
 return {id,left,back,number,flags:Array.isArray(flags[id])?flags[id]:[]}
}
function lanePanel(lane,demo){
 const row=$('bonusStudy');
 if(row.hidden===!!lane)row.hidden=!lane;
 shownLane=lane;
 if(!lane)return;
 const {number:n,left,back}=lane;
 const button=$('flagLane'),marked=lane.flags.includes(n);
 if($('switchLane').hidden!==demo)$('switchLane').hidden=row.querySelector('.exitOptions').hidden=demo;
 if(button.disabled===!!n)button.disabled=!n;
 if(button.getAttribute('aria-pressed')!==String(marked))press('flagLane',marked);
 set('flagLane',marked?'Flagged · '+n:'Flag lane');
 set('switchLane',left?'Mirror right':'Mirror left');
 set('lanePhase',(back?'B → A':'A → B')+(n?' · '+n+'/6':''));
 set('laneCue',!$('songPaths').checked?'Turn on Paths to compare the map and shoes.':
   marked?'Lane flagged here for review on this device.':
   back?'Follow returns on the dashed line. Lead curves around the lane.':
   n<=4?'Lead traces half an eight. Leave the dashed lane for the follow.':
   'Finish the pass. Keep the return lane open.');
}
$('flagLane').onclick=()=>{
 if(!shownLane?.number)return;
 const {id,number,flags:marks}=shownLane;
 flags[id]=marks.includes(number)?marks.filter(k=>k!==number):[...marks,number];
 try{localStorage.setItem(laneKey,JSON.stringify(flags))}catch{}
 paintNow(true)
};
$('switchLane').onclick=()=>{
 if(!shownLane||mix.active())return;
 const j=preview?.manual??Math.max(0,shownLane.number-1);
 window.studyCount(shownLane.left?9:16,j,preview?.manual===j?+$('demoSeek').value:87,shownLane.back)
};
for(const button of $('bonusStudy').querySelectorAll('[data-exit]')){
 button.onclick=()=>mix.startPath(num,+button.dataset.exit)
}
function drawPair(scene,block,idx,f,playing,flow){
 window.showMotionSources?.(block.key);
 if(!game.active()&&!mix.active()&&!flow.pathStudy){
   const connectionMode=holdChoice.value;
   flow={...flow,connectionMode,handsFree:connectionMode==='free'||!!flow.handsFree}
 }
 const pairedPath=!game.active()&&!mix.active()&&(num===9||num===16);
 if(pairedPath||flow.pathStudy){
   flow={...flow,handsFree:true,bonusCamera:true};
   if(['bonus','bonusleft','bonusreturn'].includes(block.key))flow.lane=studyLane(scene,block.key,idx,flow)
 }
 lanePanel(flow.lane,!!flow.pathStudy);
 const settings={flow,characters:cast.characters,role:flow.gameRole||cast.role,flowing:preview?.manual==null||preview?.paused};
 const p=renderFloor(scene,'both',idx,f,playing,block,'songFloor',settings);if(!p)return;
 let support=p.map(a=>a.support?'R':'L').join(' / ');p.forEach((body,i)=>set(i?'followHeading':'leadHeading',(body.support?'R':'L')+' · '+heading(body.chest)));
 const description='Support, lead and follow, '+support+'. Chest headings '+p.map(a=>heading(a.chest)).join(' and ')+'.';
 if($('songFloor').getAttribute('aria-label')!==description)$('songFloor').setAttribute('aria-label',description);
}


function cover(t,i){
 if(t.art){
  const a=el('img');a.alt='';a.src=t.art;return a
 }
 const face=el('span',undefined,'visualDisc v'+(t.id?'Y':t===imported?'M':i));
 face.setAttribute('aria-hidden','true');return face
}
function updateDeck(){
 const item=playingTrack();
 if(!running&&!cursor)full=Number(item.length)||0;
 set('trackName',item.title);set('trackBy',item.artist||item.style);
 $('art').replaceChildren(cover(item,trackIndex));
 $('backSong').disabled=$('forwardSong').disabled=source===2;
 const estimated=source===2&&item.confidence<.4;
 const info=source===2?(estimated?'Low confidence':'Detected beat'):'Studio tempo';
 set('syncTag',info);
 $('syncTag').classList.toggle('estimate',estimated);
 set('songTempo',(estimated?'≈ ':'')+prettyBpm(tempo()));
 $('songTempo').title=info;
 set('mapDetail',item===imported?'The analysis uses the first seven minutes of your track. The file stays in this browser tab.':'A studio instrumental with 96 beats.');
 previousWave='';setButton()
}
function useTrack(s,index,play=false){
 if(s!==0&&s!==2)return;
 stopIt(true);source=s;trackIndex=index;
 if(source===0)savePractice();
 if($('library').open)$('library').close();
 refresh();
 if(play)begin();
 if(page==='music'&&$('studioUnit').scrollIntoView)$('studioUnit').scrollIntoView({block:'nearest'})
}
function skip(delta){
 const to=mod(trackIndex+delta,records.length);
 useTrack(source,to,running&&source===0)
}
function libraryTab(s){
 tab=s;
 press('offline',s===0);press('myfiles',s===2);
 ['albumrow','outside','localAudio'].forEach((id,i)=>$(id).hidden=i!==s);
 set('sourceNote',s===0?'Choose a steady practice tempo.':'Choose an audio file to estimate its beat. Your audio stays on this device.');
 if(s===2){$('currentImport').hidden=!imported;if(imported)set('currentImport','Use '+imported.title);return}
 let box=$(s?'outside':'albumrow');box.replaceChildren();box.scrollTop=0;
 function group(title,items){
  box.append(el('h3',title));
  for(let i of items){
   const a=records[i],entry=el('button',undefined,'songtile');
   entry.onclick=()=>useTrack(0,i);entry.setAttribute('aria-pressed',source===0&&i===trackIndex);
   const text=el('span'),aside=el('span',prettyBpm(a.bpm),'pace num');
   text.append(el('b',a.title),el('small',a.artist||a.style));
   aside.append(el('small',fmt(+a.length)));
   entry.append(cover(a,i),text,aside);box.append(entry)
  }
 }
 group('Practice instrumentals',records.map((_,i)=>i))
}
function openLibrary(){
 if(preview?.playing)$('demoMove').click();
 if(running||waiting){stopIt();redraw(true)}
 libraryTab(source);$('library').showModal()
}
async function importAudio(file){
 if(!file)return;
 const token=++importVersion;
 set('detectText','Listening for beats in '+file.name+'…');
 $('currentImport').hidden=true;
 try{
  if(worker){worker.terminate();worker=null}
  await prepAudio();
  const buffer=await ctx.decodeAudioData(await file.arrayBuffer());
  if(token!==importVersion)return;
  if(buffer.duration<5)throw Error('short');
  const n=Math.min(buffer.length,Math.round(buffer.sampleRate*420)),mono=new Float32Array(n);
  for(let j=0;j<buffer.numberOfChannels;j++){
    const channel=buffer.getChannelData(j);
    for(let i=0;i<n;i++)mono[i]+=channel[i]/buffer.numberOfChannels
  }
  let peaks=[];
  for(let i=0;i<200;i++){
    let sum=0,k=0,step=Math.max(1,Math.floor(buffer.length/400000));const y=buffer.getChannelData(0);
    for(let j=Math.floor(i*buffer.length/200);j<(i+1)*buffer.length/200;j+=step){sum+=y[j]*y[j];k++}
    peaks.push(Math.sqrt(sum/k))
  }
  const peak=Math.max(...peaks,.0001);
  peaks=peaks.map(v=>Math.max(3,Math.round(100*v/peak)));
  const src=URL.createObjectURL(new Blob([trackPulse.toString(),'\nself.onmessage=e=>self.postMessage(trackPulse(e.data.x,e.data.r))'],{type:'text/javascript'}));
  let map;
  try{
    const w=worker=new Worker(src);
    map=await new Promise((resolve,reject)=>{
      w.onmessage=e=>resolve(e.data);w.onerror=reject;
      w.postMessage({x:mono,r:buffer.sampleRate},[mono.buffer])
    })
  }finally{
    URL.revokeObjectURL(src);if(token===importVersion){worker?.terminate();worker=null}
  }
  if(token!==importVersion)return;
  if(!map.beatTimes.length||map.confidence===0)throw Error('silent');
  original=buffer;imported={title:file.name.replace(/\.[^.]+$/,''),artist:'My audio',length:buffer.duration,...map,peaks};
  set('detectText',prettyBpm(map.bpm)+' · '+(map.confidence<.4?'Weak pulse. The estimate may drift.':'Beat analysis complete.'));
  set('currentImport','Use '+imported.title);$('currentImport').hidden=false;
  if($('library').open&&tab===2)useTrack(2,0);
 }catch(e){
   if(token===importVersion)set('detectText',e.message==='silent'?'No steady pulse found. Try a song with a clearer beat.':'Cannot read this file. Try an MP3, WAV or M4A with at least five seconds of music.')
 }finally{if(token===importVersion)$('tuneFile').value=''}
}


document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)return;
 if(preview?.playing)$('demoMove').click();
 
});


fillLessonMenu($('songlesson'),n=>method[n-1].pt);
const compactMenu=matchMedia('(max-width: 900px)');
function nameLessons(){
 [...$('songlesson').options].forEach(o=>{
  const lesson=method[+o.value-1];o.textContent=(compactMenu.matches?'':'Lesson ')+lessonNumber(lesson.n)+' · '+lesson.pt
 })
}
compactMenu.addEventListener('change',nameLessons);nameLessons();
$('songlesson').onchange=()=>{
 const n=+$('songlesson').value;
 if(n!==1)loadUnit(n);
 open(n,0)
};
// Jump through the normal lesson and count controls. Resume and the
// slow-motion slider therefore share one clock with the chosen example.
window.redrawStudy=()=>paintNow(true);
window.canLoadCapture=()=>page==='music'&&!mix.active()&&!jam.active()&&!game.active();
window.chooseMovement=key=>{
 if(page!=='music'||mix.active()||jam.active()||game.active())return;
 const n=window.CompassoLibrary?.lessons[key]?.number;
 if(!n)return;
 const list=n===1?[basicBlock]:course[n-2].blocks;
 const i=list.findIndex(b=>b.key===key);
 if(i<0)return;
 if(drill){stopIt(true);resetDrill(null)}
 if(n!==1)loadUnit(n);
 open(n,i);
};
window.inspectMovement=(view,step,fraction)=>{
 if(page!=='music'||mix.active()||jam.active()||game.active())return;
 if(drill){stopIt(true);resetDrill(null)}
 // Changing the camera on a manual study keeps its time, hold and exit.
 if(preview?.manual==null){
   inspectBeat(step,false);
   $('demoSeek').value=fraction;
   $('demoSeek').oninput()
 }
 const selector=$('viewAngle');
 selector.value=view;
 selector.dispatchEvent(new Event('change'));
 paintNow(true);
 selector.focus({preventScroll:true});
 $('studioUnit').scrollIntoView({block:'start'})
};
window.studyCount=(number,j,fraction,back=false)=>{
 if(page!=='music'||mix.active()||jam.active()||game.active())return;
 if(drill){stopIt(true);resetDrill(null)}
 $('songlesson').value=number;
 $('songlesson').onchange();
 inspectBeat(j,back);
 const seek=$('demoSeek');
 seek.value=fraction;
 seek.oninput();
 seek.focus({preventScroll:true});
 if(number===9||number===16)$('studioUnit').scrollIntoView({block:'nearest'});
 else seek.scrollIntoView({block:'nearest'})
};
function study(){
 const focus=preview?.manual;
 toLesson(num);
 if(num!==1&&route)selectBlock(route,num===10);
 if(num!==1&&focus!=null)manual(focus+1,false,1)
}
$('lessonNote').onclick=()=>{navigate('log');let note=$('note'+num);note.focus();note.scrollIntoView({block:'center'})};
$('offline').onclick=()=>libraryTab(0);$('myfiles').onclick=()=>libraryTab(2);
$('slowMx').onclick=()=>adjustStretch(2);$('fastMx').onclick=()=>adjustStretch(1);
$('mxPlay').onclick=()=>begin();
$('mxReset').onclick=()=>{stopIt(true);refresh()};
$('mxVoice').onchange=()=>newSetting(savePractice);
$('previewVoice').onclick=()=>{
 stopIt(false);videoReview.stop();playClip(nn()==='br'?'dora':'bella');paintNow(true)
};
$('musicLevel').onchange=()=>newSetting(()=>{changeSkill(num,+$('musicLevel').value)});
$('songLevel').oninput=$('coachLevel').oninput=levels;
$('songPaths').onchange=()=>{savePractice();paintNow(true)};
$('tuneFile').onchange=e=>importAudio(e.target.files[0]);
$('currentImport').onclick=()=>useTrack(2,0);
$('openLibrary').onclick=openLibrary;
$('closeLibrary').onclick=()=>$('library').close();
$('library').onclick=e=>{if(e.target===$('library')){
 const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()
}};
$('songLoop').onclick=()=>press('songLoop',$('songLoop').getAttribute('aria-pressed')!=='true');
$('backSong').onclick=()=>skip(-1);$('forwardSong').onclick=()=>skip(1);
$('songSeek').oninput=e=>{dragging=true;drawWave();set('elapsed',fmt(full*e.target.value/10000))};
$('songSeek').onchange=e=>{dragging=false;seekTo(full*e.target.value/10000)};
$('songSeek').onpointercancel=()=>{dragging=false};
document.addEventListener('keydown',e=>{
 if(game.active()||jam.active()||page!=='music'||e.code!=='Space'||e.target!==document.body||document.querySelector('dialog[open]'))return;
 e.preventDefault();
 if(mix.active()){mix.toggle();return}
 const demo=!drill&&(preview||(inFocus()&&!running&&!waiting&&!cursor));
 $(demo?'demoMove':'mxPlay').click()
});
new ResizeObserver(()=>{previousWave='';drawWave();paintNow(true)}).observe($('songFloor'));
function switchScheme(light){
 document.documentElement.dataset.theme=light?'light':'dark';
 $('scheme').title=light?'Use dark theme':'Use light theme';$('scheme').setAttribute('aria-label',$('scheme').title);
 if(page==='music'){previousWave='';paintNow(true);drawWave();videoReview.update()}
 if(page==='practice')draw();
 if(page==='studio'&&scene)refreshBoard();
 if(page==='names')paintTerm();if(page==='coachRoom')leadCoach.repaint();if(page==='joins')joinsLab.resize();if(page==='log')roundLab.draw()
}
let theme='dark';try{theme=localStorage.getItem(profileKey+'compasso-scheme')||'dark'}catch{}
document.documentElement.dataset.theme=theme;
$('scheme').title=theme==='light'?'Use dark theme':'Use light theme';
$('scheme').setAttribute('aria-label',$('scheme').title);
$('scheme').onclick=()=>{
 const isLight=document.documentElement.dataset.theme==='dark';switchScheme(isLight);
 try{localStorage.setItem(profileKey+'compasso-scheme',isLight?'light':'dark')}catch{}
};
const mix=createDanceSession({
 playForPoints:settings=>game.open('mix',settings),
 options:()=>({
   number:num,pace:stretch,track:playingTrack(),video:false,voice:nn(),basic:basicBlock,
   at:atBeat,beat:beatAt,tempo:($('syncTag').classList.contains('estimate')?'≈ ':'')+prettyBpm(tempo()),
   loadSong:()=>loadTrack(playingTrack())
 }),
 pausePractice(){
   if(preview?.playing)$('demoMove').click();
   if(!preview)stopIt();
   videoReview.stop();redraw(true)
 },
 focus:setPracticeFocus,inFocus,redraw(force){lastPulse='';redraw(force)},drawPair,pulse,cast
});
const jam=createStepJam({
 cast,focus:setPracticeFocus,inFocus,
 setup(){
   stopIt();videoReview.stop();
   const item=playingTrack();
   return {title:item.title,bpm:item.bpm,available:true,at:atBeat,load:()=>loadTrack(item)}
 },
 restore(){lastPulse='';redraw(true)}
});
const game=createDancePlay({
 cast,focus:setPracticeFocus,inFocus,drawPair,decodeDrill,
 moves:()=>mix.makeMoves(practiceOrder.map(id=>method[id-1]).filter(m=>DanceMix.eligible(m.n,true))),
 setup(){
   if(jam.active())jam.exit();
   stopIt(true);videoReview.stop();
   const list=source===2?[...records,imported]:records;
   const selected=source===2?records.length:source===0?trackIndex:0;
   const songs=list.map((item,i)=>{
     const local=item===playingTrack(),step=60/item.bpm;
     const offset=local?atBeat(0):item.offset||0;
     return {title:item.title,bpm:item.bpm,offset,
       at:local?b=>atBeat(b)-offset:b=>b*step,beat:local?t=>beatAt(t+offset):t=>t/step,
       load:local?()=>loadTrack(item):()=>decodeLocal(item.data)}
   });
   return {songs,selected,voice:nn(),pace:stretch}
 },
 restore(){lastPulse='';redraw(true)}
});
function refreshMotion(allow){
 press('smoothDance',allow);
 set('smoothDance',allow?'Smooth steps ✓':'Smooth steps');
 if(jam.active())jam.motion();
 else paintNow(true)
}
$('smoothDance').onclick=()=>refreshMotion(stillSteps());
safe.addEventListener('change',()=>refreshMotion(false));
return {study,watchFlow:mix.watchFlow,play:mode=>game.open(mode),exitFocus(){if(game.active())game.exit();else if(jam.active())jam.exit();else mix.exitView()},baseStep:()=>basicBlock,takeSettings:()=>({index:source===0?trackIndex:0,stretch}),open,stop:()=>stopIt(true),review:()=>spec,number:()=>num,part:()=>route};
})();


function silencePractice(){rhythmRoom.stop()}
function reviewSpec(){return rhythmRoom.review()}
let requestMusic=null;
function openMusic(n,r=0){requestMusic=[n,r];navigate('music')}
function enterMusic(last){
 const [n,r]=requestMusic||(last==='practice'?[1,0]:last==='studio'?[unit+2,part]:lastLesson()!==rhythmRoom.number()?[lastLesson(),0]:[rhythmRoom.number(),rhythmRoom.part()]);
 requestMusic=null;rhythmRoom.open(n,r)
}

// One front-facing solo phrase. Input coordinates are never flipped for the preview.
// Event detection runs independently of the reference foot and target timestamps.
// A visible stop is a proxy for contact. Ordinary video does not measure pressure.
// A preview can help with camera placement. It cannot determine identity or confirm consent.
// New unedited Coach clips carry their reference clock in their filename.
// No device identifier and no extra persistent list of videos.
function takeName(x){
 const when=x.date??Date.now();
 return 'Compasso-L'+x.n+'-R'+(x.r+1)+'-'+(x.stretch===2?'Basic':'Dance')+'-S'+(x.song+5)+'-T'+Math.round(1000*x.origin)+'-'+x.size+'-'+when+(x.mp4?'.mp4':'.webm')
}
function takeConfig(file,lessonList,totalTracks){
 const match=/^Compasso-L(\d{1,2})-R(\d{1,2})-(Basic|Dance)-S(\d{1,2})-T(\d{1,4})-(\d{1,11})-\d{13}(?: \(\d+\))?\.(?:mp4|webm)$/i.exec(file.name||'');
 if(!match||+match[6]!==file.size)return null;
 const n=+match[1],r=+match[2]-1,stretch=match[3].toLowerCase()==='basic'?2:1,song=+match[4]-5,origin=+match[5]/1000;
 if(n<1||n>lessonList.length+1||r<0||r>=(n===1?1:lessonList[n-2].blocks.length)||song<0||song>=totalTracks||origin>3)return null;
 return {n,r,stretch,song,origin}
}

function readFrame(poses,light,front=true){
 const fail=(reason,msg)=>({ok:false,reason,msg});
 if(poses.length>1)return fail('multiple','Two figures detected. Clear the frame or cover a mirror.');
 if(light<36)return fail('dim','Too dark. Turn toward a light or brighten the room.');
 if(light>242)return fail('glare','Reduce glare or move away from the window.');
 const l=poses[0];
 if(!l?.length)return fail('empty','Step into view. Keep both shoes and shoulders visible.');
 const good=(p,min=.54,m=.022)=>p&&p.visibility>=min&&(p.presence??1)>.45&&p.x>m&&p.x<1-m&&p.y>m&&p.y<1-m;
 if(![11,12,23,24].every(i=>good(l[i])))return fail('torso','Center your shoulders and hips in the frame.');
 if(![27,28,29,30,31,32].every(i=>good(l[i],.46)))return fail('shoe','Leave floor below both shoes. Separate your feet a little.');
 const size=(l[27].y+l[28].y-l[11].y-l[12].y)/2;
 if(size<.29)return fail('far','Come closer so both shoes are easy to see.');
 if(front){
  if(Math.min(l[11].y,l[12].y)<.09||Math.max(l[31].y,l[32].y)>.96)return fail('crop','Step back a little. Leave room above and below.');
  const a=l[11],b=l[12],span=a.x-b.x;
  if(span<.038||Math.abs((b.z||0)-(a.z||0))>span*1.05)return fail('side','Face the lens squarely to set your shoulder angle.');
  if(Math.abs((a.x+b.x)/2-.5)>.21)return fail('edge','Move toward the center so you have room on both sides.')
 }
 return {ok:true,reason:'clear',msg:'One dancer in view · shoes and shoulders visible'}
}
function rejectScan(total,bad,found,clear){
 if(bad>0)return 'multiple';
 if(!total||found/total<.53||clear/total<.32)return 'quality';
 return ''
}

function assessLead(samples,spec,targets){
  const {scene,block}=spec, n=targets.length, first=targets[0], last=targets[n-1];
  const wrap=a=>((a+180)%360+360)%360-180;
  const round=(v,unit)=>Math.round(v/unit)*unit||0;
  const med=values=>{
    const a=values.filter(Number.isFinite).sort((x,y)=>x-y),i=a.length>>1;
    return a.length?(a.length%2?a[i]:(a[i-1]+a[i])/2):null
  };
  const name=side=>side==='L'?'left':'right';
  const valid=(p,v=.53)=>!!p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>.008&&p.x<.992&&p.y>.008&&p.y<.992&&(p.visibility??1)>=v&&(p.presence??1)>=.46;
  const usable=(samples||[]).filter(s=>s&&Number.isFinite(s.t)&&s.t>=first-1.5&&s.t<=last+.86).sort((a,b)=>a.t-b.t).filter((s,i,a)=>!i||s.t-a[i-1].t>.001);
  const dt=med(usable.slice(1).map((s,i)=>s.t-usable[i].t))||1;
  const data=usable.map(({t,landmarks:l,worldLandmarks:w})=>{
    l=l||[];w=w||[];
    const sh=[l[11],l[12]], seen=sh.every(p=>valid(p,.67));
    let yaw=null,mode=null,width=null;
    if(seen){
      const world=[w[11],w[12]].every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&(p.visibility??1)>.5);
      const [a,b]=world?[w[11],w[12]]:sh;
      const len=Math.hypot(a.x-b.x,b.z-a.z);
      if(Number.isFinite(len)&&(world?len>.15&&len<.76:len>.034&&len<.8)){
        // Image +x points to the leader's left, +z is away from the camera.
        yaw=Math.atan2(b.z-a.z,a.x-b.x)*180/Math.PI;
        mode=world?'world':'image';width=len
      }
    }
    const feet=[0,1].map(side=>{
      const a=l[27+side],h=l[29+side],b=l[31+side];
      if(!valid(a)||!valid(h,.42)||!valid(b,.42))return null;
      // Fixed combination avoids discontinuities when a landmark disappears.
      const x=.46*a.x+.2*h.x+.34*b.x, y=.46*a.y+.2*h.y+.34*b.y;
      const z=w[27+side]?.z;
      return {x,y,z:Number.isFinite(z)?z:null}
    });
    const both=feet.every(Boolean);
    const height=seen&&both?(feet[0].y+feet[1].y-sh[0].y-sh[1].y)/2:null;
    return {t,yaw,mode,width,feet,height,span:seen?sh[0].x-sh[1].x:null}
  });
  const windowed=(a,b)=>data.filter(f=>f.t>=a&&f.t<=b);
  const setup=windowed(first-1.3,first-.32);
  const base=setup.filter(f=>f.yaw!==null&&f.span>.025&&Math.abs(f.yaw)<50);
  const baseline=med(base.map(f=>f.yaw)),width=med(base.map(f=>f.width)),sx=med(base.map(f=>f.span));
  const mode=base.filter(f=>f.mode==='world').length>base.length*.5?'world':'image';
  const baselineOK=base.length>=3&&base.at(-1).t-base[0].t>.15&&med(base.map(f=>Math.abs(f.yaw-baseline)))<10;
  const H=med(data.map(f=>f.height)),sy=H*.27;
  const active=windowed(first-.25,last+.25);
  const coverage=Math.min(1,active.filter(f=>f.height>.22).length*dt/Math.max(.5,last-first+.5));
  const fastEnough=dt<=.105, feetOK=H>.22&&fastEnough;
  const scaleX=sx||med(data.map(f=>Math.abs(f.span)).filter(x=>x>.03))||.15;
  const setupNoise=[];
  for(let i=1;i<setup.length;i++)for(let s=0;s<2;s++){
    const a=setup[i-1].feet[s],b=setup[i].feet[s];
    if(a&&b&&sy>0)setupNoise.push(Math.hypot((b.x-a.x)/scaleX,(b.y-a.y)/sy))
  }
  // A stably planted shoe is pulled out of the velocity noise by a short
  // symmetric filter. Break the trajectory whenever a landmark is lost.
  const noise=Math.min(.03,med(setupNoise)||.004);
  const maxGap=Math.min(.16,Math.max(.09,dt*1.9)), events=[];
  const detect=(series,side)=>{
    if(series.length<6)return;
    const f=series.map((p,i)=>{
      const a=series[i-1]||p,b=series[i+1]||p;
      return {t:p.t,x:(a.x+2*p.x+b.x)/4,y:(a.y+2*p.y+b.y)/4,z:p.z}
    });
    const speed=f.map((p,i)=>i?Math.hypot(p.x-f[i-1].x,p.y-f[i-1].y)/(p.t-f[i-1].t):0);
    // Find a clear burst followed by settling on each side independently.
    for(let i=2;i<f.length-2;i++){
      if(speed[i]<Math.max(.32,noise/dt*1.6)||speed[i]<speed[i-1]||speed[i]<=speed[i+1]||speed[i]>11)continue;
      let j=i;
      const quiet=Math.max(.11,Math.min(.65,speed[i]*.3),noise/dt*.65);
      while(j<f.length-1&&f[j].t-f[i].t<.38&&speed[j+1]>quiet)j++;
      if(j>=f.length-1||speed[j+1]>quiet||f[j].t-f[i].t>=.38)continue;
      if(j+2<f.length&&speed[j+2]>Math.max(quiet*2,speed[i]*.55))continue;
      let k=i-1;
      while(k>0&&f[i].t-f[k].t<.26&&speed[k]>quiet*.9)k--;
      let travel=0;
      for(let h=k+1;h<=j;h++)travel+=speed[h]*(f[h].t-f[h-1].t);
      if(travel<Math.max(.063,noise*5)||f[j].t-f[k].t<.067)continue;
      const x=f[j].x-f[k].x,y=f[j].y-f[k].y;
      // A depth sign needs two independent cues. Hip-relative z alone
      // cannot describe the travel of the whole body through the room.
      const dz=f[k].z===null||f[j].z===null?0:f[j].z-f[k].z;
      const lateral=Math.abs(x)>.115&&Math.abs(x)>Math.abs(y)*.9;
      const depth=Math.abs(y)>.065&&Math.abs(dz)>.065&&Math.sign(y)===Math.sign(dz);
      const dir=lateral?(x>0?'right':'left'):depth?(y>0?'back':'forward'):null;
      events.push({t:f[j].t,foot:side?'R':'L',travel,dir});
      i=j
    }
  };
  if(feetOK)for(let side=0;side<2;side++){
    let series=[];
    for(const f of data){
      const p=f.feet[side],other=f.feet[1-side],prior=series.at(-1);
      if(!p||prior&&f.t-prior.t>maxGap){detect(series,side);series=[]}
      if(p)series.push({t:f.t,x:-p.x/scaleX,y:-p.y/sy,z:p.z!=null&&other?.z!=null?p.z-other.z:null})
    }
    detect(series,side)
  }
  // Compare likely arrivals with non-overlapping beat windows. No automatic
  // retiming to match the dancer, so a consistently late phrase stays late.
  const initial=scene.frames[0][0], zero=initial.chest;
  const delta=targets.slice(1).map((t,i)=>t-targets[i]);
  const typical=med(delta)||.5, limit=Math.max(.1,dt*1.65);
  const findings=[],measures=[];
  const rows=targets.map((target,index)=>{
    const before=scene.frames[index][0],after=scene.frames[index+1][0];
    const side=after.support, foot=side?'R':'L',count=['1','2','&','3','4','&'][(index+(scene.offset||0))%6];
    const tag='Step '+(index+1)+' ('+count+')';
    const prev=delta[index-1]||typical,next=delta[index]||typical;
    const dx=after.feet[side][0]-before.feet[side][0],dy=after.feet[side][1]-before.feet[side][1];
    const direction=Math.hypot(dx,dy)<5?'in place':Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'back':'forward';
    const t1=target-Math.min(.39,prev*.48), t2=target+Math.min(.39,next*.48);
    const choices=events.filter(e=>e.t>=t1&&e.t<=t2).sort((a,b)=>b.travel-a.travel);
    if(choices.length)measures.push(choices[0]);
    const hit=choices[0], competing=hit&&choices.some(e=>e.foot!==hit.foot&&e.travel>hit.travel*.45);
    let observed=null,observedDirection=null,actual=null,deltaMs=null;
    let yaw=null,deltaAngle=null;
    const angle=wrap(Math.round(after.chest));
    if(hit&&!competing&&!after.pivot){
      const around=windowed(hit.t-.13,hit.t+.075);
      if(around.length>=2&&around.every(p=>p.feet.every(Boolean))){
        observed=hit.foot;actual=hit.t;
        deltaMs=round((actual-target)*1000,Math.max(10,round(dt*1000,10)));
        if(baselineOK&&Math.abs(wrap(before.angle-initial.angle))<42)observedDirection=hit.dir
      }
    }
    // The reference pivot continues after contact. Read shoulders towards
    // the end of that pivot, before the next approach begins.
    const mid=target+next*.38,radius=Math.max(.09,Math.min(.14,next*.19));
    const shoulders=windowed(mid-radius,mid+radius).filter(f=>f.mode===mode&&f.width>width*.58&&f.width<width*1.65);
    const headings=shoulders.map(f=>wrap(f.yaw-baseline)),relative=med(headings);
    if(baselineOK&&headings.length>=2&&Math.abs(relative)<80&&Math.abs(wrap(angle-zero))<80&&Math.max(...headings)-Math.min(...headings)<32){
      yaw=wrap(round(zero+relative,5));deltaAngle=wrap(yaw-angle)
    }
    const issues=[];
    const wrong=observed&&observed!==foot;
    const opposite={left:'right',right:'left',back:'forward',forward:'back'};
    if(wrong&&direction!=='in place')issues.push([4,'Your '+name(observed)+' shoe settled. Start over your '+name(observed)+' foot so the '+name(foot)+' is free for this count.']);
    if(!wrong&&observedDirection&&opposite[direction]===observedDirection)issues.push([3,'Your foot went '+observedDirection+'. Rehearse the '+name(foot)+' step toward the '+direction+' on its own, then add the upper body.']);
    // An invitation marked in the score can start while the stepping shoe
    // travels. Compare the ordering of the two movements on a clear entry.
    const turn=wrap(after.chest-before.chest),opening=block?.steps?.[index]?.[0]?.startsWith('!');
    if(opening&&Math.abs(turn)>=24&&Math.abs(turn)<=65&&observed===foot&&Math.abs(deltaMs)<=limit*1000&&yaw!==null&&Math.abs(deltaAngle)<=12){
      const near=windowed(actual-.07,actual+.06).filter(f=>f.mode===mode&&f.width>width*.65&&f.width<width*1.45);
      const offsets=near.map(f=>wrap(f.yaw-baseline+zero-before.chest));
      if(offsets.length>=2&&Math.max(...offsets.map(Math.abs))<Math.abs(turn)*.34&&wrap(yaw-before.chest)/turn>.68){
        issues.push([3.5,'Your shoulders turned after the '+name(foot)+' shoe settled. Begin the small opening to your '+(turn>0?'right':'left')+' as that foot travels. Repeat with quiet hands.'])
      }
    }
    if(direction==='in place'&&observed&&Math.abs(deltaMs)>limit*1000){
      issues.push([2,'The reference changes weight in place. Try keeping the free shoe close and mark the count with a small transfer.'])
    }else if(deltaMs!==null&&Math.abs(deltaMs)>limit*1000){
      const late=deltaMs>0;
      issues.push([2,'The shoe settled about '+Math.abs(deltaMs)+' ms '+(late?'late. Shorten the step and start traveling on the preceding beat.':'early. Give the previous step its full time before placing the next foot.')])
    }
    if(deltaAngle!==null&&Math.abs(deltaAngle)>=25){
      const d=deltaAngle>0?'left':'right';
      issues.push([2.5,'Your shoulders faced more to the '+(d==='left'?'right':'left')+' than the model. Try a smaller adjustment to the '+d+' through your torso, keeping the hands quiet.'])
    }
    if(issues.length)findings.push({index,tag,priority:issues[0][0],text:issues[0][1]});
    const status=issues.length?'check':observed&&yaw!==null&&!wrong?'close':observed||yaw!==null?'partial':'unclear';
    const fallback=direction==='in place'?'In-place transfers can be invisible. Check that the '+name(foot)+' foot takes weight here.':
      after.pivot?'Review the pivot in slow motion. Foot contact is hard to isolate.':
      !observed?'No clear foot stop. Replay the '+name(foot)+' step and check where it lands.':
      yaw===null?'The shoulders were hard to read. Compare the chest arrow in replay.':'The visible foot and shoulder direction are close. Repeat at this pace.';
    return {index,count,target,foot,observed,direction,observedDirection,actual,deltaMs,angle,yaw,deltaAngle,status,cue:issues[0]?.[1]||fallback}
  });
  const timed=rows.filter(r=>r.actual!==null),matched=timed.filter(r=>r.foot===r.observed).length;
  const angles=rows.filter(r=>r.yaw!==null);
  const medianMs=timed.length>=2?round(med(timed.map(r=>r.deltaMs)),10):null;
  const medianAbsMs=timed.length>=2?round(med(timed.map(r=>Math.abs(r.deltaMs))),10):null;
  const medianAngle=angles.length>=2?round(med(angles.map(r=>Math.abs(r.deltaAngle))),5):null;
  const moved=angles.filter(r=>Math.abs(wrap(r.yaw-zero))>=15).length>=2;
  const ok=!!(timed.length>=2||angles.length>=2&&moved);
  const tips=[],limitations=['Foot timing estimates when a shoe settles. A camera cannot confirm weight transfer or how a partner feels the lead.'];
  if(!baselineOK)limitations.push('Start facing the camera and hold still for a second before moving to calibrate the shoulders.');
  else limitations.push('Shoulder heading estimates chest rotation from the starting pose. Side views and turns can hide the angle.');
  if(!fastEnough&&data.length)limitations.push('Too few frames for timing. Try a smoother recording in brighter light.');
  if(coverage<.6)limitations.push('Keep both shoes and shoulders in frame. Step back from the camera or use smaller steps.');
  let summary;
  if(!ok){
    // A static subject, a cropped take or a single spurious motion can still
    // yield numerical shoulders. Do not convert that into a coaching verdict.
    for(const row of rows){
      row.status='unclear';
      row.cue=row.direction==='in place'?'Check the weight change in slow motion. An in-place transfer may have no visible foot stop.':'Replay this count against the reference. Too little movement was clear to recommend a correction.'
    }
    summary=coverage<.6?'The camera could not follow enough of this phrase.':'Too few clear movements for a reliable comparison.';
    tips.push(coverage<.6?'Film one dancer from the front, with the full body visible throughout.':
      rows.every(r=>r.direction==='in place')?'This phrase stays in place. Review the sequence of accents with the model and ask your instructor to check your body motion.':'Check the first count in replay. Retry with distinct steps at half speed and contrasting shoes.');
    if(!measures.length)tips.push('A weight shift without a visible foot movement needs a visual check.')
  }else{
    summary=timed.length?matched+' of '+timed.length+' visible foot stops matched the expected side.':'Shoulder motion was visible. Foot timing needs another take.';
    if(timed.length>=3&&matched<=timed.length*.25)tips.push('Check whether the recording is mirrored. The opposite shoe appears on most visible steps.');
    if(timed.length>=3&&Math.abs(medianMs)>limit*1000)tips.push('Your visible steps tended to settle '+(medianMs>0?'late. Try half-speed footwork and halve your stride.':'early. Keep the slow twice as long as each quick.'));
    const covered=new Set();
    for(const f of findings.sort((a,b)=>b.priority-a.priority)){
      if(tips.length===3)break;
      if(!covered.has(f.priority))tips.push(f.tag+' · '+f.text);
      covered.add(f.priority)
    }
    if(tips.length<2){
      const entry=block?.steps?.findIndex(r=>r[0].startsWith('!'))??-1;
      const i=entry<0?0:entry;
      if(block?.steps?.[i]?.[3])tips.push('Lead rehearsal · '+block.steps[i][3])
    }
    if(timed.length<n/2&&tips.length<3)tips.push('Replay the unclear counts slowly and check the free foot before each change of direction.')
  }
  return {ok,summary,tips,limitations,coverage,stepCount:n,timed:timed.length,matched,angles:angles.length,medianMs,medianAbsMs,medianAngle,rows}
}

const leadCoach=(()=>{
 const live=$('coLive'),film=$('coFilm'),pick=$('coLesson'),parts=$('coPart'),tunes=$('coMusic'),seek=$('coSeek');
 let n=2,r=0,stretch=2,spec,mode='setup',version=0,raf=0,media,stream,url='',duration=0,anchor=0,targets=[],end=0,samples=[],report=null,origin=0;
 let imported=false,tempoOverride=0,audioNodes=[],mix,printBus,bufferCache,loadedTune,selected=-1,recordedStart=0;
 const active=()=>page==='coachRoom',clips=()=>url!=='',advancedState=()=>['preparing','record','rehearse','scan','saving','loading'].includes(mode);
 const tune=()=>records[+tunes.value],steps=()=>spec.block.steps,obs=()=>spec.scene.offset||0,beatName=i=>counts[(i+obs())%6];
 const info=s=>set('coStatus',s), visible=(id,on)=>$(id).hidden=!on;
 function option(parent,text,v){const o=el('option',text);o.value=v;parent.append(o)}
 practiceOrder.forEach(id=>option(pick,lessonNumber(id)+' · '+method[id-1].pt,id));
 records.forEach((t,i)=>option(tunes,t.title+' · '+Math.round(t.bpm*10)/10+' BPM',i));
 function show(next){
  mode=next;
  const busy=advancedState(),rec=mode==='record',scanning=mode==='scan',review=mode==='review';
  const preview=!!stream,setup=!(preview||clips());
  visible('coSetup',setup);visible('coCapture',!setup);
  live.hidden=!preview;film.hidden=preview||!url;
  visible('coEnable',!busy);visible('coImport',!busy);visible('coRehearse',!busy&&!clips());
  visible('coRecord',preview&&!busy);visible('coClose',preview&&!busy);
  visible('coStop',['rehearse','record','preparing'].includes(mode));
  visible('coClip',review);visible('coPlay',review);
  visible('coAnalyze',review);visible('coDownload',review&&!imported);
  visible('coMirLab',imported);visible('coProgress',scanning);
  visible('coCancel',scanning);visible('coFlag',rec||scanning||preview||mode==='saving');
  visible('coResult',review&&!!report);visible('coFeedbackJump',review&&!!report);
  set('coFlag',scanning?'Analyzing…':rec?'Recording':mode==='saving'?'Preparing video':'Mirrored preview');
  $('coBody').dataset.mode=mode;frameGuard.update();pairLab.sync();pilotLab.sync();
  for(const a of [pick,parts,tunes,$('coHalf'),$('coFull')])a.disabled=busy||clips();
  $('coCounts').querySelectorAll('button').forEach(b=>b.disabled=busy);
  if(active())requestAnimationFrame(()=>{if(active()&&!advancedState())draw(clips()?film.currentTime:-1)})
 }
 function stopMedia(){
  frameGuard.stop();if(media&&media.state!=='inactive')try{media.stop()}catch{}
  media=null;
  if(stream)stream.getTracks().forEach(t=>t.stop());
  live.srcObject=null;stream=null
 }
 function quiet(){
  pairLab.pause();pilotLab.pause();cancelAnimationFrame(raf);
  for(const p of audioNodes){try{p.stop()}catch{}p.disconnect()}
  audioNodes=[];mix?.disconnect();mix=null;
  printBus?.stream.getTracks().forEach(t=>t.stop());printBus=null;
  film.pause()
 }
 function resetReport(){
  samples=[];report=null;pilotLab.clearTake();calibrationView(false);
  $('coCounts').querySelectorAll('button').forEach(b=>{delete b.dataset.status;b.title=''});
  $('coRows').replaceChildren();$('coFeedback').replaceChildren();
  $('coSave').disabled=false;$('coAnalyze').lastChild.textContent=' Analyze phrase';visible('coResult',false);visible('coFeedbackJump',false);drawPose();pairLab.sync()
 }
 function erase(){
  ++version;quiet();stopMedia();resetReport();
  film.removeAttribute('src');film.load();$('coDownload').removeAttribute('href');
  if(url)URL.revokeObjectURL(url);url='';pilotLab.source(null);duration=0;imported=false;tempoOverride=0;recordedStart=0;
  $('coMirrored').checked=false;$('coAlign').open=false;
  if(spec){plan();show('setup');info('')}
 }
 function leave(){
  if(clips()&&mode!=='loading'){
   ++version;quiet();stopMedia();show('review');
   if(!report)info('Your clip is still here. Select Analyze phrase to compare it.')
  }else erase()
 }
 function enter(previous){
  if(clips()){show('review');draw(film.currentTime);info('Your last take is still here. Save or discard it before recording another lesson.');return}
  n=previous==='studio'?unit+2:previous==='practice'?1:previous==='music'?rhythmRoom.number():lastLesson();
  r=previous==='studio'?part:previous==='music'?rhythmRoom.part():0;
  const song=rhythmRoom.takeSettings();
  stretch=song.stretch;tunes.value=song.index;pick.value=n;configure();show('setup');info('')
 }
 function configure(){
  const blocks=n===1?[rhythmRoom.baseStep()]:course[n-2].blocks;
  r=Math.max(0,Math.min(blocks.length-1,r));
  parts.replaceChildren();blocks.forEach((x,i)=>option(parts,x.title,i));parts.value=r;parts.hidden=blocks.length===1;
  const block=blocks[r],scene=mapSteps(block.key);
  spec={block,scene,stretch,label:method[n-1].pt,bpm:tune().bpm};
  set('coModel',spec.label);press('coHalf',stretch===2);press('coFull',stretch===1);
  $('coCounts').replaceChildren();
  for(let i=0;i<steps().length;i++){
   if(i%6===0)$('coCounts').append(el('div',undefined,'coBarCounts'));
   const b=el('button');b.append(el('b',beatName(i)),el('span',spec.scene.frames[i+1][0].support?'R':'L'));
   b.setAttribute('aria-label','Step '+(i+1)+' · '+steps()[i][1]);b.onclick=()=>focus(i);
   $('coCounts').lastElementChild.append(b)
  }
  plan();draw(-1);pairLab.sync();pilotLab.sync();if(mode==='setup'&&$('coStatus').textContent.startsWith('Calibration ·'))info('');
 }
 function plan(first=0){
  const t=tune(),head=({209967:24,227388:24,237685:0,258847:8})[t.id]||0;
  const stamp=b=>{
   const x=b+head,j=Math.floor(x),g=t.beatTimes;
   if(!g?.length)return x*60/t.bpm;
   if(j>=g.length-1)return g.at(-1)+(x-g.length+1)*60/t.bpm;
   return g[j]+(x-j)*(g[j+1]-g[j])
  };
  spec.bpm=tempoOverride||t.bpm;spec.stretch=stretch;
  spec.beatSec=60*stretch/spec.bpm;
  spec.inPoint=stamp(0);spec.countIn=Array.from({length:8},(_,k)=>stamp(k)-stamp(0));
  recordedStart=first;
  anchor=imported?first:first+stamp(8)-stamp(0);
  const at=i=>imported?first+timeAt(i)*spec.beatSec:first+stamp(8+timeAt(i)*stretch)-stamp(0);
  targets=steps().map((_,i)=>at(i));end=at(steps().length);
  set('coPace',steps().length+' steps · '+(end-anchor).toFixed(1)+' s');
  $('coBpm').value=Number(spec.bpm.toFixed(1));set('coStart',anchor.toFixed(2)+' s');
  set('coAlignLabel',(imported?'Align first count':'Check alignment')+' · '+anchor.toFixed(2)+' s');
 }
 function focus(i){
  if(advancedState())return;
  if(clips()){
    film.pause();film.currentTime=Math.min(duration-.01,targets[i]+.015);draw(film.currentTime)
  }else draw(targets[i]+.002)
 }
 function draw(position){
  if(!active()||!spec)return;
  let j=targets.findLastIndex(t=>t<=position+1e-5),current=j;
  const intro=position>=0&&j<0,idle=position<0,done=position>=end;
  let index=j+1,frac=1;
  if(j>=0){
   const time=(position-targets[j])/((targets[j+1]??end)-targets[j]);
   if(!safe.matches&&!done){
    if(time>.5&&j+1<targets.length){index++;frac=clamp(time-.5)}
    else frac=clamp(.5+time)
   }
  }else if(intro&&!safe.matches&&position>anchor-.25*spec.beatSec){index=1;frac=clamp(.5+2*(position-anchor)/spec.beatSec)}
  const pair=renderFloor(spec.scene,'both',index,frac,false,spec.block,'coFloor');
  if(pair){
   pair.forEach((p,i)=>set(i?'coPartner':'coLead',(i?'Partner':'You')+' · '+(p.support?'R':'L')+' · '+heading(p.chest)));
   $('coFloor').setAttribute('aria-label','Reference lead on '+(pair[0].support?'right':'left')+', chest '+heading(pair[0].chest))
  }

  if(idle){
   set('coTitle',method[n-1].en);
   set('coHint',steps()[0][3])
  }else if(intro){
   const k=spec.countIn.findLastIndex(t=>t<=position-recordedStart);
   set('coTitle',imported?'Before the first step':k<4?'Take your place':'Count '+(1+(k-4+(obs()?2:0))%4));
   set('coHint','Start on your '+(spec.scene.frames[0][0].support?'right':'left')+' foot. First step · '+steps()[0][1].toLowerCase()+'.')
  }else if(done){set('coTitle','Finish in balance');set('coHint',method[n-1].levels[skill(n)].check)}
  else{
   set('coTitle',beatName(j)+' · '+steps()[j][1]);
   set('coHint',report&&mode==='review'?(report.ok?report.rows[j].cue:report.summary):steps()[j][3])
  }
  if(current!==selected||idle){
   selected=current;
   [...$('coCounts').querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)));
   [...$('coRows').querySelectorAll('button')].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)))
  }
  if(clips()&&mode==='review'){
   seek.value=Math.max(0,position);set('coPos',fmt(Math.max(0,position)));drawPose()
  }
 }
 function drawPose(){
  let c=$('coPose'),v=film;
  if(!c.width||!v.videoWidth||!samples.length||!$('coOverlay').checked||mode!=='review'){c.hidden=true;return}
  const t=v.currentTime,i=samples.findLastIndex(s=>s.t<=t+.023),a=samples[i];
  if(!a||Math.abs(a.t-t)>.075||!a.landmarks.length){c.hidden=true;return}
  c.hidden=false;let w=v.videoWidth,h=v.videoHeight;
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  let g=c.getContext('2d');g.clearRect(0,0,w,h);
  let points=a.landmarks.map(p=>[($('coMirrored').checked?1-p.x:p.x)*w,p.y*h,p.visibility??0]);
  const mark=Math.max(3,Math.min(w,h)*.008);
  g.lineCap='round';
  for(const [i,j] of [[11,12],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],[27,29],[28,30],[29,31],[30,32],[11,13],[12,14]]){
   const p=points[i],q=points[j];if(!p||!q||Math.min(p[2],q[2])<.5)continue;
   for(const outline of [true,false]){
    g.lineWidth=outline?mark*1.2:mark*.62;g.strokeStyle=outline?col('bg'):col('me');
    g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()
   }
  }
  for(const i of [11,12,23,24,25,26,27,28,31,32]){
    const p=points[i];if(!p||p[2]<.5)continue;
    g.beginPath();g.arc(p[0],p[1],mark,0,Math.PI*2);g.fillStyle=col('me');g.fill();g.strokeStyle=col('bg');g.lineWidth=mark*.25;g.stroke()
  }
 }
 async function camera(){
  const id=++version;info('Waiting for camera permission…');
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
   info('Camera recording needs a recent browser. Open Compasso in Chrome over HTTPS or import a video.');return
  }
  $('coEnable').disabled=true;$('coImport').disabled=true;$('coRehearse').disabled=true;
  try{
   const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:960},height:{ideal:720},frameRate:{ideal:30}}});
   if(id!==version||!active()){s.getTracks().forEach(t=>t.stop());return}
   stream=s;live.srcObject=s;live.muted=true;show('preview');await live.play();
   if(id!==version)return;
   info('Keep both shoes visible. You have eight beats to get into place. Recording ends automatically.');
   if(id!==version)return;
   const zone=$('coBody');if(zone.getBoundingClientRect().bottom>window.innerHeight)zone.scrollIntoView({block:'end'});
   s.getVideoTracks()[0].onended=()=>{if(stream===s){erase();info('Camera disconnected. Reconnect it or use Import clip.')}}
  }catch(e){
   if(id===version){stopMedia();show('setup');info(e.name==='NotAllowedError'?'Camera permission is off. Allow camera access in your browser, or import a video.':'Cannot open this camera. Check that it is connected and free, or import a clip.')}
  }finally{$('coEnable').disabled=false;$('coImport').disabled=false;$('coRehearse').disabled=false}
 }
 function playNode(b,t,volume,offset=0,limit=0,speed=1){
  const s=ctx.createBufferSource(),g=ctx.createGain();g.gain.value=volume;
  s.buffer=b;s.playbackRate.value=speed;s.connect(g);g.connect(mix);
  if(limit){
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.08);
   g.gain.setValueAtTime(volume,t+limit-.22);g.gain.linearRampToValueAtTime(0,t+limit);
   s.start(t,offset,limit)
  }else s.start(t);
  audioNodes.push(s)
 }
 function recorderFor(s){
  const type=['video/webm;codecs=vp8,opus','video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported?.(m));
  const opt=type?{mimeType:type,videoBitsPerSecond:3000000}:{};
  try{return new MediaRecorder(s,opt)}catch{return new MediaRecorder(stream)}
 }
 async function start(record){
  if(advancedState())return;
  const id=++version,task=record?'record':'rehearse',clip=tune();
  quiet();stopClip();info('Preparing the phrase…');show('preparing');
  try{
   await prepAudio();if(id!==version)return;
   const lang=$('mxVoice').value,br=lang==='br'?1:0;
   if(loadedTune!==clip){bufferCache=decodeLocal(clip.data);loadedTune=clip}
   const [song,words]=await Promise.all([bufferCache,Promise.all([0,1,2,3,4,5].map(i=>decodeSpeech('call-'+br+'-'+i)))]);
   if(id!==version)return;
   mix=ctx.createGain();mix.connect(ctx.destination);
   const voiceGain=+$('coachLevel').value/100*(record&&pairLab.quieter()?.34:1),vol=+$('songLevel').value/100;
   let marker=ctx.currentTime;
   if(record){
    let input=stream;
    if(ctx.createMediaStreamDestination){
      printBus=ctx.createMediaStreamDestination();mix.connect(printBus);
      input=new MediaStream([...stream.getVideoTracks(),...printBus.stream.getAudioTracks()])
    }
    let blobs=[];const rec=media=recorderFor(input);
    rec.ondataavailable=e=>{if(e.data?.size)blobs.push(e.data)};
    rec.onstop=()=>{
     if(id!==version)return;
     if(mode!=='saving'||!blobs.length){erase();info('The take stopped before the end. Try another recording.');return}
     quiet();stopMedia();
     const blob=new Blob(blobs,{type:blobs[0]?.type||rec.mimeType});
     openFilm(blob,false)
    };
    rec.onerror=()=>{if(id===version){erase();info('Recording failed. Try a shorter clip or import a video.')}};
    marker=ctx.currentTime;rec.start();
   }
   const begin=ctx.currentTime+.22;
   origin=marker;
   plan(begin-marker);
   playNode(song,begin,lang==='none'?vol:vol*.68,spec.inPoint,end-recordedStart+.37);
   if(lang!=='none'){
    for(let j=0;j<4;j++){
     const b=words[(j+(obs()?2:0))%4],t=spec.countIn[j+4],room=(spec.countIn[j+5]??(anchor-recordedStart))-t-.015;
     playNode(b,begin+t,voiceGain,0,0,Math.max(1,b.duration/room))
    }
    targets.forEach((t,i)=>{
     const b=words[4+spec.scene.frames[i+1][0].support],room=(targets[i+1]??end)-t-.015;
     if(room>0&&b.duration/room<1.25)playNode(b,origin+t,voiceGain,0,0,Math.max(1,b.duration/room))
    })
   }
   show(task);info(record?'The camera stops after the last step. Stay in frame.':'Practice only. Follow the count-in, then the mint feet.');
   const area=$('coBody');if(area.offsetHeight<window.innerHeight)area.scrollIntoView({block:'center'});
   function tick(){
    if(id!==version||mode!==task)return;
    const t=ctx.currentTime-origin;
    draw(t);
    if(t<end+.62){raf=requestAnimationFrame(tick);return}
    if(record){
     show('saving');info('Preparing your take…');
     if(media?.state==='recording')media.stop();else{erase();info('Camera stopped before the final step. Try again.')}
    }else{quiet();plan();show(stream?'preview':'setup');info('Rehearsal complete. Record the same phrase when you’re ready.')}
   }
   tick()
  }catch(e){
   if(id!==version)return;bufferCache=loadedTune=null;erase();
   info('Could not start the take. Check camera access and audio playback, or use Import clip.')
  }
 }
 function waitFor(v,event,ms=7000){
  return new Promise((resolve,reject)=>{
   const clear=()=>{clearTimeout(timer);v.removeEventListener(event,yes);v.removeEventListener('error',no)};
   const yes=()=>{clear();resolve()},no=()=>{clear();reject(new Error('decode'))};
   let timer=setTimeout(no,ms);
   v.addEventListener(event,yes);v.addEventListener('error',no)
  })
 }
 async function frameAt(t){
  const pos=Math.min(duration-.004,Math.max(0,t));
  if(Math.abs(film.currentTime-pos)<.0003&&film.readyState>=2&&!film.seeking)return;
  const ready=waitFor(film,'seeked',4500);film.currentTime=pos;await ready;
  if(film.readyState<2)await waitFor(film,'loadeddata',2200)
 }
 async function openFilm(blob,file){
  const id=++version;imported=file;url=URL.createObjectURL(blob);pilotLab.source(blob);show('loading');
  info(file?'Opening video on your device…':'Preparing your recording…');
  try{
   film.playsInline=true;film.muted=false;film.playbackRate=1;$('coRate').value='1';
   const loaded=waitFor(film,'loadedmetadata');film.src=url;film.load();await loaded;
   if(id!==version)return;
   if(!Number.isFinite(film.duration)||!film.duration){
    const e=waitFor(film,'seeked');film.currentTime=1e6;await e
   }
   if(id!==version)return;
   duration=Number.isFinite(film.duration)&&film.duration>0?film.duration:file?0:end+.6;
   if(duration<1||!film.videoWidth)throw Error('short');
   const stamp=file?takeConfig(blob,course,records.length):null;
   let restored=false;
   if(stamp){
    const before=[n,r,stretch,tunes.value];
    n=stamp.n;r=stamp.r;stretch=stamp.stretch;tunes.value=stamp.song;pick.value=n;
    imported=false;configure();plan(stamp.origin);imported=true;
    if(duration>=targets.at(-1)+.08&&Math.abs(duration-(end+.62))<1.25)restored=true;
    else{[n,r,stretch,tunes.value]=before;pick.value=n;configure()}
   }
   if(file&&!restored){plan(0);$('coAlign').open=true}
   else if(!file){
    $('coDownload').href=url;$('coDownload').download=takeName({n,r,stretch,song:+tunes.value,origin:recordedStart,size:blob.size,mp4:blob.type.includes('mp4')});
   }
   seek.max=duration;set('coLength',fmt(duration));
   await frameAt(file&&!restored?0:Math.max(0,anchor-.9));if(id!==version)return;
   show('review');draw(film.currentTime);
   if(restored)info('Compasso take recognized. Restored the original lesson, pace and beat grid. Select Analyze phrase. You can adjust the first beat under Align first count.');
   else if(file)info('Set the tempo and the first musical count before you analyze. Include one still second before it for shoulder calibration.');
   else await analyze()
  }catch(e){if(id===version){erase();info('This clip could not be read. Try an MP4 with H.264 video, or make a new recording.')}}
 }
 async function analyze(){
  if(!url||mode!=='review')return;
  if(targets.at(-1)>duration-.08){info('The clip ends before the final step. Check tempo, first count and Basic or Dance pace.');$('coAlign').open=true;return}
  const id=++version;quiet();resetReport();show('scan');$('coProgress').value=0;
  info('Loading the on-device pose model…');
  const source=document.createElement('canvas');
  const ratio=Math.min(1,768/Math.max(film.videoWidth,film.videoHeight));
  source.width=Math.round(film.videoWidth*ratio);source.height=Math.round(film.videoHeight*ratio);
  const g=source.getContext('2d',{alpha:false,willReadFrequently:true});const flip=$('coMirrored').checked;
  if(flip){g.translate(source.width,0);g.scale(-1,1)}
  let bad=0,found=0,clear=0;
  try{
   const model=await compassoPose();if(id!==version)return;
   const from=Math.max(0,anchor-1.29),until=Math.min(duration-.02,Math.max(end,targets.at(-1)+.72));
   const frames=Math.max(1,Math.ceil((until-from)*22));
   for(let k=0;k<=frames;k++){
    if(id!==version)return;
    const t=from+k*(until-from)/frames;
    await frameAt(t);if(id!==version)return;
    g.drawImage(film,0,0,source.width,source.height);
    const result=model.detect(source),cnt=result.landmarks.length;
    if(cnt>1)bad++;else if(cnt===1){found++;if(readFrame(result.landmarks,frameGuard.light(source),false).ok)clear++}
    samples.push({t,landmarks:cnt===1?result.landmarks[0]:[],worldLandmarks:cnt===1?result.worldLandmarks?.[0]||[]:[]});
    if(k%4===0||k===frames){
     $('coProgress').value=Math.round(k/frames*100);
     info('Comparing steps and shoulder angles · '+Math.round(k/frames*100)+'%');draw(t);
     await new Promise(resolve=>setTimeout(resolve,0))
    }
   }
   if(id!==version)return;
   const blocked=rejectScan(samples.length,bad,found,clear);
   if(blocked){
    resetReport();pilotLab.blocked(blocked);show('review');calibrationView(true);
    info(blocked==='multiple'?'A second figure appeared. Review this video manually or film alone away from mirrors. No corrections were made.':'Too few frames showed one dancer with visible shoes and shoulders. Improve the light and framing, then retry. No corrections were made.');return
   }
   report=assessLead(samples,spec,targets);
   show('review');renderFeedback();calibrationView(true);
   info('Compared '+found+' of '+samples.length+' frames with one person visible. Review the counts below.');
   const first=report.rows.find(row=>row.status==='check')||report.rows.find(row=>row.observed)||report.rows[0];
   selected=-1;focus(first.index)
  }catch(e){
   if(id!==version)return;
   const decoding=e.message==='decode';resetReport();show('review');
   info(decoding?'Could not read a frame. Try a standard MP4, or record a new take.':'Pose analysis could not run here. Try a current Chrome browser with HTTPS and graphics acceleration enabled. You can still replay beside the model.');
   console.warn('Local analysis unavailable',e?.name)
  }finally{source.width=0;source.height=0}
 }
 const timeError=t=>t==null?'Unclear':Math.abs(t)<25?'Near beat':Math.abs(Math.round(t))+' ms '+(t>0?'late':'early');
 const angle=a=>a==null?'Unclear':Math.abs(a)+'°'+(a===0||Math.abs(a)===180?'':a>0?' R':' L');
 function renderFeedback(){
  const m=report;
  [...$('coCounts').querySelectorAll('button')].forEach((b,i)=>{
    b.dataset.status=m.rows[i].status;
    b.title=m.rows[i].cue
  });
  set('coVerdict',m.summary);
  const lead=$('coFeedback');lead.replaceChildren();
  for(let tip of m.tips)lead.append(el('p',tip));
  const readings=$('coMetrics');readings.replaceChildren();
  if(m.ok)for(const [name,value] of [['Visible steps',m.timed+' / '+m.stepCount],['Median timing error',m.medianAbsMs==null?'Unclear':m.medianAbsMs+' ms'],['Median angle error',m.medianAngle===null?'Unclear':Math.round(m.medianAngle)+'°']]){
   const span=el('span');span.append(el('small',name),el('b',value,'num'));readings.append(span)
  }
  visible('coMetrics',m.ok);$('coSave').disabled=!m.ok;
  set('coExplain','Choose a count to see it on video. The center tick marks the beat. Left is early, right is late. The medians show the size of the errors on readable counts. Your opening pose sets the model’s starting angle. The shoulder estimate uses frames just after each landing. R turns clockwise, L counterclockwise.');
  $('coRows').replaceChildren();
  for(const row of m.rows){
   const b=el('button',undefined,'coRow'),i=row.index;
   const field=(name,value)=>{
    let cell=el('span');cell.append(el('small',name),el('b',value));b.append(cell)
   };
   field('Step '+(i+1),'Count '+row.count);
   field('Foot · target / seen',row.foot+' / '+(row.observed||'—'));
   field('Shoe timing',timeError(row.deltaMs));
   if(row.deltaMs!==null){
    const line=el('span',undefined,'coTiming'),pin=el('i');
    line.setAttribute('aria-hidden','true');pin.style.left=(clamp(.5+row.deltaMs/800)*100)+'%';
    line.append(pin);b.lastElementChild.append(line)
   }
   field('Turn · target / seen',angle(row.angle)+' / '+angle(row.yaw));
   const travel=row.observedDirection?'Travel · '+row.direction+' expected, '+row.observedDirection+' seen. ':'';
   b.append(el('span',travel+row.cue,'coAdvice'));b.dataset.status=row.status;b.onclick=()=>{focus(i);$('coBody').scrollIntoView({block:'center'})};
   $('coRows').append(b)
  }
  set('coLimits',m.limitations.join(' '));$('coAnalyze').lastChild.textContent=' Analyze again'
 }
 function saveFeedback(){
  if(!report?.ok)return;
  const moment=new Date().toLocaleDateString();
  const comment=[moment+' · '+spec.label+' · '+(stretch===2?'Basic':'Dance')+' · '+Math.round(spec.bpm*10)/10+' BPM',report.summary,...(report.medianAbsMs!=null?['Median timing error '+report.medianAbsMs+' ms.']:[]),...(report.medianAngle!=null?['Median shoulder angle error '+report.medianAngle+'°.']:[]),...report.tips].join('\n');
  const next=[book.notes[n-1],comment].filter(Boolean).join('\n\n');
  if(next.length>6000){info('Your lesson note is full. Save a copy in Log and shorten the note before adding feedback.');return}
  book.notes[n-1]=next;saveBook();$('coSave').disabled=true;
  info('Feedback added to lesson '+lessonNumber(n)+'. Video stays out of the log.')
 }
 function amend(value){
  if(mode!=='review')return;
  film.pause();resetReport();const b=+$('coBpm').value;
  tempoOverride=b>=36&&b<=160?b:spec.bpm;
  const next=Math.max(0,Math.min(duration-.05,value));
  if(imported)plan(next);
  else{
   const originalFile=imported;
   imported=true;plan(next);imported=originalFile;recordedStart=anchor-8*60/spec.bpm;
   spec.countIn=Array.from({length:8},(_,k)=>k*60/spec.bpm);
   set('coAlignLabel','Check alignment · '+anchor.toFixed(2)+' s')
  }
  draw(film.currentTime);info('First count set. Select Analyze phrase to compare the updated timing.')
 }
 function playFilm(){
  if(!film.paused){film.pause();return}
  if(film.currentTime>=duration-.06||film.currentTime>end+.1)film.currentTime=Math.max(0,anchor-1);
  film.play().catch(()=>info('This video could not play. Try another format.'))
 }
 film.onplay=()=>{
  pilotLab.pause();if(mode!=='review'){film.pause();return}
  set('coPlay','Pause replay');
  const frame=()=>{if(!film.paused&&mode==='review'){draw(film.currentTime);raf=requestAnimationFrame(frame)}};
  frame()
 };
 $('prCo').onclick=()=>{
  const brief=report?.ok?{n,part:r,ms:report.medianAbsMs,text:(stretch===2?'Basic ½×':'Dance 1×')+' · '+Number(spec.bpm.toFixed(1))+' BPM · '+report.summary+(report.medianAbsMs!==null?' Median timing error '+report.medianAbsMs+' ms.':'')+(report.medianAngle!==null?' Median shoulder error '+report.medianAngle+'°.':'')}:null;
  roundLab.open(n,r,brief)
 };
 film.onpause=()=>{set('coPlay','Replay');if(mode==='review')draw(film.currentTime)};
 film.onseeked=()=>{if(mode==='review')draw(film.currentTime)};
 film.onended=()=>{set('coPlay','Replay');draw(duration)};
 $('coOverlay').onchange=drawPose;
 $('coMirrored').onchange=()=>{resetReport();info('Mirror setting changed. Run the comparison again.')};
 $('coFeedbackJump').onclick=()=>$('coResult').scrollIntoView({block:'start'});
 $('coSave').onclick=saveFeedback;
 $('coPlay').onclick=playFilm;
 $('coRecord').onclick=()=>start(true);$('coRehearse').onclick=()=>start(false);
 $('coStop').onclick=$('coClose').onclick=()=>{erase();info('Stopped. No video saved.')};
 $('coAgain').onclick=()=>{erase();info('Take removed. You can record another phrase.')};
 $('coEnable').onclick=camera;
 $('coImport').onclick=()=>$('coFile').click();
 $('coFile').onchange=e=>{const file=e.target.files[0];if(file){erase();openFilm(file,true)}e.target.value=''};
 $('coAnalyze').onclick=analyze;
 $('coCancel').onclick=()=>{++version;resetReport();show('review');info('Analysis stopped. Your video is still available.')};
 $('coRate').onchange=()=>film.playbackRate=+$('coRate').value;
 $('coAnchor').onclick=()=>amend(film.currentTime);$('coBpm').onchange=()=>amend(anchor);
 $('coMinus').onclick=()=>amend(anchor-.05);$('coPlus').onclick=()=>amend(anchor+.05);
 seek.oninput=()=>{film.pause();film.currentTime=+seek.value;draw(+seek.value)};
 pick.onchange=()=>{n=+pick.value;r=0;configure()};
 parts.onchange=()=>{r=+parts.value;configure()};tunes.onchange=configure;
 $('coHalf').onclick=()=>{stretch=2;configure()};$('coFull').onclick=()=>{stretch=1;configure()};
 $('coStudy').onclick=()=>{toLesson(n);if(n>1&&r)selectBlock(r,n===10)};
 for(let id of ['fromStudy','fromBasic'])$(id).onclick=()=>navigate('coachRoom');
 new ResizeObserver(()=>{if(active()&&!advancedState())draw(url?film.currentTime:-1)}).observe($('coFloor'));
 window.addEventListener('pagehide',()=>{if(stream||advancedState())erase()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active()&&stream){erase();info('The camera stopped when you left the tab.')}});
 const frameGuard=(()=>{
  const strip=$('fgStrip'),box=$('fgText'),lens=document.createElement('canvas');
  const g=lens.getContext('2d',{alpha:false,willReadFrequently:true}),arm=$('fgArm');
  let timer=0,rev=0,waiting=false,ready=0,last='',unavailable=false,deadline=0;
  function light(source){
    if(!source.width||!source.height)return 126;
    const p=source.getContext('2d',{willReadFrequently:true}).getImageData(0,0,source.width,source.height).data;
    let count=0,total=0;
    for(let i=0;i<p.length;i+=124){count++;total+=p[i]*.25+p[i+1]*.64+p[i+2]*.11}
    return total/count
  }
  function paint(t,ok){
    if(last!==t){box.textContent=t;last=t}
    strip.dataset.ready=String(ok);
    arm.textContent=waiting?'Cancel auto-start':'Start when ready';
    arm.hidden=unavailable;
    $('coRecord').disabled=waiting||(!ok&&!unavailable);
  }
  function stop(){
   clearTimeout(timer);rev++;waiting=false;ready=0;last='';strip.hidden=true;
   $('coRecord').disabled=false;lens.width=0;lens.height=0
  }
  async function init(){
   stop();if(!stream||!active()||mode!=='preview')return;
   const run=rev;strip.hidden=false;unavailable=false;
   paint('Checking light, shoulders and shoes…',false);
   try{
    const model=await compassoPose();
    function scan(){
     if(run!==rev||!stream||!active()||mode!=='preview')return;
     try{
      if(live.readyState>=2&&live.videoWidth){
       const ratio=Math.min(1,544/Math.max(live.videoWidth,live.videoHeight));
       const w=Math.round(live.videoWidth*ratio),h=Math.round(live.videoHeight*ratio);
       if(lens.width!==w||lens.height!==h){lens.width=w;lens.height=h}
       g.drawImage(live,0,0,w,h);
       const state=readFrame(model.detect(lens).landmarks,light(lens));
       ready=state.ok?ready+1:0;
       if(waiting&&performance.now()>=deadline){waiting=false;info('Auto-start timed out. Adjust your camera and try again.')}
       const ok=ready>=3;
       paint((waiting?'Waiting · ':'')+(state.ok&&!ok?'Hold still for the camera…':state.msg),ok);
       if(waiting&&ok){waiting=false;start(true);return}
      }
      timer=setTimeout(scan,290)
     }catch{failed(run)}
    }
    scan()
   }catch{failed(run)}
  }
  function failed(id){
   if(rev!==id)return;
   waiting=false;unavailable=true;
   paint('Automatic frame check unavailable. Confirm both shoes and shoulders yourself. Recording still works.',false)
  }
  function update(){
   if(mode!=='preview'||!stream){stop();return}
   if(strip.hidden)init()
  }
  arm.onclick=()=>{
   if(!stream||mode!=='preview')return;
   if(!waiting&&ready>=3){start(true);return}
   waiting=!waiting;deadline=performance.now()+45000;
   arm.textContent=waiting?'Cancel auto-start':'Start when ready';
   info(waiting?'After a clear solo frame, recording starts automatically with eight beats to prepare.':'Automatic start canceled. Your camera is still on.');
   if(waiting)prepAudio().catch(()=>{})
  };
  return {update,stop,light}
 })();
 $('fgHelp').onclick=()=>{const p=$('plLab');p.open=true;p.scrollIntoView({block:'start'})};

 const pairLab=(()=>{
  // Use only like-for-like musical grids. A different first video timestamp is fine.
  const rules=(()=>{
   const mismatch=(a,b)=>{
    if(a.lesson!==b.lesson||a.route!==b.route||a.key!==b.key)return 'Choose the same lesson and route as A.';
    if(a.stretch!==b.stretch)return 'Choose the same Basic or Dance pace as A.';
    if(a.file!==b.file)return a.file?'Import a second clip recorded at A’s pulse.':'Record B here using A’s music.';
    if(!a.file&&a.track!==b.track)return 'Use the same song as A.';
    if(a.flip!==b.flip||Math.sign(a.aspect-1)!==Math.sign(b.aspect-1)||Math.abs(a.aspect/b.aspect-1)>.025)return 'Match A’s image orientation, mirror setting and frame shape.';
    if(a.counts!==b.counts||a.grid.length!==b.grid.length||!Number.isFinite(a.bpm+b.bpm)||Math.abs(a.bpm-b.bpm)>.06||
      a.grid.some((t,i)=>!Number.isFinite(t+b.grid[i])||Math.abs(t-b.grid[i])>.025||i>0&&(t<=a.grid[i-1]||b.grid[i]<=b.grid[i-1])))
       return 'Match A’s tempo and count spacing. Check the pulse and align each take to the music.';
    return ''
   };
   const med=x=>{const a=x.slice().sort((u,v)=>u-v);return a.length?(a[a.length>>1]+a[(a.length-1)>>1])/2:null};
   const val=(take,i,kind)=>{
    const v=take.report.ok?take.report.rows[i]:null;
    if(!v||v.status==='unclear')return null;
    if(kind==='angle')return Number.isFinite(v.yaw)&&Number.isFinite(v.deltaAngle)?Math.abs(v.deltaAngle):null;
    if(!v.observed)return null;
    if(kind==='shoe')return +(v.foot!==v.observed);
    if(v.foot!==v.observed)return null;
    if(kind==='travel')return v.observedDirection&&v.direction!=='in place'?+(v.observedDirection!==v.direction):null;
    if(kind==='time'&&Number.isFinite(v.deltaMs))return Math.abs(v.deltaMs);
    return null
   };
   function choose(a){
    const candidates=[];
    if(a.report.ok)for(const v of a.report.rows){
     const i=v.index,side=v.foot==='R'?'right':'left',time=val(a,i,'time'),err=val(a,i,'angle');
     const add=(score,kind,title,tip)=>candidates.push({score,index:i,kind,title,tip});
     if(v.status==='unclear')continue;
     if(val(a,i,'shoe')===1&&v.direction!=='in place')add(10,'shoe','Free the '+side+' foot','Stand over your '+(side==='left'?'right':'left')+' foot just before the count so the '+side+' can move. Check the mirror setting if the opposite shoe appears throughout.');
     if(v.cue?.includes('shoulders turned after'))add(9,'opening','Prepare the opening',v.cue);
     if(val(a,i,'travel')===1&&v.cue?.includes('Your foot went'))add(8,'travel','Mark the direction',v.cue);
     if(time!=null)add(time>100?5+Math.min(2,time/200):1+time/200,'time',time>100?(v.deltaMs>0?'Arrive sooner':'Use the whole beat'):'Repeat the timing',
      time>100?(v.deltaMs>0?'Shorten the '+side+' step. Let the shoe settle on the count.':'Allow the previous step its full time before you land on the '+side+'.'):'Keep the slow twice as long as each quick. Listen for the same '+side+' landing as you repeat.');
     if(err!=null)add(err>=25?5+Math.min(2,err/45):.5+err/80,'angle','Match the chest arrow',err>=25?
       'Try a small adjustment to your '+(v.deltaAngle>0?'left':'right')+' through your torso. Keep both hands quiet.':'Check the shoulder line just after the step. Keep your hands quiet as you turn.');
    }
    return candidates.sort((x,y)=>y.score-x.score)[0]||{index:0,kind:'view',title:'Check the view',tip:'No clear correction this time. Keep both shoes and shoulders visible and rehearse the first step slowly.'}
   }
   function describe(a,b){
    const {kind,index}=a.focus;
    const unclear={title:'Inconclusive at the focus count',why:'One or both readings are unclear. Compare the pictures and try the same phrase again.'};
    if(kind==='opening')return {title:'Compare the start of the opening by eye',why:'Scrub across the landing. Watch when the chest begins to turn relative to the foot. A later shoulder angle alone cannot time the invitation.'};
    const before=val(a,index,kind),after=val(b,index,kind);
    if(before===null||after===null)return unclear;
    const same=a.report.rows.map((_,i)=>[val(a,i,kind),val(b,i,kind)]).filter(([x,y])=>x!==null&&y!==null);
    if(kind==='shoe'||kind==='travel'){
     const field=kind==='shoe'?'observed':'observedDirection',what=kind==='shoe'?'landing foot':'direction';
     const label=x=>({R:'your right foot',L:'your left foot'})[x.report.rows[index][field]]||x.report.rows[index][field];
     return {title:before===after?(kind==='shoe'?'The same foot settled in both takes':'You traveled in the same direction'):(kind==='shoe'?'B matched the reference foot':'B matched the direction of travel'),
      why:'A showed '+label(a)+' and B showed '+label(b)+'. Check the '+what+' at this count in both frames. A visible step alone cannot confirm weight transfer.'}
    }
    // Practical guard bands, not a calibrated error model.
    const timing=kind==='time',unit=timing?' ms':'°',limit=timing?Math.max(100,Math.ceil(2000*Math.max(a.dt,b.dt))):20;
    const diff=before-after;
    const suffix=timing?'the beat':'the chest arrow';
    const delta=Math.abs(diff)<=limit?'Inconclusive at the focus count':(timing?'B landed ':'B’s shoulder direction was ')+Math.abs(diff)+unit+(diff>0?' closer to ':' farther from ')+suffix;
    let why='Absolute error at the focus count went from '+before+unit+' to '+after+unit+'. ';
    if(same.length>=2)why+='Across '+same.length+' matching readings, median error was '+Number(med(same.map(x=>x[0])).toFixed(1))+unit+' in A and '+Number(med(same.map(x=>x[1])).toFixed(1))+unit+' in B. ';
    why+='Differences up to '+limit+unit+' are treated as uncertain. This is a provisional threshold.';
    return {title:delta,why}
   }
   return {mismatch,med,choose,describe}
  })();
  let retained=null,current=null,drillSource=null,fileName='',key='',bound=false,raf=0,generation=0;
  let sources=[],playing=false,loading=false,first=0,finish=0,position=0,last=-1;
  const vids=[$('paMovieA'),$('paMovieB')],names=['A','B'],slider=$('paSeek');
  $('coBody').before($('paKept'));$('coFeedbackJump').after($('paShortcut'));
  $('coFile').addEventListener('change',e=>{fileName=e.target.files?.[0]?.name||''},true);
  const aligned=()=>!!retained&&n===retained.lesson&&r===retained.route&&stretch===retained.stretch&&(retained.file||+tunes.value===retained.track);
  const quieter=()=>aligned()&&!retained.file&&$('paQuiet').checked;
  function snapshot(){
   const a={url,lesson:n,route:r,key:spec.block.key,stretch,track:+tunes.value,file:imported,flip:$('coMirrored').checked,
    aspect:film.videoWidth/film.videoHeight,bpm:spec.bpm,counts:targets.map((_,i)=>beatName(i)).join('/'),
    grid:[...targets,end].map(t=>t-anchor),origin:anchor,duration,report,samples,scene:spec.scene,block:spec.block,
    dt:rules.med(samples.slice(1).map((s,i)=>s.t-samples[i].t))||1/22,
    filename:imported?(fileName||'Take-A'):$('coDownload').download};
   a.focus=rules.choose(a);
   a.tag=spec.label+' · '+(parts.hidden?'':spec.block.title+' · ')+(stretch===2?'Basic ½×':'Dance 1×')+' · '+
     (a.file?'Imported':tune().title)+' · '+Number(a.bpm.toFixed(1))+' BPM';
   return a
  }
  const marker=a=>'Step '+(a.focus.index+1)+' · count '+a.report.rows[a.focus.index].count;
  const free=v=>{
   v.onloadedmetadata=v.onloadeddata=v.onseeked=v.onerror=null;
   v.pause();v.removeAttribute('src');v.load()
  };
  function pause(){
   ++generation;cancelAnimationFrame(raf);raf=0;
   for(const s of sources){try{s.stop()}catch{}s.disconnect()}sources=[];
   for(const v of vids)if(!v.paused)v.pause();
   playing=loading=false;
   set('paPlay','Play both');set('paSlow','Slow drill');
   $('paSlow').setAttribute('aria-expanded','false');visible('paDrill',false)
  }
  function resetPair(){
   pause();
   if(bound){for(const v of vids)free(v);bound=false}
   $('paCounts').replaceChildren();
   for(const id of names){const c=$('paPose'+id);c.width=0;c.hidden=true;set('paShoe'+id,'');set('paChest'+id,'')}
   for(const id of ['paChange','paWhy','paTarget'])set(id,'');
   visible('paReview',false);set('paState','');last=-1;key='';$('paSame').checked=false
  }
  function begin(){pause();film.pause();pilotLab.pause();stopClip();return generation}
  function sync(){
   current=mode==='review'&&url&&report?.rows?.length?snapshot():null;
   const nextKey=retained&&current?retained.url+'|'+current.url:'';
   if(key!==nextKey)resetPair();key=nextKey;
   const a=retained||current;
   const showHeld=!!retained&&!advancedState();
   const canDrill=!!current||showHeld&&mode==='setup';
   visible('paKept',showHeld);visible('paBox',canDrill);visible('paShortcut',!!current);
   visible('paRestore',showHeld&&!clips()&&!aligned());
   visible('paQuietLabel',showHeld&&!clips()&&!retained.file&&aligned());
   visible('paPin',!retained&&!!current);
   visible('paConfirm',false);visible('paReview',false);
   drillSource=canDrill?a:null;
   if(!canDrill&&!$('paDrill').hidden)pause();
   if(!a)return;
   if(showHeld){
    set('paCaption','A held in this tab · '+a.tag);
    set('paReminder',marker(a)+' · '+a.focus.tip);
    set('paNext',clips()?'The current take is B. Discarding B keeps A.':'Keep the camera fixed. '+(a.file?'Import B and align to the same pulse.':'Record B at the same pace. Quieter retake reduces the voice level by two thirds.')+' A is lost on reload.');
    $('paSave').href=a.url;$('paSave').download=a.filename;
   }
   if(!canDrill)return;
   const both=!!retained&&!!current,why=both?rules.mismatch(a,current):'';
   set('paHeading',both?'Compare your takes':retained?'Rehearse before B':'One change, then repeat');
   set('paFocus',marker(a)+' · '+a.focus.title);set('paAdvice',a.focus.tip);
   set('paShortcut',both?'Compare A/B':'Retake');
   set('paPrompt',!retained?'Hold A in this tab while you record or import a matching B. Save any calibration marks first. Save the video if you want to keep it after this tab closes.':
    !both?'Try the slow drill, then return to the camera for the same phrase.':
    why?'These takes do not match. '+why+' Save either video before discarding it.':'Check the camera position to unlock the synchronized replay.');
   visible('paConfirm',both&&!why);visible('paReview',both&&!why&&$('paSame').checked)
  }
  $('paPin').onclick=()=>{
   if(!current||retained||mode!=='review')return;
   pause();film.pause();retained=current;
   // Transfer the live object URL. erase() may release B but must never revoke A.
   url='';erase();sync();$('paKept').scrollIntoView({block:'start'});
   info('Take A held in this tab. Make the same phrase again for B.')
  };
  $('paDrop').onclick=()=>{
   if(!retained)return;
   resetPair();URL.revokeObjectURL(retained.url);retained=null;
   $('paSave').removeAttribute('href');$('paSave').download='';set('paCaption','');set('paReminder','');
   sync();info(clips()?'A removed. The current take is still available.':'A removed from memory.')
  };
  $('paRestore').onclick=()=>{
   if(!retained||advancedState()||clips())return;
   pause();n=retained.lesson;r=retained.route;stretch=retained.stretch;
   tunes.value=retained.track;pick.value=n;configure();info('A’s lesson, route, pace and music restored.')
  };
  $('paShortcut').onclick=()=>{film.pause();$('paBox').scrollIntoView({block:'start'})};
  $('paRetry').onclick=()=>{erase();info('Take B removed. A is still here.');$('paKept').scrollIntoView({block:'start'})};
  $('paViewB').onclick=()=>{pause();focus(retained.focus.index);$('coBody').scrollIntoView({block:'center'})};
  film.addEventListener('play',pause);window.addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  // Shared scrubber and A's clock address the same musical time in both videos.
  const gridTime=(a,t)=>{
   const i=retained.grid.findLastIndex(g=>g<=t);
   if(i<0)return a.origin+t;
   if(i>=a.grid.length-1)return a.origin+a.grid.at(-1);
   const q=(t-retained.grid[i])/(retained.grid[i+1]-retained.grid[i]);
   return a.origin+a.grid[i]+q*(a.grid[i+1]-a.grid[i])
  };
  function overlay(a,id,v,i){
   const c=$('paPose'+id);c.hidden=true;
   if(!$('paOverlay').checked||v.readyState<2||!v.videoWidth||v.seeking)return;
   const s=a.samples.findLast(s=>s.t<=v.currentTime+.023);
   if(!s?.landmarks.length||Math.abs(s.t-v.currentTime)>.075)return;
   const w=Math.min(v.videoWidth,900),h=Math.round(w/a.aspect),z=Math.max(2,Math.min(w,h)*.008);
   if(c.width!==w||c.height!==h){c.width=w;c.height=h}
   const g=c.getContext('2d');g.clearRect(0,0,w,h);g.lineCap='round';
   const p=s.landmarks.map(q=>q&&(q.visibility??0)>=.5?[(a.flip?1-q.x:q.x)*w,q.y*h]:null);
   for(const [l,r] of [[11,12],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],[27,29],[28,30],[29,31],[30,32]]){
    if(!p[l]||!p[r])continue;
    line(g,...p[l],...p[r],col('bg'),z*1.18);line(g,...p[l],...p[r],col('me'),z*.68)
   }
   const row=a.report.ok&&a.report.rows[i];
   if(row?.observed&&row.status!=='unclear'){
    const x=p[row.observed==='L'?31:32];
    if(x){dot(g,...x,z*2.4,col('me'));text(g,row.observed,...x,col('bg'),z*3,'center',750)}
   }
   c.hidden=false
  }
  function reading(a,id,i){
   const v=a.report.ok&&a.report.rows[i],ok=v&&v.status!=='unclear';
   const label=ok&&v.observed?v.observed+' · '+timeError(v.deltaMs):'Shoe —';
   set('paShoe'+id,label);
   const item=$('paChest'+id);item.replaceChildren();
   if(!ok||v.yaw==null){item.textContent='Chest —';return}
   const arrow=el('i','↑');arrow.style.transform='rotate('+v.yaw+'deg)';arrow.setAttribute('aria-hidden','true');
   item.append(arrow,'Chest '+angle(v.yaw))
  }
  function paint(position){
   if(!bound)return;
   const i=retained.grid.slice(0,-1).findLastIndex(t=>t<=position+.001);
   if(i!==last){
    last=i;const row=retained.report.rows[i];
    set('paTarget',!row?'Prepare for the first count':'Step '+(i+1)+' · '+row.count+' · target '+row.foot+' · chest '+angle(row.angle));
    slider.setAttribute('aria-valuetext',$('paTarget').textContent);
    [...$('paCounts').querySelectorAll('button')].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
    reading(retained,'A',i);reading(current,'B',i)
   }
   slider.value=position;
   overlay(retained,'A',vids[0],i);overlay(current,'B',vids[1],i)
  }
  function seekPair(t){
   if(!bound)return;
   position=Math.max(first,Math.min(finish,t));
   for(const [i,a] of [retained,current].entries()){
    const v=vids[i];
    if(v.readyState>0)v.currentTime=Math.min(a.duration-.01,Math.max(0,gridTime(a,position)))
   }
   paint(position)
  }
  function move(t){pause();film.pause();pilotLab.pause();$('paPlay').dataset.first='no';seekPair(t)}
  function prepare(){
   if(!retained||!current||rules.mismatch(retained,current)||!$('paSame').checked)return;
   begin();bound=true;
   const details=rules.describe(retained,current);
   set('paChange',details.title);set('paWhy',details.why);
   set('paPrompt','The marked count is your focus. Select any count to look at both landings.');
   visible('paReview',true);
   $('paBoard').dataset.tall=String(retained.aspect<1);
   first=-Math.min(.65,retained.origin,current.origin);
   finish=Math.min(retained.grid.at(-1)-.002,retained.duration-retained.origin-.02,current.duration-current.origin-.05);
   slider.min=first;slider.max=finish;position=retained.grid[retained.focus.index];last=-2;
   $('paCounts').replaceChildren();
   retained.report.rows.forEach((row,i)=>{
    if(i%6===0)$('paCounts').append(el('div',undefined,'coBarCounts'));
    const b=el('button');
    b.append(el('b',row.count),el('span',row.foot));
    b.setAttribute('aria-label','Both videos · step '+(i+1)+' · count '+row.count+' · '+row.foot+(i===retained.focus.index?' · focus':''));
    if(i===retained.focus.index)b.className='paMark';
    b.onclick=()=>move(retained.grid[i]);$('paCounts').lastElementChild.append(b)
   });
   $('paPlay').disabled=true;$('paPlay').dataset.first='yes';
   for(const [i,a] of [retained,current].entries()){
    const v=vids[i];
    v.onloadedmetadata=()=>{if(bound){v.currentTime=gridTime(a,position);$('paPlay').disabled=vids.some(v=>!v.readyState)}};
    v.onseeked=v.onloadeddata=()=>{if(bound)paint(position)};
    v.onerror=()=>{if(bound){pause();set('paState','Cannot decode both videos together. Try two shorter clips in the same format.')}};
    v.src=a.url;v.muted=!!i;v.load()
   }
   paint(position);$('paReview').scrollIntoView({block:'nearest'})
  }
  $('paSame').onchange=()=>{if($('paSame').checked)prepare();else{resetPair();sync()}};
  slider.oninput=()=>move(+slider.value);
  $('paFind').onclick=()=>move(retained.grid[retained.focus.index]);
  $('paOverlay').onchange=()=>paint(position);
  $('paRate').onchange=()=>vids.forEach(v=>v.playbackRate=+$('paRate').value);
  $('paPlay').onclick=async()=>{
   if(playing||loading){pause();return}
   if(!bound)return;
   const id=begin(),[a,b]=vids;
   set('paState','');loading=true;set('paPlay','Pause');
   if(position>=finish-.06||$('paPlay').dataset.first!=='no')seekPair(first);
   $('paPlay').dataset.first='no';
   vids.forEach(v=>v.playbackRate=+$('paRate').value);
   try{
    await Promise.all(vids.map(v=>v.play()));
    if(generation!==id||!bound)return;
    loading=false;playing=true;
    function tick(){
     if(!playing||id!==generation)return;
     position=a.currentTime-retained.origin;
     if(position>=finish||a.ended||b.ended){pause();seekPair(finish);return}
     const expected=gridTime(current,position);
     if(!b.seeking&&Math.abs(b.currentTime-expected)>.055)b.currentTime=expected;
     paint(position);raf=requestAnimationFrame(tick)
    }
    tick()
   }catch{if(id===generation){pause();set('paState','Playback paused. Try Play both again or use the shared count buttons.')}}
  };
  // Three short passes through the cue, each with its preceding and following count.
  $('paSlow').onclick=async()=>{
   if(!$('paDrill').hidden){pause();return}
   const a=drillSource;if(!a)return;
   const id=begin(),k=a.focus.index,lo=Math.max(0,k-1),hi=Math.min(a.report.rows.length-1,k+1);
   const start=a.grid[lo],at=i=>.85+(a.grid[i]-start)*2,span=at(hi+1)+.6;
   const language=$('mxVoice').value;
   visible('paDrill',true);set('paSlow','End drill');$('paSlow').setAttribute('aria-expanded','true');
   set('paRange','Half of A’s pace · 3 repeats');set('paStep','Mark this solo');set('paModel',a.focus.tip);
   $('paDrill').scrollIntoView({block:'nearest'});
   let words=null,clock=()=>performance.now()/1000;
   try{
    if(language!=='none'){
     await prepAudio();
     words=await Promise.all([4,5].map(i=>decodeSpeech('call-'+(language==='br'?1:0)+'-'+i)));
     clock=()=>ctx.currentTime
    }
   }catch{words=null}
   if(id!==generation)return;
   const zero=clock()+.08;
   if(words){
    for(let j=0;j<3;j++)for(let i=lo;i<=hi;i++){
     const v=ctx.createBufferSource(),g=ctx.createGain();
     v.buffer=words[a.scene.frames[i+1][0].support];g.gain.value=+$('coachLevel').value/100;
     v.connect(g);g.connect(ctx.destination);v.start(zero+j*span+at(i));sources.push(v)
    }
   }
   function tick(){
    if(id!==generation)return;
    const t=Math.max(0,clock()-zero),rep=Math.floor(t/span),time=t%span;
    if(rep>=3||!active()){pause();return}
    let i=lo-1;while(i<hi&&at(i+1)<=time)i++;
    let frame=i+1,frac=1;
    if(!safe.matches){
     if(i<lo){frame=lo+1;frac=clamp((time-.2)/1.3)}
     else{
      const q=clamp((time-at(i))/(at(i+1)-at(i)));
      if(q>.5&&i<hi){frame++;frac=q-.5}else frac=clamp(.5+q)
     }
    }
    renderFloor(a.scene,'both',frame,frac,false,a.block,'paFloor');
    set('paRange','Repeat '+(rep+1)+' of 3 · ½ of your pace');
    set('paStep',i<lo?'Prepare':time>=at(hi+1)?'Reset':a.report.rows[i].count+' · '+a.block.steps[i][1]);
    raf=requestAnimationFrame(tick)
   }
   tick()
  };
  $('paEnd').onclick=pause;
  return {sync,pause,quieter}
 })();

// Manual observations use the clip clock, independently of the animation and model.
const pilotLab=(()=>{
 function pilotModel(){
  const conditions=['clear','crop','dim','shoe','people'],states=['ok','unclear','multiple','quality'];
  const median=a=>{if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y),mid=b.length>>1;return b.length%2?b[mid]:(b[mid-1]+b[mid])/2};
  const side=s=>s==='L'||s==='R';
  const facing=angle=>angle==null?null:Math.abs(angle)<=15?'F':angle<0?'L':'R';
  const pad=x=>String(x).padStart(2,'0');
  const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const date=(days=0)=>{const d=new Date();d.setDate(d.getDate()+days);return iso(d)};
  function clean(record){
   if(!record||typeof record!=='object')return null;
   const {id,by,fig,stretch,bpm,duration,condition,until,state,rows}=record;
   if(typeof id!=='string'||!/^[a-f0-9]{24}$/.test(id)||!['self','teacher'].includes(by)||![1,2,3].includes(fig)||![1,2].includes(stretch)||
     !Number.isFinite(bpm)||bpm<36||bpm>160||!Number.isInteger(duration)||duration<1000||duration>86400000||
     !conditions.includes(condition)||!states.includes(state)||typeof until!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(until)||
     iso(new Date(until+'T12:00:00'))!==until||until>date(91)||!Array.isArray(rows)||rows.length!==6)return null;
   const valid=t=>Number.isInteger(t)&&t>=0&&t<=duration;
   let previous=-1,beat=-1;const safe=[];
   for(const row of rows){
    if(!row||typeof row!=='object')return null;
    const {shoe,ms,chest,target,seen,seenMs,yaw}=row;
    if(![...['L','R'],'U','N'].includes(shoe)||!['L','F','R','U'].includes(chest)||!valid(target)||target<=beat||
      !(side(shoe)?valid(ms)&&ms>previous:ms===null)||!(side(seen)?valid(seenMs):seen===null&&seenMs===null)||
      !(yaw===null||Number.isFinite(yaw)&&Math.abs(yaw)<=180)||
      (['multiple','quality'].includes(state)&&(seen!==null||yaw!==null)))return null;
    beat=target;if(ms!==null)previous=ms;
    safe.push({shoe,ms,chest,target,seen,seenMs,yaw})
   }
   return {id,by,fig,stretch,bpm,duration,condition,until,state,rows:safe}
  }
  function read(data){
   if(data?.type!=='compasso.camera.labels.1'||!Array.isArray(data.clips)||data.clips.length>120)throw Error('format');
   const clips=data.clips.map(clean);
   if(clips.some(x=>!x))throw Error('invalid clip');
   return clips
  }
  function merge(original,extra,today=date()){
   const out=new Map();let expired=0,repeated=0;
   for(const x of [...original,...extra]){
    if(x.until<=today){expired++;continue}
    const key=x.id+'-'+x.by;
    if(out.has(key)){repeated++;continue}
    out.set(key,x)
   }
   if(out.size>120)throw Error('limit');
   return {clips:[...out.values()],expired,repeated}
  }
  function stats(clips){
   let marked=0,unclear=0,extra=0,correct=0,turns=0,readTurns=0,rightTurns=0,absent=0;
   const differences=[];
   for(const clip of clips)for(const row of clip.rows){
    if(side(row.shoe)){
     marked++;
     if(row.seen){differences.push(row.seenMs-row.ms);correct+=Number(row.seen===row.shoe)}
    }else if(row.shoe==='U')unclear++;
    else {absent++;if(row.seen)extra++}
    if(row.chest!=='U'){
     turns++;if(row.yaw!=null){readTurns++;rightTurns+=Number(facing(row.yaw)===row.chest)}
    }
   }
   const hits=differences.length;
   return {size:clips.length,marked,unclear,extra,absent,hits,miss:marked-hits,correct,wrong:hits-correct,turns,readTurns,rightTurns,
    offset:median(differences),error:median(differences.map(Math.abs)),coverage:marked?hits/marked:null,accuracy:hits?correct/hits:null}
  }
  // No self-labeled observation can meet a teacher validation gate.
  function progress(clips,by){
   clips=clips.filter(c=>c.by===by);
   const plans=[],missing=conditions.slice(1).filter(c=>!clips.some(x=>x.condition===c));
   let filled=0;
   for(let fig=1;fig<=3;fig++)for(const stretch of [2,1]){
    const set=clips.filter(x=>x.fig===fig&&x.stretch===stretch),s=stats(set);
    const clear=set.some(x=>x.condition==='clear');
    const count=Math.min(set.length,clear?2:1);
    filled+=count;
    plans.push({fig,stretch,count,clear,s,needed:count<2||!s.marked||!s.turns})
   }
   const next=plans.find(p=>p.count===0)||plans.find(p=>p.needed)||(missing.length?plans[0]:null);
   const totals=stats(clips),multiMiss=clips.some(c=>c.condition==='people'&&c.state!=='multiple');
   const complete=filled===12&&!next;
   const passes=by==='teacher'&&complete&&!multiMiss&&totals.coverage>=.7&&totals.accuracy>=.9&&totals.error!==null&&totals.error<100;
   return {clips,plans,next,missing,filled,complete,totals,multiMiss,passes}
  }
  return {stats,progress,clean,read,merge,date,side,facing}
 }
 const model=pilotModel(),storeKey='compasso.camera.labels.1',lab=$('plLab'),movie=$('plMovie');
 const dataFile=clips=>JSON.stringify({type:storeKey,clips});
 const name=fig=>method[fig-1].pt,pace=v=>v===2?'Basic ½×':'Dance 1×';
 const known={clear:'Clear view',crop:'Cropped frame',dim:'Dim light',shoe:'Hidden shoe',people:'Second person'};
 const outcomes={ok:'Analyzed',unclear:'Insufficient motion',multiple:'Multiple people flagged',quality:'Poor image flagged'};
 const sideText={L:'Left',R:'Right',N:'No stop',U:'Unsure',F:'Center'};
 const blank=()=>({shoe:'',ms:null,chest:''});
 const pct=x=>x==null?'—':(Math.round(x*1000)/10)+'%';
 const sec=ms=>(ms/1000).toFixed(3)+' s';
 const drift=t=>t==null?'No timing':!t?'Aligned':Math.abs(t)+' ms '+(t>0?'late':'early');
 const reviewable=()=>mode==='review'&&url&&!!(report||block)&&n<=3&&r===0&&targets.length===6;
 const note=t=>set('plMessage',t),fileNote=t=>set('plFilesMessage',t);
 let archive=[],drafts={},observer='self',progress,block='',index=0,current='',timer=0,footage=null,pending=false;
 let draftsChanged=false;
 const lockDown=()=>set('plStorage','Browser storage is unavailable. Changes may only last in this tab. Check browser permissions before closing or relying on automatic deletion.');
 function scheduleExpiry(){
  clearTimeout(timer);if(!archive.length)return;
  const next=archive.map(x=>x.until).sort()[0];
  const delay=new Date(next+'T00:00:00').getTime()-Date.now();
  timer=setTimeout(expire,Math.max(100,Math.min(86400000,delay+250)))
 }
 function persist(){
  try{
   if(archive.length)localStorage.setItem(profileKey+storeKey,dataFile(archive));
   else localStorage.removeItem(profileKey+storeKey);
   set('plStorage','')
  }catch{lockDown()}
  scheduleExpiry()
 }
 function restore(){
  try{
   const raw=localStorage.getItem(profileKey+storeKey),list=raw?model.read(JSON.parse(raw)):[];
   const data=model.merge([],list);archive=data.clips;
   if(data.expired||data.repeated)persist();else scheduleExpiry()
  }catch{lockDown()}
 }
 function expire(){
  const size=archive.length;
  archive=archive.filter(c=>c.until>model.date());
  if(size!==archive.length){
   persist();resetDrafts();dashboard();fileNote('Expired labels removed from this browser.')
  }else scheduleExpiry();
  $('plExpiry').min=model.date(1);$('plExpiry').max=model.date(90)
 }
 function dashboard(){
  progress=model.progress(archive,observer);
  const {clips:subset,totals:t,next,missing}=progress;
  const teachers=observer==='teacher';
  press('plSelf',!teachers);press('plTeacher',teachers);
  set('plProgress',progress.filled+' / 12 · '+(teachers?'teacher':'personal'));
  set('plIntro',teachers?'A teacher can mark each visible stop and chest direction on this device. Only teacher labels count toward the pilot targets.':'Compare your own observations with the camera. Start with one solo phrase. Your labels stay separate from a teacher’s review.');
  const needs=next?name(next.fig)+' · '+pace(next.stretch)+' · '+(!next.clear?'clear view':!next.s.marked||!next.s.turns?'clear stops and chest direction':missing.length?known[missing[0]].toLowerCase()+' if available':'one more take'):'';
  const ready=mode==='setup'&&!stream&&!url&&next;
  visible('plPrepare',!!ready);
  set('plNext',reviewable()?'Mark this take below. '+(needs?'Next gap · '+needs:'All planned conditions covered.'):
   url?'Analyze a clip from Passo básico, Viradinha or Lateral first. For Lateral, choose the first route.':
   next?'Next · '+needs:'All planned conditions covered. See the results below.');
  set('plReviewName',teachers?'Teacher and camera':'You and the camera');
  set('plTotal',subset.length+' saved '+(subset.length===1?'take':'takes'));
  const output=$('plReport');output.replaceChildren();
  function line(title,stats,subtitle){
   const x=stats,l=el('div',undefined,'plLine');
   const field=(heading,value,detail)=>{
    const d=el('div');
    if(heading)d.append(el('small',heading));
    d.append(el('b',value),el('small',detail));l.append(d)
   };
   field('',title,subtitle);
   field('Coverage',pct(x.coverage),x.hits+' / '+x.marked+' stops · '+x.miss+' missed');
   field('Shoe agreement',pct(x.accuracy),x.wrong+' wrong · '+x.extra+' extra');
   field('Median error',x.error==null?'—':x.error+' ms',drift(x.offset));
   field('Chest agreement',x.readTurns?x.rightTurns+' / '+x.readTurns:'—',(x.turns-x.readTurns)+' unread · '+(x.size*6-x.turns)+' unsure');
   output.append(l)
  }
  for(const k of [1,2,3]){
   const s=model.stats(subset.filter(c=>c.fig===k)),[slow,full]=progress.plans.filter(p=>p.fig===k);
   line(name(k),s,'½× '+slow.count+'/2 · 1× '+full.count+'/2 · '+s.unclear+' unsure')
  }
  if(subset.length)line('All figures',t,t.unclear+' unsure · '+t.absent+' no stop');
  set('plGate',teachers?
   !progress.complete?'Pilot incomplete. Both paces need marked stops and chest directions, with at least one clear clip per pair.':
   progress.passes?'These teacher labels meet the pilot targets. This small sample cannot establish accuracy for other cameras or dancers.':
   'This sample falls short. Review the missed stops and disagreements before using the estimates.':
   'Personal labels are a practice check. Ask your teacher to independently mark the same video before judging accuracy.');
  $('plGate').dataset.pass=String(progress.passes);
  set('plGaps',[missing.length?'Still needed · '+missing.map(c=>known[c].toLowerCase()).join(', ')+'.':'',progress.multiMiss?'The camera missed a second person. Exclude partner footage from coaching.':''].filter(Boolean).join(' '));
  $('plArchive').hidden=!subset.length;
  set('plArchiveTitle','Review saved labels · '+subset.length);
  const list=$('plList');list.replaceChildren();
  for(const clip of subset.slice().reverse()){
   const row=el('div'),top=el('div',undefined,'between'),desc=el('div',undefined,'plSavedTitle'),remove=el('button','Delete','txtlink');
   const s=model.stats([clip]);
   desc.append(el('b',name(clip.fig)+' · '+pace(clip.stretch)+' · '+clip.bpm+' BPM · '+known[clip.condition]),
     el('small',outcomes[clip.state]+' · '+s.miss+' missed · '+s.wrong+' wrong · Delete on '+clip.until));
   remove.setAttribute('aria-label','Delete '+name(clip.fig)+' labels ending '+clip.id.slice(-5));
   remove.onclick=()=>{
    if(!confirm('Delete this set of labels from this browser?'))return;
    archive=archive.filter(c=>c!==clip);persist();
    resetDrafts();dashboard();fileNote('Deleted one set of labels.')
   };
   top.append(desc,remove);row.append(top);
   const det=el('details');det.append(el('summary','Count details · '+clip.id.slice(-5)));
   const print=(c,d,e,bad)=>{const x=el('div',undefined,bad?'plFlag':'');x.append(el('b',c),el('span',d),el('span',e));det.append(x)};
   print('Count','Human · shoe and chest','Camera · shoe and chest');
   clip.rows.forEach((a,i)=>{
    const fmt=(shoe,time,face)=>(sideText[shoe]||'—')+(time==null?'':' '+sec(time))+' · '+(sideText[face]||'—');
    const direction=model.facing(a.yaw);
    const issue=model.side(a.shoe)&&(a.seen!==a.shoe||Math.abs(a.seenMs-a.ms)>=100)||a.shoe==='N'&&a.seen||a.chest!=='U'&&a.chest!==direction;
    print((i+1)+' · '+['1','2','&','3','4','&'][i],fmt(a.shoe,a.ms,a.chest),fmt(a.seen,a.seenMs,direction),issue)
   });
   row.append(det);list.append(row)
  }
  $('plErase').disabled=$('plExport').disabled=!archive.length;
  updateEditor()
 }
 // Fingerprint sparse bytes locally to prevent reopening the same file as a new trial.
 async function fingerprint(blob){
  const hex=bytes=>[...bytes].map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,24);
  try{
   const pieces=[String(blob.size),...[0,.25,.5,.75,1].map(p=>{const pos=Math.max(0,Math.round(blob.size*p)-4096);return blob.slice(pos,pos+8192)})];
   return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',await new Blob(pieces).arrayBuffer())))
  }catch{return hex(crypto.getRandomValues(new Uint8Array(12)))}
 }
 function source(blob){
  footage=blob?fingerprint(blob):null
 }
 function resetDrafts(){
  drafts={};index=0;current='';$('plYes').checked=false;
  $('plExpiry').min=model.date(1);$('plExpiry').max=model.date(90);
  $('plExpiry').value=model.date(14);$('plCondition').value='clear';
  note('')
 }
 function clearTake(){
  block='';resetDrafts();
  pause();movie.removeAttribute('src');movie.load();
  $('plEditor').hidden=true;set('plNext','Analyze the first route in Passo básico, Viradinha or Lateral to mark a take.')
 }
 function pause(){movie.pause()}
 function blocked(reason){block=reason==='multiple'?'multiple':'quality'}
 function sync(){
  lab.hidden=advancedState()||!!stream;
  if(lab.hidden||!active())pause();
  if(!lab.hidden)dashboard()
 }
 function updateEditor(){
  if(!lab.open||!reviewable()){$('plEditor').hidden=true;return}
  $('plEditor').hidden=false;
  const draft=drafts[observer]??=Array.from({length:6},blank);
  set('plTake',name(n)+' · '+pace(stretch)+' · '+Number(spec.bpm.toFixed(1))+' BPM');
  set('plConsent',observer==='teacher'?
   'I am the teacher and marked this clip independently. Everyone visible agreed to this review and local label storage through the date above.':
   'I marked this clip myself. Everyone visible agreed to this review and local label storage through the date above.');
  set('plSave','Save '+(observer==='teacher'?'teacher':'my')+' labels');
  if(current!==url){
   current=url;index=0;movie.src=current;movie.load();$('plSeek').max=duration;
   $('plSteps').replaceChildren();
   for(let k=0;k<6;k++){
    const b=el('button');b.append(el('b',beatName(k)),el('small','—'));
    b.onclick=()=>choose(k);$('plSteps').append(b)
   }
  }
  renderDraft()
 }
 function complete(a){return !!(a.shoe&&a.chest)}
 function renderDraft(){
  const draft=drafts[observer];if(!draft||!reviewable())return;
  const row=draft[index],total=draft.filter(complete).length;
  set('plDone',total+' / 6 marked · '+(observer==='teacher'?'Teacher':'Personal'));
  set('plSaveHelp',total<6?'Mark the shoe and chest for each count. Use Unsure if needed.':'Saving again replaces these labels for this take.');
  set('plStep','Step '+(index+1)+' · Count '+beatName(index)+' · '+(row.shoe?sideText[row.shoe]+(row.ms===null?'':' at '+sec(row.ms)):'Select a shoe'));
  [...$('plSteps').children].forEach((b,i)=>{
   const mark=draft[i];
   b.setAttribute('aria-pressed',String(i===index));
   b.lastElementChild.textContent=complete(mark)?'✓':mark.shoe||mark.chest?'…':'—';
   b.setAttribute('aria-label','Step '+(i+1)+', count '+beatName(i)+(complete(mark)?', marked':''))
  });
  for(const [id,key] of [['plShoes','shoe'],['plChest','chest']])for(const b of $(id).children){
   b.setAttribute('aria-pressed',String(b.dataset.pl===row[key]))
  }
  set('plNextStep',total===6?'Review dates ↓':'Next count →')
 }
 const safeTime=t=>Math.max(0,Math.min(duration-.002,t));
 function stamp(){
  const pos=safeTime(movie.currentTime||0);
  $('plSeek').value=pos;set('plTime',sec(Math.round(pos*1000)))
 }
 function jump(t){
  pause();movie.currentTime=safeTime(t);stamp()
 }
 function choose(i){
  if(!reviewable()||!drafts[observer])return;
  index=i;renderDraft();const chosen=drafts[observer][i].ms;
  jump(chosen==null?targets[i]-Math.min(.21,spec.beatSec*.27):chosen/1000)
 }
 movie.onloadedmetadata=()=>{if(current&&current===url)choose(index)};
 movie.ontimeupdate=movie.onseeked=stamp;
 movie.onplay=()=>{pairLab.pause();film.pause();set('plPlay','Pause')};
 movie.onpause=movie.onended=()=>set('plPlay','Play ¼×');
 $('plPlay').onclick=()=>{
  if(!movie.paused){pause();return}
  if(movie.currentTime>=duration-.05)choose(index);
  movie.playbackRate=.25;movie.play().catch(()=>note('Could not play this clip. Use the timeline to mark it.'))
 };
 $('plBack').onclick=()=>jump(movie.currentTime-.04);
 $('plFwd').onclick=()=>jump(movie.currentTime+.04);
 $('plSeek').oninput=()=>jump(+$('plSeek').value);
 $('plChestTime').onclick=()=>{
  const spans=targets.slice(1).map((t,i)=>t-targets[i]).sort((a,b)=>a-b);
  jump(targets[index]+.38*(targets[index+1]?targets[index+1]-targets[index]:spans[2]))
 };
 for(const b of $('plShoes').children)b.onclick=()=>{
  pause();const x=drafts[observer][index];x.shoe=b.dataset.pl;
  x.ms=model.side(x.shoe)?Math.round(movie.currentTime*1000):null;
  note('');renderDraft()
 };
 for(const b of $('plChest').children)b.onclick=()=>{
  pause();drafts[observer][index].chest=b.dataset.pl;note('');renderDraft()
 };
 $('plClearStep').onclick=()=>{drafts[observer][index]=blank();note('');choose(index)};
 $('plNextStep').onclick=()=>{
  const draft=drafts[observer];
  if(draft.every(complete)){$('plCondition').focus();return}
  for(let k=1;k<=6;k++){
   const next=(index+k)%6;if(!complete(draft[next])){choose(next);return}
  }
 };
 $('plReset').onclick=()=>{
  if(!confirm('Clear the marks you are editing? Saved labels will stay in the archive.'))return;
  delete drafts[observer];$('plYes').checked=false;note('');updateEditor();choose(0)
 };
 function switchObserver(by){
  if(observer===by)return;
  pause();observer=by;note('');$('plYes').checked=false;dashboard();choose(0)
 }
 $('plSelf').onclick=()=>switchObserver('self');
 $('plTeacher').onclick=()=>switchObserver('teacher');
 $('plPrepare').onclick=()=>{
  const p=progress.next;if(!p||mode!=='setup'||url||stream)return;
  n=p.fig;r=0;stretch=p.stretch;pick.value=n;configure();
  info('Calibration · '+name(n)+' · '+pace(stretch)+'. Open the camera for a solo take or import a consented clip.');
  $('coLesson').scrollIntoView({block:'center'})
 };
 function makeRecord(id){
  const physical=spec.scene.frames[0][0].chest;
  return model.clean({id,by:observer,fig:n,stretch,bpm:Number(spec.bpm.toFixed(2)),duration:Math.round(duration*1000),
   condition:$('plCondition').value,until:$('plExpiry').value,state:block||(report?.ok?'ok':'unclear'),
   rows:drafts[observer].map((x,i)=>{
    const reading=block?null:report?.rows[i],seen=reading?.observed??null;
    return {...x,target:Math.round(targets[i]*1000),seen,seenMs:seen?Math.round(reading.actual*1000):null,
     yaw:reading?.yaw==null?null:((reading.yaw-physical+540)%360)-180}
   })})
 }
 $('plSave').onclick=async()=>{
  if(!reviewable()||pending)return;
  const draft=drafts[observer],by=observer,src=current;
  const missing=draft.findIndex(x=>!complete(x));
  if(missing>=0){choose(missing);note('Finish step '+(missing+1)+' or select Unsure for anything unclear.');return}
  let last=-1;
  for(let j=0;j<draft.length;j++){
   const t=draft[j].ms;if(t==null)continue;
   if(t<=last){choose(j);note('The landing on step '+(j+1)+' must follow the previous stop. Check the video timestamp.');return}
   last=t
  }
  if(!$('plExpiry').checkValidity()||$('plExpiry').value<=model.date()){note('Choose a deletion date in the next 90 days.');return}
  if(!$('plYes').checked){note('Save only if everyone visible agrees and the correct reviewer is selected.');return}
  pending=true;
  try{
   if(!footage)footage=fingerprint(new Blob([src]));
   const id=await footage;
   if(observer!==by||src!==current||draft!==drafts[by]||!reviewable()||!$('plYes').checked)return;
   const item=makeRecord(id);
   if(!item){note('One measurement is outside the video. Check the clip and mark the counts again.');return}
   const old=archive.find(x=>x.id===id&&x.by===by);
   if(old&&!confirm('Replace this reviewer’s existing labels for the same video?'))return;
   const others=archive.filter(x=>x!==old);
   archive=model.merge(others,[item]).clips;persist();dashboard();$('plYes').checked=false;
   note((old?'Updated':'Saved')+' six '+(by==='teacher'?'teacher':'personal')+' labels. See the camera comparison below.')
  }catch{note('Could not save. The archive holds up to 120 reviews. Export or remove older entries and try again.')}
  finally{pending=false}
 };
 $('plExport').onclick=()=>{
  expire();if(!archive.length)return;
  if(!confirm('Export local labels for both reviewers? Only proceed with permission. Delete this copy separately by the earliest agreed date.'))return;
  const a=el('a'),file=URL.createObjectURL(new Blob([dataFile(archive)],{type:'application/json'}));
  a.href=file;a.download='Compasso-calibration-'+model.date()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(file),15000);
  fileNote('Label export requested. Delete exported copies by '+archive.map(x=>x.until).sort()[0]+'.')
 };
 $('plImport').onclick=()=>$('plFile').click();
 $('plFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
   if(file.size>1e6)throw Error('size');
   const incoming=model.read(JSON.parse(await file.text()));
   const merged=model.merge(archive,incoming),added=merged.clips.length-archive.length;
   if(added&&!confirm('Add '+added+' reviews to this browser? Confirm everyone agreed to local review here. Existing entries stay unchanged.'))return;
   archive=merged.clips;persist();dashboard();
   fileNote('Added '+added+' · '+merged.repeated+' duplicate and '+merged.expired+' expired entries skipped. Select My labels or Teacher labels above to view.')
  }catch(err){fileNote(err.message==='limit'?'The archive holds up to 120 reviews. Export or remove older labels first.':'Choose a valid Compasso calibration JSON file under 1 MB. Existing labels are unchanged.')}
 };
 $('plErase').onclick=()=>{
  if(!confirm('Erase all saved calibration labels and unsaved marks for both reviewers in this browser? Exported copies stay on disk.'))return;
  archive=[];persist();resetDrafts();dashboard();fileNote('Calibration labels cleared in this browser.')
 };
 lab.ontoggle=()=>{if(lab.open){pairLab.pause();film.pause();expire();dashboard()}else pause()};
 window.addEventListener('pagehide',pause);
 window.addEventListener('storage',e=>{if(e.key===storeKey||e.key===null){restore();resetDrafts();dashboard()}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else expire()});
 restore();resetDrafts();dashboard();
 return {sync,clearTake,blocked,pause,source}
})();

 function calibrationView(on){
  const eligible=n<=3&&r===0&&steps().length===6;
  const hold=!!on&&eligible&&$('plBlind').checked;
  $('coachRoom').dataset.blind=hold?'yes':'no';
  visible('plWithhold',hold);visible('coMarkNow',!!on&&eligible);
  if(hold){
   $('plLab').open=true;
   pilotLab.sync();
   requestAnimationFrame(()=>{if(active()&&mode==='review')$('plWithhold').scrollIntoView({block:'start'})})
  }
 }
 $('coMarkNow').onclick=()=>{film.pause();pairLab.pause();$('plLab').open=true;pilotLab.sync();$('plEditor').scrollIntoView({block:'start'})};
 $('plReveal').onclick=()=>{
   $('plBlind').checked=false;pilotLab.pause();calibrationView(true);draw(film.currentTime);
   (report?$('coResult'):$('coStatus')).scrollIntoView({block:'start'})
 };
 $('plBlind').onchange=()=>{if(mode==='review'&&($('coMarkNow').hidden===false||report))calibrationView(true)};
 $('plPrepare').addEventListener('click',()=>{$('plBlind').checked=true});

 return {enter,leave,repaint:()=>{if(active()&&!advancedState())draw(url?film.currentTime:-1)}}
})();

function renderPath(){
 const box=$('pathLines');box.replaceChildren();
 set('pathDone',book.checks.filter(Boolean).length+' / '+method.length+' lessons · '+book.skills.filter(Boolean).length+' / '+book.skills.length+' drills');
 for(const [ids,title,goal] of studyGroups){
  const line=el('div',undefined,'coPath'),text=el('div'),buttons=el('div');
  text.append(el('h3',title),el('p',goal,'small'));
  for(const k of ids){
   const b=el('button');b.append(el('span',String(lessonNumber(k)),'num'),el('b',method[k-1].pt),el('small',book.checks[k-1]?'Checked':book.skills.slice(3*k-3,3*k).filter(Boolean).length+' / 3'));
   b.onclick=()=>toLesson(k);b.setAttribute('aria-pressed',String(k===lastLesson()));buttons.append(b)
  }
  line.append(text,buttons);box.append(line)
 }
}

// Each teaching bar contains six transfers. Construct it on the preceding
// support instead of replacing the pair with the next lesson's starting pose.
const joinsLab=(()=>{
 const active=()=>page==='joins',field=$('joinSet'),track=$('joinSong'),lang=$('joinLang'),scrub=$('joinScrub');
 const names={basic:'Passo básico',vir:'Viradinha',lat:'Lateral',out:'Open lane',close:'Face again',mark:'No lugar'};
 const guide={
  basic:'Face to face. Move back and forward on parallel rails. Finish square with your left free.',
  vir:'From facing, step back and left to leave a lane on your right. Meet side by side, then face each other again.',
  lat:'Start with the partner on your left, facing along the lane. Step left as they travel right. Reverse together and finish at the same end.',
  out:'Start square. Take a small half basic. Move right as the partner travels to your left and turns along the lane. Keep your chest available.',
  close:'At the end of the lane, invite your partner toward center. Use the first three transfers of Abertura to face each other. Mark the last three in place.',
  mark:'Face each other. Change weight over your feet without traveling. Keep your left light after the final quick.'
 };
 const drills=[
  ['Back to basic','Step back, open a lane for Viradinha, then meet your partner again. Finish with your left free.','Foot calls'],
  ['Open the lane','Move from facing to parallel lanes. Come back through Abertura, then take a basic.','Fewer calls'],
  ['Surprise exit','On count 3 of Lateral, watch for a repeat or a return to facing. Keep the same pulse.','Exit calls'],
  ['Find the beat','Start over on your right. Mark the rhythm in place, then travel again. Keep both quicks.','Recovery']
 ];
 const own={
  out:[
    ['!Make space','Left back','Right forward','Stay square. Begin with a small basic.'],
    ['Collect','Right beside','Left beside','Bring your right foot in. Keep your shoulders quiet.'],
    ['Change weight','Left in place','Right in place','Settle on your left. Keep the right foot light.'],
    ['!Open the lane','Right forward','Left back','Travel slightly right. Open your chest toward the space on your left.'],
    ['Leave room','Left beside','Right, pivot left','Bring your left under you. Allow your partner to face along the lane.'],
    ['Take weight','Right in place','Left in place','Leave your left free. Your partner has their right foot free to travel.']
  ],
  mark:Array.from({length:6},(_,j)=>['Mark time',(j%2?'Right':'Left')+' in place',(j%2?'Left':'Right')+' in place',j===5?'Your left is free again.':'Let the weight settle before the next transfer. Keep your feet underneath you.'])
 };
 const routes={basic:['face','face'],vir:['face','face'],lat:['lane','lane'],out:['face','lane'],close:['lane','face'],mark:['face','face']};
 function stepsFor(key){
  if(own[key])return own[key];
  if(key==='basic')return rhythmRoom.baseStep().steps;
  if(key==='close')return [...course[1].blocks.find(b=>b.key==='open').steps.slice(0,3),...own.mark.slice(3)];
  return course[key==='vir'?0:1].blocks[0].steps
 }
 function build(type,again){
  const keys=type===0?['basic','vir','basic','basic']:type===3?['mark','basic','mark','basic']:type===2&&again?['out','lat','lat','close']:['out','lat','close','basic'];
  const frames=[mapSteps('basic').frames[0]],bars=[];
  let facing='face';
  for(const key of keys){
   const first=frames.at(-1),[a,b]=first;
   if(a.support!==1||b.support!==0||facing!==routes[key][0])throw Error('Unprepared transition');
   facing=routes[key][1];
   const moves=[],add=(x=spot,y=spot)=>moves.push([x,y]);
   if(key==='mark'){for(let i=0;i<6;i++)add()}
   else if(key==='basic'){
    travellingBasic(add,[a.feet[1][0]-10,a.feet[1][1]],[b.feet[0][0]-10,b.feet[0][1]])
   }else if(key==='out'){
    add([-12,66],[-12,-36]);add([12,66],[12,-36]);add();
    add([25,38,0,0,-14],[2,-45,0,0,-10]);
    add([1,38,0,0,-22],[-37,-30,0,-90,58]);
    add([null,null,0,0,-27],[null,null,0,0,58])
   }else{
    // Use lesson targets for the turn, lane and opening. A foot that
    // only changes weight stays where the preceding transfer left it.
    const source=mapSteps(key==='close'?'open':key).frames;
    const shift=key==='vir'?[[0,11],[-4,0]]:[[0,0],[0,0]];
    for(let i=1;i<=(key==='close'?3:6);i++){
     add(...source[i].map((to,k)=>{
      const from=source[i-1][k],foot=to.support,p=to.feet[foot],still=mag(vsub(p,from.feet[foot]))<1e-6;
      const diff=rot(vsub(to.feet[1-foot],p),-to.angle);
      return [...(still?[null,null]:vadd(p,shift[k])),to.pre,to.pivot,to.open,Math.abs(diff[0]),diff[1],to.delay]
     }))
    }
    if(key==='close'){add();add();add()}
   }
   for(const move of moves)frames.push(frames.at(-1).map((p,k)=>landing(p,move[k])));
   const block={key,steps:stepsFor(key)},scene={frames:frames.slice(-7),scope:frames,offset:0};
   bars.push({block,scene})
  }
  return {keys,bars,frames}
 }
 // Beat locations use the same track maps and in-points as the camera.
 function timing(t,stretch){
  const start=({209967:24,227388:24,237685:0,258847:8})[t.id]||0;
  const stamp=b=>{
   const pos=start+b,g=t.beatTimes,k=Math.floor(pos);
   return g?.length?blend(g[k],g[k+1],pos-k):pos*60/t.bpm
  };
  const offset=stamp(0),relative=b=>stamp(b)-offset;
  const countIn=Array.from({length:8},(_,i)=>relative(i));
  const stops=Array.from({length:24},(_,i)=>relative(8+timeAt(i)*stretch));
  return {offset,countIn,stops,end:relative(8+16*stretch)}
 }
 function calls(type,keys,times,voice,stretch){
  if(voice==='none')return [];
  const br=voice==='br'?1:0,word=k=>'call-'+br+'-'+k,custom=k=>'joins-'+br+'-'+k;
  const name=key=>voice==='en'?custom({basic:'back',vir:'turn',lat:'along'}[key]):({basic:'nameBasic',vir:course[0].sayName,lat:course[1].sayName})[key];
  const at=(i,id)=>({time:times.stops[i],id}),list=[{time:0,id:custom(['home','lanes','listen','reset'][type])}];
  for(let i=0;i<4;i++)list.push({time:times.countIn[i+4],id:word(i)});
  keys.forEach((key,b)=>{
    const j=6*b,next=keys[b+1];
    if(type===0||type===3){
      // At dance speed the quicks can be shorter than a spoken foot.
      // Reserve count 3 for the next figure's advance call.
      list.push(at(j,word(4)));
      if(stretch===2)list.push(at(j+1,word(5)),at(j+2,word(4)))
    }else if(type===1&&b<2)list.push(at(j,word(4)));
    if(next&&key!==next){
      const id=next==='close'?custom('face'):next==='mark'?word(7):name(next);
      list.push(at(j+3,id))
    }else if(next==='lat')list.push(at(j+3,custom('again')));
    else if(type===0||type===3){
     list.push(at(j+3,word(5)));
     if(stretch===2)list.push(at(j+4,word(4)),at(j+5,word(5)))
    }
  });
  return list
 }
 function position(t,times,reduce){
  const {stops,end}=times;
  const j=stops.findLastIndex(x=>x<=t+1e-6);
  let step=j+1,f=1;
  if(j<0&&!reduce){
    const window=(stops[1]-stops[0])/4;
    if(t>=stops[0]-window){step=1;f=clamp(.5+(t-stops[0])/(2*window))}
  }else if(j>=0&&!reduce){
   const p=clamp((t-stops[j])/((stops[j+1]??end)-stops[j]));
   if(p>.5&&j<23){step++;f=p-.5}else f=clamp(.5+p)
  }
  const ref=Math.max(0,Math.floor((step-1)/6)),bar=Math.max(0,Math.floor(j/6));
  return {j,bar,ref,step:step-ref*6,f}
 }
 let type=0,stretch=2,again=false,plan,times,cursor=0,activeBar=0,loaded,song;
 let epoch=0,origin=0,raf=0,bus,source=[],running=false,pending=false,scrubbing=false,resume=false,previous=0,initialized=false,round=0;
 const songHere=()=>records[+track.value],say=s=>set('joinStatus',s);
 const barButtons=[],countButtons=[];
 records.forEach((t,i)=>{const o=el('option',t.title+' · '+Math.round(t.bpm*10)/10+' BPM');o.value=i;track.append(o)});
 for(let i=0;i<4;i++){
  const b=el('button');b.append(el('b','0'+(i+1)),el('span'));b.onclick=()=>jump(i*6);barButtons.push(b);$('joinBars').append(b)
 }
 for(let i=0;i<6;i++){
  const b=el('button',counts[i]);b.append(el('span',i%2?'R':'L'));b.onclick=()=>jump(activeBar*6+i);countButtons.push(b);$('joinCounts').append(b)
 }
 function controls(){
  const busy=running||pending,done=times&&cursor>=times.end;
  $('joinArrow').hidden=busy;$('joinPause').hidden=!busy;
  set('joinPlayText',pending?'Cancel':running?'Pause':done?'Replay':cursor?'Resume':'Play');
  $('joinFresh').hidden=type!==2;
  set('joinRecover',type===3?'Back to drill':'Find the beat')
 }
 function draw(){
  if(!active()||!plan)return;
  const {stops,end,countIn}=times,done=cursor>=end;
  const {j,bar,ref,step,f}=position(cursor,times,safe.matches),{scene,block}=plan.bars[ref];
  const pair=renderFloor(scene,'both',step,f,running,block,'joinFloor');
  if(pair){
    pair.forEach((p,i)=>set(i?'joinPartner':'joinLead',(i?'Partner':'You')+' · '+(p.support?'R':'L')+' · '+heading(p.chest)));
    $('joinFloor').setAttribute('aria-label','Lead on '+(pair[0].support?'right':'left')+', chest '+heading(pair[0].chest)+'. Partner on '+(pair[1].support?'right':'left')+', chest '+heading(pair[1].chest))
  }
  const key=plan.keys[bar],next=plan.keys[bar+1],secret=type===2&&j<9;
  const label=i=>secret&&i>1?(i===2?(lang.value==='none'?'Watch…':'Listen…'):'Finish'):names[plan.keys[i]];
  activeBar=bar;
  barButtons.forEach((b,i)=>{
    if(b.lastElementChild.textContent!==label(i))b.lastElementChild.textContent=label(i);
    b.setAttribute('aria-pressed',String(i===bar&&j>=0))
  });
  countButtons.forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(j%6===i));
    b.setAttribute('aria-label','Bar '+(bar+1)+', count '+counts[i]+', '+plan.bars[bar].block.steps[i][1])
  });
  set('joinMode',lang.value==='none'?'Music only':drills[type][2]);
  if(!cursor&&!running){
   set('joinLabel','Four bars · Solo lead');
   set('joinAction',drills[type][0]);set('joinWhy',drills[type][1]);
   set('joinNext','Right supports · left steps first')
  }else if(done){
    set('joinLabel','Four bars complete');set('joinAction','Left free again');
    set('joinWhy',type===0?'Did you find each other before taking another basic? Try the same return on another song.':type===3?'Did both quicks fit between the slow steps? Return to your drill when the pulse feels clear.':'Could you finish face to face without borrowing an extra step?');
    set('joinNext',type===2?'Replay this exit or draw again.':'Replay or change songs.')
  }else if(j<0){
   const k=countIn.findLastIndex(t=>t<=cursor);
   set('joinLabel','Count-in · '+(k+1)+' of 8');
   set('joinAction',k<4?'Stand on right':'Count '+(k-3));
   set('joinWhy',k<4?drills[type][1]:'Face your partner. Leave your left foot light and listen for the first slow step.');
   set('joinNext','First · '+names[key])
  }else{
    const row=plan.bars[bar].block.steps[j%6];
    set('joinLabel','Bar '+(bar+1)+' · '+names[key]);
    set('joinAction',counts[j%6]+' · '+row[1]);set('joinWhy',row[3]);
    set('joinNext',!next?'Finish · left free':secret&&bar===1?(lang.value==='none'?'Watch for the exit on 3':'Listen for the exit on 3'):next===key?'Next · repeat '+names[key]:'Next · '+names[next])
  }
  if(!scrubbing)scrub.value=cursor;
  set('joinNow',fmt(cursor));
  scrub.setAttribute('aria-valuetext',j<0?'Count-in':'Bar '+(bar+1)+', count '+counts[j%6])
 }
 function stop(keep=true){
  if(running&&keep)cursor=Math.max(cursor,Math.min(times.end,ctx.currentTime-origin));
  running=pending=false;++epoch;cancelAnimationFrame(raf);
  for(const s of source){try{s.stop()}catch{}s.disconnect()}
  source=[];bus?.disconnect();bus=null;controls()
 }
 function guidance(){
  const crossing=type===1||type===2;
  set('joinWarning',crossing?'Lateral finishes side-on. A direct basic would start in the wrong direction. The open and close bars keep both dancers on the same count.':'Only restart the basic once you are facing each other with your left free. If either foot is wrong, reset first.');
  const list=$('joinGuide');list.replaceChildren();
  for(const key of (crossing?['out','lat','close','basic']:[...new Set(plan.keys)])){
    const d=el('div');d.append(el('h3',names[key]),el('p',guide[key]));list.append(d)
  }
 }
 function configure(){
  stop(false);cursor=0;scrubbing=resume=false;
  field.value=type;plan=build(type,again);times=timing(songHere(),stretch);
  press('joinHalf',stretch===2);press('joinFull',stretch===1);
  scrub.max=times.end;set('joinEnd',fmt(times.end));
  say(type===2?'Draw '+round+' · Replay keeps this exit. New draw picks again.':type===3?'Restart on the same song with a fresh count-in.':'Select a bar or count to study it. Find the beat starts a reset round.');
  guidance();draw();controls()
 }
 function fire(buffer,when,offset,length,gain,rate=1){
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer;s.playbackRate.value=rate;
  s.connect(g);g.connect(bus);g.gain.value=gain;
  if(length){
   const fade=Math.min(.065,length/3);
   g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(gain,when+fade);
   g.gain.setValueAtTime(gain,when+length-Math.min(.19,length/3));g.gain.linearRampToValueAtTime(0,when+length);
   s.start(when,offset,length)
  }else s.start(when);
  source.push(s)
 }
 async function play(){
  if(pending||running||!active())return;
  if(cursor>=times.end-.008)cursor=0;
  pending=true;controls();const id=++epoch,t=songHere();
  const ok=()=>id===epoch&&active();
  try{
   stopClip();await prepAudio();if(!ok())return;
   if(loaded!==t){song=decodeLocal(t.data);loaded=t}
   const cues=calls(type,plan.keys,times,lang.value,stretch);
   const [buf,speech]=await Promise.all([song,Promise.all(cues.map(c=>decodeSpeech(c.id)))]);
   if(!ok())return;
   bus=ctx.createGain();bus.connect(ctx.destination);
   const vocal=+$('coachLevel').value/100,music=+$('songLevel').value/100;
   const begin=ctx.currentTime+.065;origin=begin-cursor;
   fire(buf,begin,times.offset+cursor,times.end-cursor,music*(cues.length&&vocal ? .68 : 1));
   cues.forEach(({time},i)=>{
     if(time<cursor-.001)return;
     const room=(cues[i+1]?.time??times.end)-time-.026;
     fire(speech[i],Math.max(begin,origin+time),0,0,vocal,Math.max(1,speech[i].duration/room))
   });
   pending=false;running=true;controls();
   function tick(){
    if(!ok())return;
    cursor=Math.min(times.end,Math.max(cursor,ctx.currentTime-origin));draw();
    if(cursor<times.end)raf=requestAnimationFrame(tick);
    else{stop(false);say('Round complete. Use Reflect to save a practice note.')}
   }
   tick()
  }catch(e){
   if(!ok())return;
   loaded=song=null;stop(false);say('Audio could not start. Select a bar to study the steps, then try Play again.')
  }
 }
 function jump(i){
   const restart=running||pending;stop(false);cursor=times.stops[i];controls();draw();if(restart)play()
 }
 function choose(n){
  if(n===3&&type!==3)previous=type;
  type=n;
  if(type===2){again=Math.random()<.5;++round}
  configure()
 }
 field.onchange=()=>choose(+field.value);
 track.onchange=()=>configure();
 lang.onchange=()=>{const restart=running||pending;stop();draw();if(restart)play()};
 $('joinHalf').onclick=()=>{if(stretch!==2){stretch=2;configure()}};
 $('joinFull').onclick=()=>{if(stretch!==1){stretch=1;configure()}};
 $('joinPlay').onclick=()=>{if(running||pending){stop();draw()}else play()};
 $('joinStart').onclick=()=>configure();
 $('joinFresh').onclick=()=>choose(2);
 $('joinFresh').title='New draw';
 $('joinRecover').onclick=()=>{
   if(type===3){type=previous;configure();return}
   choose(3);play()
 };
 scrub.oninput=()=>{
  if(!scrubbing){resume=running||pending;scrubbing=true;stop(false)}
  cursor=+scrub.value;controls();draw()
 };
 scrub.onchange=()=>{if(!scrubbing)scrub.oninput();scrubbing=false;if(resume&&cursor<times.end-.008)play();resume=false};
 function enter(){
   if(!initialized){
     const pref=rhythmRoom.takeSettings();
     track.value=pref.index;stretch=pref.stretch;lang.value=$('mxVoice').value;
     initialized=true;configure()
   }else{draw();controls()}
 }
 function leave(){stop();scrubbing=resume=false;loaded=song=null}
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(!running)draw()}).observe($('joinFloor'));
 document.addEventListener('keydown',e=>{
  if(!active()||e.target!==document.body||e.repeat)return;
  if(e.code==='Space'){e.preventDefault();$('joinPlay').click()}
 });
 return {enter,leave,resize:draw,lesson:()=>type===0?2:type===3?1:3}
})();

// The log stores short, user-approved observations only. Never reconstruct dancer identity.
function validRounds(list){
 if(!Array.isArray(list))return [];
 const seen=new Set(),out=[];
 for(const x of list){
  if(!x||!Number.isSafeInteger(x.id)||x.id<=0||x.id>8640000000000000||seen.has(x.id))continue;
  if(!Number.isInteger(x.n)||x.n<1||x.n>course.length+1||!Number.isInteger(x.part)||x.part<0||x.part>=(x.n===1?1:course[x.n-2].blocks.length))continue;
  const y={id:x.id,n:x.n,part:x.part};
  for(const [key,values] of Object.entries({Invite:['clear','late','unclear'],Space:['yes','tight','stop'],Ease:['easy','unsure','stop'],Pulse:['steady','drift','reset'],In:['same','change','hold'],Out:['same','change','hold']}))y[key]=values.includes(x[key])?x[key]:'';
  for(const [k,limit] of [['Note',420],['Name',110],['solo',340]])y[k]=typeof x[k]==='string'?x[k].trim().slice(0,limit):'';
  y.ms=y.solo&&Number.isFinite(x.ms)&&x.ms>=0&&x.ms<=1000?Math.round(x.ms):null;
  seen.add(y.id);out.push(y)
 }
 return out.sort((a,b)=>b.id-a.id)
}
function nextRound(x){
 const plan=[],label=method[x.n-1].pt;
 const pause=x.Space==='stop'||x.Ease==='stop',guard=x.n>=15||x.In==='hold'||x.Out==='hold';
 if(pause)plan.push('Stop this partnered figure. Check in and respect the pause. Review the diagram seated or bring it to your teacher.');
 else if(x.Space==='tight')plan.push('Return to solo practice. Mark a smaller step and leave the partner’s lane open. Ask what spacing would feel comfortable before you try together again.');
 else if(x.Ease==='unsure'||guard)plan.push('Mark the entry and exit of '+label+' solo. Walk the path without force. Bring the transition to class before adding a partner.');
 if(x.Note)plan.push('Use one class correction. “'+x.Note+'”'+(pause?' Discuss it with your teacher before another try.':''));
 if(x.Name||x.In==='change'||x.Out==='change')plan.push('Use the version taught in class'+(x.Name?' ('+x.Name+')':'')+'. Check the first and last free foot against the two diagrams.');
 if(x.Invite==='late'||x.Invite==='unclear')plan.push('Review the preparation one count earlier. Look for a clear change in your path or chest direction, then wait for a response. Keep the hands quiet.');
 const rhythmic=x.Pulse==='drift'||x.Pulse==='reset'||x.ms!==null&&x.ms>100;
 if(rhythmic)plan.push('Listen to two bars of Passo básico at ½×. Count “1, 2, &, 3, 4, &” and give each slow twice the time of a quick.'+(x.Pulse==='reset'?' Return on the next clear 1.':''));
 else if(!pause)plan.push(x.Pulse==='steady'?'Keep the same pace for two solo repetitions. Fade the foot calls on the second and check your exit balance.':'Listen for the first downbeat. Mark one slow and two quicks twice, then review your free foot before continuing.');
 if(x.n>=15||x.In==='hold'||x.Out==='hold')plan.push('Check both boundaries with your teacher. Keep connected turns, dips, off-axis work and assisted head movement in supervised study.');
 if(!pause&&!guard&&x.Space==='yes'&&x.Invite==='clear'&&x.Ease==='easy')plan.push('If your partner opts in again, repeat once at the same tempo. Ask whether a smaller response still feels available.');
 return plan
}
const roundLab=(()=>{
 const panel=$('practica'),pick=$('prLesson'),route=$('prPart');
 const choices=['Invite','Space','Pulse','Ease','In','Out'],fields=[...choices,'Note','Name'];
 const saved=()=>book.rounds||[], number=()=>+pick.value, partNo=()=>+route.value||0;
 const block=()=>number()===1?rhythmRoom.baseStep():course[number()-2].blocks[partNo()];
 const list=(where,items)=>{where.replaceChildren();for(const line of items)where.append(el('li',line))};
 const title=x=>lessonNumber(x.n)+' · '+method[x.n-1].pt;
 const fmtDate=x=>new Date(x.id).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
 const input=k=>$('pr'+k);
 let linked=null,dirty=false,source=null;
 function add(p,name,val){const o=el('option',name);o.value=val;p.append(o)}
 practiceOrder.forEach(id=>add(pick,lessonNumber(id)+' · '+method[id-1].pt,id));
 function collect(){
  const x={id:Date.now(),n:number(),part:partNo()};
  for(const name of fields)x[name]=input(name).value.trim();
  if(linked&&$('prAttach').checked){x.solo=linked.text;x.ms=linked.ms}
  return validRounds([x])[0]
 }
 function attach(){
  linked=source&&number()===source.n&&partNo()===source.part?source:null;
  $('prSolo').hidden=!linked;$('prAttach').checked=!!linked;
  set('prSoloText',linked?.text||'')
 }
 function advice(){
  const x=collect();
  list($('prPlan'),nextRound(x));set('prContext',title(x));
  set('prVariant','Compasso · '+block().title);
  $('prSave').disabled=!fields.some(k=>x[k])&&!x.solo;
  $('prSave').textContent='Save review'
 }
 function draw(){
  if(page!=='log'||!panel.open||!$('prDiagrams').open)return;
  const b=block(),scene=mapSteps(b.key);
  for(const [target,code,i] of [['prFirst','prIn',0],['prLast','prOut',b.steps.length]]){
    const p=scene.frames[i];
    renderFloor(scene,'both',i,1,false,b,target);
    set(code+'Pose',p.map((v,k)=>(k?'Partner':'Lead')+' on '+(v.support?'R':'L')+' · '+heading(v.chest)).join('  /  '));
    set(code+'Cue',b.steps[i?i-1:0][3])
  }
 }
 function reset(n,r=0,solo=null,diagrams=false){
  pick.value=n;const blocks=n===1?[rhythmRoom.baseStep()]:course[n-2].blocks;
  route.replaceChildren();blocks.forEach((b,i)=>add(route,b.title,i));
  route.value=blocks[r]?r:0;route.hidden=blocks.length<2;
  for(const k of fields)input(k).value='';
  source=solo;attach();dirty=false;$('prDiagrams').open=diagrams||n>=15;
  set('prStatus','');advice();checks();draw()
 }
 function select(n,r=0,solo=null,diagram=false){
  if(dirty&&!confirm('Discard the unsaved review to switch figures?')){pick.value=lastN;route.value=lastR;return false}
  reset(n,r,solo,diagram);remember();return true
 }
 let lastN=1,lastR=0;
 function remember(){lastN=number();lastR=partNo()}
 function open(n,r=0,solo=null,diagrams=false){
  if(!select(n,r,solo,diagrams))return;
  navigate('log');panel.open=true;draw();
  panel.scrollIntoView({block:'start'})
 }
 function checks(){
  const box=$('prChecks');box.replaceChildren();
  for(const n of practiceOrder.slice(-4)){
    const x=saved().find(v=>v.n===n&&(v.In||v.Out)),b=el('button');
    const count=Number(!!x?.In)+Number(!!x?.Out);
    b.append(el('b',title({n})),el('small',count+' / 2 reviewed'+(x?.Name?' · '+x.Name:'')));
    b.dataset.reviewed=count===2;b.setAttribute('aria-pressed',String(n===number()));
    b.onclick=()=>{if(select(n,0,null,true))$('prDiagrams').scrollIntoView({block:'start'})};box.append(b)
  }
 }
 const showChoice=(k,v)=>[...input(k).options].find(o=>o.value===v)?.textContent||'';
 function history(){
  const box=$('prHistory');box.replaceChildren();
  set('prTotal',saved().length+' saved');
  if(saved().length)box.append(el('h3','Saved rounds','prHeading'));
  for(const x of saved()){
   const d=el('details'),s=el('summary',fmtDate(x)+' · '+title(x)+(x.Name?' · '+x.Name:''));
   d.append(s);
   if(x.n>1)d.append(el('p',course[x.n-2].blocks[x.part].title,'small'));
   if(x.solo)d.append(el('p','Solo · '+x.solo));
   for(const [k,label] of Object.entries({Invite:'Invitation',Space:'Space',Pulse:'Music',Ease:'Comfort',In:'Entry',Out:'Exit'}))if(x[k])d.append(el('p',label+' · '+showChoice(k,x[k]),'small'));
   const ol=el('ol');list(ol,nextRound(x));d.append(ol);
   const bar=el('div',undefined,'row'),b=el('button','Study again'),review=el('button','New review'),del=el('button','Delete review','txtlink');
   b.onclick=()=>study(x.n,x.part);
   review.onclick=()=>{if(select(x.n,x.part,null,true))panel.scrollIntoView({block:'start'})};
   del.onclick=()=>{
    if(del.textContent==='Delete review'){del.textContent='Confirm delete';setTimeout(()=>del.textContent='Delete review',4000);return}
    book.rounds=saved().filter(v=>v.id!==x.id);saveBook();history();set('prStatus','Review removed from this log.')
   };
   bar.append(b,review,del);d.append(bar);box.append(d)
  }
  checks()
 }
 function study(n,r){toLesson(n);if(n>1&&r)selectBlock(r,n===10)}
 function path(){
  const x=saved()[0],p=$('prPath');p.replaceChildren();
  p.append(el('h3',x?'From your last review · '+title(x):'After class'));
  if(x)for(const t of nextRound(x))p.append(el('p',t));
  else p.append(el('p','Ask about the timing of the invitation and the space your partner had. Add one correction to shape your next practice.'));
  const b=el('button',x?'See saved reviews':'Add a review');
  b.onclick=()=>{navigate('log');panel.open=true;(x?$('prHistory'):panel).scrollIntoView({block:'start'});draw()};
  p.append(b)
 }
 pick.onchange=()=>select(number(),0,source);
 route.onchange=()=>select(number(),partNo(),source);
 for(const k of [...fields,'Attach'])input(k).oninput=()=>{dirty=true;set('prStatus','Unsaved review');advice()};
 $('prNew').onclick=()=>{if(!dirty||confirm('Clear these unsaved answers?'))reset(number(),partNo())};
 $('prSave').onclick=()=>{
   if($('prSave').disabled)return;
   const x=collect();book.rounds=validRounds([x,...saved()]);saveBook();dirty=false;
   reset(x.n,x.part);remember();history();
   const first=$('prHistory').querySelector('details');if(first)first.open=true;
   set('prContext','Saved · '+title(x));list($('prPlan'),nextRound(x));
   set('prStatus',$('saveText').textContent.startsWith('Local storage')?'Kept here for now. Save a copy before closing.':'Saved in Log. See your new practice on Path.')
 };
 $('prStudy').onclick=()=>study(number(),partNo());
 $('prMusic').onclick=()=>open(rhythmRoom.number(),rhythmRoom.part());
 $('prLessonLink').onclick=()=>open(unit+2,part,null,true);
 $('joinReflect').onclick=()=>open(joinsLab.lesson());
 $('prDiagrams').ontoggle=draw;panel.ontoggle=draw;
 new ResizeObserver(draw).observe($('prFirst'));
 reset(book.lesson);remember();
 return {open,history,path,draw}
})();

let selectedLesson;
function rememberLesson(n){
 selectedLesson=n;
 try{localStorage.setItem(profileKey+'activeLesson',String(n))}catch{}
}
function lastLesson(){
 if(selectedLesson)return selectedLesson;
 try{
   const n=Number(localStorage.getItem(profileKey+'activeLesson'));
   if(Number.isInteger(n)&&n>0&&n<=course.length+1)return n;
 }catch{}
 return returning?book.lesson:practiceOrder[0]
}
const returning=(()=>{try{return !!localStorage.getItem(profileKey+logsKey)}catch{return false}})();
// Shared drills open paused, using this dancer's own role and sound settings.
const sharedDrill=/^[123]$/.exec(new URLSearchParams(location.search).get('rhythm'));
const firstLesson=sharedDrill?Number(sharedDrill[0]):lastLesson();
loadUnit(firstLesson===1?book.lesson:firstLesson);
openMusic(firstLesson);
const playMode=new URLSearchParams(location.search).get('play');
const sharedView=new URLSearchParams(location.search).get('view');
const showSplit=sharedView==='trio'||sharedView==='quad';
if(showSplit&&!playMode&&!sharedDrill){
 $('viewAngle').value=sharedView;
 $('viewAngle').dispatchEvent(new Event('change'))
}
if(['mix','freestyle'].includes(playMode))rhythmRoom.play(playMode);
else if(sharedDrill)$('drillOpen').click();
else if(new URLSearchParams(location.search).get('lessons')==='1')toLesson(firstLesson);
else if(new URLSearchParams(location.search).get('flow')==='123'){
 const pace=new URLSearchParams(location.search).get('pace')==='1'?1:2;
 rhythmRoom.watchFlow(pace)
}
else {
 const key=new URLSearchParams(location.search).get('library');
 if(key&&Object.hasOwn(window.CompassoLibrary?.lessons||{},key)){
   window.chooseMovement(key);
   $('motionLibrary').open=true;
   window.addEventListener('load',()=>requestAnimationFrame(()=>{
     $(showSplit?'studioUnit':'motionLibrary').scrollIntoView({block:'start'})
   }),{once:true})
 }
}
