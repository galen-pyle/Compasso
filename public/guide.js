'use strict';
(()=>{
  // These are storage IDs, not the lesson numbers visible on the path.
  const groups=[
    ['Beginner','Weight transfers',[
      [19,'spotbasic','Básico no lugar','Transfer fully on each slow step.'],
      [1,'basic','Passo básico','Compare how far each foot travels.'],
      [12,'balanco','Balanço','Shift sideways without pushing with your arms.']
    ]],
    ['Beginner','Partner basics',[
      [2,'vir','Viradinha','Open the lane before the pivot.'],
      [3,'lat','Lateral','Compare the long side step with the two quicks.','open','Abertura com giro'],
      [20,'simple','Giro simples','Give the follow space to turn in place.']
    ]],
    ['Improver','Connection',[
      [6,'orbit','Básico girando','Rotate around your shared center.'],
      [5,'wave','Onda','Mark a small wave solo over a steady base.'],
      [13,'viralat','Vira-lateral','Watch the switch to upper-back contact.'],
      [11,'elastic','Elástico','Change distance through your steps.']
    ]],
    ['Intermediate','Turns',[
      [14,'leaderturn','Giro do condutor','Finish your own turn in balance.'],
      [4,'alt','Soltinho','Keep the quick steps through the change of roles.'],
      [7,'travel','Giro com deslocamento','Compare the exit with the in-place turn.'],
      [8,'yo','Ioiô','Follow the low hand through the wrap.']
    ]],
    ['Advanced','Combinations',[
      [9,'bonus','Bônus à direita','Watch the release and the reconnection.'],
      [16,'bonusleft','Bônus à esquerda','Plan the opposite exit before turning.'],
      [10,'choice','Improvisação','Choose a stationary or traveling exit.','move','Giro com deslocamento'],
      [15,'pairturn','Soltinho circular','Compare the circle with lesson 12.']
    ]],
    ['Advanced','Axis and exit',[
      [17,'piao','Pião','Study the axis with an instructor.'],
      [18,'transition','Pião com saída em diagonal','Find the diagonal landing as the rotation ends.']
    ]]
  ];
  const byId=id=>document.getElementById(id);
  const key='compasso:local:practice.v2',theme='compasso:local:compasso-scheme';
  const items=groups.flatMap(g=>g[2]),size=items.length;
  const link=(figure,name)=>'<a href="./?library='+figure+'">'+name+'</a>';
  const boxes=new Map();
  const list=byId('list'),resume=byId('resume');
  const fill=(data,n,value)=>Array.from({length:n},(_,i)=>data?.[i]??value);
  let current;
  function read(){
    const raw=localStorage.getItem(key);
    const data=raw===null?{lesson:19,notes:Array(size).fill(''),checks:Array(size).fill(false),rounds:[]}:JSON.parse(raw);
    if(!Array.isArray(data?.checks)||![10,18,size].includes(data.checks.length)||
      !data.checks.every(x=>typeof x==='boolean')||!Array.isArray(data.notes)||
      data.notes.length!==data.checks.length||!data.notes.every(x=>typeof x==='string'))
      throw Error('Unsupported practice log');
    return {...data,checks:fill(data.checks,size,false),notes:fill(data.notes,size,''),
      skills:fill(data.skills,size*3,false),tiers:fill(data.tiers,size,0)};
  }
  function paint(){
    const done=current.checks.filter(Boolean).length;
    byId('count').textContent=done+' of '+size+' checked';
    document.querySelector('progress').value=done;
    for(const [n,box] of boxes)box.checked=current.checks[n-1];
    const next=items.find(([id])=>!current.checks[id-1]);
    resume.href=next?'./?library='+next[1]:'./?play=mix';
    resume.textContent=next?'Practice '+next[2]+' →':'Open Dance Mix →';
  }
  function refresh(){
    try{
      document.documentElement.dataset.theme=localStorage.getItem(theme)==='light'?'light':'dark';
      current=read();
    }catch{
      current??={checks:Array(size).fill(false)};
      byId('saved').textContent='This browser could not read your practice log. Open a lesson to practice. Your saved log is unchanged.';
      for(const box of boxes.values())box.disabled=true;
    }
    paint();
  }
  function change(id,checked){
    try{
      // Merge this one checkbox into the latest log, preserving notes, levels and recordings.
      const next=read();
      next.checks[id-1]=checked;
      localStorage.setItem(key,JSON.stringify(next));
      current=next;
      byId('saved').textContent='Saved in your repertoire on this browser. Dance Mix uses the checked moves available for your role.';
    }catch{
      byId('saved').textContent='Could not save the change. Check browser storage and try again. Your previous log is unchanged.';
    }
    paint();
  }
  for(const [level,title,entries] of groups){
    const group=document.createElement('div');
    group.className='group';
    group.innerHTML='<h3><span>'+level+'</span>'+title+'</h3>';
    for(const [id,figure,name,cue,variant,label] of entries){
      const row=document.createElement('div');
      row.className='item';
      row.innerHTML='<label><input type="checkbox" aria-label="In my repertoire · '+name+'"></label>'+
        '<span class="number">'+String(boxes.size+1).padStart(2,'0')+'</span>'+
        '<div class="moves">'+link(figure,name)+(variant?link(variant,label):'')+'</div><span class="cue">'+cue+'</span>';
      const box=row.querySelector('input');
      box.onchange=()=>change(id,box.checked);
      boxes.set(id,box);
      group.append(row);
    }
    list.append(group);
  }
  refresh();
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  window.addEventListener('storage',e=>{if(!e.key||e.key===key||e.key===theme)refresh()});
  byId('copy').onclick=async()=>{
    const letter=byId('letter');
    try{
      await navigator.clipboard.writeText(letter.innerText);
      byId('msg').textContent='Copied. Paste into an email when ready.';
    }catch{
      const range=document.createRange();
      range.selectNodeContents(letter);
      const sel=getSelection();
      sel.removeAllRanges();sel.addRange(range);
      byId('msg').textContent='Text selected. Use Copy on your device.';
    }
  };
})();
