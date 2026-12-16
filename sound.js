// Adaptive medieval-fantasy procedural soundtrack & layered spatial SFX synthesized locally via Web Audio.
let ac=null,masterBus,musicBus,musicTone,fxBus,echoIn,noiseBuffer,beat=0,nextNote=0,unavailable=false
const recent={}
const midiHz=n=>440*2**((n-69)/12)
const jitter=a=>1+(Math.random()*2-1)*a

function levels(){
 if(!ac)return
 let now=ac.currentTime
 for(let [bus,v] of [[musicBus,profile.music],[fxBus,profile.sfx]]){
  bus.gain.cancelScheduledValues(now)
  bus.gain.setTargetAtTime(profile.muted||document.hidden?0:(v/100)**1.45,now,.025)
 }
}
function unlock(){
 if(unavailable)return
 try{
  if(!ac){
   let A=window.AudioContext||window.webkitAudioContext
   if(!A){unavailable=true;return}
   ac=new A()
   masterBus=ac.createGain();masterBus.gain.value=0.92
   if(ac.createDynamicsCompressor){
    let comp=ac.createDynamicsCompressor()
    if(comp.threshold)comp.threshold.value=-14
    if(comp.knee)comp.knee.value=18
    if(comp.ratio)comp.ratio.value=4
    if(comp.attack)comp.attack.value=0.008
    if(comp.release)comp.release.value=0.18
    masterBus.connect(comp);comp.connect(ac.destination)
   }else{
    masterBus.connect(ac.destination)
   }
   musicBus=ac.createGain();fxBus=ac.createGain()
   musicBus.gain.value=fxBus.gain.value=0
   // Warm master filter for music so synths sit smoothly behind combat SFX
   musicTone=ac.createBiquadFilter()
   musicTone.type='lowpass'
   musicTone.frequency.value=3400
   musicTone.Q.value=0.6
   musicBus.connect(musicTone);musicTone.connect(masterBus)
   fxBus.connect(masterBus)
   // Gentle stereo-feeling hall echo send for music & fanfares (when DelayNode is supported)
   if(ac.createDelay){
    echoIn=ac.createGain();echoIn.gain.value=0.22
    let d1=ac.createDelay(1.0);if(d1.delayTime)d1.delayTime.value=0.27
    let fb=ac.createGain();fb.gain.value=0.26
    let lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1900;lp.Q.value=0.5
    echoIn.connect(d1);d1.connect(lp);lp.connect(fb);fb.connect(d1);lp.connect(musicTone)
   }
   // Pink-ish noise buffer for richer drums, wind, thunder, and bow whooshes
   noiseBuffer=ac.createBuffer(1,Math.floor(ac.sampleRate*1.2),ac.sampleRate)
   let wave=noiseBuffer.getChannelData(0),b0=0,b1=0,b2=0
   for(let i=0;i<wave.length;i++){
    let w=Math.random()*2-1
    b0=0.997*b0+w*0.030;b1=0.985*b1+w*0.032;b2=0.950*b2+w*0.048
    wave[i]=Math.max(-1,Math.min(1,(b0+b1+b2+w*0.22)*1.6))
   }
   levels()
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{})
 }catch{unavailable=true;ac=null}
}
function fxDest(pan=0){
 if(pan&&ac.createStereoPanner){
  let p=ac.createStereoPanner()
  if(p.pan)p.pan.value=Math.max(-0.75,Math.min(0.75,pan))
  p.connect(fxBus)
  return p
 }
 return fxBus
}
function tone(hz,len=.15,vol=.16,delay=0,shape='triangle',end=hz,music=false,cutoff=0,pan=0){
 if(!ac||profile.muted||document.hidden||!(music?profile.music:profile.sfx))return
 let t=ac.currentTime+delay,s=ac.createOscillator(),v=ac.createGain()
 let aHz=Math.max(24,hz),bHz=Math.max(24,end)
 s.type=shape
 s.frequency.setValueAtTime(aHz,t)
 if(bHz!==aHz)s.frequency.exponentialRampToValueAtTime(bHz,t+len)
 let atk=music?Math.min(.04,len*.18):.006
 v.gain.setValueAtTime(.00001,t)
 v.gain.linearRampToValueAtTime(vol,t+atk)
 v.gain.exponentialRampToValueAtTime(.00001,t+len)
 let out=music?musicBus:fxDest(pan)
 if(cutoff>0){
  let f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=cutoff;f.Q.value=0.9
  s.connect(f);f.connect(v)
 }else s.connect(v)
 v.connect(out)
 if(music&&echoIn&&vol>=.05)v.connect(echoIn)
 s.start(t);s.stop(t+len+.02)
}
function rustle(freq,len,volume,delay=0,q=1.5,type='bandpass',pan=0){
 if(!ac||profile.muted||!profile.sfx||document.hidden)return
 let s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain(),t=ac.currentTime+delay
 s.buffer=noiseBuffer;f.type=type;f.frequency.value=freq;f.Q.value=q
 v.gain.setValueAtTime(.00001,t);v.gain.linearRampToValueAtTime(volume,t+.007);v.gain.exponentialRampToValueAtTime(.00001,t+len)
 s.connect(f);f.connect(v);v.connect(fxDest(pan));s.start(t);s.stop(t+len+.02)
}
function musicNoise(freq,len,vol,delay=0,q=1.8,type='bandpass'){
 if(!ac||profile.muted||!profile.music||document.hidden)return
 let s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain(),t=ac.currentTime+delay
 s.buffer=noiseBuffer;f.type=type;f.frequency.value=freq;f.Q.value=q
 v.gain.setValueAtTime(.00001,t);v.gain.linearRampToValueAtTime(vol,t+.005);v.gain.exponentialRampToValueAtTime(.00001,t+len)
 s.connect(f);f.connect(v);v.connect(musicBus);s.start(t);s.stop(t+len+.02)
}
// Lush orchestral voices for music
function padVoice(hz,len,vol,delay){
 if(!ac||profile.muted||!profile.music||document.hidden)return
 let t=ac.currentTime+delay
 for(let det of [.9965,1.0035]){
  let s=ac.createOscillator(),f=ac.createBiquadFilter(),v=ac.createGain()
  s.type='sawtooth';s.frequency.setValueAtTime(hz*det,t)
  f.type='lowpass';f.frequency.value=780;f.Q.value=0.7
  v.gain.setValueAtTime(.00001,t)
  v.gain.linearRampToValueAtTime(vol*.55,t+Math.min(.32,len*.35))
  v.gain.exponentialRampToValueAtTime(.00001,t+len)
  s.connect(f);f.connect(v);v.connect(musicBus)
  if(echoIn)v.connect(echoIn)
  s.start(t);s.stop(t+len+.03)
 }
}
function lutePluck(hz,len,vol,delay){
 tone(hz,len,vol,delay,'triangle',hz,true,2200)
 tone(hz*2,len*.38,vol*.26,delay,'sine',hz*2,true)
}
function fluteNote(hz,len,vol,delay){
 tone(hz,len,vol,delay,'sine',hz*1.002,true)
 tone(hz*2,len*.7,vol*.15,delay,'triangle',hz*2,true,1800)
 musicNoise(hz*2.4,.045,vol*.18,delay,4.5,'bandpass')
}
function hornNote(hz,len,vol,delay){
 if(!ac||profile.muted||!profile.music||document.hidden)return
 let t=ac.currentTime+delay,s=ac.createOscillator(),f=ac.createBiquadFilter(),v=ac.createGain()
 s.type='sawtooth';s.frequency.setValueAtTime(hz*.997,t);s.frequency.linearRampToValueAtTime(hz,t+.06)
 f.type='lowpass';f.frequency.value=1080;f.Q.value=1.1
 v.gain.setValueAtTime(.00001,t)
 v.gain.linearRampToValueAtTime(vol,t+.07)
 v.gain.exponentialRampToValueAtTime(.00001,t+len)
 s.connect(f);f.connect(v);v.connect(musicBus)
 if(echoIn)v.connect(echoIn)
 s.start(t);s.stop(t+len+.03)
}
function drum(kind,delay,vol,pitch=72){
 if(kind==='taiko'){
  tone(112,.34,vol,delay,'sine',40,true)
  tone(168,.12,vol*.42,delay,'triangle',62,true,420)
  musicNoise(210,.14,vol*.55,delay,1.2,'lowpass')
 }else if(kind==='timpani'){
  tone(pitch*1.12,.42,vol,delay,'sine',pitch,true)
  tone(pitch*2,.16,vol*.24,delay,'triangle',pitch*1.98,true,500)
 }else if(kind==='snare'){
  tone(195,.09,vol*.42,delay,'triangle',118,true)
  musicNoise(1850,.11,vol*.62,delay,1.3,'bandpass')
 }else if(kind==='hat'){
  musicNoise(5600,.045,vol*.36,delay,2.2,'highpass')
 }
}
function chime(notes,space=.1,v=.2,pan=0){
 notes.forEach((f,i)=>{
  tone(f,.65,v,i*space,'triangle',f,false,3200,pan)
  tone(f*2,.30,v*.20,i*space,'sine',f*2,false,0,pan)
 })
}
function brassBurst(notes,space=.08,v=.18,pan=0){
 notes.forEach((f,i)=>{
  tone(f,.46,v,i*space,'sawtooth',f,false,1250,pan)
  tone(f*.5,.50,v*.55,i*space,'triangle',f*.5,false,600,pan)
 })
}
function cue(type,interval=0,pan=0){
 if(!ac||profile.muted||ac.currentTime-(recent[type]??-10)<interval)return
 recent[type]=ac.currentTime
 let j=jitter(.05)
 switch(type){
  case 'click':
   tone(520*j,.055,.11,0,'triangle',690*j,false,2400)
   rustle(2800,.028,.08,0,2.5,'bandpass')
   break
  case 'order':
   rustle(1900,.06,.16,0,1.6,'bandpass')
   rustle(2100,.08,.20,.055,1.6,'bandpass')
   tone(392,.14,.12,.04,'sawtooth',440,false,1200)
   break
  case 'start':
   brassBurst([293.66,349.23,440,587.33],.11,.17)
   tone(110,.36,.26,0,'sine',44,false)
   tone(110,.40,.22,.22,'sine',42,false)
   break
  case 'research':
   chime([587.33,739.99,880,1174.66],.085,.17)
   break
  case 'levelup':
   brassBurst([523.25,659.25,783.99,1046.5],.075,.16,pan)
   chime([1046.5,1318.5],.09,.12,pan)
   break
  case 'nova':
   chime([587.33,739.99,880,1174.66],.045,.19,pan)
   tone(293.66,.55,.18,0,'triangle',587.33,false,2200,pan)
   rustle(1400,.42,.26,0,1.2,'bandpass',pan)
   break
  case 'cleave':
   rustle(680,.26,.42,0,1.1,'bandpass',pan)
   rustle(920,.24,.36,.12,1.2,'bandpass',pan)
   tone(165,.34,.24,0,'sawtooth',72,false,650,pan)
   tone(115,.28,.24,.10,'sine',48,false,0,pan)
   break
  case 'volley':
   chime([783.99,987.77,1174.66,1567.98],.042,.15,pan)
   rustle(2600,.22,.22,0,1.8,'bandpass',pan)
   rustle(3200,.18,.18,.09,2.0,'bandpass',pan)
   break
  case 'soulstorm':
   tone(311.13,.56,.18,0,'sawtooth',233.08,false,900,pan)
   tone(440,.52,.13,.04,'triangle',293.66,false,1400,pan)
   rustle(480,.50,.36,0,2.2,'bandpass',pan)
   tone(98,.50,.22,0,'sine',44,false,0,pan)
   break
  case 'coin':
   tone(1396.9*j,.11,.065,0,'sine',1396.9*j,false,0,pan)
   tone(2093*j,.18,.055,.048,'triangle',2093*j,false,4200,pan)
   break
  case 'spark':
   rustle(2600*j,.06,.16,0,2.2,'bandpass',pan)
   tone(1680*j,.055,.048,0,'triangle',1240*j,false,0,pan)
   tone(2380*j,.042,.032,0,'sine',1920*j,false,0,pan)
   tone(138*j,.08,.12,0,'sine',58,false,0,pan)
   break
  case 'bolt':case 'arrow':
   tone((type==='arrow'?360:290)*j,.08,.055,0,'triangle',145*j,false,1100,pan)
   rustle((type==='arrow'?2800:2200)*j,.13,.13,0,2.1,'bandpass',pan)
   break
  case 'axe':
   tone(210*j,.11,.08,0,'sawtooth',110*j,false,700,pan)
   rustle(1200*j,.12,.14,0,1.4,'bandpass',pan)
   break
  case 'orb':
   tone(520*j,.13,.07,0,'sine',310*j,false,1600,pan)
   rustle(1800*j,.10,.10,0,2.6,'bandpass',pan)
   break
  case 'tower':
   tone(104*j,.28,.24,0,'sine',38,false,0,pan)
   tone(190*j,.16,.13,0,'sawtooth',72,false,620,pan)
   rustle(540,.22,.30,0,1.2,'bandpass',pan)
   break
  case 'watchbolt':
   tone(245*j,.13,.13,0,'triangle',96*j,false,1100,pan)
   rustle(1650*j,.10,.15,0,2.0,'bandpass',pan)
   break
  case 'build':
   tone(160,.09,.20,0,'sine',64,false,0,pan)
   rustle(760,.08,.22,0,1.4,'bandpass',pan)
   tone(180,.09,.18,.11,'sine',72,false,0,pan)
   chime([392,493.88,587.33],.065,.15,pan)
   break
  case 'dust':
   tone(96*j,.15,.11,0,'sine',40,false,0,pan)
   rustle(340,.16,.13,0,1.0,'lowpass',pan)
   break
  case 'storm':
   rustle(380,.55,.50,0,0.8,'lowpass',pan)
   rustle(1900,.24,.32,0,1.4,'bandpass',pan)
   tone(95,.65,.34,0,'sine',28,false,0,pan)
   break
  case 'shrine':
   tone(293.66,.85,.18,0,'sine',293.66,false,0,pan)
   chime([440,587.33,880],.10,.15,pan)
   break
  case 'alarm':
   brassBurst([293.66,220],.20,.19)
   break
  case 'win':
   brassBurst([293.66,349.23,440,587.33,739.99,880],.115,.20)
   chime([587.33,880,1174.66],.14,.18)
   break
  case 'loss':
   brassBurst([329.63,293.66,261.63,220,146.83],.22,.18)
   break
  case 'save':
   chime([523.25,659.25,783.99],.075,.14)
   break
 }
}
function sfxForFrame(){
 if(!ac||profile.muted||!profile.sfx)return
 for(let e of game.fx){
  if(e.left!==e.d)continue
  if(e.type==='coin'&&e.s!==game.player)continue
  let pan=((e.x??640)-640)/640
  cue(e.type,({coin:1.4,spark:.24,bolt:.52,arrow:.52,axe:.52,orb:.52,tower:.55,watchbolt:.38,build:.25,dust:.48,storm:1.8,nova:.35,cleave:.35,soulstorm:.35,volley:.35,levelup:.45})[e.type]||.5,pan)
 }
 let f=game.teams[game.player]
 if(f&&f.flash>.11&&f.hp>0)cue('alarm',9)
}

// 16-bar orchestral D-minor / Dorian score with Menu, Battle, and Storm/Climax arrangements
const progA=[
 [50,57,62,65,69], // Dm
 [46,53,58,62,65], // Bb
 [48,55,60,64,67], // C
 [45,52,57,60,64], // Am
 [46,53,58,62,69], // Bbmaj7
 [43,50,55,58,62], // Gm
 [45,52,57,61,64], // A7
 [50,57,62,65,69]  // Dm
]
const progB=[
 [46,53,58,62,65], // Bb
 [48,55,60,64,67], // C
 [50,57,62,65,69], // Dm
 [50,57,62,67,69], // Dsus4
 [43,50,55,58,62], // Gm
 [46,53,58,62,65], // Bb
 [45,52,57,61,64], // A7
 [45,52,57,61,67]  // A7(b9/lead)
]
// Expressive melody phrases (MIDI note numbers, 0 = rest)
const melMenu=[
 74,0,76,77, 76,0,74,72, 74,0,69,0, 72,0,0,0,
 77,0,76,74, 72,0,70,69, 72,70,69,67, 69,0,0,0
]
const melBattleA=[
 74,0,74,77, 81,0,79,77, 76,0,72,74, 76,0,72,0,
 74,0,77,81, 82,0,81,79, 77,76,74,73, 74,0,0,0
]
const melBattleB=[
 82,0,81,79, 77,0,79,81, 86,0,84,81, 82,0,81,0,
 79,0,77,74, 77,0,79,81, 81,0,79,76, 73,0,76,0
]
function score(){
 if(!ac||!profile.music||profile.muted||document.hidden||ac.state!=='running')return
 let fight=game.state==='play'&&!paused&&!panel.open&&$('#lobby').hidden
 let pf=fight?game.teams[game.player]:null
 let intense=fight&&(game.t>=game.storm||(pf&&!pf.dead&&(pf.hp<pf.maxHp*.45||pf.alarm>=4)))
 let span=intense?.245:fight?.29:.42
 if(musicTone&&musicTone.frequency){
  musicTone.frequency.value=intense?5600:fight?4400:2900
 }
 if(nextNote<ac.currentTime)nextNote=ac.currentTime+.018
 while(nextNote<ac.currentTime+.14){
  let at=nextNote-ac.currentTime
  let k=beat%8
  let bar=Math.floor(beat/8)%16
  let sectionB=bar>=8
  let chord=(sectionB?progB:progA)[bar%8]
  let rootHz=midiHz(chord[0])

  // 1. Sustained warm string/cello pad on bar downbeat
  if(k===0){
   padVoice(rootHz*.5,span*8.2,fight?.13:.16,at)
   padVoice(midiHz(chord[1]),span*8.0,fight?.07:.09,at)
   padVoice(midiHz(chord[3]),span*7.8,fight?.055:.075,at)
  }

  // 2. Medieval lute / harp rhythmic ostinato
  let arpIdx=fight?[0,2,3,4,2,3,4,2][k]:[0,1,2,3,4,3,2,1][k]
  let arpHz=midiHz(chord[arpIdx])
  if(!fight){
   if(k!==7)lutePluck(arpHz,span*2.8,.095,at)
   if(k===2||k===5)lutePluck(midiHz(chord[4])*2,span*3.2,.038,at)
  }else{
   lutePluck(arpHz,span*1.9,intense?.105:.09,at)
   if(k===0||k===3||k===6)tone(rootHz*.5,span*2.2,.16,at,'triangle',rootHz*.5,true,520)
  }

  // 3. Lead melody (Flute in menus/quiet bars, Heroic Brass Horn + Flute in battle)
  let mStep=(bar*4+Math.floor(k/2))%32
  if(k%2===0){
   if(!fight){
    let m=melMenu[mStep]
    if(m)fluteNote(midiHz(m),span*3.6,.09,at)
   }else{
    let m=(sectionB?melBattleB:melBattleA)[mStep]
    if(m){
     let mHz=midiHz(m)
     if(sectionB||intense)hornNote(mHz*.5,span*2.8,intense?.11:.09,at)
     fluteNote(mHz,span*2.5,intense?.085:.075,at)
    }
   }
  }

  // 4. Percussion: Taiko war drums, Timpani, Marching Snare & Shaker
  if(fight){
   if(k===0){
    drum('taiko',at,intense?.28:.23)
    drum('timpani',at,intense?.16:.12,rootHz*.5)
   }else if(k===4){
    drum('snare',at,intense?.16:.12)
    drum('taiko',at,intense?.17:.12)
   }else if(k===2||k===6){
    drum('hat',at,intense?.12:.08)
    if(intense)drum('taiko',at,.13)
   }else if(intense&&(k===3||k===7)){
    drum('snare',at,.10)
   }else if(k===7&&bar%2===1){
    drum('snare',at,.09)
   }
  }else{
   // Soft heartbeat frame-drum pulse in menus
   if(k===0)drum('timpani',at,.065,rootHz*.5)
  }

  nextNote+=span;beat++
 }
}
function mute(){
 profile.muted=!profile.muted;unlock();levels();storeGame();soundIcon();cue('click')
}
function soundIcon(){
 let state=profile.muted?'Unmute':'Mute'
 $('#sound').title=state;$('#sound').setAttribute('aria-label',state)
 $('#sound path').setAttribute('d','M3 9h4l5-4v14l-5-4H3z'+(!profile.muted?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6'))
}
document.addEventListener('pointerdown',unlock,{passive:true})
document.addEventListener('keydown',unlock)
document.addEventListener('click',e=>{if(e.target.closest('button'))cue('click',.08)})
