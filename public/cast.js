// Characters are original articulated models. Role controls instruction and
// camera direction independently from the body or appearance of a dancer.
function createCast(){
 const labels={adam:'Adam',bella:'Bella',g:'G',kyra:'Kyra'};
 const roles={lead:'Lead',follow:'Follow',both:'Both'};
 const key=profileKey+'dancers';
 let soloStudy=false,role='lead',characters=['adam','bella'],onChange=()=>{};
 try{
   const saved=JSON.parse(localStorage.getItem(key));
   if(saved&&Object.hasOwn(roles,saved.role))role=saved.role;
   const pair=saved?.characters;
   if(Array.isArray(pair)&&pair.length===2&&pair[0]!==pair[1]&&pair.every(n=>typeof n==='string'&&Object.hasOwn(labels,n)))characters=pair
 }catch{}
 function portrait(id){
   const img=el('img');img.src='dancers/'+id+'.webp';img.alt='';img.width=img.height=100;
   return img
 }
 function sync(){
   $('music').dataset.role=role;
   set('roleName',roles[role]);
   set('leadTag',role==='lead'?'You':'Lead');
   set('followTag',role==='both'?'Follow':role==='follow'?'You':'Partner');
   set('castSummary',characters.map(id=>labels[id]).join(' & '));
   for(const pair of document.querySelectorAll('.castFaces'))pair.replaceChildren(...characters.map(portrait));
   for(const option of document.querySelectorAll('[data-actor]')){
     option.setAttribute('aria-pressed',String(option.dataset.actor===characters[option.dataset.dancer]))
   }
   for(const b of document.querySelectorAll('[data-practice-role]'))b.setAttribute('aria-pressed',String(b.dataset.practiceRole===role));
   set('castNote',soloStudy?'This mix includes solo studies. End the mix to practice with both partners.':role==='both'?'See both partners’ steps together. The first-person camera uses the lead’s view.':'The camera and step cues follow the '+roles[role].toLowerCase()+'. Any dancer can take either role.');
   $('mpulse').setAttribute('aria-label','Pause at a count. '+(role==='follow'?'Follow':'Lead')+' foot appears first.')
 }
 function save(){
   try{localStorage.setItem(key,JSON.stringify({role,characters}))}catch{}
   sync();onChange()
 }
 for(const group of document.querySelectorAll('.roleChoice')){
   for(const [id,name] of Object.entries(roles)){
     const button=el('button',name);button.dataset.practiceRole=id;
     button.onclick=()=>{role=id;save()};group.append(button)
   }
 }
 // Choosing someone who is already dancing swaps the two roles.
 function build(){
   for(const [i,title] of ['Lead','Follow'].entries()){
     const row=el('div',undefined,'castRow');
     row.setAttribute('role','group');row.setAttribute('aria-label',title+' character');
     row.append(el('h3',title,i?'them':'me'));
     for(const [id,name] of Object.entries(labels)){
       const option=el('button');
       option.dataset.actor=id;option.dataset.dancer=i;
       option.setAttribute('aria-label',name+' as '+title.toLowerCase());
       option.append(portrait(id),el('span',name));
       option.onclick=()=>{
         const pair=characters.slice();
         if(pair[1-i]===id)pair[1-i]=pair[i];
         pair[i]=id;characters=pair;save()
       };
       row.append(option)
     }
     $('castRows').append(row)
   }
 }
 function open(restrictToSolo=false){
   soloStudy=restrictToSolo;
   if(!$('castRows').children.length)build();
   $('castDialog').querySelector('[data-practice-role=both]').disabled=soloStudy;
   sync();
   $('castDialog').showModal()
 }
 $('castDone').onclick=$('closeCast').onclick=()=>$('castDialog').close();
 sync();
 return {get role(){return role},get characters(){return characters},open,listen(fn){onChange=fn}}
}

// Read the follow's transfer from the same map used for the 3D landing.
function followInstruction(scene,j){
 const a=scene.frames[j][1],b=scene.frames[j+1][1];
 const foot=b.support?'right':'left',turn=b.pivot||b.angle-a.angle;
 if(Math.abs(turn)>=15)return 'Land on your '+foot+'. Turn '+(turn>0?'right':'left')+' about '+Math.round(Math.abs(turn))+'° on that support.';
 return 'Take weight on your '+foot+'. Keep your '+(b.support?'left':'right')+' foot free for the next step.'
}
