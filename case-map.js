/* Original Grand Meridian Hotel floor plan. All distances are tile based. */
(function(g){
"use strict";
const W=13,H=9;
const rooms=[
{id:"library",name:"Library",x:0,y:0,w:4,h:3,doors:[[2,2,2,3]],color:"#203845"},
{id:"gallery",name:"Gallery",x:5,y:0,w:3,h:3,doors:[[6,2,6,3]],color:"#233C42"},
{id:"office",name:"Office",x:9,y:0,w:4,h:3,doors:[[10,2,10,3]],color:"#28393F"},
{id:"lounge",name:"Lounge",x:0,y:4,w:4,h:2,doors:[[2,4,2,3],[2,5,2,6],[3,4,4,4]],color:"#293744"},
{id:"lobby",name:"Lobby",x:5,y:4,w:3,h:2,doors:[[6,4,6,3],[6,5,6,6],[5,4,4,4],[7,4,8,4]],color:"#4b4030"},
{id:"conference",name:"Conference Hall",x:9,y:4,w:4,h:2,doors:[[10,4,10,3],[10,5,10,6],[9,4,8,4]],color:"#283A45"},
{id:"storage",name:"Storage",x:0,y:7,w:4,h:2,doors:[[2,7,2,6]],color:"#29383C"},
{id:"garden",name:"Garden",x:5,y:7,w:3,h:2,doors:[[6,7,6,6]],color:"#263E37"},
{id:"restaurant",name:"Restaurant",x:9,y:7,w:4,h:2,doors:[[10,7,10,6]],color:"#3B3437"}
];
const stairs=[{id:"A",a:[0,0],b:[12,8],cost:2},{id:"B",a:[12,0],b:[0,8],cost:2}];
const roomAt=(x,y)=>rooms.find(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)||null;
const inBounds=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<W&&y>=0&&y<H;
const key=(x,y)=>y*W+x;
const xy=k=>[k%W,Math.floor(k/W)];
const doors=new Set(rooms.flatMap(r=>r.doors.flatMap(([x,y,a,b])=>[key(x,y)+":"+key(a,b),key(a,b)+":"+key(x,y)])));
function passable(x,y,a,b){
 if(!inBounds(x,y)||!inBounds(a,b)||Math.abs(x-a)+Math.abs(y-b)!==1)return false;
 return (roomAt(x,y)?.id||null)===(roomAt(a,b)?.id||null)||doors.has(key(x,y)+":"+key(a,b));
}
function edges(x,y,allowStairs=true){
 const out=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>passable(x,y,a,b)).map(([a,b])=>({x:a,y:b,cost:1,kind:"walk"}));
 if(allowStairs)for(const s of stairs){
  const t=s.a[0]===x&&s.a[1]===y?s.b:s.b[0]===x&&s.b[1]===y?s.a:null;
  if(t)out.push({x:t[0],y:t[1],cost:s.cost,kind:"stairs",stair:s.id});
 }
 return out;
}
function route(from,to,allowStairs=true){
 if(!Array.isArray(from)||!Array.isArray(to)||!inBounds(...from)||!inBounds(...to))return null;
 const start=key(...from),end=key(...to),dist=Array(W*H).fill(Infinity),prev=Array(W*H).fill(null),done=new Set();
 dist[start]=0;
 while(done.size<W*H){
  let best=-1;for(let k=0;k<dist.length;k++)if(!done.has(k)&&(best<0||dist[k]<dist[best]))best=k;
  if(best<0||!Number.isFinite(dist[best]))break;
  if(best===end)break;done.add(best);
  const [x,y]=xy(best);
  for(const e of edges(x,y,allowStairs)){
   const k=key(e.x,e.y),d=dist[best]+e.cost;
   if(d<dist[k]){dist[k]=d;prev[k]={from:best,edge:e};}
  }
 }
 if(!Number.isFinite(dist[end]))return null;
 const steps=[];let cur=end;
 while(cur!==start){const p=prev[cur];if(!p)return null;steps.unshift(p.edge);cur=p.from;}
 return {cost:dist[end],steps,from:[...from],to:[...to],shortcuts:steps.filter(s=>s.kind==="stairs").length};
}
const startTiles=[[5,4],[6,4],[7,4],[5,5],[6,5],[7,5],[5,4],[7,5]];
const api={W,H,rooms,stairs,startTiles,roomAt,inBounds,passable,edges,route};
g.AA_CASE_MAP=api;if(typeof module!=="undefined")module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
