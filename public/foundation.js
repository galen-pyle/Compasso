// A steady six-contact study. Read the same score for the diagram, the
// on-screen count, and the look-ahead probes used by the 3D rig.
const Foundation=(()=>{
 function create(original,right,pace,beatAt){
   const score={...DanceFlow.startSide(original,right),home:{closed:true,beats:0}};
   const first=8,bar=4*pace;
   // Beat zero in the loop is the first landed shoe. The only pickup
   // starts a quarter of a movement beat earlier, after the count-in.
   function sample(beat){
     const elapsed=(beat-first)/pace;
     if(elapsed<=-.25)return {score,idx:0,f:1};
     const pose=DanceFlow.previewPose(score,elapsed+.25,true,elapsed<4);
     if(pose.stride)pose.step=pose.stride[0].swing.practiceStep??pose.stride[0].swing.step;
     return pose
   }
   const at=seconds=>sample(beatAt(seconds)+1e-8);
   const track=DanceFlow.track(score,at);
   // Seek to the current phrase. If the song ends partway through one,
   // use the preceding occurrence instead of parking on a truncated step.
   function landing(beat,step,until){
     const cycle=Math.max(0,Math.floor((beat-first+1e-8)/bar));
     const target=first+cycle*bar+timeAt(step)*pace;
     return target>=until&&cycle?target-bar:target
   }
   const cards=noteStarts.map(t=>sample(first+(4+t)*pace).stride);
   const points=cards.flatMap(pair=>pair.flatMap(d=>d.feet));
   const extents=[0,1].map(d=>{
     const v=points.map(p=>p[d]),a=Math.min(...v),b=Math.max(...v);
     return {center:(a+b)/2,range:b-a}
   });
   // Keep one scale and origin across all six thumbnails. Solid means
   // receiving the step. At a pivot we draw the arrival, before the turn.
   function diagram(step){
     const tile=el('canvas');
     tile.width=216;tile.height=192;tile.setAttribute('aria-hidden','true');
     const c=tile.getContext('2d');
     c.scale(3,3);
     const scale=Math.min(52/extents[0].range,44/extents[1].range);
     const project=([x,y])=>[36+(x-extents[0].center)*scale,32+(y-extents[1].center)*scale];
     const pair=cards[step],colors=floorTheme();
     for(const [i,p] of pair.entries()){
       const j=p.support,from=project(cards[mod(step-1,6)][i].feet[j]),to=project(p.feet[j]);
       if(mag(vsub(from,to))>10){
         line(c,...from,...to,colors[i],1.8,.7,[2,2]);
         dot(c,...from,1.8,colors[i],.8)
       }
     }
     for(const loaded of [false,true])for(const [i,p] of pair.entries()){
       const j=loaded?p.support:1-p.support;
       const [x,y]=project(p.feet[j]);
       c.save();c.translate(x,y);c.rotate(p.bearings[j]*rad);
       c.scale((j?-1:1)*.21,.21);
       c.globalAlpha=loaded?1:.64;
       c.fillStyle=loaded?colors[i]:col('mat');c.fill(form);
       c.strokeStyle=colors[i];c.lineWidth=loaded?5:6;c.stroke(form);
       if(loaded)line(c,-10,-14,10,-14,col('mat'),5);
       c.restore()
     }
     return tile
   }
   return {score,first,bar,right,at,track,landing,diagram}
 }
 return {create}
})();
