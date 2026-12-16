const provinces=[
 {name:'Greenhaven',x:13,y:51,rule:'The shrine yields twice its usual gold.',prize:'+10 starting gold',need:[],hue:'#97dc73'},
 {name:'Frostpass',x:35,y:24,rule:'Frozen roads speed up troops by 45%.',prize:'+8% troop health',need:[0],hue:'#97e3ff'},
 {name:'Emberfall',x:35,y:77,rule:'The crater erupts every 20 seconds. Troops near the shrine lose 18 HP.',prize:'+10% troop damage',need:[0],hue:'#ff9868'},
 {name:'Sunreach',x:62,y:24,rule:'Dunes slow movement by 35% outside the central trade route.',prize:'+20% research speed',need:[1],hue:'#ffe58b'},
 {name:'Moonfen',x:62,y:77,rule:'Two enchanted pools heal nearby troops for 5 HP per second.',prize:'+10% mining speed',need:[2],hue:'#7ef4ca'},
 {name:'Crownspire',x:86,y:51,rule:'Rivals start with 20 bonus gold. The shrine strikes enemy bases with 1:30 left.',prize:'The Shattered Crown',need:[3,4],hue:'#d4a0ff'}
]
const connected=[[0,1],[0,2],[1,3],[2,4],[3,5],[4,5]]
const routeOpen=(i,held)=>provinces[i].need.every(x=>held.includes(x))
function firstOpen(held){return provinces.findIndex((p,i)=>!held.includes(i)&&routeOpen(i,held))}
const poolSites=[{x:424,y:384},{x:856,y:384}]
function onIce(p){return Math.abs(Math.abs(p.x-640)*.47-Math.abs(p.y-384))<36&&Math.abs(p.x-640)<460}
function inOasis(p){return poolSites.some(c=>sq(c,p)<64*64)}
function onRoad(p){return Math.abs(p.y-384)<52||Math.abs(p.x-640)<56}
function newRealm(team){
 return {id:Math.floor(Math.random()*4294967296),team,held:[],losses:[0,0,0,0,0,0],growth:races.map(()=>[0,0,0]),active:null}
}
function validRoute(h){
 return Array.isArray(h)&&h.length<=6&&new Set(h).size===h.length&&h.every((x,j)=>valid(x,5)&&routeOpen(x,h.slice(0,j)))
}
function realmCore(r){
 if(!r||!valid(r.id,4294967295)||!valid(r.team,3)||!validRoute(r.held)||!Array.isArray(r.growth)||r.growth.length!==4||
  r.growth.some(a=>!Array.isArray(a)||a.length!==3||!a.every(x=>valid(x,6))||a.reduce((x,y)=>x+y)>r.held.length))throw Error('Invalid realm')
 return {id:r.id,team:r.team,held:r.held.slice(),growth:r.growth.map(x=>x.slice())}
}
function checkQuest(q,team){
 const core=realmCore(q)
 if(core.team!==team||!valid(q.zone,5)||!routeOpen(q.zone,q.held)||q.held.includes(q.zone)||!valid(q.aid,3)||
  (q.ally!==-1&&(!valid(q.ally,3)||q.ally===team)))throw Error('Invalid mission')
 return {...core,zone:q.zone,ally:q.ally,aid:q.aid}
}
function activeQuest(q,r){
 return !!q&&!!r&&r.id===q.id&&q.team===r.team&&q.held.join()===r.held.join()&&!r.held.includes(q.zone)
}
function checkRealm(r){
 if(!r)return null
 let core=realmCore(r)
 if(!Array.isArray(r.losses)||r.losses.length!==6||r.losses.some(n=>!valid(n,100000)))throw Error('Invalid progression')
 let active=checkSlot(r.active)
 if(active&&!activeQuest(active.quest,r))throw Error('Invalid campaign save')
 return {...core,losses:r.losses.slice(),active}
}
function benefit(q,s){
 let defender=s===q.team,h=q.held,[a,d,e]=q.growth[s]
 if(defender)return {gold:(h.includes(0)?10:0)+10*q.aid,hp:h.includes(1)?1.08:1,power:h.includes(2)?1.1:1,study:h.includes(3)?1.2:1,mine:h.includes(4)?1.1:1}
 return {gold:e*5+(q.zone===5?20:0),hp:1+d*.04,power:1+a*.04,study:1,mine:1}
}
function settle(g,fresh){
 let q=g.quest,r=profile.realm
 if(!activeQuest(q,r))return
 if(r.active?.seed===session.seed)r.active=null
 if(!fresh)return
 if(g.winner!==g.player){r.losses[q.zone]++;return}
 for(let f of g.teams)if(f.s!==g.player){
  let k=sharedPaths.findIndex(branch=>branch[0][0]===f.history[0])
  r.growth[f.s][k<0?f.style:k]++
 }
 r.held.push(q.zone);r.active=null
}
function battlefieldEvent(g){
 if(g.pact>=0&&(g.tt>=900||g.teams[g.player].hp<=0||g.teams[g.pact].hp<=0||g.teams.filter(x=>x.hp>0).length<=2)){
  g.log(-1,'Truce ended · '+races[g.pact][0]);g.pact=-1
  for(let f of g.teams){f.plan=0;f.commit=0}
 }
 if(g.zone===2&&g.tt%300===0){
  for(let u of g.units)if(sq(C,u)<115**2){
   u.hit=.14;u.hp=Math.max(0,u.hp-18)
   if(!u.hp){
    g.effect('dust',u,u,u.s,.43)
    if(u.hero){
     g.teams[u.s].heroRevive=24
     g.log(u.s,heroSpecs[u.s].name+' fallen (reviving in 24s)')
    }
   }
   g.effect('spark',C,u,u.s,.42)
  }
  g.log(-1,'The crater erupts')
 }
}
