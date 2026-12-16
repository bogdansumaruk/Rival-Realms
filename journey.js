let destination=0,partner=-1
function openWorld(){
 let r=profile.realm
 if(!r)return menu('found')
 destination=r.active?.quest.zone??firstOpen(r.held)
 if(destination<0)destination=5
 partner=r.active?.quest.ally??-1
 menu('world')
}
function createRun(){
 profile.realm=newRealm(chosen);profile.team=chosen;storeGame();openWorld()
}
function journeyGuide(){
 let r=profile.realm
 let rivals=r.growth.map(([a,d,e],i)=>i===r.team?'':'<p><strong style="color:'+races[i][2]+'">'+races[i][0]+'</strong> · +'+(a*4)+'% damage · +'+(d*4)+'% health · +'+(e*5)+' gold</p>').join('')
 modal('Campaign ledger','<p>Capture all six islands with one faction. Each victory grants a lasting bonus for this campaign. Defeats leave your islands intact and add 10 gold to the next attempt here, up to 30.</p><p><strong>Your territory bonuses</strong><br>'+(r.held.map(i=>provinces[i].prize).join(' · ')||'None yet')+'</p><p>Each victory also strengthens your rivals. Their first research in that battle determines whether they gain damage, health or gold.</p>'+rivals+'<p>Before a battle you can agree to one truce. Neither army can attack the other for 60 seconds. If the two allies are the last remaining factions, the truce ends immediately.</p>','Close')
}
function world(){
 let r=profile.realm
 if(!r)return menu('home')
 let i=destination,p=provinces[i],held=r.held.includes(i),open=routeOpen(i,r.held),complete=r.held.length===6
 let pending=r.active,continuing=pending?.quest.zone===i,aid=Math.min(3,r.losses[i])
 let title=complete?'The Crown Restored':'The Shattered Crown'
 let pins=provinces.map((m,j)=>{
  let state=r.held.includes(j)?'taken':routeOpen(j,r.held)?'ready':'locked'
  let type={taken:'Captured',ready:'Available',locked:'Locked'}[state]
  return btn('zone'+j,'<span>'+(state==='taken'?'✓ ':'')+m.name+'</span>','pin '+state,'style="left:'+m.x+'%;top:'+m.y+'%" aria-label="'+m.name+', '+type+'" aria-pressed="'+(j===i)+'"')
 }).join('')
 let allies=races.map(([name,trait,color],k)=>k===r.team?'':btn('pact'+k,name,'ally','aria-pressed="'+(partner===k)+'" style="--ink2:'+color+'"')).join('')
 let desc='<div class="eyebrow">'+(complete?'Campaign complete':held?'Captured':open?'Available':'Locked')+'</div><h3 style="color:'+p.hue+'">'+p.name+'</h3>'
 if(complete){
  desc+='<p>You united all six islands under the banner of the '+races[r.team][0]+'.</p><p>'+r.losses.reduce((a,b)=>a+b,6)+' battles fought · 6 victories</p>'+btn('renew','New Campaign','gold')
 }else{
  desc+='<p>'+p.rule+'</p><div class="bonus">'+(held?'Claimed':'Reward')+' · '+p.prize+'</div>'
  if(held)desc+='<p>This island supports your next battle.</p>'+btn('nextzone','Find next island','gold')
  else if(!open)desc+='<p>Capture '+p.need.filter(n=>!r.held.includes(n)).map(n=>provinces[n].name).join(' and ')+' to unlock.</p>'+btn('nextzone','Find next island','gold')
  else if(continuing){
   desc+='<p>Battle in progress · '+timeStr(pending.ticks/15)+'</p>'+btn('voyage','Continue Battle','gold')+btn('abandon','Abandon Battle','textbtn')
  }else{
   desc+='<h4>Opening truce · 60 s</h4><div class="pacts">'+btn('pact4','None','ally','aria-pressed="'+(partner<0)+'"')+allies+'</div>'
   desc+='<p class="tiny">'+(partner<0?'All factions start as rivals.':'Neither side attacks the other until the truce ends or only you two remain.')+'</p>'
   if(aid)desc+='<p class="grant">Reinforcements · +'+aid*10+' starting gold</p>'
   desc+=btn('march','Start Battle','gold')
  }
 }
 if(pending&&!continuing)desc+=btn('voyage','Resume '+provinces[pending.quest.zone].name,'textbtn')
 let front=$('#front')
 front.innerHTML='<div class="window atlas"><div class="maphead"><div><h2>'+title+'</h2><p style="color:'+races[r.team][2]+'">'+races[r.team][0]+' · '+r.held.length+' / 6 islands</p></div>'+btn('ledger','Campaign Ledger')+'</div><div class="splitmap"><div class="ocean"><canvas id="islands" aria-label="Map of six islands"></canvas>'+pins+'</div><section class="brief">'+desc+'</section></div><div class="mapfoot">'+btn('back','Main Menu','ghost')+btn('upgrades','Upgrades · '+crowns()+' '+crown)+(complete?'':btn('renew','Restart Campaign','ghost'))+'</div>'+(!persistent?'<p class="warning">Storage unavailable. Export a backup before leaving.</p>':'')+'</div>'
 drawRegionMap($('#islands'),r)
}
function handleWorld(act,i){
 let r=profile.realm
 if(act==='campaign')return openWorld()
 if(act==='founding')return createRun()
 if(!r)return
 if(act==='ledger')return journeyGuide()
 if(act==='renew')return modal('Start a new campaign?','<p>This replaces your island map and campaign autosave after you choose a new faction. You keep your crowns, upgrades and skirmish saves.</p>','Choose Faction',()=>menu('found'),true)
 if(act==='nextzone'||act.startsWith('zone')){
  destination=act==='nextzone'?firstOpen(r.held):i
  partner=-1;world();return
 }
 if(act.startsWith('pact')){partner=i===4?-1:i;world();return}
 if(act==='voyage')return loadSlot(4)
 if(act==='abandon')return modal('Abandon battle?','<p>Clear this campaign autosave and return to the map. You keep every captured island.</p>','Abandon',()=>{r.active=null;storeGame();openWorld()},true)
 if(act==='march'){
  let run=()=>{
   let quest={...realmCore(r),zone:destination,ally:partner,aid:Math.min(3,r.losses[destination])}
   enter(startSession(r.team,quest))
  }
  if(r.active)modal('Switch islands?','<p>Starting a battle here replaces your campaign autosave on '+provinces[r.active.quest.zone].name+'. Your skirmish stays saved separately.</p>','Start Battle',run,true)
  else run()
 }
}
function regionStatus(){
 let el=$('#region');el.hidden=game.state!=='play'
 if(game.state!=='play')return
 let words=[]
 if(game.quest){
  let n=game.zone,ally=game.pact,owner=game.owner
  words.push(provinces[n].name)
  if(ally>=0)words.push('Truce · '+races[ally][0]+' '+Math.ceil((900-game.tt)/15)+'s')
  else words.push('Shrine · '+(owner===-1?'Neutral':races[owner][0]))
  if(n===2)words.push('Eruption '+Math.ceil((300-game.tt%300)/15)+'s')
  words.push(game.t<game.storm?'Storm '+timeStr(game.storm-game.t):'Storm active')
 }else{
  if(game.zone>=0)words.push(provinces[game.zone].name)
  words.push('Shrine · '+(game.owner===-1?'Neutral':races[game.owner][0]))
  words.push(game.t<game.storm?'Storm '+timeStr(game.storm-game.t):'Storm active')
 }
 if(!game.classic){
  const next=game.t<180?180:game.t<360?360:FINAL
  words.pop()
  words.push(next<FINAL?'Tribute +25 in '+timeStr(Math.ceil(next-game.t)):game.t<FINAL?'Final siege in '+timeStr(Math.ceil(FINAL-game.t)):'Final siege')
  if(game.zone===5&&game.t>=510&&game.t<540)words.push('Storm active')
 }
 el.textContent=words.join('  /  ');el.title=game.zone>=0?provinces[game.zone].rule:'Hold the central shrine for extra gold and storm strikes.'
}
