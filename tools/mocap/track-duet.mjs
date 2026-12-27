// Role assignment in one image stream. The caller marks the side of the
// lead once, on the first clearly separated pair. Detection array indices
// can reverse at any frame. Never assign by screen order a second time.
const roles=['lead','follow'];
const maxGap=.40, speedLimit=3.5;

function observe(raw,t){
  if(!Array.isArray(raw)||raw.length!==16)return null;
  const pose=raw.map(p=>Array.isArray(p)&&p.length>=3&&
    p.slice(0,3).every(v=>Number.isFinite(v)&&v>=0&&v<=1)?p.slice(0,3):null);
  if(![0,1,6,7].every(i=>pose[i]&&pose[i][2]>=.63))return null;
  const mid=(i,j)=>(pose[i][j]+pose[i+1][j])*.5;
  const u=mid(0,0),v=mid(0,1),a=mid(6,0),b=mid(6,1);
  const h=b-v;
  if(h<.045||h>.65||Math.abs(u-a)>h)return null;
  // Hands may deliberately move with the other dancer. Prefer the hips
  // and shoulder line. Apparent scale helps during a pass in depth.
  return {pose,t,h,x:.65*a+.35*u,y:.65*b+.35*v,hip:a,lean:(u-a)/h};
}

function cost(track,p){
  const last=track.at(-1),dt=p.t-last.t;
  const first=track[0],span=last.t-first.t;
  let dx=0,dy=0;
  if(span>=.03){
    const vx=(last.x-first.x)/span,vy=(last.y-first.y)/span;
    const duration=Math.min(dt,.20)*Math.min(1,speedLimit*last.h/Math.hypot(vx,vy));
    dx=vx*duration;dy=vy*duration;
  }
  const d=Math.hypot(p.x-last.x-dx,p.y-last.y-dy)/last.h;
  const scale=Math.abs(Math.log(p.h/last.h));
  if(d>.14+Math.min(.42,3.2*dt)||scale>.38)return Infinity;
  return d+.4*scale+.12*Math.abs(p.lean-last.lean);
}

// At 300–400 ms the velocity estimate has aged out. Only recover a
// separated pair if both bodies have barely moved and even a direct path
// to the other detection exceeds the tracker’s speed bound.
function separated(track,p,other){
  const last=track.at(-1);
  const near=q=>Math.hypot(q.x-last.x,q.y-last.y)/Math.max(last.h,q.h);
  return near(p)<.30&&Math.abs(Math.log(p.h/last.h))<.16&&
    near(other)>speedLimit*(p.t-last.t)+.18;
}

export function trackDuet(rows,leadSide){
  if(!['left','right'].includes(leadSide))throw Error('Choose the lead’s initial side in this view.');
  if(!Array.isArray(rows))throw Error('Missing video observations.');
  const tracks={lead:[],follow:[]};
  let previous=-Infinity;
  return rows.map(({t,pts})=>{
    if(!Number.isFinite(t)||t<=previous)throw Error('Expected increasing video timestamps.');
    previous=t;
    const out={t,lead:null,follow:null};
    if(!Array.isArray(pts)||!pts.length||pts.length>2)return out;
    const [a,b]=pts.map(p=>observe(p,t)).filter(Boolean);
    if(!a)return out;
    if(b&&Math.hypot(a.x-b.x,a.y-b.y)<.13*Math.min(a.h,b.h))return out;
    function accept(role,p){
      const track=tracks[role];
      while(track.length&&t-track[0].t>.18)track.shift();
      track.push(p);
      out[role]=p.pose;
    }
    if(!tracks.lead.length){
      if(!b||Math.abs(a.hip-b.hip)<.2*Math.min(a.h,b.h))return out;
      const firstIsLead=(a.hip<b.hip)===(leadSide==='left');
      accept('lead',firstIsLead?a:b);
      accept('follow',firstIsLead?b:a);
      return out;
    }
    // A long outage can hide a complete change of lanes. Leave the
    // remainder unlabelled instead of silently reseeding the roles.
    if(roles.some(role=>t-tracks[role].at(-1).t>maxGap))return out;
    if(roles.some(role=>t-tracks[role].at(-1).t>.30)){
      if(!b)return out;
      for(const [l,f] of [[a,b],[b,a]]){
        if(separated(tracks.lead,l,f)&&separated(tracks.follow,f,l)){
          accept('lead',l);accept('follow',f);
          break;
        }
      }
      return out;
    }
    const al=cost(tracks.lead,a),af=cost(tracks.follow,a);
    if(!b){
      if(Number.isFinite(Math.min(al,af))&&Math.abs(al-af)>.16)
        accept(al<af?'lead':'follow',a);
      return out;
    }
    const bl=cost(tracks.lead,b),bf=cost(tracks.follow,b);
    const straight=al+bf,crossed=af+bl;
    const best=Math.min(straight,crossed);
    if(!Number.isFinite(best)||Math.abs(straight-crossed)<.13+.25*best)return out;
    accept('lead',straight<crossed?a:b);
    accept('follow',straight<crossed?b:a);
    return out;
  });
}
