const fs=require('fs')
eval(['battle.js','realms.js','campaign.js'].map(x=>fs.readFileSync(x,'utf8')).join('\n')+`
let runs=Number(process.argv[2]||8)
for(let z=Number(process.argv[3]||0);z<Number(process.argv[4]||6);z++){
 let lengths=[];let wins=0,avg=0,aided=0
 for(let j=0;j<runs;j++){
  let r=newRealm(j%4);r.held=Array.from({length:z},(_,k)=>k)
  for(let h of r.growth)for(let k=0;k<z;k++)h[(k+j)%3]++
  let q={...realmCore(r),zone:z,ally:(j+1)%4,aid:j%2?2:0}
  let g=new War(r.team,seeded(j*17+z*777),[0,1,1],q)
  for(let f of g.teams)if(f===g.teams[r.team])g.autoTech(f)
  while(g.state==='play'&&g.t<610){
   let me=g.teams[g.player]
   if(!me.dead&&me.tech===-1&&me.history.length<18)g.autoTech(me)
   if(!me.dead&&me.hero&&me.hero.powerCd<=0)g.order(3)
   g.step(1/15)
  }
  if(g.state!=='end')throw Error('Stalled mission '+z)
  if(g.winner===g.player){wins++;if(q.aid)aided++}
  lengths.push(Math.round(g.t));avg+=g.t
 }
 console.log(provinces[z].name,wins+'/'+runs,'incl. aided',aided,Math.round(avg/runs)+' s',lengths.join(','))
}
`)
