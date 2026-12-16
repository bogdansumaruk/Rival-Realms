const races=[
 ['Humans','Troops have +8% HP. Hero: Sir Aurelius (Holy Nova).','#7ec4ff'],
 ['Orcs','Troops deal +10% damage. Hero: Warlord Korgath (Whirlwind).','#ff9081'],
 ['Elves','+15% speed & +24 archer range. Hero: Sylvaria (Starfall).','#8beea5'],
 ['Undead','Regen 1 HP/s (3 out of combat). Hero: Lich Malakor (Soul Tempest).','#dfadff']
]
const heroSpecs=[
 {name:'Sir Aurelius',title:'Paladin',power:'Holy Nova',desc:'AoE: Heals nearby allies and blasts nearby foes.',hp:265,dmg:21,range:26,speed:33,cd:22,aoe:true,color:'#63ceff'},
 {name:'Korgath',title:'Warlord',power:'Whirlwind',desc:'AoE: Cleaves surrounding enemies and hastens nearby allies.',hp:295,dmg:26,range:26,speed:34,cd:21,aoe:true,color:'#ff7a5c'},
 {name:'Sylvaria',title:'Star Ranger',power:'Starfall Volley',desc:'Fires piercing arcane arrows at multiple distant foes.',hp:215,dmg:20,range:120,speed:38,cd:14,aoe:false,color:'#7ef59b'},
 {name:'Malakor',title:'Lich Lord',power:'Soul Tempest',desc:'AoE: Drains nearby enemies, heals self, and raises skeletons.',hp:235,dmg:21,range:100,speed:32,cd:23,aoe:true,color:'#d98cff'}
]
const heroMaxCd=(s,lv)=>{
 let spec=heroSpecs[s]
 return spec.aoe?Math.max(12.5,spec.cd-(lv-1)*.45):Math.max(8.0,spec.cd-(lv-1)*.40)
}
const structureSpecs=[
 {key:'watchtower',name:'Watchtower',role:'Defense',cost:35,hp:420,max:2,keyHint:'Q',desc:'Defense: Fires bolts (22 dmg, 175 range). Scales with Defense tech.'},
 {key:'hall',name:'War Hall',role:'Population',cost:30,hp:380,max:2,keyHint:'W',desc:'Population: +15 max troops & +10% recruit speed.'},
 {key:'mill',name:'Gold Mill',role:'Resources',cost:40,hp:340,max:2,keyHint:'E',desc:'Resources: Produces +10 gold every 4.5 s (+30% with Royal Treasury).'}
]
const factionStructures=[
 [
  {name:'Guard Spire',short:'Spire',desc:'Defense: Tall stone watchtower firing steel bolts (22 dmg, 175 range).'},
  {name:'Knight Hall',short:'Hall',desc:'Population: Royal barracks granting +15 max troops & +10% recruit speed.'},
  {name:'Windmill',short:'Mill',desc:'Resources: Turning mill generating +10 gold every 4.5 s (+30% with Treasury).'}
 ],
 [
  {name:'Spike Tower',short:'Tower',desc:'Defense: Palisade brazier tower firing flame bolts (22 dmg, 175 range).'},
  {name:'War Camp',short:'Camp',desc:'Population: Spiked war longhouse granting +15 max troops & +10% recruit speed.'},
  {name:'Slag Forge',short:'Forge',desc:'Resources: Smoldering foundry smelting +10 gold every 4.5 s (+30% with Treasury).'}
 ],
 [
  {name:'Moon Spire',short:'Spire',desc:'Defense: Silverwood prism spire firing starlight bolts (22 dmg, 175 range).'},
  {name:'Star Pavilion',short:'Pavilion',desc:'Population: Sylvan pavilion granting +15 max troops & +10% recruit speed.'},
  {name:'Sun Well',short:'Well',desc:'Resources: Enchanted spring channeling +10 gold every 4.5 s (+30% with Treasury).'}
 ],
 [
  {name:'Bone Obelisk',short:'Obelisk',desc:'Defense: Obsidian skull spire firing soul bolts (22 dmg, 175 range).'},
  {name:'Crypt Vault',short:'Crypt',desc:'Population: Gothic mausoleum granting +15 max troops & +10% recruit speed.'},
  {name:'Soul Altar',short:'Altar',desc:'Resources: Runic dark altar harvesting +10 gold every 4.5 s (+30% with Treasury).'}
 ]
]
const factionUnits=[
 {melee:'Footman',ranged:'Crossbowman',guard:'Templar',proj:'bolt'},
 {melee:'Grunt',ranged:'Headhunter',guard:'Juggernaut',proj:'axe'},
 {melee:'Bladedancer',ranged:'Longbowman',guard:'Grove Warden',proj:'arrow'},
 {melee:'Skeleton',ranged:'Necro Acolyte',guard:'Death Knight',proj:'orb'}
]
function structInfo(s,kind){
 let base=structureSpecs[kind],f=factionStructures[Math.max(0,s)]?.[kind]
 return f?{...base,...f}:base
}
const plotOffsets=[
 [[108,18],[32,88]],
 [[-92,20],[-68,-62]],
 [[62,-74],[170,-14]]
]
const sharedPaths=[
 [
  ['Keen Blades','+15% damage for all troops','blade'],
  ['Long Shot','+28 archer & hero range','bow'],
  ['War Banner','+15% attack speed for all troops','flag'],
  ['Heavy Volley','Archers deal +25% damage','bow'],
  ['Siegecraft','+65% damage against strongholds & +50% vs structures','blade']
 ],
 [
  ['Armor','+18% troop health','shield'],
  ['Guardians','Every fourth recruit is an armored guardian','helm'],
  ['Field Medics','Troops regenerate 2 HP/s outside combat','heart'],
  ['Fortified Walls','+40% base HP & splash bolts; army +15% HP/-15% dmg; structures +25% HP/dmg','castle'],
  ['Bastion','Restore 40% base HP, twin bolts & self-repair; army +20% HP & +20% dmg near base/Hero','shield']
 ],
 [
  ['Gold Mines','+20% gold per delivery','gold'],
  ['Caravans','Gain a third miner','pick'],
  ['Barracks','One free recruit for every four hired','flag'],
  ['Royal Treasury','+30% gold from mines & Gold Mills, +40% shrine gold','gold'],
  ['War Foundry','Recruit 30% faster & every 5th recruit is a Veteran (+20% HP/DMG)','pick']
 ]
]
const raceCapstones=[
 [
  ['Crusader Wrath','[Humans] +25% damage & +20% vs wounded foes','blade'],
  ['Aegis of Light','[Humans] Army +25% HP; allies near base/Hero regen +5 HP/s','shield'],
  ['Grand Cathedral','[Humans] Gain a 4th miner & +25 gold every 15 s','gold']
 ],
 [
  ['Bloodlust','[Orcs] +30% damage & +25% speed while raiding','blade'],
  ['Ironhide Totems','[Orcs] Every 3rd recruit is a Guardian (+30% HP & +15% dmg)','helm'],
  ['Plunder Pits','[Orcs] Gain +6 gold for every enemy slain','pick']
 ],
 [
  ['Starfall Arrows','[Elves] Archers fire 30% faster with +35 range','bow'],
  ['Nature Veil','[Elves] Troops move +20% faster & regen 4 HP/s','heart'],
  ['Ancient Grove','[Elves] Every 3rd recruit is free & spawns in pairs','flag']
 ],
 [
  ['Soul Harvest','[Undead] Troops heal 30% of damage dealt (+25% dmg)','blade'],
  ['Bone Citadel','[Undead] Castle fires 3 bolts (+35% dmg); army takes 20% less dmg','castle'],
  ['Necropolis','[Undead] 35% chance slain foes rise as skeletons','helm']
 ]
]
function techInfo(s,branch,tier){
 if(tier<5)return sharedPaths[branch][tier]
 return raceCapstones[Math.max(0,s)][branch]
}
const MAXHP=1850,BASE_POP=35,MAXPOP=65,MAP_W=1280,MAP_H=736,C={x:640,y:384}
const classicDur=[10,14,18,22,26,32],dur=[14,19,24,30,36,43]
const FINAL=540, LIMIT=600, TICKS=15
const byScore=(a,b)=>b.points-a.points||b.hp/b.maxHp-a.hp/a.maxHp||b.kills-a.kills||b.heldTicks-a.heldTicks
const coords=[[216,192],[1064,192],[216,590],[1064,590]]
const stanceNames=['Auto','Defend','Shrine','Raid']
const sq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2,dist=(a,b)=>Math.sqrt(sq(a,b)),clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const heroXpNeed=lv=>55+(lv-1)*40

class War{
 constructor(player=-2,rand=Math.random,bonuses=[0,0,0],quest=null,skirmishOpts=null,classic=false){
  this.quest=quest
  this.zone=quest?.zone??(skirmishOpts?.zone??-1)
  this.diff=quest?0:(skirmishOpts?.diff??0)
  this.pact=quest?.ally??-1
  this.classic=classic
  this.durations=classic?classicDur:dur
  this.storm=classic?(this.zone===5?105:210):(this.zone===5?510:FINAL)
  this.onPoints=false
  this.bonuses=bonuses.slice()
  this.t=0;this.rand=rand;this.units=[];this.structures=[];this.fx=[];this.popups=[];this.seq=0;this.player=player;this.state=player===-2?'start':'play';this.events=[];this.owner=-1;this.candidate=-1;this.capture=0;this.rank=[];this.tt=0
  this.teams=coords.map(([x,y],s)=>({
   s,x,y,points:0,breaches:0,heldTicks:0,ward:0,idle:0,base:true,hp:MAXHP,maxHp:MAXHP,gold:10,paid:0,miners:[.1,.58],cool:1.2,fire:0,flash:0,baseCalm:5,total:0,kills:0,n:0,
   lv:[0,0,0],history:[],tech:-1,progress:[0,0,0],queue:-1,style:Math.floor(rand()*3),plan:rand()*.45,goal:null,
   commit:0,action:'Regrouping',alarm:0,army:[],preference:coords.map(()=>rand()*2.2),dispatch:0,
   hero:null,heroRevive:0,tributeTimer:0,stance:0,focusTarget:-1,
   buildGoal:-1,buildCheck:7+rand()*5,builtCount:0
  }))
  if(quest){
   for(let f of this.teams){f.boon=benefit(quest,f.s);f.gold+=f.boon.gold}
   this.log(-1,provinces[this.zone].name+' · '+provinces[this.zone].rule)
   if(this.pact>=0)this.log(player,'Truce with '+races[this.pact][0]+' · 60 s')
  }else if(this.zone>=0){
   this.log(-1,provinces[this.zone].name+' · '+provinces[this.zone].rule)
  }
  if(this.diff>0){
   for(let f of this.teams)if(f.s!==player){
    f.gold+=this.diff*12
    f.boon={
     gold:0,
     hp:this.diff===2?1.10:1,
     power:this.diff===2?1.08:1,
     study:this.diff===2?1.20:1.15,
     mine:this.diff===2?1.30:1.15
    }
   }
  }
  for(let f of this.teams){
   this.spawnHero(f,1,0)
   for(let i=0;i<7;i++)this.spawn(f,true)
  }
  this.refresh()
  if(player>=0)this.teams[player].gold+=10*bonuses[0]
  if(this.state==='play')for(let f of this.teams)if(f.s!==player)this.autoTech(f)
 }
 allied(a,b){return this.pact>=0&&((a===this.player&&b===this.pact)||(a===this.pact&&b===this.player))}
 countStruct(s,kind){
  let c=0
  for(let b of this.structures)if(b.s===s&&b.kind===kind&&b.hp>0)c++
  return c
 }
 popCap(f){return Math.min(MAXPOP,BASE_POP+this.countStruct(f.s,1)*15)}
 nextPlot(f,kind){
  let offsets=plotOffsets[kind]
  let dx=f.x<C.x?1:-1,dy=f.y<C.y?1:-1
  for(let slot=0;slot<offsets.length;slot++){
   if(!this.structures.some(b=>b.s===f.s&&b.kind===kind&&b.slot===slot&&b.hp>0)){
    return {slot,x:f.x+dx*offsets[slot][0],y:f.y+dy*offsets[slot][1]}
   }
  }
  return null
 }
 tryBuild(f,kind){
  if(!f||f.dead||this.state!=='play'||kind<0||kind>2)return false
  let spec=structInfo(f.s,kind)
  let plot=this.nextPlot(f,kind)
  if(!plot||f.gold<spec.cost)return false
  f.gold-=spec.cost
  let maxHp=Math.round(spec.hp*(f.lv[1]>=4?1.25:1)*(f.boon?.hp??1))
  let b={
   id:this.seq++,s:f.s,kind,slot:plot.slot,x:plot.x,y:plot.y,structure:true,
   hp:maxHp,maxHp,fire:.45,prod:0,flash:0,calm:5
  }
  this.structures.push(b)
  f.buildGoal=-1
  f.builtCount++
  this.effect('build',b,b,f.s,.52)
  if(f.s===this.player)this.popup(b.x,b.y-28,spec.name.toUpperCase(),'#ffe480',1.1)
  this.log(f.s,spec.name+' constructed')
  return true
 }
 autoBuild(f,dt){
  if(f.dead||this.state!=='play')return
  if(f.buildGoal>=0){
   if(!this.nextPlot(f,f.buildGoal)){f.buildGoal=-1;return}
   if(f.gold>=structureSpecs[f.buildGoal].cost){this.tryBuild(f,f.buildGoal);return}
   if(f.army.length<4){f.buildGoal=-1}
   return
  }
  f.buildCheck-=dt
  if(f.buildCheck>0)return
  f.buildCheck=2.6+this.rand()*2.4
  if(this.t<10||f.army.length<7)return
  let towers=this.countStruct(f.s,0),halls=this.countStruct(f.s,1),mills=this.countStruct(f.s,2)
  let cap=this.popCap(f)
  let scores=[
   // 0: Defense Watchtower
   1.0+(f.alarm>0||f.hp<f.maxHp*.86?1.45:0)+(towers===0&&this.t>30?.95:0)+(f.style===1?.65:0)-(towers>=1&&!f.alarm&&this.t<85?.45:0),
   // 1: Population War Hall
   0.45+(f.army.length>=cap-5?2.5:0)+(f.army.length>=cap-10&&halls===0?1.35:0)+(halls===0&&this.t>55?.75:0)+(f.style===0?.5:0),
   // 2: Resource Gold Mill
   1.05+(mills===0&&!f.alarm&&this.t<125?1.15:0)+(f.style===2?.75:0)+(mills===1&&!f.alarm&&this.t>48&&this.t<160?.55:0)-(f.alarm>=3||this.t>185?1.25:0)
  ]
  let best=1.15,pick=-1
  for(let k=0;k<3;k++){
   if(!this.nextPlot(f,k))continue
   let v=scores[k]+this.rand()*.65
   if(v>best){best=v;pick=k}
  }
  if(pick>=0){
   f.buildGoal=pick
   if(f.gold>=structureSpecs[pick].cost)this.tryBuild(f,pick)
  }
 }
 refresh(){
  for(let f of this.teams){
   f.army=[]
   if(f.hero&&f.hero.hp<=0)f.hero=null
  }
  for(let u of this.units){
   this.teams[u.s].army.push(u)
   if(u.hero)this.teams[u.s].hero=u
  }
 }
 popup(x,y,text,color='#fff3a8',d=0.95){
  if(this.state!=='play')return
  this.popups.push({x,y,text,color,d,left:d})
  if(this.popups.length>45)this.popups.shift()
 }
 spawnHero(f,level=1,xp=0){
  let spec=heroSpecs[f.s]
  let dx=f.x<C.x?1:-1,dy=f.y<C.y?1:-1
  let mult=(1+(level-1)*.12)*(f.lv[1]>=1?1.18:1)*(f.lv[1]>=4?1.15:1)*(f.lv[1]>=5?1.20:1)*(f.s===0?1.08:1)*(f.s===0&&f.lv[1]>=6?1.25:1)*(f.s===this.player?1+.05*this.bonuses[1]:1)*(f.boon?.hp??1)
  let max=Math.round(spec.hp*mult)
  let u={
   s:f.s,id:this.seq++,x:f.x+dx*58,y:f.y+dy*36,dir:dx,hero:true,level,xp,vet:false,
   guard:true,bow:spec.range>40,max,hp:max,cd:0.4,powerCd:spec.aoe?6.0:4.0,haste:0,
   walk:false,swing:0,hit:0,calm:0,healing:false,role:'home',tx:f.x+dx*75,ty:f.y+dy*45,focus:null,
   speed:spec.speed*(f.s===2?1.15:1)*(f.s===2&&f.lv[1]>=6?1.20:1)
  }
  this.units.push(u)
  f.hero=u
  return u
 }
 grantHeroXp(f,amount){
  let h=f.hero
  if(!h||h.hp<=0||h.level>=10)return
  h.xp+=amount
  while(h.level<10&&h.xp>=heroXpNeed(h.level)){
   h.xp-=heroXpNeed(h.level)
   h.level++
   let oldMax=h.max
   h.max=Math.round(oldMax*1.12)
   h.hp=Math.min(h.max,h.hp+(h.max-oldMax)+Math.round(h.max*.15))
   this.effect('levelup',h,h,f.s,.75)
   this.popup(h.x,h.y-34,'LV '+h.level+'!','#ffe76b',1.2)
   this.log(f.s,heroSpecs[f.s].name+' reached Lv. '+h.level)
  }
 }
 castHeroPower(f){
  let h=f.hero
  if(!h||h.hp<=0||h.powerCd>0||this.state!=='play')return false
  let spec=heroSpecs[f.s],lv=h.level,scale=1+(lv-1)*.16
  h.powerCd=heroMaxCd(f.s,lv)
  h.swing=.4
  h.calm=0
  if(f.s===0){
   let heal=(28+lv*8)*(f.lv[0]>=1?1.15:1)
   let dmg=(30+lv*8)*scale*(f.boon?.power??1)
   for(let a of f.army)if(a.hp>0&&sq(a,h)<145**2){
    a.hp=Math.min(a.max,a.hp+heal)
   }
   for(let v of this.units)if(v.s!==f.s&&v.hp>0&&!this.allied(f.s,v.s)&&sq(v,h)<135**2){
    this.hurt(v,dmg,f)
   }
   this.effect('nova',h,h,f.s,.55)
   this.popup(h.x,h.y-32,'HOLY NOVA','#8ce0ff',1.05)
  }else if(f.s===1){
   let dmg=(38+lv*10)*scale*(f.boon?.power??1)
   for(let v of this.units)if(v.s!==f.s&&v.hp>0&&!this.allied(f.s,v.s)&&sq(v,h)<125**2){
    this.hurt(v,dmg,f)
   }
   h.haste=3.8
   for(let a of f.army)if(a.hp>0&&sq(a,h)<135**2)a.haste=3.8
   this.effect('cleave',h,h,f.s,.48)
   this.popup(h.x,h.y-32,'WHIRLWIND','#ff9878',1.05)
  }else if(f.s===2){
   let count=3+Math.floor(lv/3)
   let dmg=(29+lv*8)*scale*(f.boon?.power??1)
   let targets=this.units.filter(v=>v.s!==f.s&&v.hp>0&&!this.allied(f.s,v.s)&&sq(v,h)<240**2).sort((a,b)=>sq(a,h)-sq(b,h)).slice(0,count)
   if(!targets.length){
    let b=this.teams.find(t=>t!==f&&t.hp>0&&!this.allied(f.s,t.s)&&sq(t,h)<250**2)
    if(b)targets=[b]
   }
   for(let t of targets){
    this.hurt(t,dmg,f)
    this.effect('volley',h,t,f.s,.45)
   }
   if(!targets.length)this.effect('nova',h,h,f.s,.4)
   this.popup(h.x,h.y-32,'STARFALL','#9cffb5',1.05)
  }else if(f.s===3){
   let dmg=(24+lv*7)*scale*(f.boon?.power??1),drained=0
   for(let v of this.units)if(v.s!==f.s&&v.hp>0&&!this.allied(f.s,v.s)&&sq(v,h)<145**2){
    this.hurt(v,dmg,f);drained+=dmg*.30
   }
   h.hp=Math.min(h.max,h.hp+drained)
   let skeletons=lv>=6?2:1
   let cap=this.popCap(f)
   for(let k=0;k<skeletons;k++)if(f.army.length<cap)this.spawn(f,false,h.x+(k?16:-16),h.y+10)
   this.effect('soulstorm',h,h,f.s,.58)
   this.popup(h.x,h.y-32,'SOUL TEMPEST','#e3a6ff',1.05)
  }
  this.log(f.s,spec.name+' · '+spec.power)
  return true
 }
 spawn(f,initial=false,sx=null,sy=null){
  let i=f.n++
  let guardMod=(f.s===1&&f.lv[1]>=6)?3:4
  let guard=f.lv[1]>=2&&(i%guardMod===guardMod-1)
  let bow=!guard&&i%3===2
  let vet=!initial&&f.lv[2]>=5&&(i%5===4)
  let hpMult=(f.lv[1]>=1?1.18:1)*(f.lv[1]>=4?1.15:1)*(f.lv[1]>=5?1.20:1)*(f.s===0?1.08:1)*(f.s===0&&f.lv[1]>=6?1.25:1)*(f.s===this.player?1+.05*this.bonuses[1]:1)*(f.boon?.hp??1)*(vet?1.20:1)
  if(f.s===1&&f.lv[1]>=6&&guard)hpMult*=1.30
  let baseHp=guard?(f.s===0?138:f.s===1?134:128):bow?(f.s===0?44:40):(f.s===3?60:64)
  let max=Math.round(baseHp*hpMult)
  let dx=f.x<C.x?1:-1,dy=f.y<C.y?1:-1
  let x=sx??(f.x+dx*(initial?64+(i%3)*22:44))
  let y=sy??(f.y+dy*(initial?Math.floor(i/3)*24-12:(this.rand()-.5)*36))
  let spd=(guard?28:bow?31:33)*(f.s===2?1.15:1)*(f.s===2&&f.lv[1]>=6?1.20:1)*(1+this.rand()*.05)
  this.units.push({s:f.s,id:this.seq++,x,y,dir:dx,hero:false,level:0,xp:0,vet,guard,bow,max,hp:max,cd:this.rand(),powerCd:0,haste:0,walk:false,swing:0,hit:0,calm:0,healing:false,role:'home',tx:x,ty:y,focus:null,speed:spd})
 }
 log(s,msg){this.events.unshift({s,msg,t:this.t});this.events.length=Math.min(60,this.events.length)}
 select(k){
  let f=this.teams[this.player]
  if(!f||f.hp<=0||this.state!=='play'||f.lv[k]>=6)return
  if(f.tech===-1)f.tech=k
  else if(k===f.tech){if(f.lv[k]<5)f.queue=f.queue===k?-1:k}
  else f.queue=f.queue===k?-1:k
 }
 switchTo(k){
  let f=this.teams[this.player]
  if(!f||!f.hp||this.state!=='play'||f.lv[k]>=6)return
  f.tech=k;f.queue=-1
 }
 autoTech(f){
  let [a,d,e]=f.lv
  let enemy=f.goal,threat=f.alarm||f.hp<f.maxHp*.7
  let score=[
   1.35+(enemy&&enemy.lv[1]>0?.48:0)+(a>=3&&this.t>85?.85:0),
   1.25+(threat?1.45:0)+(d>=3&&f.hp<f.maxHp*.72?.95:0),
   this.t<65?1.65:this.t<120?1.1:.45
  ]
  let best=-1
  for(let i=0;i<3;i++){
   let v=score[i]+(f.style===i?.48:0)+this.rand()*.95
   if(f.lv[i]<6&&v>best){best=v;f.tech=i}
  }
 }
 researchSpeed(f){return (f.s===this.player?1+.08*this.bonuses[2]:1)*(f.boon?.study??1)}
 order(k){
  let f=this.teams[this.player]
  if(!f||f.dead||this.state!=='play')return false
  if(k===3)return this.castHeroPower(f)
  if(k>=10&&k<=13){
   let st=k-10
   if(f.stance===st&&st!==3)return false
   f.stance=st;f.plan=0
   if(st!==3)f.focusTarget=-1
   return true
  }
  if(k>=20&&k<=23){
   let target=k-20
   if(target===f.s||this.teams[target].dead||this.allied(f.s,target))return false
   f.stance=3;f.focusTarget=target;f.goal=this.teams[target];f.commit=this.t+25;f.plan=0
   return true
  }
  if(k>=30&&k<=32){
   let kind=k-30
   if(!this.nextPlot(f,kind))return false
   if(f.gold>=structureSpecs[kind].cost)return this.tryBuild(f,kind)
   f.buildGoal=f.buildGoal===kind?-1:kind
   return true
  }
  if(f.lv[k]>=6)return false
  if(k===f.tech&&f.queue>=0)f.queue=-1
  else if(f.queue===k&&f.tech!==k)this.switchTo(k)
  else if(k===f.tech&&f.lv[k]===5)return false
  else this.select(k)
  return true
 }
 boostArmyHp(f,mult){
  for(let u of f.army){u.max=Math.round(u.max*mult);u.hp=Math.min(u.max,Math.round(u.hp*mult))}
 }
 science(f,dt){
  if(!this.classic&&f.s===this.player&&f.tech<0&&f.history.length<18){
   f.idle+=dt
   if(f.idle>=8){this.autoTech(f);f.idle=0}
  }else f.idle=0
  let k=f.tech;if(k<0)return
  f.progress[k]+=dt*this.researchSpeed(f)
  if(f.progress[k]+1e-8<this.durations[f.lv[k]])return
  let tier=f.lv[k]
  let tech=techInfo(f.s,k,tier)
  f.lv[k]++;f.progress[k]=0;f.history.push(tech[0]);this.log(f.s,'Research complete · '+tech[0])
  if(k===1&&f.lv[k]===1)this.boostArmyHp(f,1.18)
  if(k===1&&f.lv[k]===4){
   let add=Math.round(MAXHP*.40);f.maxHp+=add;f.hp=Math.min(f.maxHp,f.hp+add)
   this.boostArmyHp(f,1.15)
   for(let b of this.structures)if(b.s===f.s&&b.hp>0){
    let bAdd=Math.round(b.maxHp*.25);b.maxHp+=bAdd;b.hp=Math.min(b.maxHp,b.hp+bAdd)
   }
  }
  if(k===1&&f.lv[k]===5){
   f.hp=Math.min(f.maxHp,f.hp+Math.round(f.maxHp*.40))
   this.boostArmyHp(f,1.20)
  }
  if(k===1&&f.lv[k]===6&&f.s===0)this.boostArmyHp(f,1.25)
  if(k===1&&f.lv[k]===6&&f.s===2)for(let u of f.army)u.speed*=1.20
  if(k===2&&f.lv[k]===2)f.miners.push(.31)
  if(k===2&&f.lv[k]===6&&f.s===0)f.miners.push(.74)
  f.tech=-1
  if(f.s!==this.player)this.autoTech(f)
  else if(f.queue!==-1&&f.lv[f.queue]<6)f.tech=f.queue
  f.queue=-1
 }
 plan(f){
  let others=this.teams.filter(x=>x!==f&&x.hp>0&&!this.allied(f.s,x.s))
  if(!others.length)return
  let foes=this.units.filter(u=>u.s!==f.s&&!this.allied(f.s,u.s)&&sq(u,f)<210**2).sort((a,b)=>sq(a,f)-sq(b,f))
  let army=f.army.filter(u=>!u.healing).sort((a,b)=>sq(a,f)-sq(b,f))
  let acute=foes.length>=3||foes.some(e=>sq(e,f)<125**2)
  f.alarm=foes.length

  if(f.focusTarget>=0){
   let ft=this.teams[f.focusTarget]
   if(!ft||ft.dead||this.allied(f.s,ft.s))f.focusTarget=-1
   else f.goal=ft
  }
  if(!f.goal||f.goal.hp<=0||this.t>=f.commit){
   let best=-Infinity,choice
   for(let b of others){
    let weak=1-b.hp/b.maxHp,close=b.army.filter(u=>sq(b,u)<190**2).length
    let pressure=others.filter(o=>o!==b&&o.goal===b).length
    let value=f.preference[b.s]+weak*2.7-close*.14-dist(f,b)/560+(b.goal===f?.9:0)+(b===f.goal?.55:0)+(this.owner===b.s?.7:0)-pressure*.56+this.rand()*.65
    if(army.some(u=>sq(u,b)<175**2))value+=3
    if(value>best){best=value;choice=b}
   }
   f.goal=choice;f.commit=this.t+13+this.rand()*7
  }
  let goal=f.goal
  let st=f.stance||0

  if(st===1){
   for(let [i,u] of army.entries()){
    let target=foes[i%Math.max(1,foes.length)]
    u.role='home'
    if(target){u.tx=f.x+(target.x-f.x)*.85;u.ty=f.y+(target.y-f.y)*.85}
    else{u.tx=f.x+Math.sign(C.x-f.x)*(70+(i%4)*22);u.ty=f.y+(Math.floor(i/4)-1.5)*22}
   }
   f.action='Order · Defending base'
   return
  }
  if(st===2){
   let reserve=foes.length?Math.min(army.length,Math.ceil(foes.length*1.1)):0
   let guard=army.splice(0,reserve)
   for(let [i,u] of guard.entries()){
    let target=foes[i%foes.length]
    u.role='home';u.tx=target.x;u.ty=target.y
   }
   for(let [i,u] of army.entries()){
    let ang=(i*2.39996)%6.283,rad=14+(i%5)*9
    u.role='center';u.tx=C.x+Math.cos(ang)*rad;u.ty=C.y+sin(ang)*rad
   }
   f.action='Order · Taking the shrine'
   return
  }
  if(st===3){
   let reserve=foes.length?Math.min(army.length,Math.ceil(foes.length*1.1)):0
   let guard=army.splice(0,reserve)
   for(let [i,u] of guard.entries()){
    let target=foes[i%foes.length]
    u.role='home';u.tx=target.x;u.ty=target.y
   }
   for(let u of army){u.role='raid';u.tx=goal.x;u.ty=goal.y}
   f.action='Order · Raiding '+races[goal.s][0]
   return
  }

  let reserve=foes.length?Math.min(army.length,Math.ceil(foes.length*1.35)+(acute?2:0)):army.length>=8?1:0
  let n=army.length-reserve
  let center=!this.classic&&!acute&&n>=5&&this.t<this.storm-20?Math.ceil(n*(this.owner===f.s?.18:.34)):this.t>this.storm-20&&!acute?Math.min(n,Math.max(3,Math.ceil(n*.46))):others.length>1&&this.t<Math.min(140,this.storm-20)&&!acute&&n>4?(this.owner===f.s?1:2):0
  let invading=army.some(u=>u.role==='raid'&&sq(u,goal)<220**2)
  if(n-center>=5||invading||this.t>155)f.dispatch=this.t+6
  let raid=f.dispatch>this.t
  let under=army.filter(u=>u.role==='raid'&&sq(u,goal)<200**2)
  if(under.length&&under.length<=2&&goal.hp>goal.maxHp*.35&&goal.army.filter(u=>sq(u,goal)<180**2).length>under.length+2&&n<6&&this.t<130){raid=false;f.dispatch=0}
  let guard=army.splice(0,reserve)
  for(let [i,u] of guard.entries()){
   let target=foes[i%foes.length]
   u.role='home';u.tx=target?f.x+(target.x-f.x)*.82:f.x+Math.sign(C.x-f.x)*78;u.ty=target?f.y+(target.y-f.y)*.82:f.y+30
  }
  if(center)army.sort((a,b)=>sq(a,C)-sq(b,C))
  for(let [i,u] of army.entries()){
   if(i<center){u.role='center';u.tx=C.x+(u.id%3-1)*18;u.ty=C.y+(u.id%2?16:-16)}
   else if(raid){u.role='raid';u.tx=goal.x;u.ty=goal.y}
   else{u.role='home';u.tx=f.x+Math.sign(C.x-f.x)*(76+(i%3)*20);u.ty=f.y+(Math.floor(i/3)-1)*24}
  }
  f.action=acute?'Defending home':raid&&n>center?'Attacking · '+races[goal.s][0]:center?'Taking the shrine':'Regrouping'
 }
 effect(type,from,to,s,d=.24){this.fx.push({type,x:from.x,y:from.y,X:to.x,Y:to.y,s,d,left:d})}
 hurt(target,power,f,attacker=null){
  if(target.hp<=0||this.allied(target.s,f.s))return
  let tf=this.teams[target.s]
  if(!target.base&&!target.structure&&tf){
   if(tf.lv[1]>=4)power*=0.85
   if(tf.s===3&&tf.lv[1]>=6)power*=0.80
  }
  if(!this.classic&&target.base){
   if(target.ward>this.tt)return
   if(power>=target.hp&&this.tt<FINAL*TICKS){
    f.points+=35;f.breaches++
    target.hp=target.maxHp
    target.ward=Math.min(FINAL*TICKS,this.tt+25*TICKS)
    target.gold+=40
    // A breach clears the siege and lets the defender rebuild.
    for(const u of this.units)if(u.s!==target.s&&sq(u,target)<215**2){
     const home=this.teams[u.s]
     u.x=home.x+(u.id%7-3)*12;u.y=home.y+Math.sign(C.y-home.y)*70;u.focus=null
    }
    this.log(f.s,'Breached '+races[target.s][0]+' (+35 points)')
    this.popup(target.x,target.y-55,'BREACH +35',races[f.s][2],2)
    this.effect('nova',target,target,target.s,.65)
    return
   }
  }
  target.hp=Math.max(0,target.hp-power)
  if(attacker&&!target.base&&!target.structure&&f.s===3&&f.lv[0]>=6){
   attacker.hp=Math.min(attacker.max,attacker.hp+power*.30)
  }
  if(target.base){target.flash=.14;target.baseCalm=0}
  else if(target.structure){
   target.flash=.14;target.calm=0
   if(!target.hp){
    this.effect('dust',target,target,target.s,.55)
    this.log(target.s,structInfo(target.s,target.kind).name+' destroyed')
    if(attacker?.hero)this.grantHeroXp(f,18)
    else if(f.hero&&sq(f.hero,target)<190**2)this.grantHeroXp(f,10)
   }
  }else{
   target.hit=.12;target.calm=0
   if(!target.hp){
    f.kills++
    this.effect('dust',target,target,target.s,.43)
    if(target.hero){
     this.teams[target.s].heroRevive=24
     this.log(target.s,heroSpecs[target.s].name+' fallen (reviving in 24s)')
     this.grantHeroXp(f,40)
    }else{
     if(attacker?.hero)this.grantHeroXp(f,22)
     else if(f.hero&&sq(f.hero,target)<190**2)this.grantHeroXp(f,9)
    }
    if(f.s===1&&f.lv[2]>=6){f.gold+=6;f.total+=6}
    if(f.s===3&&f.lv[2]>=6&&!target.hero&&f.army.length<this.popCap(f)&&this.rand()<.35){
     this.spawn(f,false,target.x,target.y)
    }
   }
  }
 }
 move(u,x,y,dt){
  let dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy)
  if(d<2)return
  let pace=(this.zone===1&&onIce(u)?1.45:this.zone===3&&!onRoad(u)?.65:1)*(u.haste>0?1.25:1)
  if(u.role==='raid'&&this.teams[u.s].s===1&&this.teams[u.s].lv[0]>=6)pace*=1.25
  let step=Math.min(d,u.speed*dt*pace)/d
  u.x+=dx*step;u.y+=dy*step;u.walk=true;if(Math.abs(dx)>1)u.dir=Math.sign(dx)
 }
 nearBastion(u,f){
  return sq(u,f)<270**2||(f.hero&&sq(u,f.hero)<190**2)
 }
 act(u,dt){
  let f=this.teams[u.s]
  u.cd-=dt;u.hit-=dt;u.swing-=dt;u.calm+=dt;u.walk=false
  if(u.haste>0)u.haste-=dt
  if(u.hero&&u.powerCd>0)u.powerCd=Math.max(0,u.powerCd-dt)
  if(this.zone===4&&inOasis(u))u.hp=Math.min(u.max,u.hp+dt*5)
  if(u.s===3)u.hp=Math.min(u.max,u.hp+dt*(u.calm>3?3:1))
  if(f.lv[1]>=3&&u.calm>3)u.hp=Math.min(u.max,u.hp+dt*2)
  if(f.lv[1]>=5&&this.nearBastion(u,f))u.hp=Math.min(u.max,u.hp+dt*2)
  if(f.s===2&&f.lv[1]>=6)u.hp=Math.min(u.max,u.hp+dt*4)
  if(f.s===0&&f.lv[1]>=6&&this.nearBastion(u,f))u.hp=Math.min(u.max,u.hp+dt*5)

  if(u.hp<u.max*.23&&!f.alarm&&dist(u,f)<260&&this.t<150)u.healing=true
  if(u.healing){
   if(dist(u,f)<78)u.hp=Math.min(u.max,u.hp+dt*9)
   else this.move(u,f.x,f.y,dt)
   if(u.hp>u.max*.78||f.alarm)u.healing=false
   return
  }
  let range=u.hero
   ?heroSpecs[u.s].range+(u.bow&&f.lv[0]>=2?28:0)
   :(u.bow?(u.s===1?66:72)+(f.lv[0]>=2?28:0)+(f.s===2?24:0)+(f.s===2&&f.lv[0]>=6?35:0):22)
  let best=Infinity,enemy,reach=(range+65)**2
  for(let v of this.units){
   if(v.s===u.s||v.hp<=0||this.allied(u.s,v.s))continue
   let ds=sq(u,v);if(ds>reach)continue
   if(u.role==='home'&&sq(v,f)>220**2)continue
   let rating=ds*(v===u.focus?.68:1)*(.78+.22*v.hp/v.max)*(v.hero?.85:1)
   if(rating<best){best=rating;enemy=v}
  }
  let sReach=(range+76)**2
  for(let b of this.structures){
   if(b.s===u.s||b.hp<=0||this.allied(u.s,b.s))continue
   let ds=sq(u,b);if(ds>sReach)continue
   if(u.role==='home'&&sq(b,f)>220**2)continue
   let rating=ds*(b===u.focus?.68:1)*(b.kind===0?1.08:1.22)
   if(rating<best){best=rating;enemy=b}
  }
  let base=u.role==='raid'&&f.goal?.hp>0?f.goal:null
  if(base&&dist(u,base)<range+46&&(!enemy||sq(u,enemy)>range**2||base.hp<base.maxHp*.18))enemy=base
  u.focus=enemy
  if(!enemy){this.move(u,u.tx,u.ty,dt);return}
  let d=dist(enemy,u),limit=range+(enemy.base?46:enemy.structure?24:0)
  if(d>limit){this.move(u,enemy.x,enemy.y,dt);return}
  if(u.bow&&!enemy.base&&!enemy.structure&&d<45&&u.cd>.4&&sq(u,f)>65**2)this.move(u,u.x*2-enemy.x,u.y*2-enemy.y,dt)
  if(Math.abs(enemy.x-u.x)>1)u.dir=Math.sign(enemy.x-u.x)

  if(u.hero&&u.powerCd<=0&&f.s!==this.player){
   this.castHeroPower(f)
  }

  if(u.cd<=0){
   let spdMult=(f.lv[0]>=3?1.15:1)*(u.haste>0?1.30:1)*(u.bow&&f.s===2&&f.lv[0]>=6?1.30:1)*(!u.bow&&!u.hero&&u.s===2?1.08:1)*(u.bow&&!u.hero&&u.s===0?.92:1)
   u.cd=((u.bow?1.52:1.06)+this.rand()*.18)/spdMult
   u.swing=.24;u.calm=0
   let baseDmg=u.hero?(heroSpecs[u.s].dmg*(1+(u.level-1)*.11)):(u.bow?(u.s===1?12:u.s===0?11:10):u.guard?(u.s===1?17:15):11)
   let power=baseDmg*(f.lv[0]>=1?1.15:1)*(u.s===1?1.10:1)*(f.boon?.power??1)*(u.vet?1.20:1)
   if(u.bow&&f.lv[0]>=4)power*=1.25
   if(f.lv[1]>=5&&this.nearBastion(u,f))power*=1.20
   if(f.s===1&&f.lv[1]>=6&&u.guard)power*=1.15
   if(f.s===0&&f.lv[0]>=6){power*=1.25;if(!enemy.base&&!enemy.structure&&enemy.hp<enemy.max*.5)power*=1.20}
   if(f.s===1&&f.lv[0]>=6&&u.role==='raid')power*=1.30
   if(f.s===3&&f.lv[0]>=6)power*=1.25
   if(enemy.base)power*=(f.lv[0]>=5?1.65:1)*(this.classic?1+Math.max(0,this.t-130)/37:this.t<FINAL?.68:2.5)
   else if(enemy.structure)power*=(f.lv[0]>=5?1.50:1)*(this.classic?1+Math.max(0,this.t-130)/50:1)
   this.hurt(enemy,power,f,u);this.effect(u.bow?factionUnits[u.s].proj:'spark',u,enemy,u.s)
  }
 }
 updateStructures(dt){
  for(let b of this.structures){
   let f=this.teams[b.s]
   if(b.hp<=0||!f||f.dead)continue
   b.flash=Math.max(0,b.flash-dt);b.calm+=dt
   if(f.lv[1]>=5&&b.calm>3&&b.hp<b.maxHp){
    b.hp=Math.min(b.maxHp,b.hp+dt*4)
   }
   if(b.kind===0){
    b.fire-=dt
    if(b.fire<=0){
     let best=175**2,target=null
     for(let u of this.units){
      if(u.hp<=0||u.s===b.s||this.allied(b.s,u.s))continue
      let ds=sq(b,u)
      if(ds<best){best=ds;target=u}
     }
     if(target){
      let dmg=22*(f.lv[1]>=4?1.25:1)*(f.boon?.power??1)
      b.fire=f.lv[1]>=5?1.05:1.35
      this.hurt(target,dmg,f)
      this.effect('watchbolt',b,target,b.s)
     }
    }
   }else if(b.kind===2){
    b.prod+=dt*(f.boon?.mine??1)
    if(b.prod>=4.5){
     b.prod-=4.5
     let gain=Math.round(10*(f.lv[2]>=4?1.3:1))
     f.gold+=gain;f.total+=gain
     this.effect('coin',{x:b.x-34,y:b.y+12},b,b.s,.62)
     if(b.s===this.player)this.popup(b.x,b.y-28,'+'+gain+'g','#ffe36b',.85)
    }
   }
  }
 }
 keep(f,dt){
  f.fire-=dt;f.cool-=dt;f.flash-=dt;f.plan-=dt;f.baseCalm=(f.baseCalm||0)+dt
  if(f.lv[1]>=5&&f.baseCalm>3&&f.hp<f.maxHp){
   f.hp=Math.min(f.maxHp,f.hp+dt*8)
  }
  if(f.heroRevive>0){
   f.heroRevive-=dt
   if(f.heroRevive<=0){
    f.heroRevive=0
    let prevLv=f._lastHeroLv||1,prevXp=f._lastHeroXp||0
    this.spawnHero(f,prevLv,prevXp)
    this.log(f.s,heroSpecs[f.s].name+' returned to battle')
   }
  }else if(f.hero){
   f._lastHeroLv=f.hero.level;f._lastHeroXp=f.hero.xp
  }
  if(f.plan<=0){this.plan(f);f.plan=.48+this.rand()*.2}
  this.science(f,dt)
  for(let i=0;i<f.miners.length;i++){
   f.miners[i]+=dt/6.4*(f.boon?.mine??1)
   if(f.miners[i]>=1){
    f.miners[i]--;let gain=Math.round(10*(f.lv[2]>=1?1.2:1)*(f.lv[2]>=4?1.3:1))
    f.gold+=gain;f.total+=gain;this.effect('coin',f,f,f.s,.65)
    if(f.s===this.player)this.popup(f.x+(f.x<C.x?24:-24),f.y-28,'+'+gain+'g','#ffe36b',.85)
   }
  }
  if(f.s===0&&f.lv[2]>=6){
   f.tributeTimer+=dt
   if(f.tributeTimer>=15){
    f.tributeTimer-=15;f.gold+=25;f.total+=25;this.effect('coin',f,f,f.s,.65)
    if(f.s===this.player)this.popup(f.x,f.y-36,'+25g','#ffe36b',.95)
   }
  }
  if(this.owner===f.s){
   let bonus=dt*(this.zone===0?1.56:.78)*(f.lv[2]>=4?1.4:1)
   f.gold+=bonus;f.total+=bonus
  }
  // Check queued construction (both Player & AI)
  if(f.s!==this.player)this.autoBuild(f,dt)
  else if(f.buildGoal>=0){
   if(!this.nextPlot(f,f.buildGoal))f.buildGoal=-1
   else if(f.gold>=structureSpecs[f.buildGoal].cost)this.tryBuild(f,f.buildGoal)
  }
  let cap=this.popCap(f)
  let saving=f.buildGoal>=0&&(f.s===this.player||f.army.length>=4)
  if(!saving&&f.cool<=0&&f.gold>=10&&f.army.length<cap){
   f.gold-=10;f.paid++;this.spawn(f)
   let halls=this.countStruct(f.s,1)
   f.cool=(f.lv[2]>=5?0.74:1.05)*(1-halls*.10)
   let freeMod=(f.s===2&&f.lv[2]>=6)?3:4
   if(f.lv[2]>=3&&f.paid%freeMod===0&&f.army.length<cap-1){
    this.spawn(f)
    if(f.s===2&&f.lv[2]>=6&&f.army.length<cap-1)this.spawn(f)
   }
  }
  // Castle defense: 2x base range (198) & power (26), scaling with Fortified Walls / Bastion / Bone Citadel
  if(f.fire<=0){
   let rangeSq=198**2
   let targets=this.units.filter(u=>u.hp>0&&u.s!==f.s&&!this.allied(f.s,u.s)&&sq(u,f)<rangeSq).sort((a,b)=>sq(a,f)-sq(b,f))
   let shots=(f.s===3&&f.lv[1]>=6)?3:(f.lv[1]>=5?2:1)
   if(targets.length){
    let baseRate=f.lv[1]>=5?.72:(f.lv[1]>=4?1.05:1.58)
    let boltDmg=(f.lv[1]>=4?34:26)*(f.s===3&&f.lv[1]>=6?1.35:1)
    f.fire=baseRate
    for(let idx=0;idx<Math.min(shots,targets.length);idx++){
     let primary=targets[idx]
     this.hurt(primary,boltDmg,f)
     this.effect('tower',f,primary,f.s)
     if(f.lv[1]>=4){
      for(let v of this.units)if(v!==primary&&v.hp>0&&v.s!==f.s&&!this.allied(f.s,v.s)&&sq(v,primary)<54**2){
       this.hurt(v,boltDmg*.45,f)
      }
      this.effect('spark',primary,primary,f.s,.3)
     }
    }
   }
  }
 }
 shrine(dt){
  let counts=[0,0,0,0]
  for(let u of this.units)if(sq(u,C)<74**2)counts[u.s]+=(u.hero?1.5:1)
  let max=Math.max(...counts),top=counts.indexOf(max)
  if(!max||counts.lastIndexOf(max)!==top||this.owner===top){this.capture=0;this.candidate=-1;return}
  if(this.candidate!==top){this.candidate=top;this.capture=0}
  this.capture+=dt
  if(this.capture>=4){
   this.owner=top;this.capture=0;this.candidate=-1;this.log(top,'Shrine captured')
   this.popup(C.x,C.y-32,races[top][0].toUpperCase()+' SHRINE',races[top][2],1.2)
   this.grantHeroXp(this.teams[top],35)
  }
 }
 step(dt){
  if(this.state!=='play')return
  this.tt++;this.t=this.classic?this.t+dt:this.tt/TICKS
  if(!this.classic){
   if(this.owner>=0){
    const holder=this.teams[this.owner]
    if(++holder.heldTicks%(4*TICKS)===0)holder.points++
    if(this.tt===180*TICKS||this.tt===360*TICKS){
     holder.points+=25
     this.log(holder.s,'Shrine tribute (+25 points)')
     this.popup(C.x,C.y-45,'TRIBUTE +25',races[holder.s][2],2)
    }
   }
   if(this.tt===FINAL*TICKS)this.log(-1,'Final siege! Strongholds can now fall')
  }
  if(this.quest||this.zone>=0)battlefieldEvent(this)
  if(this.t>=this.storm&&this.t-dt<this.storm){
   this.log(-1,'The shrine unleashes the storm')
   this.popup(C.x,C.y-42,'STORM UNLEASHED!','#ff966b',1.35)
  }
  if(this.t>=this.storm&&this.owner!==-1&&this.tt%45===0){
   let owner=this.teams[this.owner]
   for(let f of this.teams)if(f!==owner&&f.hp>0){
    this.hurt(f,this.classic?75+(this.t-this.storm)*1.6:(this.t<FINAL?30:80+(this.t-FINAL)*1.7),owner);this.effect('storm',C,f,owner.s,.53)
   }
  }
  for(let i=this.fx.length-1;i>=0;i--)if((this.fx[i].left-=dt)<=0)this.fx.splice(i,1)
  for(let i=this.popups.length-1;i>=0;i--)if((this.popups[i].left-=dt)<=0)this.popups.splice(i,1)
  for(let f of this.teams)if(f.hp>0)this.keep(f,dt)
  this.updateStructures(dt)
  let len=this.units.length
  for(let i=0;i<len;i++){let u=this.units[(i+this.tt)%len];if(u.hp>0)this.act(u,dt)}
  for(let i=0;i<len;i++){
   let u=this.units[i]
   for(let j=i+1;j<len;j++){
    let v=this.units[j],ds=sq(u,v)
    if(ds>105)continue
    let d=Math.sqrt(ds)||1,gap=(10.2-d)*.26/d,x=(u.x-v.x||.05)*gap,y=(u.y-v.y||.05)*gap
    u.x+=x;u.y+=y;v.x-=x;v.y-=y
   }
   for(let f of this.teams)if(f.hp&&sq(f,u)<44**2){
    let d=dist(f,u)||1;u.x=f.x+(u.x-f.x)*44/d;u.y=f.y+(u.y-f.y)*44/d
   }
   for(let b of this.structures)if(b.hp>0&&sq(b,u)<22**2){
    let d=dist(b,u)||1;u.x=b.x+(u.x-b.x)*22/d;u.y=b.y+(u.y-b.y)*22/d
   }
   u.x=clamp(u.x,72,1208);u.y=clamp(u.y,88,696)
  }
  for(let f of this.teams)if(!f.hp&&!f.dead){
   f.dead=true;this.rank.push(f.s);this.log(f.s,'Stronghold fallen');if(f.s===this.owner)this.owner=-1
   for(let b of this.structures)if(b.s===f.s)b.hp=0
   for(let b of this.teams)if(b.goal===f)b.plan=0
  }
  this.structures=this.structures.filter(b=>b.hp>0&&!this.teams[b.s].dead)
  this.units=this.units.filter(u=>u.hp>0&&!this.teams[u.s].dead)
  this.refresh();this.shrine(dt)
  let alive=this.teams.filter(f=>f.hp>0)
  if(alive.length<=1){this.state='end';this.winner=alive[0]?.s??-1}
  else if(!this.classic&&this.tt>=LIMIT*TICKS){
   this.onPoints=true;this.state='end';alive.sort(byScore)
   this.winner=alive[0].s
   this.rank.push(...alive.slice(1).reverse().map(f=>f.s))
  }
 }
}
