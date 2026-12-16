// The menu atlas and battlefield art use the same pixel grid and drawing primitives.
let terrainInk=null
function biomeColors(z){
 if(z<0)return null
 let colors=[
 ['#86bb50','#54994b','#aaca51','#eec276','#38683c','#77b153','#3e9eb3'],
 ['#cbeced','#98becf','#f3ffff','#9ccdda','#284967','#90cadd','#80dfff'],
 ['#9d5650','#723e49','#c67351','#e38d51','#48283e','#b9462f','#ff6f28'],
 ['#e9b766','#b88650','#ffdc7f','#ffe49a','#774631','#cb8041','#3bbdb2'],
 ['#459683','#366f70','#7dc98c','#96c17d','#19364e','#45817e','#56e7d7'],
 ['#7669ac','#534989','#a986c7','#c69dbb','#241d53','#7653aa','#9877ff']
 ][z]
 let out={},base=['#89ba46 #95c24b #82b849','#78b345 #669f39 #76ae3c #528b36 #92a13e','#a1c94b #bacc52 #b2d754','#eac071 #f8d281 #dfb664','#163834 #133537 #1b4030 #1c503b #164736 #275338','#47933e #2a8147 #64962c #81b844 #59a945 #a5c43e','#269ec3 #258ab7']
 base.forEach((g,i)=>g.split(' ').forEach(c=>out[c]=colors[i]))
 for(let key of ['#287142','#1d613f','#3d7132'])out[key]=colors[1]
 out['#b9ba51']=colors[0];out['#cfa354']=colors[1];out['#dbab61']=colors[1];out['#d2a35a']=colors[1]
 return out
}
function drawRegionMap(canvas,r){
 const old=ctx
 canvas.width=480;canvas.height=278;ctx=canvas.getContext('2d')
 seed=273
 box('#13415a',0,0,480,278)
 // Subtle latitude/longitude chart lines
 for(let gx=60;gx<480;gx+=60)box('#1e5773',gx,0,1,278)
 for(let gy=55;gy<278;gy+=55)box('#1e5773',0,gy,480,1)
 for(let i=0;i<700;i++){
  let x=R(480),y=R(278)
  oval(['#194c69','#1e5570','#18405e'][R(3)],x,y,4+R(18),1+R(3))
  box('#30738a',x,y,2+R(6))
  if(i%6===0)box('#8ad0d4',x+3,y+1,3)
 }
 let points=provinces.map((p,i)=>({x:round(p.x*4.8),y:round(p.y*2.78),i}))
 let palettes=[['#557d41','#91ba4b','#bbd66a'],['#80acc5','#bbe3e9','#eefaff'],['#713c48','#aa5140','#ee8956'],['#b08147','#e1b254','#fdda81'],['#296659','#47977b','#79c977'],['#534478','#8069a5','#b38ac8']]
 for(let {x,y,i} of points){
  let [low,mid,high]=palettes[i],a=i===5?57:55,b=i===0||i===5?61:54
  let shore=['#236f86','#318999','#76c5c6','#ffe5ab','#9c643f',low,mid]
  for(let k=0;k<shore.length;k++)for(let j=-b-8;j<=b+8;j++){
   let t=j/(b+8-k*2)
   if(Math.abs(t)>1)continue
   let w=(a-k*2)*Math.sqrt(1-t*t)
   let dx=sin(j*.14+i)*5+sin(j*.41+i)*2+sin(j*.87)
   box(shore[k],x-w+dx,y+j,2*w+5*sin(j*.26+i))
  }
  for(let j=0;j<90;j++){
   let l=rand()*6.28,d=Math.sqrt(rand())
   let X=x+Math.cos(l)*d*34,Y=y+sin(l)*d*36
   box(j%4?high:low,X,Y,R(5)+1,1)
  }
  for(let j=0;j<9;j++){
   let X=x+R(57)-28,Y=y-17+R(11),h=7+R(17)
   for(let q=0;q<h;q++){
    let w=round((h-q)*.65)
    box(low,X-w,Y-q,w*2+1);box(q>h*.64?i===2?'#ffaf3e':'#f1e0cf':high,X-w,Y-q,w)
   }
  }
  for(let j=0;j<26;j++){
   let t=rand()*6.28,X=x+Math.cos(t)*(27+R(11)),Y=y+sin(t)*(21+R(16))
   if(i===2||i===3){rock(X,Y,2+R(4),i===3&&j%4===0);continue}
   box('#45394a',X,Y-3,1,6)
   for(let k=0;k<8;k++){let v=k>>1;box(i===5?'#33274c':'#19444c',X-v,Y-8+k,2*v+1);box(i===1?'#ffffff':high,X-v,Y-8+k,v)}
  }
 }
 for(let [a,b] of connected){
  let u=points[a],v=points[b],n=17
  for(let i=1;i<n;i++){
   let x=u.x+(v.x-u.x)*i/n,y=u.y+(v.y-u.y)*i/n+sin(i*Math.PI/n)*6
   oval('#352a37',x,y,2.5,2.5);oval(r.held.includes(a)?'#ffe193':'#a9a8ad',x,y,1.5,1.5)
  }
 }
 for(let {x,y,i} of points){
  const done=r.held.includes(i),open=routeOpen(i,r.held),ink=done?teams[r.team]:open?['#773c26','#c46d28','#fdbd31','#fff694']:['#332f49','#555272','#89819b','#bfbad2']
  oval('#21153488',x,y,20,5)
  for(let dx of [-11,11,0]){
   let bottom=y-1,top=y-(dx===0?22:14)
   masonry(x+dx-5,top,10,bottom-top);roof(x+dx,top,7,9,ink)
   box('#2c213b',x+dx-1,top+3,3,5)
  }
  box('#382134',x-3,y-9,6,8);box('#35223e',x,y-42,1,13);box(ink[2],x+1,y-41,12,6);box(ink[3],x+1,y-41,12,2)
  if(done)cross(x+6,y-38,'#fffada',2)
 }
 // Sailing galleons
 for(let [x,y] of [[74,39],[398,244],[232,136]]){
  box('#8ad0d4',x-7,y+4,16,1)
  box('#6e3730',x-5,y,13,2);box('#cd8654',x-4,y+2,10,2);box('#8b493d',x,y-11,1,11)
  for(let i=1;i<=8;i++)box('#ffe6b4',x+1,y-10+i,round(i*.7))
 }
 // Compass rose in bottom-left corner
 let cx=38,cy=242
 oval('#102b3d',cx,cy,15,15);oval('#d5a45c',cx,cy,13,13);oval('#15394f',cx,cy,11,11)
 cross(cx,cy,'#ffe396',10)
 line('#ffcf68',cx-6,cy-6,cx+6,cy+6,1);line('#ffcf68',cx+6,cy-6,cx-6,cy+6,1)
 box('#ff5947',cx-1,cy-11,3,4)
 ctx=old
}
function terrainDetails(z){
 if(z===1){
  for(let s of [-1,1])for(let x=188;x<=1092;x++){
   let y=384+(x-640)*.47*s
   box('#62bfe4',x,y-36,1,72);box('#96e1f4',x,y-30,1,60)
   if(R(4)===1)box('#edffff',x,y+R(56)-28,4+R(8))
  }
 }
 if(z===2){
  for(let i=0;i<16;i++){
   let a=i*6.28/16,d=76
   for(let k=0;k<18;k++){let x=640+Math.cos(a)*d,y=384+sin(a)*d;d+=4+R(7)
    line('#47283c',x,y,640+Math.cos(a)*d,384+sin(a)*d,6)
    line('#ffa13d',x+1,y+1,641+Math.cos(a)*d,385+sin(a)*d,3)
    a+=(rand()-.5)*.09}
  }
 }
 if(z===3){
  for(let x=0;x<1280;x+=2)for(let y of [328,440]){
   box('#b8854e',x,y,2,5);box('#ffc963',x,y+1,2,2)
  }
  for(let x of [580,700])for(let y=84;y<666;y+=4)if(Math.abs(y-384)>56)box('#af7849',x,y,5,3)
  for(let i=0;i<36;i++){let x=220+R(840),y=120+R(490);if(!onRoad({x,y})){oval('#b57b4b',x,y,14,5);oval('#ffda7c',x,y-3,14,5)}}
 }
 if(z===4)for(let c of poolSites){
  for(let [i,color] of ['#20445a','#3e817e','#b2ffd4','#36cfbb','#248fa6','#266d8a'].entries())oval(color,c.x,c.y,68-i*5,64-i*5)
  for(let i=0;i<16;i++){let a=R(64)*.1;rock(c.x+64*Math.cos(a),c.y+60*sin(a),4+R(5))}
 }
 if(z===5){
  for(let i=0;i<10;i++){
   let a=i*Math.PI/5,x=640+Math.cos(a)*155,y=384+sin(a)*155
   oval('#543871',x,y,15,8);masonry(x-7,y-20,14,22)
   for(let j=-14;j<=14;j++){let w=7-Math.floor(Math.abs(j)*.5);box('#71429b',x-w,y-34+j,2*w+1);box('#fab6ff',x-w,y-34+j,w)}
  }
 }
}
function weather(g,t){
 let z=g.zone;if(z<0)return
 if(z===0||z===1||z===3||z===5)for(let i=0;i<140;i++){
  let x=(((i*173+t*(z===3?95:9)+sin(i+t)*11)%LAND_W)+LAND_W)%LAND_W-PAD_X
  let y=(((i*83+t*(z===5?-9:z===1?24:6))%LAND_H)+LAND_H)%LAND_H-PAD_Y
  box(z===1?'#fff':z===5?'#ffe4ff':z===0?'#ffff95':'#fff1c3',x,y,z===3?8:2,2)
 }
 if(z===2){
  let q=g.tt%300
  if(q>240||q<10&&g.tt>0){
   if(q<10)oval('#ffbf6488',640,384,115,115)
   for(let i=0;i<110;i++)box(i%2?'#ffcf53':'#ff551f',639+Math.cos(i*.05712)*115,383+sin(i*.05712)*115,4,4)
  }
 }
 if(z===4)for(let c of poolSites){
  for(let i=0;i<22;i++)box('#6fefbe',c.x+sin(t+i*29)*34,c.y+Math.cos(i*13)*36,5,2)
  cross(c.x,c.y,'#e1fff0',9);box('#e1fff0',c.x-3,c.y-8,7,17);box('#e1fff0',c.x-8,c.y-3,17,7)
 }
}
