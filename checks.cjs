const assert=require('node:assert/strict'),fs=require('node:fs')
let stock={},sounds=0
let localStorage={getItem:k=>stock[k],setItem:(k,v)=>stock[k]=v}
let innerWidth=1280,innerHeight=720,requestAnimationFrame=()=>{}
function fake(){
 let o={style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){return false},contains(){return false}},listeners:{},setAttribute(){},addEventListener(k,f){this.listeners[k]=f},
 getContext(){return this},createRadialGradient(){return this},addColorStop(){},fillRect(){},drawImage(){},save(){},restore(){},translate(){},scale(){},fillText(){},
 getBoundingClientRect(){return {left:0,top:0,width:1280,height:736}},children:[],
 showModal(){this.open=true},close(){this.open=false},querySelector(){return fake()},prepend(){},append(...a){this.children.push(...a)},insertAdjacentHTML(){},replaceChildren(){this.children=[]}}
 return o
}
const node=()=>({connect(){},start(){sounds++},stop(){},setValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}})
class AC{
 constructor(){this.currentTime=1;this.state='running';this.sampleRate=44100}
 createGain(){return {connect(){},gain:node()}}
 createOscillator(){return {...node(),frequency:node()}}
 createBuffer(){return {getChannelData:()=>new Float32Array(500)}}
 createBiquadFilter(){return {...node(),frequency:{},Q:{}}}
 createBufferSource(){return node()}
}
let rows={},document={...fake(),querySelector:q=>rows[q]??=fake(),createElement:()=>fake()},window={...fake(),AudioContext:AC}
const source=fs.readFileSync('dist/index.html','utf8')
eval(source.split('<script>')[1].split('</script>')[0]+`
let press=a=>$('#front').listeners.click({target:{closest:()=>({dataset:{act:a}})}})
assert.equal(page,'home')
assert.equal(game.state,'start')
assert.equal(MAP_W,1280)
assert.equal(MAP_H,736)
assert.equal(MAXPOP,65)
assert.equal(BASE_POP,35)
assert.equal(dur.length,6)
unlock();score()
for(let type of ['spark','storm','bolt','arrow','axe','orb','alarm','coin','shrine','tower','watchbolt','build','dust','order','click','start','research','win','loss','levelup','nova','cleave','volley','soulstorm'])cue(type)
assert(sounds>30);let prev=sounds;mute();score();tone(999);assert.equal(prev,sounds);mute()
press('upgrades');press('plus0');press('plus0');assert.equal(crowns(),1);press('minus0');assert.equal(crowns(),2);press('plus1');press('plus2');assert.equal(crowns(),0)
press('back')
press('settings');press('test');press('back')
for(let s=0;s<4;s++){
 press('setup');press('pick'+s);press('begin')
 if(panel.open)$('#ok').onclick()
 assert.equal(game.player,s)
 assert.equal(game.state,'play')
 assert(game.teams[s].hero && game.teams[s].hero.level===1)
 assert.equal(game.researchSpeed(game.teams[s]),1.08)
 assert.equal(game.researchSpeed(game.teams[(s+1)%4]),1)
 choose(12)
 assert.equal(game.teams[s].stance,2)
 choose(10)
 assert.equal(game.teams[s].stance,0)
 choose(30)
 assert.equal(game.teams[s].buildGoal,0)
 for(let i=1;i<=110;i++)frame(last+105)
 assert(profile.slots[0].ticks>=150)
 if(game.teams[s].hero && game.teams[s].hero.powerCd<=0)choose(3)
 pause();let t=game.t;frame(last+100);assert.equal(t,game.t);pause()
 choose(1);choose(0)
 for(let i=0;i<100;i++)game.step(fixedStep)
 choose(0);choose(2)
 assert.equal(game.teams[s].tech,0);assert.equal(game.teams[s].queue,2)
 $('#restart').onclick();press('saves');press('save1')
 if(panel.open)$('#ok').onclick()
 let copy=cleanProfile(JSON.parse(stock[vaultKey]))
 assert.equal(copy.slots[1].ticks,game.tt)
 let digest=g=>JSON.stringify(g,(k,v)=>k==='army'||k==='popups'?undefined:k==='goal'?v?.s:k==='focus'?v?.id:k==='hero'?v?.id:v)
 let before=digest(game)
 press('load1');if(panel.open)$('#ok').onclick()
 assert.equal(before===digest(game),true,'snapshot mismatch')
 menu('pause');press('leave');assert.equal(page,'home')
 press('continue');assert.equal(before===digest(game),true)
 $('#history').onclick();$('#close').onclick()
 while(game.state==='play'&&game.t<610){
  if(game.tt%50===0){choose(game.tt%3);display();drawHUD()}
  if(game.teams[s].hero && game.teams[s].hero.powerCd<=0)choose(3)
  game.step(fixedStep)
 }
 assert.equal(game.state,'end');assert(game.t>=FINAL && game.t<=LIMIT)
 assert.equal(game.teams.every(f=>f.history.length>0),true)
 assert(game.teams.some(f=>f.s!==s&&f.builtCount>0),'AI should construct structures')
 let finished=digest(game)
 finish();assert(panel.open);let payout=crowns()
 $('#ok').onclick();press('saves');press('load1')
 while(game.state==='play'&&game.t<610){
  if(game.tt%50===0)choose(game.tt%3)
  if(game.teams[s].hero && game.teams[s].hero.powerCd<=0)choose(3)
  game.step(fixedStep)
 }
 assert.equal(finished===digest(game),true,'replayed outcomes diverged')
 finish();assert.equal(crowns(),payout);$('#ok').onclick()
 console.log('Verified',races[s][0])
}
assert.equal(profile.played,4)
let trial=new War(0,seeded(500))
let [a,b]=trial.teams
trial.hurt(b,99999,a)
assert.equal(a.points,35)
assert.equal(b.hp,b.maxHp)
trial.hurt(b,99999,a)
assert.equal(a.points,35)
trial.tt=FINAL*TICKS
trial.hurt(b,99999,a)
assert.equal(b.hp,0)
trial.owner=0;trial.tt=LIMIT*TICKS-1;a.points=999
trial.step(fixedStep)
assert.equal(trial.winner,0)
assert.equal(trial.t,LIMIT)
assert.equal(trial.onPoints,true)
let original=replay({seed:37,team:0,levels:[0,0,0],ticks:150,commands:[]})
assert(original.classic && original.storm===210 && original.teams[0].tech===-1)
console.log('PASS',sounds,'audio nodes triggered')
`)
