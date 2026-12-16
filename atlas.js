const field=document.querySelector('#field'), land=document.createElement('canvas')
let ctx=field.getContext('2d'),H=736,M=290,D=60,T=0,seed=1
const PAD_X=480,PAD_Y=320,LAND_W=MAP_W+PAD_X*2,LAND_H=MAP_H+PAD_Y*2
let viewScale=1,viewOx=0,viewOy=0,landBg='#38683c'
let stone=0;const dark='#242135', blue=['#152e69','#1849ae','#2776eb','#63ceff'],red=['#741e3a','#b9283e','#ed4341','#ff9469'],teams=[blue,red,['#0f473f','#0f8053','#37c275','#a5ff87'],['#472166','#703abb','#af63f2','#f9aaff']]
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const R=n=>Math.floor(rand()*n), round=Math.round, sin=Math.sin
function box(c,x,y,w=1,h=1){ctx.fillStyle=terrainInk&&typeof c==="string"?terrainInk[c]||c:c;ctx.fillRect(round(x),round(y),round(w),round(h))}
function oval(c,x,y,a,b){for(let j=-b;j<=b;j++){let v=round(a*Math.sqrt(1-j*j/(b*b)));box(c,x-v,y+j,2*v+1)}}
function line(c,x,y,X,Y,w=1){let n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);for(let i=0;i<=n;i++)box(c,x+(X-x)*i/n,y+(Y-y)*i/n,w,w)}
function glow(x,y,r,c){let g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#ffec8200');box(g,x-r,y-r,2*r,2*r)}
function cross(x,y,c='#fffbd6',r=2){box(c,x-r,y,2*r+1);box(c,x,y-r,1,2*r+1)}
function local(x,y,flip=1,scale=1){ctx.save();ctx.translate(round(x),round(y));ctx.scale(flip*scale,scale)}
function back(){ctx.restore()}
function syncFieldSize(){
 let w=Math.max(320,innerWidth||1280),h=Math.max(240,innerHeight||736)
 let aspect=w/h
 let compact=typeof document!=='undefined'&&document.querySelector?.('main')?.classList?.contains?.('compact')
 let hudPad=compact?92:168
 let needW=MAP_W+36,needH=MAP_H+hudPad
 let baseW,baseH
 if(aspect>=needW/needH){
  baseH=needH;baseW=Math.round(baseH*aspect)
 }else{
  baseW=needW;baseH=Math.round(baseW/aspect)
 }
 field.width=baseW;field.height=baseH
 viewScale=Math.min((baseW-24)/MAP_W,(baseH-hudPad)/MAP_H)
 viewOx=(baseW-MAP_W*viewScale)/2
 viewOy=(baseH-MAP_H*viewScale)/2-(compact?0:16*viewScale)
 ctx=field.getContext('2d');if(ctx)ctx.imageSmoothingEnabled=false
}
function rock(x,y,k=5,g=false){
 let p=g?['#673c25','#af621d','#f69f1c','#ffda32','#ffff96']:['#394548','#616b69','#939786','#bcbfac','#dfe2ba']
 oval('#263f2a66',x+2,y+1,k+2,2)
 for(let j=0;j<k;j++){
  let a=round(k*(1-.5*j/k)),b=round(k*(1-.8*(j/k)**3))
  box(p[0],x-a,y-j,a+b+1)
  if(j>0&&j<k-1){box(p[1],x-a+1,y-j,a+b-1);box(p[2],x-a+1,y-j,a+1);box(p[3],x-a+1,y-j,round(a*.55))}
  if(j===k-2)box(p[4],x-a+1,y-j,a+1)
 }
}
function mine(x,y){
 oval('#4a3a2877',x+2,y+6,33,9)
 oval('#74613f',x,y+4,30,8)
 box('#3c2419',x-18,y-14,4,16);box('#3c2419',x+14,y-14,4,16);box('#573423',x-20,y-16,38,4);box('#825034',x-19,y-16,36,2)
 box('#19141d',x-14,y-12,28,13)
 line('#5a5b6e',x-4,y+1,x-14,y+12,2);line('#5a5b6e',x+5,y+1,x-5,y+12,2)
 for(let t=0;t<4;t++)line('#523222',x-6-t*2.5,y+2+t*2.5,x+4-t*2.5,y+2+t*2.5,2)
 for(let j=0;j<14;j++)rock(x+R(38)-19,y+R(15)-6,6+R(10))
 rock(x-7,y,13,true);rock(x+10,y-3,10,true);rock(x+2,y+6,8,true);rock(x+16,y+6,6,true);rock(x-17,y+6,6,true)
 box('#3b2318',x+19,y-12,2,14);box('#ff9b26',x+18,y-15,4,4);box('#fff6a8',x+19,y-14,2,2)
}
function bush(x,y,w=9,t=0){
 let pal=[['#174138','#206141','#41833f','#70ad3c','#afcd49'],['#173d37','#19563a','#2e7744','#53a040','#91bc41'],['#163b38','#19503d','#246941','#3c8d40','#72aa38']][t]
 oval('#1f3b2266',x+3,y+1,w+3,3)
 oval(pal[0],x,y-w*.5,w,round(w*.6))
 for(let i=0;i<8;i++){
  let a=x+R(w*1.6)-w*.8,b=y-R(w*.6)-w*.4,r=round(w*.4)
  oval(pal[1],a,b,r,r);oval(pal[2],a-1,b-1,r-1,r-1);oval(pal[3],a-1,b-2,r-2,Math.max(1,r-3))
  box(pal[4],a-2,b-r-1,2)
 }
}
function pine(x,y,z,t){
 let p=[['#163834','#1c503b','#287142','#47933e','#81b844'],['#133537','#164736','#1d613f','#2a8147','#59a945'],['#1b4030','#275338','#3d7132','#64962c','#a5c43e']][t]
 oval('#1e381d70',x+4,y+1,round(z*.45),4);box('#342e22',x-3,y-14,6,14);box('#965527',x-2,y-9,2,8)
 for(let l=0;l<3;l++){
  let b=y-z*(.17+.20*l),w=round(z*(.32-l*.05)),h=round(z*.45)
  for(let j=0;j<h;j++){
   let a=round(w*(1-j/h)**1.25),yy=b-j
   box(p[0],x-a-1,yy,a*2+3)
   if(j>1){box(p[1],x-a,yy,a*2+1);box(p[2],x-a,yy,round(a*1.4));box(p[3],x-a,yy,round(a*.7)+1)}
   if(j>3&&j%3===0){box(p[4],x-a,yy,2);box(p[3],x+R(a+1),yy,2)}
  }
  for(let i=-w;i<=w;i+=3){let yy=b-R(4);box(p[0],x+i,yy,2,4);box(i<0?p[3]:p[2],x+i,yy-2,2,3)}
 }
}
function makeLand(z=-1){
 terrainInk=biomeColors(z)
 landBg=terrainInk?terrainInk['#287142']||'#284d34':'#1c4435'
 H=736;land.width=LAND_W;land.height=LAND_H
 syncFieldSize()
 ctx=land.getContext('2d');seed=186+Math.max(0,z)*19
 ctx.save();ctx.translate(PAD_X,PAD_Y)
 box('#89ba46',-PAD_X,-PAD_Y,LAND_W,LAND_H)
 for(let i=0;i<3600;i++){
  let x=R(LAND_W)-PAD_X,y=R(LAND_H)-PAD_Y
  oval(['#95c24b','#a1c94b','#78b345','#82b849'][R(4)],x,y,14+R(52),6+R(18))
 }
 for(let i=0;i<22000;i++){
  let x=R(LAND_W)-PAD_X,y=R(LAND_H)-PAD_Y,c=['#669f39','#bacc52','#76ae3c','#b2d754'][R(4)]
  box(c,x,y,1+R(5));if(i%3===0){box(c,x+2,y-2,1,2);box(c,x+4,y-1)}
 }
 for(let i=0;i<540;i++){
  let x=R(LAND_W)-PAD_X,y=R(LAND_H)-PAD_Y
  for(let j=0;j<3;j++){let a=x+R(14),b=y+R(10);box('#528b36',a,b,1,4);box(['#ffdb49','#fff1b1','#ff9042'][i%3],a,b,2,2)}
 }

 function trail(x,y,X,Y,r){
  let n=round(Math.hypot(X-x,Y-y))
  for(let i=0;i<n;i+=3){
   let a=x+(X-x)*i/n,b=y+(Y-y)*i/n
   for(let j=0;j<24;j++){
    let t=rand()*6.28,k=Math.sqrt(rand())*r,c=k>r*.82?'#b9ba51':k>r*.68?'#cfa354':'#dfb664'
    box(c,a+Math.cos(t)*k,b+sin(t)*k,2+R(6),1+R(4))
   }
  }
  for(let i=0;i<n;i+=2){
   let a=x+(X-x)*i/n,b=y+(Y-y)*i/n
   oval('#eac071',a,b,round(r*.57)+R(3),round(r*.5)+R(3))
  }
  for(let i=0;i<n*2.2;i++){
   let t=rand(),a=x+(X-x)*t,b=y+(Y-y)*t
   box(['#dbab61','#f8d281','#d2a35a'][R(3)],a+R(r*2)-r,b+R(r*2)-r,2+R(4),1+R(3))
  }
 }
 for(let [x,y] of coords){trail(x,y,C.x,C.y,29);trail(x,y,x+(x<C.x?1:-1)*142,y+(y<C.y?-1:1)*80,15)}
 for(let y of [192,590])trail(216,y,1064,y,20)
 for(let x of [216,1064])trail(x,192,x,590,22)
 for(let i=0;i<420;i++){
  let x=R(LAND_W)-PAD_X,y=R(LAND_H)-PAD_Y
  if(x>100&&x<1180&&y>100&&y<655)continue
  if(R(4)===1)bush(x,y,10+R(7),R(3));else rock(x,y,4+R(6))
 }
 // Northern bay extending seamlessly past the top edge
 for(let y=-PAD_Y;y<82;y++){
  let t=Math.max(0,y/84)
  let w=round((182+Math.max(0,-y)*1.25)*Math.sqrt(1-t*t))+R(8)
  for(let [j,c] of ['#639639','#c7b457','#835132','#673f2c','#a7f4da','#50d0cb','#269ec3','#258ab7'].entries()){
   let v=w-j*5
   if(v>0)box(c,640-v,y,2*v+1)
  }
  if(w>22)box('#6bd7e0',639-w+R(w*2-20)+10,y,4+R(10))
  if(y%7===0&&w>44)box('#d9ffff',640-w+22+R(Math.max(4,w*2-44)),y,6+R(12))
 }
 let trees=[]
 // Border & extended full-screen forest
 for(let i=0;i<1380;i++){
  let x=R(LAND_W)-PAD_X,y=R(LAND_H)-PAD_Y
  if(x>78&&x<1202&&y>68&&y<684)continue
  if(y<106&&Math.abs(x-640)<205+Math.max(0,-y)*1.25)continue
  if(y>40&&y<115&&Math.abs(Math.abs(x-640)-420)<62)continue
  trees.push([x,y])
 }
 for(let [x,y] of [[78,286],[72,324],[85,488],[1188,332],[1205,375],[1165,472],[420,76],[818,82],[442,692],[774,704],[828,712],[462,705]]){
  for(let i=0;i<5;i++)trees.push([x+R(28)-14,y+R(26)-13])
 }
 for(let [x,y] of trees.sort((a,b)=>a[1]-b[1]))pine(x,y,32+R(32),R(3))
 for(let i=0;i<130;i++){
  let x=R(840)+220,y=R(490)+130
  if(Math.abs(y-192)<48||Math.abs(y-590)<52||Math.abs(Math.abs(x-640)*.47-Math.abs(y-384))<58||Math.hypot(x-640,y-384)<110)continue
  rock(x,y,3+R(6))
 }
 terrainInk=null;terrainDetails(z)
 for(let [x,y] of coords){
  let dx=x<C.x?1:-1,dy=y<C.y?-1:1
  mine(x+dx*142,y+dy*80)
  for(let i=0;i<5;i++)bush(x-52*dx+R(22),y+R(36),9+R(5),1)
 }
 // Ornate Shrine Dais with 8 radial stone slabs & corner obelisks
 oval('#26202c66',642,389,84,63)
 for(let [i,c] of ['#7d5c3e','#4b424d','#8b818c','#e7d2a0','#a99488','#746679','#b8a483'].entries())oval(c,640,384,80-i*3,60-i*3)
 for(let i=0;i<32;i++){
  let a=i*Math.PI/16;line('#655761',640+Math.cos(a)*64,384+sin(a)*46,640+Math.cos(a)*78,384+sin(a)*58)
 }
 for(let i=0;i<4;i++){
  let x=640+(i%2?62:-62),y=384+(i<2?-37:37)
  masonry(x-6,y-14,12,18);box('#736a7a',x-9,y-18,18,6);box('#eee1ba',x-9,y-18,18,3)
  box('#ff9d2e',x-2,y-22,4,4);box('#fff6a6',x-1,y-21,2,2)
 }
 let sun=ctx.createRadialGradient(260,120,40,640,384,1040)
 sun.addColorStop(0,'#fff3b816');sun.addColorStop(0.58,'#00000000');sun.addColorStop(1,'#090c1842')
 ctx.fillStyle=sun;ctx.fillRect(-PAD_X,-PAD_Y,LAND_W,LAND_H)
 ctx.restore()
 ctx=field.getContext('2d');if(ctx)ctx.imageSmoothingEnabled=false
}
function shrine(g){
 let p=g.owner<0?['#6f472d','#b57121','#ffba29','#fff68c']:teams[g.owner]
 for(let i=0;i<64;i++){
  let a=i*6.283/64
  let active=g.candidate>=0&&i<64*g.capture/4
  box(active?teams[g.candidate][2]:p[3],639+Math.cos(a)*56,383+sin(a)*40,active?5:4,active?4:3)
 }
 for(let i=0;i<4;i++){
  let ox=640+(i%2?62:-62),oy=384+(i<2?-37:37)-22
  glow(ox,oy,16,p[3]+'66')
  box(p[2],ox-2,oy-round(sin(T*7+i)*2),4,4);box('#ffffea',ox-1,oy-round(sin(T*7+i)*2),2,2)
 }
 local(640,384,1,1.38)
 oval('#58454d',0,2,18,10);oval('#e6c690',0,0,18,9);oval('#696176',0,0,14,7);oval(p[0],0,0,11,5);oval(p[2],0,-1,9,3)
 let y=-20+round(sin(T*2.2)*2.5)
 glow(0,y,42,p[3]+'cc')
 if(g.owner>=0||g.t>=g.storm){
  box(p[3]+'28',-6,y-58,13,60);box(p[3]+'44',-2,y-58,5,60)
 }
 for(let j=-14;j<=14;j++){
  let w=round(9*(1-Math.abs(j)/14))
  box(p[0],-w-1,y+j,w*2+3);box(p[2],-w,y+j,w*2+1);box(j<0?p[3]:p[1],-w,y+j,w)
 }
 cross(-3,y-4,'#ffffe4',3)
 for(let j=0;j<4;j++){
  let ang=T*1.8+j*1.5708,rx=round(Math.cos(ang)*22),ry=y+round(sin(ang)*7)
  box(dark,rx-2,ry-2,5,5);box(p[2],rx-1,ry-1,3,3);box('#ffffff',rx-1,ry-1,1,1)
 }
 for(let j=0;j<10;j++){let v=(T*11+j*4)%40;box(p[3],sin(4*j+T)*19,-v,2,2)}
 back()
}
function pennant(x,y,s,wide=15){
 let p=teams[s];box('#412b26',x-1,y,2,18);box('#ffca43',x-1,y-1,3,3)
 for(let i=1;i<=wide;i++){
  let a=y+1+sin(T*4-i*.38)*1.5,b=i>wide*.7?round((i-wide*.7)*.8):0
  box(p[0],x+i,a,1,10-b*2);box(p[2],x+i,a+1,1,7-b*2);box(p[3],x+i,a)
  if(i>=4&&i<=8)box('#fff1aa',x+i,a+2+Math.abs(i-6),1,5-Math.abs(i-6)*2)
 }
}
function masonry(x,y,w,h){
 box(dark,x-1,y-1,w+2,h+2);box('#645775',x,y,w,h)
 for(let j=0;j<h;j+=5){
  for(let i=(j%10?-4:0);i<w;i+=8){
   let a=Math.max(i,0),b=Math.min(i+7,w)-a
   if(b<=0)continue
   let c=stone===1?(i>w*.54?'#703729':'#a85e38'):stone===3?(i>w*.54?'#4c435e':'#796a8a'):stone===2?(i>w*.54?'#7b937b':'#d6d99a'):i>w*.54?'#89829b':i>w*.28?'#b4acb5':'#dbd2c3'
   box(c,x+a,y+j,b,Math.min(4,h-j));box(i>w*.54?'#aba3ac':'#f1e7d0',x+a,y+j,b)
  }
 }
}
function roof(x,y,w,h,p){
 for(let j=0;j<=h;j++){
  let r=round(w*(1-j/h)**1.25)
  box(dark,x-r-1,y-j,2*r+3)
  if(j>1){box(p[0],x-r,y-j,r*2+1);box(p[j%4?1:0],x-r,y-j,round(r*1.5)+1);box(p[2],x-r,y-j,r+1);box(p[3],x-r,y-j,round(r*.42)+1)
   if(j%4===0)box(p[1],x-r,y-j,r+1)
  }
 }
 box('#ffd261',x-1,y-h-1,3,4)
}
function windowSlit(x,y){
 box('#e4d7b6',x-2,y,5,9);box(dark,x-2,y,5,8);box(dark,x-1,y-1,3,1);box('#61435a',x-1,y+2,2,5);box('#ffbf48',x-1,y+4,2,3)
}
function castle(f,preview=false){
 stone=f.s;let s=f.s,x=f.x,p=teams[s],mhp=f.maxHp||MAXHP,defLv=f.lv?.[1]||0
 local(x,f.y+12,1,preview?.78:1.05)
 oval('#2a421f89',2,4,52,13);oval('#856143',0,2,44,10);oval('#bf9863',0,0,43,8)
 if(f.hp<=0){for(let i=-4;i<5;i++)rock(i*8,2,7+Math.abs(i*5)%9);back();return}
 if(defLv>=5&&!preview){
  for(let i=0;i<36;i++){let a=i*6.283/36+T*.8;box(p[3],Math.cos(a)*48,2+sin(a)*12,3,2)}
 }
 if(s===2){
  // Elves: Silverwood Sanctuary with lush canopy, slender pearl spires & golden crescents
  bush(-23,-36,24,1);bush(23,-36,24,0);bush(0,-56,22,1)
  masonry(-14,-56,28,48);windowSlit(-6,-46);windowSlit(6,-46)
  pennant(0,-94,s,18);roof(0,-54,18,30,p)
  // Golden crescent moon finial
  oval('#ffd65e',0,-86,5,5);oval('#1d2a24',2,-87,4,4)
  for(let a of [-1,1]){
   let xx=a*28
   masonry(xx-7,-38,14,39);roof(xx,-38,13,30,p)
   box('#399e5a',xx-8,-39,16,3);windowSlit(xx,-27)
   box(p[0],xx-4,-15,8,12);box(p[3],xx-2,-13,4,8)
   if(defLv>=5){
    let px=a*41;masonry(px-4,-22,8,24);glow(px,-28,11,p[3]+'aa');oval('#9cffb5',px,-28,3,3)
   }
  }
  masonry(-20,-24,40,28);box('#7ef5b5',-20,-25,40,2)
 }else if(s===1){
  // Orcs: Iron & Timber War Fortress with bone spikes, blazing braziers & gate tusks
  for(let i=-40;i<=40;i+=6){box('#3b2024',i,-30,6,29);box('#8c4328',i+1,-29,3,25);line('#fff2c9',i+2,-30,i+2,-37,2)}
  masonry(-18,-48,36,39)
  // Slanted hide-draped central war roof
  for(let j=0;j<=18;j++){let w=22-round(j*.75);box(dark,-w-1,-48-j,w*2+3);box(p[0],-w,-48-j,w*2+1);box(p[2],-w,-48-j,w)}
  pennant(0,-84,s,20)
  for(let a of [-1,1]){
   let xx=a*29
   masonry(xx-10,-33,20,34);masonry(xx-12,-37,24,6)
   // Flaming war-brazier on top of each bastion
   glow(xx,-43,14,'#ff772299');box('#ff6b1a',xx-5,-42,10,5);box('#ffdf66',xx-3,-44-round(sin(T*8+a)*2),6,5)
   line('#4a292a',xx,-38,xx+11*a,-56,5);line('#ffe0af',xx+1,-39,xx+12*a,-57,3)
   if(defLv>=5){
    let px=a*42;masonry(px-4,-20,8,22);glow(px,-26,11,'#ff6e3baa');box('#ffae38',px-3,-28,6,5)
   }
  }
  masonry(-21,-24,42,28)
  // Giant curved ivory gate tusks
  line('#f2e4be',-14,-2,-22,-18,4);line('#f2e4be',14,-2,22,-18,4)
 }else if(s===3){
  // Undead: Obsidian Necropolis with spiked rib-buttresses, skull arch & floating soul-orbs
  masonry(-16,-54,32,46);windowSlit(-7,-44);windowSlit(7,-44)
  // Jagged obsidian spire
  for(let j=0;j<=28;j++){let w=Math.max(1,19-round(j*.65));box(dark,-w-1,-54-j,w*2+3);box(p[0],-w,-54-j,w*2+1);box(p[1],-w,-54-j,w)}
  glow(0,-86,16,'#d96bffcc');oval('#8c2be2',0,-86,4,5);oval('#fff0ff',0,-87,2,2)
  pennant(0,-98,s,18)
  for(let a of [-1,1]){
   let xx=a*28
   masonry(xx-9,-38,18,39)
   // Rib-cage bone buttresses
   for(let r=0;r<3;r++)line('#e8dec8',xx+a*9,-8-r*9,xx+a*16,-12-r*9,2)
   roof(xx,-38,13,20,p)
   glow(xx,-62,15,'#dc77ffcc');oval('#682782',xx,-63,5,6);oval('#f8baff',xx,-64,3,4)
   if(defLv>=5){
    let px=a*41;masonry(px-4,-22,8,24);glow(px,-28,12,'#e382ffcc');oval('#f5baff',px,-28,3,4)
   }
  }
  masonry(-20,-24,40,28)
  // Carved skull keystone
  box('#efe7ce',-6,-32,12,8);box(dark,-5,-30,3,3);box(dark,2,-30,3,3);box('#efe7ce',-4,-24,8,2)
 }else{
  // Humans: Royal Stone Citadel
  masonry(-16,-51,32,42);windowSlit(-8,-43);windowSlit(8,-43)
  pennant(0,-88,s,20);roof(0,-49,21,24,p)
  for(let a of [-1,1]){
   let xx=a*28
   masonry(xx-9,-34,18,35);masonry(xx-11,-38,22,8);roof(xx,-38,14,19,p)
   if(defLv>=5){
    let px=a*41;masonry(px-4,-20,8,22);box('#ffd56b',px-5,-22,10,3);glow(px,-26,11,p[3]+'aa');oval(p[2],px,-26,3,3);box('#ffffea',px-1,-27,2,2)
   }
   windowSlit(xx,-26)
   box(dark,xx-11,-5,22,9);box('#948ca1',xx-10,-4,20,7);box('#ebe3d0',xx-10,-4,20,2)
   box(p[0],xx-5,-14,10,12);box(p[2],xx-4,-14,7,10);box('#ffdc71',xx-1,-12,2,6);box('#ffdc71',xx-3,-10,6,2)
  }
  masonry(-20,-24,40,28);masonry(-21,-28,42,6)
  for(let i=-18;i<21;i+=9)masonry(i-3,-33,6,6)
 }
 if(defLv>=4){
  glow(0,-58,15,p[3]+'aa');oval(dark,0,-58,4,4);oval(p[3],0,-58,3,3);box('#ffffff',-1,-59,2,2)
  masonry(-38,-12,76,12)
  for(let i=-36;i<=32;i+=8)masonry(i,-16,5,4)
  for(let gx=-8;gx<=8;gx+=4)box('#3b4254',gx,-14,2,16)
 }
 // Gatehouse arch & torches
 for(let j=0;j<3;j++){
  let w=12-j*2,c=[dark,'#f1d8ae',s===3?'#270f3b':'#302332'][j]
  oval(c,0,-9,w,w);box(c,-w,-9,2*w+1,14)
 }
 if(s===3)glow(0,-6,14,'#b94dff88')
 for(let a of [-1,1]){
  if(s!==3){
   box('#844126',a===1?4:-8,-10,5,14);box('#c4763b',a*6,-10,1,14)
   box('#352736',a===1?4:-8,-7,5,2);box('#352736',a===1?4:-8,0,5,2)
  }
  box(dark,a*15-1,-10,3,6)
  box(s===3?'#b54cff':s===2?'#42e89c':'#ff8c1f',a*15-1,-14,3,5)
  box(s===3?'#f8c4ff':s===2?'#d6ffe6':'#ffea79',a*15,-14+round(sin(T*9)),2,4)
 }
 for(let i=0;i<3;i++){box('#735361',-12-i,5+i*2,25+i*2,2);box('#dbcebc',-12-i,5+i*2,25+i*2)}
 if(f.flash>0){glow(0,-13,42,'#ff4018dc')}
 if(f.hp<mhp*.45)for(let i of [-27,8,24]){
  for(let j=0;j<6;j++){let v=(T*18+j*4)%24;box(j%2?'#ff8b21':'#ffce37',i+sin(v+i)*3,-15-v,5-v/6,6-v/5)}
 }
 back()
}
function heroSprite(u){
 let {s,x,y,level}=u,p=teams[s]
 let floatY=s===3?round(sin(T*3.5+u.id)*2.5)-2:0
 let b=(s===3?floatY:round(sin(T*(u.walk?12:4)+u.id))),a=u.swing>0
 local(x,y,u.dir,1.24)
 oval('#261d1499',0,1,10,3)
 for(let i=0;i<8;i++){
  let ang=T*2.4+i*.7854
  box(p[3],round(Math.cos(ang)*12),round(sin(ang)*4)+1,2,2)
 }
 if(s!==3){
  box(dark,-5,-4,4,5+(u.walk?b:0));box(dark,1,-4,4,5-(u.walk?b:0))
 }
 ctx.translate(0,b)
 let flutter=round(sin(T*7+u.id))
 box(p[0],-9,-14,6,13+flutter);box(p[1],-8,-13,4,11+flutter);box('#ffd452',-8,-14,5,2)
 box(dark,-6,-13,12,10);box(p[1],-5,-12,10,8);box(p[2],-4,-12,8,7);box('#ffd452',-5,-6,10,2)
 box(dark,-6,-21,12,9)
 if(s===0){
  box('#d7e0f0',-5,-20,10,7);box('#ffffff',-4,-20,6,5);box(dark,-1,-17,6,3)
  box('#ffbe2e',-5,-24,10,3);box('#fff694',-3,-26,6,3)
  if(a){
   glow(12,-9,14,'#fff4a8aa')
   box(dark,5,-11,19,5);box('#fffbe0',6,-10,17,3);box('#ffbe2e',7,-13,3,9)
  }else{line(dark,6,-9,11,-21,4);line('#fffbe0',7,-9,12,-20,2);box('#ffbe2e',5,-11,7,3)}
 }else if(s===1){
  box('#6ea342',-4,-19,8,6);box('#97c956',-3,-19,5,4);box('#ff5640',-2,-17,5,2)
  box('#f5ebd0',-7,-23,3,5);box('#f5ebd0',4,-23,3,5);box('#ffae38',-4,-22,8,2)
  if(a){
   glow(14,-8,14,'#ff8b5caa')
   line(dark,5,-9,20,-6,5);box('#b9c6d6',13,-13,8,11);box('#ffffff',15,-12,5,9)
  }else{line(dark,6,-7,12,-20,4);box('#9aa8ba',9,-23,7,9);box('#eef5ff',11,-22,4,7)}
 }else if(s===2){
  box('#1e6e48',-5,-21,10,8);box('#4ad982',-4,-22,8,3);box('#ffd4a3',-2,-18,6,5);box(dark,2,-17,1,2)
  line('#7ef5b5',6,-20,12,-11,3);line('#7ef5b5',12,-11,6,-2,3);box('#ffffff',7,-19,1,16)
  if(a)glow(10,-11,10,'#9cffc8bb')
 }else{
  box('#f2e8d5',-4,-20,8,7);box('#321347',-2,-18,2,3);box('#321347',2,-18,2,3)
  box('#ffcf4a',-5,-23,10,2);box('#d978ff',-2,-25,4,2)
  line('#4f2e24',7,-2,9,-22,3);glow(9,-23,9,'#ea8cffdd');oval('#b347ff',9,-23,4,4);oval('#ffffff',9,-23,1,1)
 }
 if(u.hit>0)glow(0,-10,16,'#ffedeaff')
 box(dark,-10,-32,21,4);box('#ffcf47',-9,-31,Math.max(1,Math.ceil(19*u.hp/u.max)),2)
 let pips=Math.min(10,level||1)
 box(dark,-10,-37,21,4)
 for(let i=0;i<pips;i++)box(i>=5?'#fff380':p[3],-9+i*2,-36,1,2)
 back()
}
// 12 Distinct Faction Unit Models (Melee, Ranged, Guardian x 4 Factions)
function soldier(u){
 if(u.hero)return heroSprite(u)
 let {s,x,y,bow,guard,vet}=u,p=teams[s]
 let bob=round(sin(T*(u.walk?13:4)+u.id)),a=u.swing>0
 let sc=(guard?(s===1?1.18:1.12):.90)*(vet?1.07:1)
 local(x,y,u.dir,sc)
 oval('#2e261888',0,0,guard?8.5:7,2.4)

 if(s===0){
  // HUMANS: Footman, Crossbowman, Templar
  box(dark,-4,-3,3,4+(u.walk?bob:0));box(dark,1,-3,3,4-(u.walk?bob:0))
  ctx.translate(0,bob)
  if(guard){
   // Templar: flowing blue cape, gilded plate, crowned greathelm, kite shield, heavy warhammer/sword
   box(p[0],-8,-13,5,12);box(p[1],-7,-12,3,10)
   box(dark,-6,-12,12,10);box('#b9c8de',-5,-11,10,8);box(p[2],-4,-11,8,7);box('#ffd44a',-5,-6,10,2)
   box(dark,-5,-20,10,9);box('#dce6f5',-4,-19,8,7);box('#ffffff',-3,-19,5,4);box(dark,-2,-16,7,2);box(dark,1,-18,2,5)
   box('#ffbe2e',-4,-22,8,3);box('#fff694',-2,-23,4,2)
   if(a){box('#ffffff77',5,-11,15,6);box(dark,4,-9,15,4);box('#fffbe0',5,-8,13,2);box('#ffbe2e',7,-11,2,8)}
   else{line(dark,5,-8,9,-19,4);line('#fffbe0',6,-8,10,-18,2);box('#ffbe2e',4,-10,7,2)}
   box(dark,-7,-11,8,10);box('#ffd04a',-6,-10,6,8);box(p[2],-5,-9,4,6);box('#ffffff',-4,-8,2,4)
  }else if(bow){
   // Crossbowman: steel kettle hat, blue brigandine, horizontal wooden crossbow
   box('#6e3f24',-7,-13,3,7);box('#fff2c2',-7,-15,3,2)
   box(dark,-5,-11,10,9);box(p[1],-4,-10,8,7);box(p[2],-3,-10,6,6);box('#c99442',-4,-5,8,2)
   box(dark,-5,-17,10,7);box('#ffcf9e',-3,-15,7,5);box(dark,2,-14,1,2)
   box(dark,-7,-18,14,3);box('#a6b6cc',-6,-18,12,2);box('#eef5ff',-4,-19,8,2)
   // Horizontal crossbow
   box('#6e3d20',3,-9,10,3);box('#b8c7dc',9,-12,3,9);box('#fff6c9',11,-9,4,1)
  }else{
   // Footman: steel sallet, blue plume, heater shield & broadsword
   box(dark,-5,-11,10,9);box(p[0],-4,-10,8,7);box(p[2],-3,-10,6,6);box('#e8ad41',-4,-5,8,2)
   box(dark,-5,-17,10,7);box('#9eb0c9',-4,-16,8,5);box('#eef5ff',-3,-17,6,3);box(dark,-1,-14,6,2);box('#f5c998',2,-14,2,3)
   box(p[2],-6,-20,7,3);box(p[3],-5,-21,4,2)
   if(a){box('#ffffff66',5,-10,13,5);box(dark,4,-8,13,4);box('#f6f7d8',5,-7,11,2);box('#ffc14d',6,-10,2,6)}
   else{line(dark,5,-7,8,-16,3);line('#ebf0ec',6,-7,9,-15,1);box('#ffcd45',4,-8,6,2)}
   box(dark,-6,-10,7,8);box('#dad7cd',-5,-9,5,6);box(p[2],-4,-8,3,4)
  }
 }else if(s===1){
  // ORCS: Grunt, Headhunter, Juggernaut
  box('#486e2b',-5,-3,4,4+(u.walk?bob:0));box('#486e2b',1,-3,4,4-(u.walk?bob:0))
  ctx.translate(0,bob)
  if(guard){
   // Juggernaut: massive horned iron brute with spiked pauldrons & colossal war-maul
   box(dark,-7,-13,14,11);box('#5c8a35',-6,-12,12,9);box('#7db048',-5,-12,9,6);box(p[1],-6,-7,12,3)
   box('#474c5c',-8,-14,5,5);box('#474c5c',3,-14,5,5);box('#f2e6c9',-8,-16,2,3);box('#f2e6c9',6,-16,2,3)
   box(dark,-5,-21,10,9);box('#5c8a35',-4,-19,8,6);box('#424859',-5,-21,10,4);box('#ff4a38',-1,-17,5,2)
   box('#f5ebd0',-7,-23,3,5);box('#f5ebd0',4,-23,3,5)
   if(a){box('#ff966677',5,-11,16,7);line(dark,4,-9,19,-7,4);box('#6f798c',13,-14,8,11);box('#d8e2f0',15,-13,5,9)}
   else{line(dark,5,-6,11,-20,4);box('#5c6678',8,-23,8,9);box('#cbd7e8',10,-22,4,7)}
   box(dark,-7,-10,7,8);box('#592d27',-6,-9,5,6);box('#d8c8a8',-5,-8,2,2)
  }else if(bow){
   // Headhunter: lean red-warpainted orc with feather crest & raised throwing axe
   box('#733324',-7,-12,3,6);box('#ccd6e3',-7,-14,3,3)
   box(dark,-5,-11,10,9);box('#6ca13d',-4,-10,8,7);box(p[2],-4,-8,8,3);box('#8ec255',-3,-10,5,3)
   box(dark,-4,-17,9,7);box('#6ca13d',-3,-16,7,5);box('#ff4a38',-2,-15,6,2);box('#fff1aa',3,-13,1,2)
   box(p[2],-6,-21,6,4);box('#ffae38',-5,-22,4,2)
   // Raised throwing axe/javelin
   if(a){line('#693b22',4,-11,13,-14,2);box('#dbe5f0',10,-17,5,6);box(p[2],11,-15,3,2)}
   else{line('#693b22',5,-7,9,-16,2);box('#dbe5f0',7,-18,5,5);box(p[2],8,-16,3,2)}
  }else{
   // Grunt: green hunched warrior, red harness, tusks, wicked iron cleaver
   box(dark,-6,-11,12,9);box('#649639',-5,-10,10,7);box('#85ba4e',-4,-10,6,5);box(p[1],-5,-6,10,2);box('#525869',-6,-11,4,4)
   box(dark,-5,-17,10,7);box('#649639',-4,-16,8,6);box('#85ba4e',-3,-16,5,4);box('#fff1aa',3,-13,1,3);box('#351729',1,-15,2,2)
   box('#291c24',-3,-20,4,3);box('#ff6b4a',-2,-21,2,2)
   if(a){box('#ffaa7766',5,-10,13,6);line(dark,4,-8,16,-7,3);box('#b5c2d1',10,-12,7,7);box('#ffffff',12,-11,4,5)}
   else{line(dark,5,-6,9,-16,3);box('#9eaab8',7,-18,6,6);box('#eef5ff',9,-17,3,4)}
   box(dark,-6,-9,6,6);box('#78342a',-5,-8,4,4);box('#ffd466',-4,-7,2,2)
  }
 }else if(s===2){
  // ELVES: Bladedancer, Longbowman, Grove Warden (Treant!)
  if(guard){
   // Grove Warden (Treant): gnarled bark sentinel, glowing emerald eyes & chest rune, antler crown, living glaive
   box('#472c1c',-5,-4,4,5+(u.walk?bob:0));box('#472c1c',1,-4,4,5-(u.walk?bob:0))
   ctx.translate(0,bob)
   box(dark,-7,-15,14,12);box('#5e3b24',-6,-14,12,10);box('#825434',-5,-14,7,8)
   // Glowing emerald chest rune & moss shoulders
   box('#45f08f',-2,-11,4,5);box('#d9ffe6',-1,-10,2,3)
   box('#257d46',-7,-16,5,4);box('#257d46',2,-16,5,4);box('#64db79',-6,-17,4,2);box('#64db79',3,-17,4,2)
   // Bark head + antlers
   box(dark,-5,-22,10,8);box('#6e452b',-4,-21,8,6);box('#6effa8',-2,-18,2,2);box('#6effa8',2,-18,2,2)
   line('#4f311e',-3,-22,-7,-27,2);line('#4f311e',3,-22,7,-27,2);box('#7ef59b',-8,-28,3,2);box('#7ef59b',6,-28,3,2)
   // Living wood war-glaive
   if(a){glow(13,-10,11,'#7ef5a899');line('#5c3a21',4,-8,18,-10,3);box('#a8ffce',13,-14,7,6)}
   else{line('#5c3a21',6,-3,9,-22,3);box('#82f5b4',8,-25,5,7);box('#ffffff',9,-24,2,5)}
  }else{
   box('#1d4736',-3,-3,2,4+(u.walk?bob:0));box('#1d4736',1,-3,2,4-(u.walk?bob:0))
   ctx.translate(0,bob)
   if(bow){
    // Longbowman: deep emerald hood, leaf cloak, tall golden recurved longbow
    box(p[0],-7,-12,4,10);box('#fff2c2',-7,-16,3,3)
    box(dark,-4,-11,9,9);box(p[1],-3,-10,7,7);box(p[2],-2,-10,5,6);box('#ffd452',-3,-5,7,1)
    box(dark,-5,-18,10,8);box(p[1],-4,-17,8,7);box(p[2],-4,-18,7,3);box('#ffd9ad',0,-15,4,4);box(dark,2,-14,1,2)
    // Tall recurved golden longbow + emerald nocked arrow
    line('#d9a338',5,-19,10,-10,2);line('#d9a338',10,-10,5,-1,2);box('#fff6cf',6,-18,1,16)
    line('#8cffb5',5,-10,13,-10,2)
   }else{
    // Bladedancer: agile emerald tunic, golden circlet, twin curved silver moon-blades!
    box(p[0],-7,-12,4,9);box(p[2],-6,-11,2,7)
    box(dark,-4,-11,9,9);box(p[1],-3,-10,7,7);box(p[2],-2,-10,5,6);box('#ffd452',-3,-6,7,2)
    box(dark,-4,-17,9,7);box('#ffd9ad',-2,-15,6,5);box(dark,2,-14,1,2);box('#f5d87a',-4,-17,8,3);box('#ffd452',-3,-16,6,1)
    line('#ebc990',-2,-13,-6,-15,2)
    // Dual curved moon-blades!
    if(a){
     glow(10,-10,10,'#a8ffce88')
     line('#d8f0ff',4,-9,16,-13,2);line('#ffffff',5,-8,15,-12,1)
     line('#b8d8f0',-3,-8,-12,-14,2)
    }else{
     line('#e4f5ff',4,-7,11,-16,2);line('#ffffff',5,-7,10,-15,1)
     line('#c4dff0',-4,-6,-10,-13,2)
    }
   }
  }
 }else{
  // UNDEAD: Skeleton Warrior, Floating Necro Acolyte, Death Knight
  if(guard){
   // Death Knight: obsidian horned plate, blazing violet eyes, tattered mantle, huge runic scythe/greatsword
   box(dark,-4,-3,3,4+(u.walk?bob:0));box(dark,1,-3,3,4-(u.walk?bob:0))
   ctx.translate(0,bob)
   box('#33144d',-8,-13,5,12);box(p[1],-7,-12,3,10)
   box(dark,-6,-13,12,11);box('#322a45',-5,-12,10,9);box('#574875',-4,-12,7,7);box('#e3d9c5',-3,-9,6,2);box('#e3d9c5',-2,-6,4,1)
   box(dark,-5,-21,10,9);box('#42365c',-4,-20,8,7);box('#f2e8d5',-3,-18,6,5);box('#ff5cff',-2,-17,2,2);box('#ff5cff',2,-17,2,2)
   box('#d8cde8',-6,-24,2,5);box('#d8cde8',4,-24,2,5)
   // Runic dark scythe/blade
   if(a){glow(13,-10,13,'#d96bff99');line(dark,4,-9,19,-11,3);box('#f5a6ff',12,-15,8,5);box('#ffffff',14,-14,4,3)}
   else{line('#4a3c63',6,-3,9,-22,3);line('#e38cff',9,-22,16,-18,3);box('#ffffff',11,-21,4,2)}
  }else if(bow){
   // Necro Acolyte: floating hooded purple robe, glowing eyes, crooked skull-orb staff
   let floatBob=round(sin(T*3.8+u.id)*2.2)-2
   ctx.translate(0,floatBob)
   box(dark,-5,-12,10,12);box('#32134a',-4,-11,8,10);box(p[1],-3,-10,6,9);box(p[2],-2,-9,3,7)
   box(dark,-5,-19,10,8);box('#2b1042',-4,-18,8,7);box(p[1],-3,-19,6,2);box('#f28cff',-1,-15,2,2);box('#f28cff',3,-15,2,2)
   // Arcane staff with glowing purple orb
   line('#52372d',6,-1,8,-19,2);glow(8,-20,8,'#e378ffcc');oval('#b347ff',8,-20,3,3);box('#ffffff',7,-21,2,2)
  }else{
   // Skeleton Warrior: exposed bone limbs & ribcage, purple shroud, rusted scimitar & bone buckler
   box('#dfd5be',-3,-3,2,4+(u.walk?bob:0));box('#dfd5be',1,-3,2,4-(u.walk?bob:0))
   ctx.translate(0,bob)
   box('#3d1b59',-6,-11,4,9)
   box(dark,-4,-11,8,8);box('#281c36',-3,-10,6,6);box('#ebe1cc',-3,-10,6,1);box('#ebe1cc',-3,-8,6,1);box('#ebe1cc',-2,-6,4,1);box('#ebe1cc',-1,-10,2,6)
   box(dark,-4,-17,8,7);box('#f2e8d5',-3,-16,6,5);box('#9b30ff',-1,-15,2,2);box('#9b30ff',2,-15,1,2)
   if(a){box('#df8aff66',4,-10,12,5);line(dark,4,-8,14,-11,3);line('#d0d6e0',5,-8,13,-10,2)}
   else{line(dark,4,-6,8,-15,3);line('#bcc4d4',5,-6,9,-14,1)}
   box(dark,-6,-10,6,7);box('#cfc4ae',-5,-9,4,5);box(p[2],-4,-8,2,3)
  }
 }

 if(vet)cross(-4,-22,'#fff59e',1)
 if(u.haste>0)cross(0,-24,'#ffaa55',2)
 if(u.hit>0)glow(0,-8,12,'#ffedeaff')
 if(u.hp<u.max){box(dark,-6,-25,13,3);box(p[3],-5,-24,Math.ceil(11*u.hp/u.max))}
 back()
}
function worker(f,i){
 let t=f.miners[i],s=f.s,dir=f.x<C.x?1:-1,q=Math.min(1,Math.max(0,(t<.5?t:1-t)*2.35)),p=teams[s]
 let x=f.x+dir*(44+q*98)+i*6,y=f.y+(f.y<C.y?-52:74)*q
 local(x,y,dir*(t<.5?1:-1),.95)
 oval('#2e231990',0,0,6,2)
 ctx.translate(0,round(sin(T*15+i)))
 box(dark,-3,-3,3,4);box(dark,1,-3,3,4);box(p[0],-4,-9,8,7);box(p[2],-3,-8,6,5)
 box('#5a3125',-4,-14,9,7);box(s===1?'#75a843':s===3?'#ebe1cc':'#ffbc77',0,-12,5,4);box(dark,3,-11,1,2)
 box('#8b4e17',-5,-15,10,4);box('#ffb723',-4,-16,8,4);box('#ffe46a',-5,-13,11,2)
 if(t>.5){box('#613319',-8,-10,6,8);box('#ffbd24',-8,-12,5,5);box('#fff47a',-7,-13,3,3)}
 else{line('#693827',3,-5,8,-12,2);line(dark,6,-14,12,-10,2);line('#e8e4d6',6,-14,12,-10)}
 back()
}

// 12 Distinct Faction Structures (Defense, Population, Resources x 4 Factions)
function structureSprite(b,defLv=0){
 let s=b.s,p=teams[s];stone=s
 local(b.x,b.y+6,1,1.04)
 oval('#263b1f77',1,2,23,7);oval('#7a5b3e',0,1,20,5);oval('#b5905c',0,0,18,4)

 if(b.kind===0){
  // DEFENSE STRUCTURES
  if(s===0){
   // Humans: Guard Spire
   masonry(-9,-31,18,32);masonry(-11,-35,22,6)
   for(let i=-10;i<=6;i+=8)masonry(i,-39,4,4)
   roof(0,-37,13,17,p);windowSlit(0,-24)
   box(p[0],-4,-11,8,10);box(p[2],-3,-11,6,8);box('#ffd870',-1,-9,2,5)
   if(defLv>=4){glow(0,-55,11,p[3]+'aa');oval(dark,0,-55,3,3);oval(p[3],0,-55,2,2);box('#ffffff',-1,-56,1,1)}
  }else if(s===1){
   // Orcs: Spike Tower with blazing brazier
   masonry(-10,-26,20,27)
   box('#47271c',-11,-28,3,29);box('#47271c',8,-28,3,29);box('#693926',-13,-29,26,5)
   // Palisade bone spikes around platform
   for(let i=-12;i<=10;i+=6)line('#f2e4c2',i,-29,i+(i<0?-2:2),-36,2)
   // Crimson warhide banner
   box(p[0],-6,-22,12,11);box(p[2],-5,-21,10,8);box('#ffdf78',-2,-19,4,4)
   // Flaming brazier pit at top
   box('#2d2530',-7,-33,14,5)
   glow(0,-37,15,defLv>=4?'#ff5e1fcc':'#ff8a2899')
   box('#ff6b1a',-5,-36,10,4);box('#ffdf66',-3,-38-round(sin(T*9+b.id)*2),6,4);box('#ffffcc',-1,-39-round(sin(T*9+b.id)*2),2,3)
  }else if(s===2){
   // Elves: Moon Spire with emerald canopy & floating prism
   masonry(-7,-32,14,33);box('#eef5e4',-5,-31,4,30)
   bush(-7,-29,8,1);bush(7,-29,8,0);windowSlit(0,-19)
   // Twin crescent horns holding a floating starlight crystal
   line('#ffd65e',-7,-33,-11,-43,2);line('#ffd65e',7,-33,11,-43,2)
   let fy=-42+round(sin(T*3.2+b.id)*2)
   glow(0,fy,defLv>=4?16:12,'#82ffb4bb')
   for(let j=-6;j<=6;j++){let w=max1(4-round(Math.abs(j)*.6));box('#166b48',-w-1,fy+j,w*2+3);box('#7ef5b5',-w,fy+j,w*2+1);box('#ffffff',-1,fy+j,2)}
  }else{
   // Undead: Bone Obelisk with crackling soul-orb
   for(let j=0;j<32;j++){let w=10-round(j*.16);box(dark,-w-1,-j,w*2+3);box(j%6<3?'#3b3252':'#574a75',-w,-j,w*2+1);box('#7c6aa3',-w,-j,Math.max(2,w-2))}
   // Rib-cage bone spikes jutting out
   for(let r=0;r<3;r++){line('#ebe1cc',-9,-8-r*8,-14,-11-r*8,2);line('#ebe1cc',9,-8-r*8,14,-11-r*8,2)}
   box('#d478ff',-1,-24,2,14)
   let oy=-38+round(sin(T*3.6+b.id)*2)
   glow(0,oy,defLv>=4?17:13,'#d96bffcc');oval('#5c1d8c',0,oy,5,5);oval('#f2a8ff',0,oy,3,3);box('#ffffff',-1,oy-1,2,2)
  }
 }else if(b.kind===1){
  // POPULATION STRUCTURES
  if(s===0){
   // Humans: Knight Hall
   masonry(-15,-16,30,17)
   box('#472b1c',-15,-16,2,17);box('#472b1c',13,-16,2,17);box('#472b1c',-15,-10,30,2)
   for(let j=0;j<=13;j++){let w=17-round(j*.85);box(dark,-w-1,-16-j,w*2+3);box(p[0],-w,-16-j,w*2+1);box(p[2],-w,-16-j,w+2);box(p[3],-w,-16-j,Math.max(2,round(w*.4)))}
   masonry(7,-31,5,10)
   let sm=(T*10+b.id)%14;box('#dad6e466',9+round(sin(T*3+b.id)*2),-33-sm,3,3)
   box(dark,-4,-9,8,10);box('#804224',-3,-8,6,9);box('#ffbd4a',-2,-6,4,4)
   windowSlit(-10,-13);windowSlit(10,-13);pennant(-12,-35,s,9)
  }else if(s===1){
   // Orcs: War Camp (spiked warhide dome with bone tusks & smoke pit)
   for(let j=0;j<=22;j++){
    let w=round(18*Math.sqrt(1-(j/24)**2))
    box(dark,-w-1,-j,w*2+3);box(j%4===0?'#6e2620':p[0],-w,-j,w*2+1);box(p[2],-w,-j,Math.max(2,round(w*.75)))
   }
   // Curved ivory tusk ribs crossing the camp
   line('#f2e4be',-16,-2,-6,-24,3);line('#f2e4be',16,-2,6,-24,3)
   box(dark,-5,-10,10,11);box('#2b151c',-4,-9,8,10);box('#ff7b24',-2,-4,4,4)
   let sm=(T*12+b.id)%15;box('#54485488',round(sin(T*3.5+b.id)*2),-25-sm,4,3)
   pennant(-15,-30,s,10)
  }else if(s===2){
   // Elves: Star Pavilion (curved emerald leaf pagoda & white marble pillars)
   box('#d8dfc4',-14,-2,28,3)
   for(let px of [-12,-5,5,12])box('#eef5e4',px,-15,3,14)
   glow(0,-8,11,'#a8ffce66');box('#2a6b4e',-4,-12,8,11);box('#d9ffe6',-2,-10,4,7)
   // Layered sweeping emerald-and-gold canopy roof
   for(let j=0;j<=14;j++){
    let w=round(20-j*1.05+(j<3?2:0))
    box(dark,-w-1,-14-j,w*2+3);box(p[0],-w,-14-j,w*2+1);box(p[2],-w,-14-j,w+2);if(j%4===0)box('#ffd65e',-w,-14-j,w*2+1)
   }
   oval('#ffd65e',0,-31,4,4);oval('#163834',1,-32,3,3)
  }else{
   // Undead: Crypt Vault (domed gothic bone mausoleum with glowing violet portal)
   masonry(-15,-17,30,18)
   for(let j=0;j<=12;j++){
    let w=round(16*Math.sqrt(1-(j/14)**2))
    box(dark,-w-1,-17-j,w*2+3);box('#352a4d',-w,-17-j,w*2+1);box(p[1],-w,-17-j,w)
   }
   // Iron roof spikes
   for(let sx of [-13,0,13])line('#b5adc9',sx,-17-(sx?1:11),sx,-25-(sx?1:10),2)
   // Glowing violet crypt doorway + skull keystone
   oval(dark,0,-6,6,8);box(dark,-6,-6,12,7);glow(0,-6,12,'#c45cff99');oval('#b347ff',0,-5,4,6);box('#f8c4ff',-1,-8,2,5)
   box('#efe7ce',-3,-16,6,4);box(dark,-2,-15,1,2);box(dark,1,-15,1,2)
   let sp=(T*11+b.id)%16;box('#e39cff88',sin(T*4+b.id)*7,-20-sp,2,3)
  }
 }else{
  // RESOURCE STRUCTURES
  if(s===0){
   // Humans: Windmill
   masonry(-11,-24,22,25);roof(0,-24,13,12,p)
   box(dark,-4,-9,8,10);box('#ff8b24',-3,-8,6,8);box('#fff296',-2,-6,4,4)
   box('#9e5a16',11,-4,7,5);box('#ffcf38',12,-5,5,4);box('#fff69e',12,-5,3,2)
   let ang=T*1.9+b.id
   for(let k=0;k<4;k++){
    let a=ang+k*1.5708,cx=0,cy=-20,ex=round(Math.cos(a)*17),ey=cy+round(sin(a)*17)
    line('#4a2d1e',cx,cy,ex,ey,2)
    let sx=round(Math.cos(a+.28)*14),sy=cy+round(sin(a+.28)*14)
    line('#f5e5ba',round(cx+ex*.35),round(cy+(ey-cy)*.35),sx,sy,3)
   }
   oval(dark,0,-20,3,3);oval('#ffcf54',0,-20,2,2)
  }else if(s===1){
   // Orcs: Slag Forge (molten furnace, chimney, sparks & gold ingots)
   masonry(-14,-18,28,19);masonry(5,-33,8,16)
   // Rising dark smoke & orange sparks from chimney
   let sm=(T*14+b.id)%18
   box('#3d323d88',8+round(sin(T*4+b.id)*2),-35-sm,5,4)
   box('#ffaa38',9-round(sin(T*7+b.id)*3),-34-(sm*1.3)%18,2,2)
   // Molten furnace arch
   oval(dark,-3,-6,7,7);box(dark,-10,-6,14,7);glow(-3,-6,14,'#ff6a18aa')
   oval('#ff5a14',-3,-5,5,5);box('#ffdf66',-5,-7,4,4);box('#ffffcc',-4,-6,2,2)
   // Anvil + smelted gold bars
   box('#474c5c',10,-5,8,5);box('#9ca7bd',10,-6,8,2)
   box('#ffcf38',-16,-4,6,4);box('#fff69e',-15,-5,4,2)
  }else if(s===2){
   // Elves: Sun Well (alabaster mana spring with shimmering water & rising gold motes)
   oval(dark,0,-5,16,9);oval('#dce4cf',0,-6,15,8);oval('#eef5e4',0,-7,13,6)
   oval('#26a8b8',0,-7,11,5);oval('#7ef5d8',0,-7,8,3)
   // Twin arched silverwood boughs + golden sun crest
   line('#cfd9bd',-13,-7,-8,-25,3);line('#cfd9bd',13,-7,8,-25,3);line('#cfd9bd',-8,-25,8,-25,3)
   bush(-11,-24,7,1);bush(11,-24,7,0)
   glow(0,-14,15,'#ffe87588')
   for(let j=0;j<5;j++){let my=-8-((T*14+j*5+b.id)%19);box(j%2?'#fff69e':'#82ffcf',round(sin(T*3+j*1.7)*7),my,2,2)}
   oval('#ffd65e',0,-27,4,4);box('#ffffff',-1,-28,2,2)
  }else{
   // Undead: Soul Altar (obsidian dais, curved bone pillars & spinning necromantic gold vortex)
   masonry(-14,-6,28,7);masonry(-10,-10,20,5)
   line('#dfd5be',-12,-10,-15,-27,3);line('#dfd5be',12,-10,15,-27,3)
   box('#3b2f54',-14,-20,4,10);box('#3b2f54',10,-20,4,10)
   let cy=-20+round(sin(T*3+b.id)*2)
   glow(0,cy,16,'#cf6effaa')
   for(let k=0;k<6;k++){
    let a=T*2.8+k*1.0472
    box(k%2?'#ffdf66':'#e696ff',round(Math.cos(a)*10),cy+round(sin(a)*5),3,3)
   }
   oval('#7d26cf',0,cy,4,5);oval('#ffea85',0,cy,2,3)
  }
 }
 if(b.flash>0)glow(0,-14,22,'#ff4a1cdc')
 if(b.hp<b.maxHp){
  box(dark,-16,7,32,5);box(p[2],-15,8,Math.max(1,Math.ceil(30*b.hp/b.maxHp)),3);box(p[3],-15,8,Math.max(1,Math.ceil(30*b.hp/b.maxHp)),1)
 }
 back();stone=0
}
const max1=v=>Math.max(1,v)

function draw(g,t){
 T=t
 ctx.fillStyle=landBg;ctx.fillRect(0,0,field.width,field.height)
 ctx.save()
 ctx.translate(viewOx,viewOy)
 ctx.scale(viewScale,viewScale)
 ctx.drawImage(land,-PAD_X,-PAD_Y)
 shrine(g);weather(g,t)
 let pf=g.teams[g.player]
 if(pf&&!pf.dead&&g.state==='play'){
  if(pf.stance===2){
   for(let i=0;i<24;i++){let a=i*6.283/24+T;box('#ffdf78',C.x+Math.cos(a)*76,C.y+sin(a)*54,4,3)}
  }else if(pf.stance===3&&pf.goal&&!pf.goal.dead){
   for(let i=0;i<24;i++){let a=i*6.283/24-T*1.4;box('#ff7256',pf.goal.x+Math.cos(a)*56,pf.goal.y+sin(a)*34,4,3)}
  }
 }
 for(let f of g.teams){
  castle(f)
  if(f.dead)continue
  let x=f.x+(f.x<C.x?142:-142),y=f.y+(f.y<C.y?-80:80)
  cross(x+8,y-8,'#fffccc',round(3+sin(4*T)*2));f.miners.forEach((v,i)=>worker(f,i))
  if(f.ward>g.tt){
   for(let j=0;j<20;j++){
    const a=j*Math.PI/10+g.t*.5
    box('#86efff',f.x+Math.cos(a)*57,f.y-8+Math.sin(a)*44,4,3)
   }
  }
  let p=teams[f.s],mhp=f.maxHp||MAXHP
  box(dark,f.x-36,f.y+28,72,7);box(p[2],f.x-35,f.y+29,Math.ceil(f.hp/mhp*70),5);box(p[3],f.x-35,f.y+29,Math.ceil(f.hp/mhp*70),2)
  if(g.player===f.s){local(f.x-47,f.y+30,1,1.25);box('#663b19',-6,-3,13,8);box('#ffcd45',-5,-2,11,6);for(let i of [-5,-1,3])box('#fff589',i,-5,3,5);back()}
 }
 if(pf&&!pf.dead&&g.state==='play'&&pf.buildGoal>=0){
  let plot=g.nextPlot(pf,pf.buildGoal)
  if(plot){
   let sp=structInfo(pf.s,pf.buildGoal)
   for(let i=0;i<16;i++){let a=i*6.283/16+T*2;box('#ffdf78',plot.x+Math.cos(a)*20,plot.y+4+sin(a)*8,3,2)}
   ctx.save();ctx.font='bold 11px "Trebuchet MS",Arial,sans-serif';ctx.textAlign='center'
   let lbl=sp.name+' '+Math.floor(pf.gold)+'/'+sp.cost+'g'
   ctx.fillStyle='#101322';ctx.fillText(lbl,plot.x+1,plot.y-13);ctx.fillStyle='#ffe37d';ctx.fillText(lbl,plot.x,plot.y-14)
   ctx.restore()
  }
 }
 stone=0
 let actors=[...g.structures,...g.units].sort((a,b)=>a.y-b.y)
 for(let a of actors){if(a.structure)structureSprite(a,g.teams[a.s].lv[1]);else soldier(a)}
 for(let e of g.fx){
  let k=1-e.left/e.d,x=e.x,y=e.y-8,X=e.X,Y=e.Y-9,p=teams[e.s]
  if(e.type==='coin'){
   glow(x+34,y-36-k*22,9,'#ffe65266')
   oval('#9c5922',x+34,y-36-k*22,5,5);oval('#ffe652',x+34,y-37-k*22,4,4);continue
  }
  if(e.type==='storm'){
   glow(X,Y,22,p[3]+'aa')
   line(p[0],x,y-16,X,Y,7);line(p[2],x,y-16,X,Y,4);line('#ffffff',x,y-16,X,Y,2);continue
  }
  if(e.type==='nova'||e.type==='cleave'||e.type==='soulstorm'){
   let r=round(25+k*122)
   let col=e.type==='nova'?'#fff39c':e.type==='cleave'?'#ff9868':'#df8aff'
   glow(x,y-6,r,col+'77')
   for(let j=0;j<28;j++){let a=j*6.283/28+k*2.2;box(col,x+Math.cos(a)*r,y-6+sin(a)*r*.65,5,3)}
   for(let j=0;j<16;j++){let a=j*6.283/16-k*1.5;box('#ffffff',x+Math.cos(a)*r*.6,y-6+sin(a)*r*.4,3,2)}
   continue
  }
  if(e.type==='levelup'){
   glow(x,y-12-k*28,28,'#ffe66ebb')
   for(let j=0;j<12;j++)box('#fff8a8',x+sin(j*1.9)*16,y-k*40-j*3,3,4)
   continue
  }
  if(e.type==='build'){
   let r=round(10+k*26)
   glow(x,y-8,r,'#ffe68088')
   for(let j=0;j<12;j++){let a=j*6.283/12+k;box(j%2?'#fff6b8':'#e6cf98',x+Math.cos(a)*r,y-4+sin(a)*r*.5,4-2*k,4-2*k)}
   continue
  }
  if(e.type==='tower'||e.type==='watchbolt'){
   y-=e.type==='tower'?42:30
   let a=x+(X-x)*k,b=y+(Y-y)*k-(e.type==='tower'?14:10)*sin(k*Math.PI)
   let k0=Math.max(0,k-.14),a0=x+(X-x)*k0,b0=y+(Y-y)*k0-(e.type==='tower'?14:10)*sin(k0*Math.PI)
   glow(a,b,e.type==='tower'?13:9,p[3]+'bb')
   line(p[1],a0,b0,a,b,e.type==='tower'?5:4);line(p[3],a0,b0,a,b,e.type==='tower'?3:2);box('#ffffff',a-1,b-1,3,3)
   continue
  }
  if(e.type==='axe'){
   let a=x+(X-x)*k,b=y+(Y-y)*k-16*sin(k*Math.PI),spin=k*14
   line('#693b22',a-Math.cos(spin)*4,b-sin(spin)*4,a+Math.cos(spin)*4,b+sin(spin)*4,2)
   box('#e2ecf7',a+Math.cos(spin)*3-2,b+sin(spin)*3-2,4,4);box('#ff7052',a,b,2,2)
   continue
  }
  if(e.type==='orb'){
   let a=x+(X-x)*k,b=y+(Y-y)*k-8*sin(k*Math.PI)
   glow(a,b,9,'#d96bffcc');oval('#7d26cf',a,b,3,3);box('#ffffff',a-1,b-1,2,2)
   continue
  }
  if(e.type==='bolt'||e.type==='arrow'||e.type==='volley'){
   let a=x+(X-x)*k,b=y+(Y-y)*k-12*sin(k*Math.PI)
   let k0=Math.max(0,k-.12),a0=x+(X-x)*k0,b0=y+(Y-y)*k0-12*sin(k0*Math.PI)
   if(e.type==='volley'||e.type==='arrow')glow(a,b,e.type==='volley'?9:6,'#8cffbe88')
   line(dark,a0,b0,a,b,e.type==='volley'?4:3)
   line(e.type==='volley'||e.type==='arrow'?'#a8ffce':p[3],a0,b0,a,b,2);box('#ffffff',a,b,3,2)
  }else for(let j=0;j<8;j++)box(e.type==='dust'?'#f0db9d':j%2?'#fffddb':'#ffb53b',X+sin(j*4.2)*k*14,Y+Math.cos(j*4.2)*k*14,4-2*k,4-2*k)
 }
 if(g.popups?.length){
  ctx.save()
  ctx.font='bold 14px "Trebuchet MS",Arial,sans-serif'
  ctx.textAlign='center'
  for(let pop of g.popups){
   let k=1-pop.left/pop.d
   ctx.globalAlpha=Math.min(1,(1-k)*1.8)
   let px=round(pop.x),py=round(pop.y-k*26)
   ctx.fillStyle='#121524'
   ctx.fillText(pop.text,px+1,py+1)
   ctx.fillText(pop.text,px-1,py)
   ctx.fillStyle=pop.color
   ctx.fillText(pop.text,px,py)
  }
  ctx.restore()
 }
 ctx.restore()
}
