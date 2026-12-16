const vista=document.querySelector('#vista'),sky=document.createElement('canvas')
let vw=640,vh=360,scaleArt=1
function scene(){
 let prior=ctx
 vw=Math.max(300,Math.min(960,Math.round(360*innerWidth/innerHeight)))
 vista.width=sky.width=vw;vista.height=sky.height=vh
 ctx=sky.getContext('2d');seed=7751
 const w=vw,h=vh,m=w/2
 function gradient(y,Y,c,d){
  let a=c.match(/../g).map(x=>parseInt(x,16)),b=d.match(/../g).map(x=>parseInt(x,16))
  for(let i=y;i<Y;i++)box('#'+a.map((v,k)=>round(v+(b[k]-v)*(i-y)/(Y-y)).toString(16).padStart(2,'0')).join(''),0,i,w)
 }
 gradient(0,92,'131433','54457e');gradient(92,161,'54457e','db718a');gradient(161,208,'db718a','ffc884')
 for(let i=0;i<360;i++){
  let x=R(w),y=R(124)
  box(['#ffa89d','#bdbce5','#796ea8'][R(3)],x,y)
  if(i%15===0)cross(x,y,'#ffe8be',1)
 }
 let sx=round(w*.76),sy=135
 glow(sx,sy,78,'#ffb98688')
 oval('#ffbc82',sx,sy,28,28);oval('#ffe8a6',sx,sy-1,27,27);oval('#fff8d4',sx-3,sy-4,19,19)
 for(let i=0;i<6;i++)box('#fba379',sx-25,sy+6+i*4,51,1)
 for(let i=0;i<64;i++){
  let x=R(w),y=84+R(101),r=15+R(42),shade=y<128?'#76568b':'#c36a85'
  if(x>sx-30&&x<sx+30&&Math.abs(y-sy)<21)continue
  for(let j=0;j<7;j++){
   let a=x+R(r)-r*.5,b=y-R(6),v=4+R(22)
   oval(y<128?'#9b668c':'#f98f87',a,b+1,v,2);oval(shade,a,b,v,2)
  }
  box('#ffb38b',x-r,y+6,r,1)
 }
 function ridge(y,A,base,shade,rim,freq){
  let jitter=0,prev=y
  for(let i=0;i<w;i++){
   jitter=clamp(jitter+rand()*2.2-1.1,-3,3)
   let b=round(y+A*(.45*sin(i*freq+1.3)+.28*sin(i*.09)+.15*sin(i*.17))+jitter-21*Math.abs(i-m)/m)
   box(base,i,b,1,234-b)
   if(b>prev){box(shade,i,b,1,5+R(12));box(rim,i,b,1,1+R(3))}
   prev=b
  }
 }
 ridge(185,32,'#995580','#c6708d','#ffae96',.04)
 ridge(201,29,'#654576','#92537d','#da7c90',.028)
 ridge(221,23,'#423563','#564272','#79507b',.046)
 gradient(231,360,'885387','202544')
 for(let i=0;i<1650;i++){
  let x=R(w),y=232+R(128)
  box(Math.abs(x-sx)<9+R(62)?'#ffb67e':'#b876a144',x,y,1+R(16))
 }
 function fir(x,y,h,c,light){
  box(c,x-1,y-h,2,h)
  for(let j=0;j<h*.86;j++){
   let width=round((.13+.095*((j% (h/4))/(h/4)))*j)+R(2)
   box(c,x-width,y-h+j,width*2+1)
   if(light&&R(4)===1)box(light,x+(x<m?width:-width),y-h+j,1+R(2))
  }
 }
 for(let i=0;i<w;i+=3){
  let y=235+round(4*sin(i/15)+6*sin(i*.04))
  fir(i,y,6+R(18),'#342955','#704077')
  box('#352b58',i,y-3,4,8)
 }
 function tower(x,y,b,h,spire=true){
  box('#1b1b38',x-b-1,y-h,b*2+3,h)
  for(let j=0;j<h;j+=4){
   for(let i=-b;i<b;i+=6)box(i>0?'#423459':'#2e284e',x+i,y-h+j,Math.min(5,b-i),3)
   box('#a2587d',x+b,y-h+j,1,4)
  }
  for(let j=8;j<h-4;j+=18)for(let k=-1;k<=1;k+=2){
   let a=x+k*round(b/2)
   box('#1e1b36',a-2,y-h+j-1,5,9);box('#ed8950',a-1,y-h+j,3,6);box('#fff1a7',a,y-h+j+1,1,4)
   glow(a,y-h+j+3,9,'#ff8b3355')
  }
  box('#191732',x-b-3,y-h-2,b*2+7,5);box('#8e5680',x-b-3,y-h-3,b*2+7)
  if(spire){
   for(let j=0;j<b*2.7;j++){
    let d=round((b+3)*(1-j/(b*2.7))**1.25)
    box('#181534',x-d-1,y-h-3-j,d*2+3);box(j%5?'#332b59':'#523972',x-d,y-h-3-j,d*1.6);box('#c1687d',x+d,y-h-3-j,1)
   }
   box('#ffd287',x-1,y-h-5-round(b*2.7),3,4)
  }else for(let j=-b;j<b;j+=6)box('#252043',x+j,y-h-7,4,5)
 }
 for(let side of [0,1]){
  let s=side?-1:1,edge=side?w:0,cx=edge+s*round(w*.13),base=side?219:211
  let factor=Math.min(1,w/550)
  local(cx,base,s,factor)
  tower(-29,0,9,47);tower(23,0,8,42);tower(-7,0,12,66);tower(7,0,9,54);tower(0,0,28,26,false)
  tower(-32,0,7,33,false);tower(32,0,7,35)
  oval('#14132b',0,-6,6,9)
  box('#221937',-8,-117,2,20)
  for(let i=0;i<23;i++){
   box(side?'#811e47':'#254a96',i-6,-117+sin(i/4)*2,1,11-round(i/5))
   box(side?'#f0575b':'#40beff',i-6,-117+sin(i/4)*2,1,6-round(i/5))
  }
  back()
  for(let i=0;i<w*.37;i++){
   let x=edge+s*i,offset=(i-w*.13)/w
   let y=round(base-4+Math.max(0,Math.abs(offset)-.055)*470+sin(i*.15)*3+R(3))
   box('#191832',x,y,1,360-y)
   box('#37274b',x,y,1,4+R(5));box('#895175',x,y,1,1+R(2))
   if(i%4===0)box('#29203f',x,y+8,R(5),6+R(28))
   if(Math.abs(x-cx)>41*factor&&i%5===0)fir(x,y+3,15+R(29),'#201d40','#654370')
  }
  for(let i=0;i<w*.45;i+=4){
   let y=round(274+i*181/w+sin(i*.047)*10)
   box('#12172f',edge+i*s-2,y,6,370-y)
   fir(edge+s*i,y+9,23+R(62),'#171b34','#44335a')
  }
  for(let i=0;i<w*.58;i+=5){
   let x=edge+s*i,y=337+round(23*i/w)
   box('#0e1126',x-2,y,7,50)
   fir(x,y+18,18+round((.6-i/w)*R(162)),'#0e1126','#292541')
  }
 }
 ctx=prior
}
function landscape(t){
 let prior=ctx;ctx=vista.getContext('2d');ctx.drawImage(sky,0,0)
 // Drifting high twilight cloud wisps
 for(let i=0;i<7;i++){
  let cx=((i*190+t*(4+i%3))%(vw+120))-60,cy=76+i*14
  oval('#ffb8941c',cx,cy,28+i*4,3)
 }
 // Twinkling stars
 for(let i=0;i<60;i++){
  let x=(i*167+sin(t*.4+i)*7+vw)%vw,y=(i*107)%115
  if(sin(t*1.4+i*25)>.62)cross(x,y,'#fff5d5',i%3?0:1)
 }
 // Distant silhouetted birds gliding near the sunset
 for(let i=0;i<5;i++){
  let bx=((vw*.55+i*34+t*(12+i))%(vw+80))-40,by=118+i*9+round(sin(t*2+i)*3)
  let flap=round(sin(t*7+i*1.7)*2)
  box('#3c2647',bx,by,2,1);box('#3c2647',bx-2,by-flap,2,1);box('#3c2647',bx+2,by-flap,2,1)
 }
 // Shimmering lake ripples under the sun
 let sx=round(vw*.76)
 for(let i=0;i<18;i++){
  let ry=238+i*6,rw=16+round(sin(t*2.4+i)*8)+i*2
  box('#ffd48c44',sx-rw/2+round(sin(t*1.7+i)*5),ry,rw,1)
 }
 // Warm fireflies in foreground forest
 for(let i=0;i<58;i++){
  let x=(i*121+sin(t*.39+i)*13+vw)%vw,y=272+sin(t*.42+i)*13+i%8*10
  if(sin(i*12+t)>-.1){glow(x,y,6,'#ffad4177');box('#ffd781',x,y,1+(i%2))}
 }
 ctx=prior
}
