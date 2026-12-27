// The studio source is also served inside Code Fitness. Keep all changes
// specific to the independent edition here. Changed anchors stop a release.
import assert from 'node:assert/strict';
function edit(input) {
  let text = input;
  const offset = (anchor) => {
    const at = text.indexOf(anchor);
    assert(at >= 0 && at === text.lastIndexOf(anchor), 'Review source change around '+anchor);
    return at;
  };
  function one(what, value) {
    const start = offset(what);
    text = text.slice(0,start) + value + text.slice(start+what.length);
  }
  function section(first, after, value) {
    const start = offset(first), end = offset(after);
    assert(start < end, 'Changed section order at '+first);
    text = text.slice(0,start) + value + text.slice(end);
  }
  return {one,section,result:()=>text};
}

export function page(html) {
  const {one,section,result}=edit(html);
  one('</title>',`</title>
<meta name="description" content="Practice Brazilian Zouk with interactive 3D dancers, a footwork map and a rhythm game.">
<meta name="application-name" content="Compasso">
<meta name="theme-color" content="#0b1220">
<link rel="icon" href="compasso.svg" type="image/svg+xml">
<link rel="manifest" href="manifest.webmanifest">`);
  section('<button id="siteNav"', '<div class="brand">', '');
  one('<script src="player-bridge.js"></script>','');
  one('stay in this browser, separate from Code Fitness workout sync.', 'stay in this browser.');
  section('<section id="ytArea"', '<div id="flowCue"', '</div>\n  ');
  one('<button id="online">YouTube</button>','');
  one('<button data-nav="names">Names</button>',`<button data-nav="names">Names</button>
  <a id="studyGuide" href="guide.html" aria-label="Study guide and classes">Study guide</a>`);
  section('<p>Coach uses the seven included tracks', html.includes('<p>Coach estimates motion')?'<p>Coach estimates motion':'<p>The app estimates motion',
    '<p>Coach uses the three practice instrumentals for recording. If you selected your own audio, Coach switches to Maré Mansa.</p>\n  ');
  section('<p>Local music softens', '<p id="mapDetail"',
    '<p>Practice at a steady tempo with one of the three studio tracks, or choose My audio to estimate the beat of a song on your device. Check the timing if a song has a long intro or changes tempo.</p>\n ');
  section('Music includes four artist recordings', '<p>This is an independent practice companion.',
    'The three practice instrumentals were made for this course.</p>\n');
  section('<details><summary>Track credits and timing', '<details><summary>Fonts and icons','');
  one('<div class="row" id="exports">', '<p class="small">Your log stays in this browser. Use Save a copy to move your notes and repertoire to another device. On a shared device, use separate browser profiles.</p>\n <div class="row" id="exports">');
  return result();
}

export function studio(js) {
  const {one,section,result}=edit(js);
  section('const profileKey=', 'const $=id=>', "const profileKey='compasso:local:';\n");
  section('// Use the original site links', 'function navigate(dest){', '');
  one('function navigate(dest){\n showSiteNav(false);','function navigate(dest){');
  one('if(on){showSiteNav(false);videoReview.stop()}','if(on)videoReview.stop();');
  one('window.frameElement?.ownerDocument.documentElement.dataset.theme||','');
  one('Open Code Fitness in Chrome','Open Compasso in Chrome');
  one("else if(sharedDrill)$('drillOpen').click();",`else if(sharedDrill)$('drillOpen').click();
else if(new URLSearchParams(location.search).get('lessons')==='1')toLesson(firstLesson);`);
  // A cached lesson page may predate a change in the guide. Re-read the
  // saved checks before the studio can write its stale copy of the log.
  one('function saveBook(){',`function refreshRepertoire(){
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
function saveBook(){`);

  // Publish only the three original study tracks. Retain stable song IDs
  // in exported coach filenames so older videos never silently change song.
  const start=js.indexOf(',records=['), end=js.indexOf(',spokenScore=');
  const included=JSON.parse(js.slice(start+',records='.length,end)).slice(4);
  assert.deepEqual(included.map(t=>t.data),['music/5.mp3','music/6.mp3','music/7.mp3']);
  assert(included.every(t=>!t.art && !t.id));
  section(',practiceList=[', ',spokenScore=', ',records='+JSON.stringify(included));
  one('trackIndex:4,stretch','trackIndex:0,stretch');
  one("+(x.song+1)+'-T'", "+(x.song+5)+'-T'");
  one('song=+match[4]-1,origin','song=+match[4]-5,origin');
  one("$('online').onclick=()=>libraryTab(1);",'');
  one('function useTrack(s,index,play=false){','function useTrack(s,index,play=false){\n if(s!==0&&s!==2)return;');
  one("['offline','online','myfiles'].forEach((id,i)=>press(id,s===i));", "press('offline',s===0);press('myfiles',s===2);");
  section(" set('sourceNote',["," if(s===2){$('currentImport')",
    " set('sourceNote',s===0?'Choose a steady practice tempo.':'Choose an audio file to estimate its beat. Your audio stays on this device.');\n");
  section(" if(s){\n  const order=[...new Set", "function openLibrary(){",
    " group('Practice instrumentals',records.map((_,i)=>i))\n}\n");
  // Remove the remote player and its clock. The only media sources are
  // local files. The application CSP independently disallows frames.
  section('let ytGuard,ytObserver;', "document.addEventListener('visibilitychange',()=>{\n if(!document.hidden)return;", '');
  one('const localPage=false;', '');
  one("$('ytArea').hidden=!video;", '');
  section('   let a=s?practiceList[i]', '   const text=el(\'span\'),aside=', `   const a=records[i],entry=el('button',undefined,'songtile');
   entry.onclick=()=>useTrack(0,i);entry.setAttribute('aria-pressed',source===0&&i===trackIndex);
`);
  section("   if(s)aside.append", "   entry.append(cover(a,i)", "   aside.append(el('small',fmt(+a.length)));\n");

  // Keep the browser-only transport independent of the removed player.
  section('let yt=null,ytReady=', 'const current=()=>method[num-1]', '');
  one('source===1?practiceList[trackIndex]:','');
  one('ytFallback?null:playingTrack()', 'playingTrack()');
  one('button.disabled=source===1&&(!ytReady||ytFailed);','');
  one('if(source===1&&ytReady)return Math.max(0,yt.getCurrentTime()||0);','');
  one('reset=false,leaveYT=false','reset=false');
  one('stopIt(false,true);cursor','stopIt();cursor');
  section(' if(!leaveYT&&source===1&&ytReady){',' setButton()\n}\nfunction cleanEnd()', '');
  one('if(source!==1&&musicDuck)', 'if(musicDuck)');
  one('if(source===1&&ytReady){followVideo(cursor);cursor=yt.getDisplayTime()}','');
  section(' if(source===1){\n   if(!ytReady', ' const id=++epoch;waiting=true;setButton();','');
  one("if(source===1||page!=='music')return;", "if(page!=='music')return;");
  one('if(source===1){if(!ytReady)setupYT();else primeYT()}','');
  one('const item=playingTrack(),video=source===1;', 'const item=playingTrack();');
  section(" $('scrubber').hidden=$('tuneLevel').hidden=video;", " $('backSong').disabled=", '');
  section(" let info=video?(grid()", " $('syncTag').classList.toggle", " const estimated=source===2&&item.confidence<.4;\n const info=source===2?(estimated?'Low confidence':'Detected beat'):'Studio tempo';\n set('syncTag',info);\n");
  section(" $('mapDetail').replaceChildren();", "item===imported?'The analysis uses", " set('mapDetail',");
  one('clearYT();source=s;trackIndex=index;ytFallback=false;', 'source=s;trackIndex=index;');
  one('if(source===1)setupYT();else if(play)begin();', 'if(play)begin();');
  section(' const count=source===1?practiceList.length:', ' useTrack(source,to,', ' const to=mod(trackIndex+delta,records.length);\n');
  one('else if(source===1&&ytReady)stopIt()', '');
  one('video:source===1,voice:nn()', 'video:false,voice:nn()');
  one('available:source!==1,at:atBeat', 'available:true,at:atBeat');
  one('const drillAvailable=()=>source!==1&&','const drillAvailable=()=>');
  one("stop:()=>{stopIt(true);if(source===1&&page==='music')redraw(true)}", 'stop:()=>stopIt(true)');

  // Merge notes and checked drills without lowering the current level.
  section(" const data=cleanLog(JSON.parse(await file.text()));", " finally{e.target.value=''}",` const raw=JSON.parse(await file.text());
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
`);
  one('if(file.size>500000)throw Error();', "if(file.size>8*1024*1024){set('saveText','This log exceeds 8 MB. Your notes are unchanged.');return}");
  const code=result().replaceAll('ytFallback?0:playingTrack()', 'playingTrack()')
    .replaceAll('if(source===1)primeYT()', '');
  assert.doesNotMatch(code,/ytFallback|ytReady|practiceList|source[!=]==1|[a-z]YT\(/);
  return code;
}
