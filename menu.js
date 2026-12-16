let page='home',chosen=profile.team,returnTo='home',savedNote=''
const crown='<svg class="crown" viewBox="0 0 32 22" aria-hidden="true"><path fill="#98531c" d="M1 4h5v3h4v3h2V5h2V1h4v4h2v5h2V7h4V4h5v6h-2v5h-2v7H5v-7H3v-5H1z"/><path fill="#ffb82c" d="M1 3h4v3h3v2h3v2h2V5h2V1h2v4h2v5h2V8h3V6h3V3h4v5h-2v5h-2v4H5v-4H3V8H1zM5 18h22v2H5z"/><path fill="#fff5a2" d="M1 3h4v3H1zM14 0h4v4h-4zM27 3h4v3h-4zM5 15h22v2H5z"/><path fill="#ca3b37" d="M15 9h2v1h1v2h-1v1h-2v-1h-1v-2h1z"/></svg>'
const perkNames=['War Chest','Royal Guard','Academy']
const perkDetail=['Start with 10 extra gold per rank.','Gain 5% troop health per rank.','Research 8% faster per rank.']
const biomeNames=['Verdant Valley','Greenhaven','Frostpass','Emberfall','Sunreach','Moonfen','Crownspire']
const diffNames=['Standard','Veteran','Brutal']
const btn=(a,t,c='',extra='')=>'<button data-act="'+a+'" class="'+c+'" '+extra+'>'+t+'</button>'
const dateLabel=s=>new Date(s.date).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const slotLabel=s=>(s.quest?provinces[s.quest.zone].name+' · ':'')+races[s.team][0]+' · '+timeStr(s.ticks/15)
function guide(){
 modal('How to Play','<p><strong>Ten minutes to win the crown.</strong> Hold the shrine for 1 point every 4 seconds. At 7:00 and 4:00 remaining, its owner gets 25 bonus points. Breach a stronghold for 35 points. It rebuilds with 40 gold and up to 25 seconds of protection.</p><p><strong>Final minute.</strong> Strongholds fall permanently and the shrine strikes rival bases. The last standing wins. At 0:00 the highest scoring survivor wins, with ties broken by health percentage, kills and shrine time. Research starts automatically after 8 idle seconds.</p><p> Armies start at <strong>35 max troops</strong> (expandable up to <strong>65</strong> with War Halls), moving, fighting, mining gold, and recruiting automatically on an expanded 2× battlefield.</p><p><strong>Faction Structures (You & AI):</strong> Every faction builds its own unique structures — Defense <strong>[Q]</strong> (35g, firing tower/spire/obelisk), Population <strong>[W]</strong> (30g, +15 max troops &amp; +10% recruit speed), and Resources <strong>[E]</strong> (40g, +10g every 4.5 s). Click a structure when short on gold to queue it automatically!</p><p><strong>Heroes & Powers:</strong> Each faction commands a Hero who levels up in combat (up to Lv. 10) and wields a unique Hero Power. Click your Hero button or press <strong>4 / H</strong> when charged.</p><p><strong>War Orders:</strong> Use the order buttons (<strong>Auto / Defend / Shrine / Raid</strong>), press <strong>5 / F</strong>, or click directly on the Shrine or an enemy stronghold on the map to command your army!</p><p><strong>1–3</strong> research · <strong>4</strong> hero power · <strong>Q/W/E</strong> build · <strong>5</strong> war order · <strong>Tab</strong> collapse HUD · <strong>L</strong> log · <strong>Space</strong> pause.</p>','Got it')
}
function home(){
 if(game.state==='play')takeSave()
 session=null;game=new War(-2);ending=false;paused=false;lastKey='';lastTimeline='';lastEvent=null;chosen=profile.team
 menu('home')
}
function backMenu(){
 if(page==='home')return
 if(page==='pause'){resume();return}
 if(page==='upgrades'){menu(returnTo);return}
 menu(game.state==='play'?'pause':'home')
}
function selectTeam(i){chosen=i;menu(page==='found'?'found':'setup')}
function resume(){
 $('#lobby').hidden=true;$('main').hidden=false
 paused=false;notice=0;$('#toast').hidden=true;last=performance.now();lastKey='';display();drawHUD();soundIcon()
}
function enter(g){
 game=g;makeLand(g.zone);time=g.t;rate=1;$('#speed').textContent='1×';buf=0;nextUI=0;lastEvent=g.events[0]||null;lastTimeline='';ending=false
 $('#details').hidden=true;takeSave();syncFieldSize();resume();cue('start')
 toast(g.tt?'Battle resumed':g.zone>=0?provinces[g.zone].rule:'Research (1–3) · Hero Power (4) · Build (Q/W/E) · War Orders (5 or click map)',g.zone>=0?4:2.8)
}
function loadSlot(index){
 let s=index===4?profile.realm?.active:profile.slots[index]
 if(!s)return
 if(s.quest&&!activeQuest(s.quest,profile.realm)){
  modal('Past campaign','<p>This battle belongs to an earlier chapter. Open Campaign to continue from your current map.</p>','Close')
  return
 }
 function go(){
  try{
   let g=replay(s)
   session={rules:s.rules,quest:s.quest??null,skirmish:s.skirmish??null,seed:s.seed,team:s.team,levels:s.levels.slice(),commands:s.commands.slice()}
   enter(g)
  }catch{modal('Cannot load battle','<p>This save does not match the game version.</p>','Close')}
 }
 let current=s.quest?profile.realm.active:profile.slots[0]
 if(index!==4&&index&&current&&current!==s)modal('Load battle?','<p>Loading this slot replaces your autosave. Your manual saves will stay intact.</p>','Load',go,true)
 else go()
}
function writeSlot(i){
 function save(){
  savedNote=takeSave(i)?'Battle saved in slot '+i+'.':'Saved in memory only. Export a backup before leaving.'
  cue('save');menu('saves')
 }
 if(profile.slots[i])modal('Replace slot '+i+'?','<p>This replaces the saved battle in this slot.</p>','Replace',save,true)
 else save()
}
function previewRace(i){
 let cv=document.createElement('canvas'),prior=ctx
 cv.width=128;cv.height=106;ctx=cv.getContext('2d')
 castle({s:i,x:64,y:76,hp:MAXHP,maxHp:MAXHP,flash:0},true)
 soldier({s:i,x:24,y:101,id:0,dir:1,guard:false,bow:false,hp:10,max:10})
 soldier({s:i,x:44,y:102,id:1,dir:1,guard:false,bow:true,hp:10,max:10})
 soldier({s:i,x:65,y:102,id:2,dir:1,guard:true,bow:false,hp:10,max:10})
 heroSprite({s:i,x:96,y:101,id:9,dir:-1,hero:true,level:1,hp:100,max:100,walk:false,swing:0,hit:0})
 ctx=prior;stone=0;return cv
}
function menu(next){
 if(next==='pause'&&game.state!=='play')return
 if(next==='pause'||next==='saves'&&game.state==='play')takeSave()
 page=next
 let lobby=$('#lobby'),front=$('#front'),inGame=game.state==='play'
 $('main').hidden=true;lobby.hidden=false;lobby.dataset.page=next
 if(next==='world')return world()
 let slot=inGame&&game.quest?profile.realm.active:profile.slots[0],content='',title='',buttons='',status='',wide=false
 if(next==='home'){
  let banner='<div class="topline"><span>'+crown+' '+crowns()+(crowns()===1?' crown':' crowns')+'</span>'+btn('mute',profile.muted?'Sound off':'Sound on','ghost')+'</div>'
  let logo='<div class="wordmark"><div class="insignia">'+crown+'</div><h1>Rival Realms</h1><div class="subtitle">The Shattered Crown</div></div>'
  content='<div class="stack">'+btn('campaign','Campaign'+(profile.realm?'<small>'+races[profile.realm.team][0]+' · '+profile.realm.held.length+'/6 islands</small>':''),'gold')+(slot?btn('continue','Resume Skirmish <small>'+slotLabel(slot)+'</small>'):'')+btn('setup','New Skirmish<small>10 min &nbsp;&middot;&nbsp; single battle</small>')+btn('upgrades','Upgrades')+btn('saves','Saved Games')+btn('settings','Settings')+'</div>'
  front.innerHTML=banner+'<div class="landing">'+logo+content+btn('guide','How to Play','textbtn')+'</div><div class="record">'+profile.wins+' wins &nbsp; · &nbsp; '+profile.played+' battles</div>'
  return
 }
 if(next==='pause'){
  title='Battle Menu'
  status=slot?slotLabel(slot)+' · '+(persistent?'Autosaved':'Session only'):'Battle paused'
  content='<div class="stack">'+btn('resume','Resume','gold')+btn('saves','Save & Load')+btn('settings','Settings')+btn('guide','How to Play')+btn('leave',persistent?'Save & Main Menu':'Main Menu')+'</div>'
 }else if(next==='setup'||next==='found'){
  title=next==='found'?'The Shattered Crown':'Choose Your Faction';wide=true
  status=next==='found'?'Six islands. Ten minutes per battle. Victory grants a lasting bonus.':'10 minutes to win. Score by holding the shrine and breaching enemy castles. Survive the final siege.'
  content='<div class="factions">'+races.map(([name,trait,color],i)=>{
   let caps=raceCapstones[i].map(c=>c[0]).join(' · ')
   let fu=factionUnits[i],fs=factionStructures[i]
   let roster=fu.melee+' · '+fu.ranged+' · '+fu.guard
   let blds=fs.map(x=>x.name).join(' · ')
   return btn('pick'+i,'<b>'+name+'</b><span>'+trait+'</span><em>Units: '+roster+'</em><em>Buildings: '+blds+'</em>','race','aria-pressed="'+(i===chosen)+'" style="--hue:'+color+'"')
  }).join('')+'</div>'
  if(next==='setup'){
   let bPills=biomeNames.map((bName,idx)=>btn('biome'+(idx-1),bName,'','aria-pressed="'+(profile.skirmishBiome===idx-1)+'"')).join('')
   let dPills=diffNames.map((dName,idx)=>btn('diff'+idx,dName,'','aria-pressed="'+(profile.skirmishDiff===idx)+'"')).join('')
   content+='<div class="skirmishOpts"><div><label>Battlefield Biome</label><div class="pillRow">'+bPills+'</div></div><div><label>AI Difficulty</label><div class="pillRow">'+dPills+'</div></div></div>'
  }
  content+='<div class="loadout">'+profile.levels.map((n,i)=>perkNames[i]+' '+n+'/3').join(' &nbsp; · &nbsp; ')+ '</div>'
  buttons=btn('upgrades','Upgrades')+(next==='found'?btn('founding','Open Map','gold'):btn('begin','Start Battle','gold'))
 }else if(next==='upgrades'){
  title='Upgrades';status=crown+' '+crowns()+(crowns()===1?' crown available':' crowns available')
  content='<div class="perks">'+perkNames.map((name,i)=>{
   let n=profile.levels[i]
   return '<div class="perk" id="perk'+i+'"><div><b>'+name+' · '+n+'/3</b><span>'+perkDetail[i]+'</span></div><div class="buy">'+btn('minus'+i,'−','',(!n?'disabled ':'')+'aria-label="Refund '+name+'"')+btn('plus'+i,n===3?'Max':'+ '+(n+1)+' '+crown,'',((n===3||crowns()<n+1)?'disabled ':'')+'aria-label="Upgrade '+name+'"')+'</div></div>'
  }).join('')+'</div><p class="note">Ranks apply to new battles. Refund a rank for its full cost. Earn one crown per completed battle and one more for a win.</p>'
  buttons=btn(returnTo!=='home'?'back':'setup',returnTo!=='home'?'Done':'New Battle','gold')
 }else if(next==='saves'){
  title='Saved Games';status=savedNote||'Autosaves every 10 seconds of battle time.'
  savedNote=''
  content='<div class="slots">'+profile.slots.map((s,i)=>'<div class="slot"><div><b>'+(i?'Slot '+i:'Skirmish autosave')+'</b><span>'+(s?slotLabel(s)+' · '+dateLabel(s):'Empty')+'</span></div><div class="buy">'+(i&&inGame?btn('save'+i,'Save'):'')+(s?btn('load'+i,'Load'):'')+'</div></div>').join('')+'</div>'
  if(profile.realm?.active)content+='<div class="slot"><div><b>Campaign autosave</b><span>'+slotLabel(profile.realm.active)+'</span></div>'+btn('voyage','Load')+'</div>'
  content+='<p class="note">Saves stay in this browser. Export a backup to move your battles and upgrades to another device.</p>'
  if(!inGame)content+='<p class="note">Open the menu during battle to save to a slot.</p>'
  buttons=btn('export','Export Backup')+(!inGame?btn('import','Import Backup'):'')
 }else if(next==='settings'){
  title='Settings';status='Music and sound effects'
  content='<div class="sliders">'+[['music','Music'],['sfx','Effects']].map(([key,text])=>'<label>'+text+' <output id="'+key+'Num">'+profile[key]+'%</output><input type="range" min="0" max="100" step="1" value="'+profile[key]+'" data-volume="'+key+'"></label>').join('')+'</div>'
  content+=btn('mute',profile.muted?'Unmute All':'Mute All')+' '+btn('test','Test Sound')
  if(unavailable)content+='<p>Audio is unavailable in this browser.</p>'
  buttons=btn('back','Done','gold')
 }
 front.innerHTML='<div class="window'+(wide?' wide':'')+'"><h2>'+title+'</h2><p class="note">'+status+'</p>'+content+(!persistent?'<p class="warning">Browser storage unavailable. Export your progress before closing.</p>':'')+(next==='pause'?'':'<div class="actions">'+btn('back','Back','ghost')+buttons+'</div>')+'</div>'
 if(page==='setup'||page==='found')for(let i=0;i<4;i++)front.querySelector('[data-act="pick'+i+'"]').prepend(previewRace(i))
 if(page==='upgrades')for(let i=0;i<3;i++)$('#perk'+i).prepend(icon(['gold','shield','flag'][i],chosen))
 front.scrollTop=0
}
$('#front').addEventListener('click',e=>{
 let button=e.target.closest('button[data-act]')
 if(!button||button.disabled||panel.open)return
 let act=button.dataset.act,i=Number(act.at(-1))
 if(['campaign','founding','renew','ledger','nextzone','march','voyage','abandon'].includes(act)||act.startsWith('zone')||act.startsWith('pact'))return handleWorld(act,i)
 if(act==='guide')return guide()
 if(act==='back')return backMenu()
 if(act==='resume')return resume()
 if(act==='leave')return home()
 if(act==='continue')return loadSlot(0)
 if(act==='mute'){mute();return menu(page)}
 if(act==='test'){profile.muted=false;unlock();levels();storeGame();cue('research');return menu(page)}
 if(act==='export')return downloadProfile()
 if(act==='import')return $('#importSave').click()
 if(act.startsWith('biome')){profile.skirmishBiome=Number(act.slice(5));storeGame();return menu('setup')}
 if(act.startsWith('diff')){profile.skirmishDiff=i;storeGame();return menu('setup')}
 if(act==='begin'){
  const go=()=>enter(startSession(chosen,null,{zone:profile.skirmishBiome,diff:profile.skirmishDiff}))
  if(profile.slots[0])modal('Start a new battle?','<p>Your skirmish autosave will be replaced. Manual slots and upgrades will stay intact.</p>','Start',go,true)
  else go()
  return
 }
 if(act.startsWith('pick'))return selectTeam(i)
 if(/^save[1-3]$/.test(act))return writeSlot(i)
 if(/^load[0-3]$/.test(act))return loadSlot(i)
 if(act.startsWith('minus')||act.startsWith('plus')){
  let n=profile.levels[i]
  if(act.startsWith('minus')&&n>0)profile.levels[i]--
  if(act.startsWith('plus')&&n<3&&crowns()>=n+1){profile.levels[i]++;cue('save')}
  storeGame();return menu('upgrades')
 }
 if(act==='upgrades')returnTo=page
 menu(act)
})
$('#front').addEventListener('input',e=>{
 let key=e.target.dataset.volume
 if(key!=='music'&&key!=='sfx')return
 profile[key]=Number(e.target.value);$('#'+key+'Num').textContent=profile[key]+'%';levels();storeGame()
})
$('#front').addEventListener('change',e=>{if(e.target.dataset.volume==='sfx')cue('save')})
$('#importSave').onchange=async e=>{
 let file=e.target.files[0];e.target.value=''
 if(!file)return
 try{
  if(file.size>3000000)throw Error()
  let p=cleanProfile(JSON.parse(await file.text()))
  if(game.state==='play'||panel.open)return
  modal('Restore backup?','<p>Importing will replace your local saves, upgrades and settings with this backup.</p>','Restore',()=>{
   profile=p;chosen=p.team;storeGame();levels();soundIcon();savedNote='Backup restored.';menu('saves')
  },true)
 }catch{modal('Invalid backup','<p>Choose a valid Rival Realms backup file.</p>','Close')}
}
boot()
