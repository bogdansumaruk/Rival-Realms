// Saves use a deterministic game seed and the player's orders at their simulation ticks.
// Nothing supplied by an imported file is used as HTML or executable code.
const vaultKey='rival-realms.campaign.7',fixedStep=1/15
const newProfile=()=>({version:7,realm:null,levels:[0,0,0],played:0,wins:0,claimed:[],slots:[null,null,null,null],music:24,sfx:50,muted:false,team:0,skirmishBiome:-1,skirmishDiff:0})
let profile=newProfile(),persistent=true,session=null,autoTick=0
function seeded(value){
 return ()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296}
}
function valid(value,max){return Number.isInteger(value)&&value>=0&&value<=max}
const levelsOK=l=>Array.isArray(l)&&l.length===3&&l.every(x=>valid(x,3))
const cmdOK=c=>valid(c,3)||(c>=10&&c<=13)||(c>=20&&c<=23)||(c>=30&&c<=32)
function checkSkirmish(o){
 if(!o)return null
 if(typeof o!=='object'||!Number.isInteger(o.zone)||o.zone<-1||o.zone>5||!valid(o.diff,2))throw Error('Invalid skirmish')
 return {zone:o.zone,diff:o.diff}
}
function checkSlot(s){
 if(s===null)return null
 if(!s||!valid(s.seed,4294967295)||!valid(s.team,3)||!levelsOK(s.levels)||!valid(s.ticks,54000)||!valid(s.date,8640000000000000)||!Array.isArray(s.commands)||s.commands.length>25000)throw Error('Invalid save')
 let prev=0
 let commands=s.commands.map(p=>{
  if(!Array.isArray(p)||p.length!==2||!valid(p[0],s.ticks)||p[0]<prev||!cmdOK(p[1]))throw Error('Invalid order')
  prev=p[0];return p.slice()
 })
 return {rules:s.rules===9?9:8,seed:s.seed,team:s.team,levels:s.levels.slice(),date:s.date,ticks:s.ticks,commands,quest:s.quest?checkQuest(s.quest,s.team):null,skirmish:checkSkirmish(s.skirmish)}
}
function cost(l){return l.reduce((sum,n)=>sum+n*(n+1)/2,0)}
function crowns(p=profile){return 2+p.played+p.wins-cost(p.levels)}
function cleanProfile(p){
 if(p?.version!==7||!levelsOK(p.levels)||!valid(p.played,100000)||!valid(p.wins,p.played)||!valid(p.team,3)||crowns(p)<0||
  !Array.isArray(p.claimed)||p.claimed.length!==p.played||!p.claimed.every(x=>valid(x,4294967295))||!Array.isArray(p.slots)||p.slots.length!==4||
  !valid(p.music,100)||!valid(p.sfx,100)||typeof p.muted!=='boolean')throw Error('Invalid archive')
 let {levels,played,wins,claimed,music,sfx,muted,team}=p
 let skirmishBiome=Number.isInteger(p.skirmishBiome)&&p.skirmishBiome>=-1&&p.skirmishBiome<=5?p.skirmishBiome:-1
 let skirmishDiff=valid(p.skirmishDiff,2)?p.skirmishDiff:0
 return {version:7,realm:checkRealm(p.realm),levels,played,wins,claimed,slots:p.slots.map(checkSlot),music,sfx,muted,team,skirmishBiome,skirmishDiff}
}
function storeGame(){
 try{localStorage.setItem(vaultKey,JSON.stringify(profile));persistent=true}
 catch{persistent=false}
 return persistent
}
try{
 let raw=localStorage.getItem(vaultKey)
 if(raw)profile=cleanProfile(JSON.parse(raw))
 else storeGame()
}catch{persistent=false}
function startSession(team,quest=null,skirmish=null){
 let seed=Math.floor(Math.random()*4294967296)
 while(profile.claimed.includes(seed))seed=(seed+1)>>>0
 profile.team=team
 session={rules:9,seed,team,quest,skirmish:quest?null:skirmish,levels:profile.levels.slice(),commands:[]}
 return new War(team,seeded(seed),session.levels,quest,session.skirmish)
}
function takeSave(index=0){
 if(!session||game.state!=='play')return false
 let slot={...session,commands:session.commands.slice(),ticks:game.tt,date:Date.now()}
 if(!index&&session.quest){
  if(activeQuest(session.quest,profile.realm))profile.realm.active=slot
  else return false
 }else profile.slots[index]=slot
 if(index===0)autoTick=game.tt
 return storeGame()
}
function replay(s){
 let g=new War(s.team,seeded(s.seed),s.levels,s.quest,s.skirmish,s.rules!==9),i=0
 for(let tick=0;tick<=s.ticks;tick++){
  if(g.state!=='play')throw Error('Battle already over')
  while(s.commands[i]?.[0]===tick){
   if(!g.order(s.commands[i][1]))throw Error('Order mismatch')
   i++
  }
  if(tick<s.ticks)g.step(fixedStep)
 }
 return g
}
function reward(){
 if(!session)return 0
 let amount=0
 if(!profile.claimed.includes(session.seed)){
  profile.claimed.push(session.seed);profile.played++;amount=1
  if(game.player===game.winner){profile.wins++;amount++}
 }
 if(session.quest)settle(game,amount>0)
 if(profile.slots[0]?.seed===session.seed)profile.slots[0]=null
 session=null;storeGame();return amount
}
function downloadProfile(){
 if(game.state==='play')takeSave()
 const url=URL.createObjectURL(new Blob([JSON.stringify(profile)],{type:'application/json'}))
 let a=document.createElement('a');a.href=url;a.download='Rival-Realms-Backup.json';document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),2000)
}
