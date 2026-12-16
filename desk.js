const $=q=>document.querySelector(q), panel=$('#panel'),names=['Offense','Defense','Economy']
let game=new War(-2),rate=1,paused=false,time=0,last=0,buf=0,notice=0,ending=false
const timeStr=t=>[Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':')
function icon(kind,s=0){
 let cv=document.createElement('canvas'),prior=ctx;cv.width=cv.height=36;ctx=cv.getContext('2d')
 let p=teams[s],o='#12152a',gold='#fdba38',sun='#fff69f',steel='#b1c6de',ice='#f8ffff'
 function coin(x,y,w){
  oval(o,x,y,w+1,w+1);oval('#ad571d',x,y,w,w);oval('#ffe54f',x,y-1,w,w-1);oval('#d58116',x,y-1,w-2,w-3);oval('#ffc629',x,y,w-3,w-3);box(sun,x-2,y-w,5);box(sun,x-1,y-3,2,6)
 }
 if(kind==='hero'){
  oval(o,18,18,15,15);oval(p[0],18,18,13,13);oval(p[2],18,17,11,11)
  if(s===0){
   box('#e4ecfa',12,13,12,10);box('#ffffff',13,13,8,8);box(o,16,17,6,3);box('#ffca3a',11,9,14,4);box('#fff8a6',14,7,8,3)
  }else if(s===1){
   box('#6ea342',12,13,12,10);box('#97c956',13,13,9,8);box('#ff4f3b',14,16,8,2);box('#f5ebd0',9,8,4,7);box('#f5ebd0',23,8,4,7)
  }else if(s===2){
   box('#1c6b45',11,11,14,13);box('#4ae084',12,10,12,4);box('#ffd4a3',14,15,8,7);box(o,16,17,2,2);box(o,20,17,2,2)
  }else{
   box('#f2e8d5',12,12,12,11);box('#321347',14,15,3,3);box('#321347',20,15,3,3);box('#ffcf4a',11,9,14,3);box('#e378ff',16,7,4,3)
  }
 }else if(kind==='crest'||kind==='shield'){
  for(let i=0;i<30;i++){
   let w=i<4?5+i*3:i<16?14:round(14*Math.sqrt(1-((i-15)/15)**1.35))
   box(o,17-w,3+i,w*2+3,2)
  }
  for(let i=0;i<28;i++){
   let w=i<3?4+i*3:i<15?12:round(12*Math.sqrt(1-((i-14)/14)**1.28))
   box(kind==='shield'?steel:gold,18-w,4+i,2*w+1)
   box(kind==='shield'?ice:sun,18-w,4+i,w)
   if(i>=2&&i<25){let a=w-3;box(p[0],18-a,4+i,2*a+1);box(p[1],19-a,4+i,2*a-1);box(p[2],19-a,4+i,a);box(p[3],19-a,4+i,2)}
  }
  if(kind==='crest'&&s===0){
   box('#fdedbd',12,16,13,6);box('#fdedbd',16,13,5,8)
   for(let a of [12,16,19,23])box('#fdedbd',a,13,2,4)
   box(p[0],17,19,3,3);box('#fdedbd',16,10,5,2)
  }else if(kind==='crest'&&s===1){
   line(ice,11,12,16,24,3);line(ice,24,12,19,24,3);box(gold,16,16,5,5)
  }else if(kind==='crest'&&s===2){
   line(ice,17,13,17,26,2);line(sun,12,14,17,20,2);line(sun,22,14,17,20,2);box(sun,16,10,4,5)
  }else if(kind==='crest'&&s===3){
   oval(ice,18,16,6,6);box(ice,15,20,7,5);box(p[0],14,15,3,4);box(p[0],20,15,3,4);box(p[0],18,22,1,3)
  }else{
   box('#f6f7ed',17,12,3,12);box('#f6f7ed',13,15,11,3);cross(7,9,ice,3);cross(29,21,ice,2)
  }
 }else if(kind==='blade'){
  line(o,4,27,24,7,6);line(o,9,25,24,10,5)
  for(let j=0;j<10;j++)box(o,23,2+j,11-Math.floor(j*.25))
  line('#774336',5,28,12,21,4);line('#ba6d37',6,28,12,22,2)
  line('#7d9bbf',12,20,26,6,5);line(ice,12,20,26,6,3);line(steel,14,21,28,7,2)
  for(let j=0;j<6;j++){box(ice,29-j,4+j,3+j);box(steel,31-j,4+j,1+j)}
  line(o,6,16,18,28,5);line(gold,7,17,19,29,3);line(sun,7,17,19,29)
  box(o,2,27,8,7);box(gold,3,28,5,5);box(sun,3,28,3,2);box(o,11,21,6,6);box('#ff673b',12,22,4,4);box('#ffdb70',12,22,2,2)
  cross(22,9,ice,3);cross(29,17,sun,2)
 }else if(kind==='gold'){
  for(let [x,y,n] of [[21,24,5],[9,28,3]]){
   for(let j=0;j<n;j++){
    let b=y-j*4
    oval(o,x,b+2,9,4);oval('#b56513',x,b+1,8,3);box(gold,x-5,b,3,4);box(gold,x+3,b,2,4);oval('#ffde33',x,b-1,8,2);box(sun,x-5,b-3,9)
   }
  }
  coin(25,24,8);cross(12,6,sun,3);cross(30,11,ice,2)
 }else if(kind==='heart'){
  for(let i=0;i<2;i++){oval(o,11+i*14,13,10,10);oval('#f6555a',11+i*14,13,8,8)}
  for(let i=0;i<17;i++){box(o,1+i,15+i,34-2*i,2);if(i<15)box(i>10?'#cc344e':'#f6555a',3+i,15+i,30-2*i)}
  box('#ffcead',6,9,7,4)
 }else if(kind==='bow'||kind==='pick'){
  if(kind==='pick'){line(o,4,27,22,9,6);line('#c9843b',5,28,23,10,3);line(o,12,5,26,19,6);line(steel,13,6,27,20,4);line(ice,13,6,27,20)}
  else{line('#ebd395',4,7,28,30);for(let i=0;i<26;i++){let x=3+round(25*sin(i/16)),y=5+round(25*(1-Math.cos(i/16)));box(o,x,y,6,6);box(gold,x+1,y+1,4,4)}
   line('#fcdd91',6,28,29,5,2);box(ice,26,4,6,5)}
 }else if(kind==='flag'){local(9,4,1,1.35);box('#864d26',-1,0,2,23);pennant(0,0,s);back()}
 else if(kind==='castle'){masonry(5,14,26,17);roof(18,15,15,12,p);windowSlit(18,20)}
 else if(kind==='watchtower'){
  stone=s
  if(s===1){masonry(10,16,16,16);box('#5c3220',8,13,20,4);for(let x of [10,18,26])line('#f5e7c4',x,13,x,8,2);oval('#ff7b24',18,11,4,3);box('#ffef88',17,9,2,2)}
  else if(s===2){masonry(13,15,10,17);line('#ffd65e',12,14,9,7,2);line('#ffd65e',24,14,27,7,2);oval('#7ef5b5',18,9,4,5);box('#ffffff',17,7,2,3)}
  else if(s===3){masonry(12,14,12,18);line('#ebe1cc',11,22,7,20,2);line('#ebe1cc',25,22,29,20,2);oval('#9c38e8',18,9,5,5);oval('#f5baff',18,9,3,3)}
  else{masonry(11,15,14,17);masonry(9,12,18,5);roof(18,12,11,10,p);windowSlit(18,18)}
  stone=0
 }else if(kind==='hall'){
  stone=s
  if(s===1){oval(o,18,25,13,9);oval(p[0],18,25,12,8);oval(p[2],18,24,9,6);line('#f5e7c4',8,30,14,12,3);line('#f5e7c4',28,30,22,12,3);box(o,15,24,6,7);box('#ff7b24',16,26,4,4)}
  else if(s===2){box('#eef5e4',9,20,3,11);box('#eef5e4',24,20,3,11);box('#7ef5b5',15,22,6,9);roof(18,20,15,11,p);oval('#ffd65e',18,8,3,3)}
  else if(s===3){masonry(7,17,22,14);oval('#3d3059',18,17,11,6);line('#c5bcd6',18,11,18,5,2);oval('#b347ff',18,25,4,6);box('#efe7ce',15,18,6,3)}
  else{masonry(6,17,24,14);box('#472b1c',6,17,2,14);box('#472b1c',28,17,2,14);roof(18,17,15,11,p);box(o,15,23,6,8);box('#ffbe4a',16,24,4,6)}
  stone=0
 }else if(kind==='mill'){
  stone=s
  if(s===1){masonry(7,17,22,14);masonry(21,8,6,10);oval('#ff6a18',14,25,5,5);box('#ffef88',12,24,4,4);box(gold,22,26,6,4)}
  else if(s===2){oval(o,18,23,12,7);oval('#eef5e4',18,22,11,6);oval('#36cfbb',18,22,8,4);line('#dce4cf',9,21,13,9,2);line('#dce4cf',27,21,23,9,2);oval(gold,18,9,4,4)}
  else if(s===3){masonry(7,25,22,6);line('#ebe1cc',9,25,7,11,2);line('#ebe1cc',27,25,29,11,2);oval('#8f2be2',18,16,6,6);oval('#ffea85',18,16,3,3)}
  else{masonry(10,15,16,16);roof(18,15,11,9,p);line('#4a2d1e',8,8,28,24,3);line('#4a2d1e',28,8,8,24,3);line('#f5e5ba',10,10,26,22,2);line('#f5e5ba',26,10,10,22,2);oval(gold,18,16,3,3)}
  stone=0
 }
 else{local(17,26,1,1.55);box(o,-9,-11,19,15);box(o,-5,-14,11,4);box(steel,-8,-10,17,13);box(ice,-6,-12,12,6);box(o,-6,-5,13,3);box('#4c5671',-4,-2,9,5);box(steel,-1,-6,3,10);box(gold,-1,-14,3,6);back()}
 ctx=prior;return cv
}
const hud=races.map(([name,trait,color],i)=>{
 let el=$('#f'+i);el.style.setProperty('--a',color)
 el.innerHTML='<div class="faction">'+name+' <span class="badge"></span><span class="pts"></span><span class="hp"></span></div><div class="life"><div></div></div><div class="order"></div><div class="research"></div><div class="heroLine"></div>'
 el.querySelector('.faction').prepend(icon('crest',i))
 return {el,pts:el.querySelector('.pts'),badge:el.querySelector('.badge'),hp:el.querySelector('.hp'),bar:el.querySelector('.life div'),order:el.querySelector('.order'),research:el.querySelector('.research'),hero:el.querySelector('.heroLine')}
})
let lastKey='',lastTimeline='',lastEvent=null,cardRefs=[],nextUI=0
function toast(msg,d=2.7){$('#toast').textContent=msg;$('#toast').hidden=false;notice=d}
function drawHUD(){
 for(let f of game.teams){
  let h=hud[f.s],mhp=f.maxHp||MAXHP,pct=Math.ceil(f.hp/mhp*100)
  h.pts.textContent=game.classic?'':f.points+' pt'+(f.points===1?'':'s')
  h.el.classList.toggle('warded',f.ward>game.tt)
  h.badge.hidden=game.state==='start';h.badge.textContent=f.s===game.player?'YOU':game.pact===f.s?'ALLY':'AI'
  h.el.classList.toggle('dead',!!f.dead);h.hp.textContent=f.ward>game.tt?Math.ceil((f.ward-game.tt)/15)+'s':pct+'%';h.bar.style.width=pct+'%'
  h.order.textContent=f.ward>game.tt?'Shielded after breach':f.dead?'Stronghold fallen':game.state==='start'?['Northwest','Northeast','Southwest','Southeast'][f.s]:f.action
  let k=f.tech,prog=k<0?'':techInfo(f.s,k,f.lv[k])[0]+' · '+Math.ceil((game.durations[f.lv[k]]-f.progress[k])/game.researchSpeed(f))+' s'
  h.research.textContent=f.dead?'Eliminated':game.state==='start'?'7 troops  ·  2 miners':prog||(f.history.length===18?'Fully upgraded':'Choose research')
  let spec=heroSpecs[f.s]
  if(f.dead)h.hero.textContent=''
  else if(f.hero)h.hero.textContent='★ '+spec.name+' Lv.'+f.hero.level+' ('+Math.ceil(f.hero.hp)+'/'+f.hero.max+' HP)'
  else h.hero.textContent='★ '+spec.name+' reviving in '+Math.ceil(f.heroRevive)+' s'
  let sc=game.countStruct(f.s,0)+'T '+game.countStruct(f.s,1)+'H '+game.countStruct(f.s,2)+'M'
  h.el.title=f.army.length+'/'+game.popCap(f)+' troops · '+Math.floor(f.gold)+' gold · '+sc+' · '+(f.history.join(', ')||'No upgrades')
 }
 $('#clock').textContent=timeStr(game.classic?game.t:Math.max(0,Math.ceil(LIMIT-game.t)))
 $('#clock').title=game.classic?'Elapsed':'Time remaining'
 $('#clock').classList.toggle('final',!game.classic&&game.t>=FINAL)
 regionStatus()
 let f=game.teams[game.player]
 if(f){
  let guards=0,bows=0,swords=0
  for(let u of f.army)if(!u.hero){if(u.guard)guards++;else if(u.bow)bows++;else swords++}
  let fu=factionUnits[f.s]
  $('#count').textContent=Math.floor(f.gold)+'g · '+f.army.length+'/'+game.popCap(f)+' ('+swords+'⚔ '+bows+'🏹 '+guards+'🛡)'
  $('#funds').title=swords+' '+fu.melee+' · '+bows+' '+fu.ranged+' · '+guards+' '+fu.guard
  if(f.tech!==-1&&cardRefs[f.tech]&&!f.dead&&game.state==='play'){
   let k=f.tech,n=f.lv[k]
   cardRefs[k].querySelector('.progress').style.width=f.progress[k]/game.durations[n]*100+'%'
   cardRefs[k].querySelector('small').textContent='Active · '+Math.ceil((game.durations[n]-f.progress[k])/game.researchSpeed(f))+' s'
  }
  updateHeroBtn(f)
  updateBuildBar(f)
  updateOrdersBar(f)
 }
 if(!$('#details').hidden)chronicle()
}
function updateHeroBtn(f){
 let bar=$('#heroBar')
 if(!f||f.dead||game.state!=='play'){bar.replaceChildren();return}
 let btn=bar.querySelector('.heroBtn')
 if(!btn||bar.dataset.s!==String(game.player)){
  bar.dataset.s=String(game.player)
  btn=document.createElement('button')
  btn.className='heroBtn'
  btn.append(icon('hero',game.player))
  btn.insertAdjacentHTML('beforeend','<span class="hMeta"><b></b><small></small></span><span class="hCharge"></span>')
  btn.onclick=()=>choose(3)
  bar.replaceChildren(btn)
 }
 let spec=heroSpecs[f.s],h=f.hero
 let titleEl=btn.querySelector('b'),subEl=btn.querySelector('small'),chargeEl=btn.querySelector('.hCharge')
 if(!h){
  btn.disabled=true;btn.classList.remove('ready')
  titleEl.textContent=spec.name+' · Fallen'
  subEl.textContent='Reviving in '+Math.ceil(f.heroRevive)+' s'
  chargeEl.style.width='0%'
 }else{
  let ready=h.powerCd<=0
  btn.disabled=!ready
  btn.classList.toggle('ready',ready)
  let maxCd=heroMaxCd(f.s,h.level)
  let pct=ready?100:Math.max(0,Math.min(100,(1-h.powerCd/maxCd)*100))
  titleEl.textContent=spec.name+' · Lv.'+h.level+' ('+h.xp+'/'+heroXpNeed(h.level)+' XP)'
  subEl.textContent=ready?'[4] '+spec.power+' READY!':'[4] '+spec.power+' · '+Math.ceil(h.powerCd)+' s'
  chargeEl.style.width=pct+'%'
  btn.title=spec.name+' ('+spec.title+') — '+spec.power+': '+spec.desc
 }
}
function updateBuildBar(f){
 let bar=$('#buildBar')
 if(!f||f.dead||game.state!=='play'){bar.replaceChildren();return}
 if(bar.children.length!==3||bar.dataset.s!==String(game.player)){
  bar.dataset.s=String(game.player)
  bar.replaceChildren()
  for(let i=0;i<3;i++){
   let sp=structInfo(game.player,i)
   let b=document.createElement('button')
   b.className='bldBtn'
   b.append(icon(sp.key,game.player))
   b.insertAdjacentHTML('beforeend','<span class="bMeta"><b></b><small></small></span><span class="bCharge"></span>')
   b.title=sp.name+' ('+sp.role+', '+sp.cost+'g) — '+sp.desc+' Hotkey: '+sp.keyHint
   b.onclick=()=>choose(30+i)
   bar.append(b)
  }
 }
 for(let i=0;i<3;i++){
  let sp=structInfo(f.s,i),b=bar.children[i],cnt=game.countStruct(f.s,i),full=cnt>=sp.max
  let saving=f.buildGoal===i,canNow=!full&&f.gold>=sp.cost
  b.disabled=full
  b.classList.toggle('maxed',full)
  b.classList.toggle('ready',canNow)
  b.classList.toggle('saving',saving)
  b.querySelector('b').textContent=sp.short+' '+cnt+'/'+sp.max
  let sub=full?'Max built':saving?'Saving '+Math.floor(f.gold)+'/'+sp.cost+'g':'['+sp.keyHint+'] '+sp.cost+'g'
  b.querySelector('small').textContent=sub
  let pct=full?100:Math.max(0,Math.min(100,(f.gold/sp.cost)*100))
  b.querySelector('.bCharge').style.width=(saving||canNow)?pct+'%':'0%'
 }
}
function updateOrdersBar(f){
 let bar=$('#ordersBar')
 if(!f||f.dead||game.state!=='play'){bar.replaceChildren();return}
 if(!bar.children.length){
  for(let i=0;i<4;i++){
   let b=document.createElement('button')
   b.className='ordBtn'
   b.textContent=stanceNames[i]
   b.title='War Order: '+stanceNames[i]+' (Hotkey 5 to cycle, or click Shrine / enemy base on map)'
   b.onclick=()=>choose(10+i)
   bar.append(b)
  }
 }
 for(let i=0;i<4;i++){
  bar.children[i].setAttribute('aria-pressed',String((f.stance||0)===i))
 }
}
function chronicle(){
 let key=game.t|0
 if(lastTimeline===key)return
 lastTimeline=key
 let txt=(game.classic?'':'<section><strong>Race for the crown</strong><p>+1 point every 4s of shrine control. +25 at 3:00 and 6:00 elapsed. +35 per breach. Only surviving factions can win.</p></section>')+'<section>Shrine · <strong>'+(game.owner<0?'Neutral':races[game.owner][0])+'</strong>'+(game.candidate<0?'':'<p>Capturing · '+races[game.candidate][0]+'</p>')+'</section>'
 for(let f of game.teams){
  let hTxt=f.hero?(heroSpecs[f.s].name+' Lv.'+f.hero.level):(heroSpecs[f.s].name+' reviving')
  let stTxt=game.countStruct(f.s,0)+' '+structInfo(f.s,0).short+' · '+game.countStruct(f.s,1)+' '+structInfo(f.s,1).short+' · '+game.countStruct(f.s,2)+' '+structInfo(f.s,2).short
  txt+='<section><strong style="color:'+races[f.s][2]+'">'+races[f.s][0]+(f.s===game.player?' · You':'')+'</strong> · '+(game.classic?'':f.points+' pts / '+f.breaches+' breaches / '+timeStr(f.heldTicks/15)+' shrine<p></p>')+(f.dead?'Stronghold fallen':f.action)+'<p>'+f.army.length+'/'+game.popCap(f)+' troops · '+f.kills+' kills · '+Math.floor(f.gold)+' gold · '+hTxt+'</p><p>'+stTxt+'</p>'+(f.history.join(' · ')||'No completed research')+'</section>'
 }
 for(let e of game.events)txt+='<p><time>'+timeStr(e.t)+'</time> <b style="color:'+(races[e.s]?.[2]||'#ffda8c')+'">'+(races[e.s]?.[0]||'')+'</b> '+e.msg+'</p>'
 $('#facts').innerHTML=((game.quest||game.zone>=0)?'<section><strong>'+provinces[game.zone].name+'</strong><p>'+provinces[game.zone].rule+'</p></section>':'')+txt
}

function choose(k){
 if(panel.open||!$('#lobby').hidden||game.state!=='play')return
 let pf=game.teams[game.player],prevBuilt=pf?.builtCount||0
 if(game.order(k)){
  session.commands.push([game.tt,k]);cue('click');display();drawHUD()
  if(k>=10&&k<=13){toast('War order · '+stanceNames[k-10],1.6);cue('order')}
  else if(k>=20&&k<=23){toast('Target locked · '+races[k-20][0]+' stronghold',1.8);cue('order')}
  else if(k>=30&&k<=32){
   let sp=structInfo(pf.s,k-30)
   if(pf.builtCount>prevBuilt){toast(sp.name+' constructed');cue('build')}
   else if(pf.buildGoal===k-30)toast('Saving '+sp.cost+'g for '+sp.name+' (click again to cancel)',2.1)
   else toast(sp.name+' order cancelled',1.5)
  }
 }else if(k<3&&pf?.lv[k]===5)toast('Final tier in progress')
 else if(k>=30&&k<=32)toast('Maximum '+structInfo(pf.s,k-30).name+'s built (2/2)',1.6)
}
function display(){
 let f=game.teams[game.player],state=game.state
 let key=[state,game.player,f?.lv.join(),f?.tech,f?.queue,f?.dead,paused].join('/')
 if(key===lastKey)return
 lastKey=key
 let area=$('#choices'),heading=$('#heading'),hint=$('#hint')
 area.replaceChildren();area.className='';cardRefs=[]
 $('#funds').replaceChildren()
 $('#pause').disabled=state!=='play';$('#restart').disabled=state==='start'
 $('#history').disabled=state==='start'
 $('#pause').innerHTML='<svg viewBox="0 0 24 24">'+(paused?'<path d="M6 4v16l14-8z" fill="currentColor"/>':'<path d="M8 5v14M16 5v14" stroke-width="4"/>')+'</svg>'
 $('#pause').title=paused?'Resume (Space)':'Pause (Space)';$('#pause').setAttribute('aria-label',$('#pause').title)
 let count=document.createElement('span');count.id='count';$('#funds').append(icon('gold'),count)
 updateHeroBtn(f)
 updateBuildBar(f)
 updateOrdersBar(f)
 if(f.dead||state==='end'){
  heading.textContent=state==='end'?'Battle over':'Stronghold fallen'
  area.className='watch';hint.textContent=state==='play'?'Watch the remaining factions fight for the last stronghold.':''
  let btn=document.createElement('button');btn.textContent='Battle Menu';btn.onclick=()=>menu("pause");area.append(btn);return
 }
 heading.textContent=paused?'Paused':f.tech!==-1?'Research in progress':f.history.length===18?'Fully upgraded':'Choose research'
 for(let i=0;i<3;i++){
  let n=f.lv[i],active=f.tech===i,q=f.queue===i,done=n>=6,tier=Math.min(n,5),[title,desc,id]=techInfo(game.player,i,tier)
  let isCap=tier===5&&!done
  let c=document.createElement('button');c.disabled=done
  c.className='card'+(done?' done':'')+(active?' live':'')+(q?' queued':'')+(isCap?' capstone':'')
  let branchLabel=isCap?(races[game.player][0]+' Capstone'):names[i]
  let tag=done?'Complete (6/6)':q?'Queued':branchLabel+' · '+(n+1)+'/6 · '+Math.ceil((game.durations[n]-f.progress[i])/game.researchSpeed(f))+' s'
  c.append(icon(id,game.player))
  c.insertAdjacentHTML('beforeend','<span class="info"><small>'+tag+'</small><b>'+title+'</b><span>'+desc+'</span></span><kbd>'+(i+1)+'</kbd><span class="progress"></span>')
  c.onclick=()=>choose(i);area.append(c);cardRefs.push(c)
 }
 hint.innerHTML=f.history.length===18?'All 18 research upgrades complete. Use War Orders (5) or click the Shrine / enemy castles on the map.':f.tech<0?'<strong>Research starts automatically after 8s.</strong> Research (1–3) · Hero Power (4) · Build Watchtower/Hall/Mill (Q/W/E) · War Orders (5 or click map).':f.queue<0?'Choose another card to queue it, or select the same branch again for its next tier.':'Queued · <strong>'+techInfo(game.player,f.queue,f.lv[f.queue]+(f.tech===f.queue?1:0))[0]+'</strong>. '+(f.queue===f.tech?'Select the same card to cancel.':'Select the queued card to switch now, or the active card to clear the queue.')
}
function pause(){
 if(game.state!=='play'||panel.open)return
 paused=!paused;display();drawHUD()
 if(paused)toast('Battle paused',Infinity);else notice=0
}
function modal(title,body,ok,action,cancel=false){
 panel.innerHTML='<h2 id="modalTitle">'+title+'</h2>'+body+(cancel?'<button id="cancel">Cancel</button>':'')+'<button id="ok">'+ok+'</button>'
 if(cancel)$('#cancel').onclick=()=>panel.close()
 $('#ok').onclick=()=>{panel.close();if(action)action()}
 panel.showModal()
}

function finish(){
 ending=true;display();drawHUD()
 let campaign=game.quest,zone=game.zone,f=game.teams[game.player],won=game.winner===game.player,earn=reward()
 cue(won?'win':'loss')
 let title=won?'Victory':game.winner<0?'Draw':'Defeat'
 let text=game.onPoints?'<strong>'+races[game.winner][0]+'</strong> won on points.':game.winner<0?'All four strongholds fell.':'Last standing · <strong>'+races[game.winner][0]+'</strong>'
 if(campaign){
  let r=profile.realm
  title=won?(r.held.length===6?'The Crown Restored':provinces[zone].name+' captured'):'Defeat in '+provinces[zone].name
  text+='<br>'+r.held.length+' / 6 islands · '+(won?provinces[zone].prize:'Retry with +'+10*Math.min(3,r.losses[zone])+' starting gold')
 }
 let heroLv=f.hero?f.hero.level:(f._lastHeroLv||1)
 modal(title,'<p>'+text+'<br>Battle time · '+timeStr(game.t)+'</p><p><strong>'+races[f.s][0]+'</strong> · '+heroSpecs[f.s].name+' Lv.'+heroLv+' · '+f.kills+' kills · '+Math.floor(f.total)+' gold.</p><div id="summary">'+[game.winner,...game.rank.slice().reverse()].filter(i=>i>=0).map((s,i)=>'<div style="color:'+races[s][2]+'">'+(i+1)+'. '+races[s][0]+' · '+game.teams[s].history.length+'/18 upgrades</div>').join('')+'</div><p>'+(earn?'<strong>+'+earn+' crown'+(earn===1?'':'s')+'</strong> for your next battle.':'Rewards already claimed for this battle.')+'</p>',campaign?'Campaign Map':'Main Menu',()=>{home();if(campaign)openWorld()})
}
panel.oncancel=e=>{if(ending)e.preventDefault()}
$('#pause').onclick=pause
$('#speed').onclick=()=>{rate=rate===1?2:rate===2?4:1;$('#speed').textContent=rate+'×'}
$('#sound').onclick=mute
$('#restart').onclick=()=>menu('pause')
$('#history').onclick=()=>{$('#details').hidden=!$('#details').hidden;lastTimeline='';chronicle()}
$('#close').onclick=()=>{$('#details').hidden=true}
$('#help').onclick=guide
function toggleFullscreen(){
 try{
  if(!document.fullscreenElement)document.documentElement?.requestFullscreen?.().catch?.(()=>{})
  else document.exitFullscreen?.().catch?.(()=>{})
 }catch{}
}
function toggleCompactHud(){
 let m=$('main')
 let compact=m.classList.toggle('compact')
 $('#toggleHud').textContent=compact?'▴':'▾'
 syncFieldSize()
}
$('#fullscr').onclick=toggleFullscreen
$('#toggleHud').onclick=toggleCompactHud
document.addEventListener('fullscreenchange',()=>syncFieldSize())

$('#field').addEventListener('click',e=>{
 if(panel.open||!$('#lobby').hidden||game.state!=='play')return
 let rect=field.getBoundingClientRect()
 let cx=(e.clientX-rect.left)*(field.width/(rect.width||1))
 let cy=(e.clientY-rect.top)*(field.height/(rect.height||1))
 let mx=(cx-viewOx)/(viewScale||1),my=(cy-viewOy)/(viewScale||1)
 if(mx<0||mx>MAP_W||my<0||my>MAP_H)return
 let pt={x:mx,y:my}
 if(sq(pt,C)<95**2){choose(12);return}
 for(let f of game.teams)if(!f.dead&&sq(pt,f)<85**2){
  if(f.s===game.player)choose(11)
  else choose(20+f.s)
  return
 }
})
window.addEventListener('keydown',e=>{
 if(panel.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='INPUT')return
 if(!$('#lobby').hidden){
  if(e.code==='Escape')backMenu()
  if((page==='setup'||page==='found')&&['1','2','3','4'].includes(e.key))selectTeam(+e.key-1)
  return
 }
 if(['1','2','3'].includes(e.key))choose(Number(e.key)-1)
 if(e.key==='4'||e.key==='h'||e.key==='H')choose(3)
 if(e.key==='q'||e.key==='Q'||e.key==='6')choose(30)
 if(e.key==='w'||e.key==='W'||e.key==='7')choose(31)
 if(e.key==='e'||e.key==='E'||e.key==='8')choose(32)
 if(e.key==='5'||e.key==='f'||e.key==='F'){
  let cur=game.teams[game.player]?.stance||0
  choose(10+(cur+1)%4)
 }
 if(e.key==='l'||e.key==='L'){$('#details').hidden=!$('#details').hidden;lastTimeline='';chronicle()}
 if(e.code==='Tab'){e.preventDefault();toggleCompactHud()}
 if(e.key==='v'||e.key==='V')toggleFullscreen()
 if(e.code==='Space'&&(!e.target.closest('button')||e.target.id==='pause')){e.preventDefault();pause()}
 if(e.code==='Escape'){
  if(!$('#details').hidden)$('#details').hidden=true
  else menu('pause')
 }
})
window.addEventListener('pagehide',()=>takeSave())
document.addEventListener('visibilitychange',()=>{
 levels()
 if(document.hidden&&game.state==='play'){
  takeSave()
  if($('#lobby').hidden&&!paused&&!panel.open)pause()
 }
 last=performance.now()
})
let dusk=0
function frame(now){
 let dt=Math.min(.14,Math.max(0,(now-last)/1000));last=now
 score()
 if(!$('#lobby').hidden){
  dusk+=dt;landscape(dusk);requestAnimationFrame(frame);return
 }
 if(!panel.open&&!paused&&game.state==='play'){
  time+=dt*rate
  notice-=dt;if(notice<=0)$('#toast').hidden=true
  buf+=dt*rate
  while(buf>=fixedStep&&game.state==='play'){
   game.step(fixedStep);buf-=fixedStep;sfxForFrame()
   if(game.state==='end'){finish();buf=0;break}
   if(game.tt-autoTick>=150)takeSave()
   if(game.events.length&&game.events[0]!==lastEvent){
    let e=game.events[0];lastEvent=e
    let own=game.events.find(x=>x.t===e.t&&x.s===game.player)
    if(own){toast(own.msg);cue(own.msg.startsWith('Research')?'research':own.msg.includes('reached Lv.')?'levelup':own.msg.includes('constructed')?'build':own.msg.includes('fallen')||own.msg.includes('destroyed')?'loss':'shrine')}
    else if(!e.msg.startsWith('Research')&&!e.msg.includes('reached Lv.')&&!e.msg.includes('constructed')){toast((races[e.s]?.[0]||'')+' · '+e.msg);cue('shrine',1)}
   }
  }
  if(now>=nextUI){display();drawHUD();nextUI=now+120}
 }
 draw(game,time);requestAnimationFrame(frame)
}
function boot(){scene();makeLand();home();soundIcon();window.addEventListener('resize',()=>{scene();syncFieldSize()});requestAnimationFrame(frame)}
