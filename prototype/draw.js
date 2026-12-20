'use strict';

const INK='#1a1625';

// ================== 基础绘图原语 ==================
function rr(x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
function skewPanel(x,y,w,h,sk=-10){
  ctx.beginPath();
  ctx.moveTo(x+sk,y);ctx.lineTo(x+w+sk,y);ctx.lineTo(x+w-sk,y+h);ctx.lineTo(x-sk,y+h);
  ctx.closePath();
}
function circle(x,y,r){ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,Math.PI*2);}
function ell(x,y,rx,ry,rot=0){ctx.beginPath();ctx.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,Math.PI*2);}
function line(x1,y1,x2,y2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function txt(s,x,y,size,color,o={}){
  ctx.font=`${o.weight||'900'} ${size}px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif`;
  ctx.textAlign=o.align||'center';ctx.textBaseline='middle';
  if(o.stroke){ctx.lineWidth=o.sw||Math.max(3,size/6);ctx.strokeStyle=o.stroke;ctx.lineJoin='round';ctx.strokeText(s,x,y);}
  ctx.fillStyle=color;ctx.fillText(s,x,y);
}
function star(x,y,r,fill){
  ctx.beginPath();
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.44:r;ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}
  ctx.closePath();ctx.fillStyle=fill?'#ffd23f':'rgba(255,255,255,.16)';ctx.fill();
  ctx.lineWidth=2.5;ctx.strokeStyle=fill?INK:'rgba(255,255,255,.32)';ctx.stroke();
}

function drawSprite(img,cx,bottomY,targetH,flipX=false,alpha=1){
  if(!img||!img._ready)return false;
  const dw=targetH*(img.width/img.height);
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.translate(cx,bottomY);
  if(flipX)ctx.scale(-1,1);
  ctx.drawImage(img,-dw/2,-targetH,dw,targetH);
  ctx.restore();
  return true;
}

function drawFloorShadow(x,y,rx,ry,jy=0){
  const sc=clamp(1+jy/140,0.55,1);
  ctx.fillStyle=`rgba(0,0,0,${(0.36*sc).toFixed(2)})`;
  ell(x,y-3,rx*sc,ry*sc);ctx.fill();
}

function drawBall(x,y,r,rot,fire=false){
  if(fire&&SPRITES.prop_fireball&&SPRITES.prop_fireball._ready&&r>=10){
    const img=SPRITES.prop_fireball,fw=r*3.5,fh=fw*(img.height/img.width);
    ctx.save();ctx.translate(x,y);ctx.rotate(-0.15);
    ctx.drawImage(img,-fw*0.618,-fh*0.473,fw,fh);
    ctx.restore();
    return;
  }
  ctx.save();ctx.translate(x,y);
  if(fire){
    const fg=ctx.createRadialGradient(0,0,r*.3,0,0,r*2.1);
    fg.addColorStop(0,'rgba(255,230,90,.85)');fg.addColorStop(.5,'rgba(255,100,0,.45)');fg.addColorStop(1,'rgba(255,40,0,0)');
    ctx.fillStyle=fg;circle(0,0,r*2.1);ctx.fill();
    ctx.fillStyle='#ff7b1c';
    ctx.beginPath();ctx.moveTo(-r*.7,r*.3);ctx.quadraticCurveTo(0,r*2.3+Math.sin(time*35)*4,r*.7,r*.3);ctx.closePath();ctx.fill();
  }
  ctx.rotate(rot);
  const g=ctx.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r);
  g.addColorStop(0,fire?'#ffe46b':'#ff9d3b');g.addColorStop(1,fire?'#ef4d00':'#d14b12');
  ctx.fillStyle=g;circle(0,0,r);ctx.fill();
  ctx.strokeStyle=INK;ctx.lineWidth=Math.max(1.5,r*.11);
  circle(0,0,r);ctx.stroke();
  line(-r,0,r,0);line(0,-r,0,r);
  ctx.beginPath();ctx.arc(-r*1.25,0,r*.85,-.75,.75);ctx.stroke();
  ctx.beginPath();ctx.arc(r*1.25,0,r*.85,Math.PI-.75,Math.PI+.75);ctx.stroke();
  ctx.restore();
}

function button(x,y,w,h,label,sub,color,act,o={}){
  const br=o.r||16;
  rr(x,y+5,w,h,br);ctx.fillStyle=INK;ctx.fill();
  rr(x,y,w,h,br);
  const g=ctx.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,color);g.addColorStop(1,o.dark||color);
  ctx.fillStyle=g;ctx.fill();
  ctx.save();ctx.clip();
  ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(x,y,w,h*.38);
  ctx.restore();
  rr(x,y,w,h,br);ctx.lineWidth=3;ctx.strokeStyle=o.border||'#fff';ctx.stroke();
  txt(label,x+w/2,y+(sub?h*.36:h/2),o.size||21,'#fff',{stroke:INK,sw:4.5});
  if(sub)txt(sub,x+w/2,y+h*.73,12.5,'rgba(255,255,255,.95)',{weight:'700',stroke:INK,sw:2.5});
  uiBtns.push({x,y,w,h,act});
}

function drawPortraitBox(key,cx,cy,w,h,sk=-10){
  ctx.save();
  skewPanel(cx-w/2,cy-h/2,w,h,sk);
  ctx.fillStyle=key==='fire'?'#ff6b2b':(key==='cry'?'#425b84':'#ffb830');
  ctx.fill();
  ctx.save();ctx.clip();
  const img=pPortrait(key);
  if(img&&img._ready){
    const sz=Math.max(w,h)*1.05;
    ctx.drawImage(img,cx-sz/2,cy-sz/2,sz,sz);
  }else{
    drawPlayerFront(cx,cy+h*.78,w/92,key==='cry'?'cry':(key==='fire'?'cheer':'happy'),{noBall:true});
  }
  ctx.restore();
  skewPanel(cx-w/2,cy-h/2,w,h,sk);
  ctx.lineWidth=3.5;ctx.strokeStyle=INK;ctx.stroke();
  ctx.restore();
}

// ================== 手机 / iPad 画幅切换 + 系统设置按钮 ==================
function drawViewToggle(customY=null){
  const b=L.viewBtn;
  if(b){
    const by=customY!==null?customY:b.y;
    ctx.save();
    rr(b.x,by+2,b.w,b.h,b.h/2);ctx.fillStyle=INK;ctx.fill();
    rr(b.x,by,b.w,b.h,b.h/2);
    const g=ctx.createLinearGradient(0,by,0,by+b.h);
    g.addColorStop(0,'#455373');g.addColorStop(1,'#252e47');
    ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#a8bdd8';ctx.stroke();

    const hw=(b.w-6)/2,onPhone=viewMode==='phone',ax=onPhone?b.x+3:b.x+3+hw;
    rr(ax,by+3,hw,b.h-6,(b.h-6)/2);
    const ag=ctx.createLinearGradient(0,by,0,by+b.h);
    ag.addColorStop(0,'#3be8ff');ag.addColorStop(1,'#168dc7');
    ctx.fillStyle=ag;ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#fff';ctx.stroke();

    txt(T('viewPhone'),b.x+3+hw/2,by+b.h/2+0.5,I18N.isEn()?9.5:10.5,onPhone?'#fff':'#c6d4e6',{stroke:onPhone?INK:null,sw:2.5});
    txt('iPad',b.x+3+hw*1.5,by+b.h/2+0.5,10.5,!onPhone?'#fff':'#c6d4e6',{stroke:!onPhone?INK:null,sw:2.5});
    ctx.restore();
    uiBtns.push({x:b.x-2,y:by-4,w:b.w+4,h:b.h+8,act:toggleViewMode});
  }
  const s=L.setBtn;
  if(s){
    const sy=customY!==null?customY:s.y;
    ctx.save();
    rr(s.x,sy+2,s.w,s.h,s.h/2);ctx.fillStyle=INK;ctx.fill();
    rr(s.x,sy,s.w,s.h,s.h/2);
    ctx.fillStyle='#3b4875';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#ffd23f';ctx.stroke();
    txt('⚙️',s.x+s.w/2,sy+s.h/2+0.5,14,'#fff');
    ctx.restore();
    uiBtns.push({x:s.x-2,y:sy-4,w:s.w+4,h:s.h+8,act:openSettings});
  }
}

// ================== 方案 A：手绘黄昏涂鸦街头球场 ==================
function drawCourt(){
  const bg=SPRITES.court_bg;
  if(bg&&bg._ready&&L.bg){
    ctx.fillStyle='#5c3168';ctx.fillRect(0,0,LW,Math.max(0,L.bg.y+2));
    const bgBot=L.bg.y+L.bg.h;
    const fg=ctx.createLinearGradient(0,bgBot-10,0,LH);
    fg.addColorStop(0,'#494d5b');fg.addColorStop(1,'#292d3a');
    ctx.fillStyle=fg;ctx.fillRect(0,bgBot-2,LW,LH-bgBot+4);
    ctx.drawImage(bg,L.bg.x,L.bg.y,L.bg.w,L.bg.h);
    if(bgBot<LH){
      const blend=ctx.createLinearGradient(0,bgBot-44,0,bgBot+4);
      blend.addColorStop(0,'rgba(73,77,91,0)');blend.addColorStop(1,'#494d5b');
      ctx.fillStyle=blend;ctx.fillRect(0,bgBot-44,LW,48);
    }
  }else{
    const wy=L.wallY;
    let g=ctx.createLinearGradient(0,0,0,wy);
    g.addColorStop(0,'#2e2256');g.addColorStop(.55,'#7e447d');g.addColorStop(1,'#f29c5c');
    ctx.fillStyle=g;ctx.fillRect(0,0,LW,wy);
    ctx.fillStyle='#3f4759';ctx.fillRect(0,wy,LW,LH-wy);
  }
  for(const sx of [LW*.14,LW*.86]){
    const lg=ctx.createRadialGradient(sx,0,0,sx,0,LW*.45);
    lg.addColorStop(0,`rgba(255,220,150,${.08+.12*beatPulse})`);lg.addColorStop(1,'rgba(255,220,150,0)');
    ctx.fillStyle=lg;ctx.fillRect(0,0,LW,L.wallY);
  }
}

function drawRhythmCourt(){
  const bg=SPRITES.rhythm_court_bg||SPRITES.court_bg;
  if(bg&&bg._ready&&L.bg){
    const sg=ctx.createLinearGradient(0,0,0,Math.max(40,L.wallY*0.65));
    sg.addColorStop(0,'#6e3776');sg.addColorStop(.55,'#984c7c');sg.addColorStop(1,'#c66e76');
    ctx.fillStyle=sg;ctx.fillRect(0,0,LW,L.wallY+4);
    if(viewMode==='ipad'){
      const fg=ctx.createLinearGradient(0,L.bg.y+L.bg.h-20,0,LH);
      fg.addColorStop(0,'#464b5a');fg.addColorStop(1,'#292d3a');
      ctx.fillStyle=fg;ctx.fillRect(0,L.bg.y+L.bg.h-2,LW,LH-(L.bg.y+L.bg.h)+4);
      ctx.drawImage(bg,L.bg.x,L.bg.y,L.bg.w,L.bg.h);
    }else{
      const iw=bg.naturalWidth||bg.width||1152,ih=bg.naturalHeight||bg.height||864;
      const wallSplit=0.70;
      const topW=LW*1.22,topX=(LW-topW)/2,topH=topW*(ih/iw)*wallSplit;
      const topY=L.wallY-topH;
      if(topY>0){ctx.fillStyle=sg;ctx.fillRect(0,0,LW,topY+4);}
      ctx.drawImage(bg,0,0,iw,ih*wallSplit,topX,topY,topW,topH+1);
      const floorBot=Math.min(LH-118,Math.max(L.wallY+235,L.keys[0].y-46));
      const floorH=floorBot-L.wallY;
      const fg=ctx.createLinearGradient(0,floorBot-16,0,LH);
      fg.addColorStop(0,'#464b5b');fg.addColorStop(1,'#262a36');
      ctx.fillStyle=fg;ctx.fillRect(0,floorBot-12,LW,LH-floorBot+14);
      ctx.drawImage(bg,0,ih*wallSplit,iw,ih*0.29,-14,L.wallY-1,LW+28,floorH+2);
      const fb=ctx.createLinearGradient(0,floorBot-36,0,floorBot+4);
      fb.addColorStop(0,'rgba(70,75,91,0)');fb.addColorStop(1,'#424756');
      ctx.fillStyle=fb;ctx.fillRect(0,floorBot-36,LW,40);
    }
  }else{
    drawCourt();
    return;
  }
  for(const sx of [LW*.14,LW*.86]){
    const lg=ctx.createRadialGradient(sx,0,0,sx,0,LW*.45);
    lg.addColorStop(0,`rgba(255,220,150,${.08+.12*beatPulse})`);lg.addColorStop(1,'rgba(255,220,150,0)');
    ctx.fillStyle=lg;ctx.fillRect(0,0,LW,L.wallY);
  }
}

function drawLaneMarkers(){
  if(mode!=='challenge')return;
  for(let i=0;i<3;i++){
    const x=L.lanes[i],y=L.base+6;
    if(prank.state==='tele'&&i===prank.target){
      const a=.45+.35*Math.sin(time*24);
      ctx.fillStyle=`rgba(255,55,75,${a})`;ell(x,y,38,11);ctx.fill();
      ctx.strokeStyle='#ffd23f';ctx.lineWidth=2.5;ell(x,y,38,11);ctx.stroke();
    }
    ctx.setLineDash([6,5]);ctx.strokeStyle='rgba(255,255,255,.42)';ctx.lineWidth=2;ell(x,y,30,8);ctx.stroke();ctx.setLineDash([]);
  }
}

function drawHoopBack(x){
  drawFloorShadow(x,L.base+8,42,9);
  const img=SPRITES.prop_hoop;
  if(img&&img._ready){
    const dh=L.hoopH,dw=dh*(img.width/img.height);
    const dx=x-dw*0.497;
    ctx.drawImage(img,dx,L.hoopTop,dw,dh);
    return;
  }
  const by=L.hoopY,base=L.base;
  ctx.fillStyle='#5c6784';ctx.fillRect(x-5,by+20,10,base-by-22);
  rr(x-46,by-34,92,58,7);ctx.fillStyle='rgba(225,250,255,.85)';ctx.fill();
  ctx.lineWidth=3.5;ctx.strokeStyle='#38e8ff';ctx.stroke();
}

function drawHoopFront(x){
  const ry=L.rimY,st2=netT*9,sw=Math.sin(time*30)*netT*3;
  if(netT>0.02||!(SPRITES.prop_hoop&&SPRITES.prop_hoop._ready)){
    ctx.strokeStyle='rgba(245,252,255,.92)';ctx.lineWidth=1.8;
    for(let i=0;i<7;i++){const a=-1+i*(2/6);line(x+a*20,ry+2,x+a*11+sw,ry+24+st2);}
    ctx.strokeStyle='#ff5a1f';ctx.lineWidth=4;
    ctx.beginPath();ctx.ellipse(x,ry,21,6,0,0,Math.PI);ctx.stroke();
  }
}

// ================== 手绘红帽小浣熊 + 男女主角切换 ==================
function drawRaccoon(x,y,mood,t,run,look){
  const bounce=run?-Math.abs(Math.sin(t*18))*6:Math.sin(t*3)*1.5;
  const jitter=mood==='angry'?Math.sin(t*55)*2:0;
  drawFloorShadow(x,y,26,6.5,bounce);
  let key='raccoon_idle';
  if(mood==='angry')key='raccoon_angry';
  else if(mood==='laugh')key='raccoon_laugh';
  else if(run||mood==='sneaky')key='raccoon_push';
  const img=SPRITES[key];
  const flip=(key==='raccoon_push'&&look<0);
  if(drawSprite(img,x+jitter,y+bounce,106,flip))return;
  ctx.fillStyle='#959ba8';circle(x+jitter,y-40+bounce,20);ctx.fill();
}

function bubble(x,y,text,color){
  ctx.font='900 13.5px "PingFang SC",sans-serif';
  const w=ctx.measureText(text).width+22,h=30;
  const bx=clamp(x,w/2+8,LW-w/2-8);
  rr(bx-w/2,y-h/2,w,h,11);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.stroke();
  ctx.beginPath();ctx.moveTo(clamp(x,bx-w/2+10,bx+w/2-10)-5,y+h/2-1);ctx.lineTo(clamp(x,bx-w/2+10,bx+w/2-10),y+h/2+8);ctx.lineTo(clamp(x,bx-w/2+10,bx+w/2-10)+5,y+h/2-1);ctx.closePath();ctx.fillStyle='#fff';ctx.fill();
  txt(text,bx,y,13.5,color);
}

function drawPrankster(){
  const py=L.base+6;
  const px=mode==='easy'?L.cx-L.laneGap*.95:hoopX-56;
  const tele=prank.state==='tele';
  const look=tele?Math.sign(prank.target-hoopLane):1;
  drawRaccoon(px,py,tele?'sneaky':prank.mood,time,prank.state==='move',look);
  if(tele)bubble(px,py-114,T(prank.target<hoopLane?'raccoonMoveL':'raccoonMoveR'),'#e03131');
  else if(prank.sayT>0)bubble(px,py-114,prank.say,'#222');
}

function drawPlayerBack(x,y,face,pose){
  let jy=0;
  if(pose==='cheer')jy=-Math.sin((1-player.cheerT/.6)*Math.PI)*24;
  else if(pose==='shoot')jy=-Math.sin((1-player.shotT/.38)*Math.PI)*18;
  else if(pose==='walk')jy=-Math.abs(Math.sin(time*12))*5;
  ctx.save();ctx.translate(x,y);
  drawFloorShadow(0,0,32,8,jy);
  if(st.fire&&scene!=='menu'){
    const g=ctx.createRadialGradient(0,-76,10,0,-76,105);
    g.addColorStop(0,`rgba(255,140,0,${.52+.18*Math.sin(time*22)})`);g.addColorStop(1,'rgba(255,80,0,0)');
    ctx.fillStyle=g;circle(0,-76,105);ctx.fill();
  }
  ctx.restore();

  const h=viewMode==='ipad'?146:156;
  if(pose==='shoot'){
    if(drawSprite(pSprite('shoot'),x,y+jy,h,face===2))return;
  }else if(pose==='cheer'){
    if(drawSprite(pSprite('cheer'),x,y+jy,h,false))return;
  }else if(pose==='sad'){
    if(drawSprite(pSprite('cry'),x,y+jy,h*0.86,false))return;
  }else{
    if(drawSprite(pSprite('hold'),x,y+jy,h,face===0))return;
  }
  ctx.fillStyle='#f8f7f2';circle(x,y-60+jy,22);ctx.fill();
}

function drawPlayerFront(x,y,sc,mood='happy',o={}){
  const h=156*sc;
  const jy=mood==='cheer'?-Math.abs(Math.sin(time*7))*16:0;
  const jx=mood==='cry'?Math.sin(time*28)*2:0;
  drawFloorShadow(x,y,30*sc,7.5*sc,jy);
  const img=mood==='cry'?pSprite('cry'):pSprite('cheer');
  if(drawSprite(img,x+jx,y+jy,mood==='cry'?h*0.86:h,false)){
    if(o.crown){
      ctx.save();ctx.translate(x+jx,y+jy-h-4);ctx.scale(sc,sc);
      ctx.fillStyle='#ffd23f';ctx.strokeStyle=INK;ctx.lineWidth=2.5;
      ctx.beginPath();ctx.moveTo(-16,6);ctx.lineTo(-19,-10);ctx.lineTo(-7,-2);ctx.lineTo(0,-16);ctx.lineTo(7,-2);ctx.lineTo(19,-10);ctx.lineTo(16,6);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.restore();
    }
    if(mood==='cry'){
      ctx.save();ctx.translate(x+jx,y+jy-h*0.95+Math.sin(time*3)*3);
      ctx.fillStyle='#5c6b8a';circle(-16,0,12);ctx.fill();circle(16,0,12);ctx.fill();circle(0,-7,16);ctx.fill();
      ctx.fillStyle='#7cd6ff';for(let i=0;i<5;i++)ctx.fillRect(-16+i*8,10+((time*70+i*11)%26),2.5,6);
      ctx.restore();
    }
    return;
  }
  ctx.fillStyle='#f8f7f2';circle(x,y-60*sc,22*sc);ctx.fill();
}

// ================== 瞄准、铆钉金属力度条、日漫 HUD 与按键 ==================
function drawAim(){
  if(mode!=='challenge'||scene!=='play')return;
  const ok=isDirMatch();
  ctx.setLineDash([7,8]);ctx.lineDashOffset=-time*45;
  ctx.strokeStyle=ok?'rgba(105,255,140,.75)':'rgba(255,95,110,.58)';ctx.lineWidth=3.5;
  const sx=L.cx+(facing-1)*10,sy=L.playerY-140,tx=L.lanes[facing],ty=L.rimY+4;
  ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo((sx+tx)/2,ty-65,tx,ty);ctx.stroke();
  ctx.setLineDash([]);
}

function drawMeter(){
  const m=L.meter,gh=goodHalf(),ph=perfHalf();
  const inPerf=Math.abs(meter.pos-meter.target)<=ph;
  const inGood=Math.abs(meter.pos-meter.target)<=gh;
  ctx.save();
  if(inPerf&&scene==='play'){ctx.shadowColor='#ffe600';ctx.shadowBlur=18;}
  const x=m.x-10,y=m.y-5,w=m.w+20,h=m.h+10,bevel=12;
  ctx.beginPath();
  ctx.moveTo(x+bevel,y);ctx.lineTo(x+w-bevel,y);ctx.lineTo(x+w,y+h/2);
  ctx.lineTo(x+w-bevel,y+h);ctx.lineTo(x+bevel,y+h);ctx.lineTo(x,y+h/2);ctx.closePath();
  const fg=ctx.createLinearGradient(0,y,0,y+h);
  fg.addColorStop(0,'#cbd6e6');fg.addColorStop(.5,'#7f90ab');fg.addColorStop(1,'#4d5b73');
  ctx.fillStyle=fg;ctx.fill();
  ctx.lineWidth=3;ctx.strokeStyle=inPerf?'#ffe600':INK;ctx.stroke();
  ctx.restore();
  ctx.fillStyle='#eaf2fc';
  for(const rx of [m.x-1,m.x+m.w+1])for(const ry of [m.y+2,m.y+m.h-2]){circle(rx,ry,2);ctx.fill();}
  rr(m.x+4,m.y+1,m.w-8,m.h-2,6);
  ctx.fillStyle='#192038';ctx.fill();
  ctx.save();ctx.clip();
  ctx.fillStyle='rgba(255,70,95,.14)';ctx.fillRect(m.x,m.y,m.w,m.h);
  const gx=m.x+(meter.target-gh)*m.w,gw=gh*2*m.w;
  ctx.fillStyle='#00d9ff';ctx.fillRect(gx,m.y,gw,m.h);
  ctx.fillStyle='rgba(255,255,255,.26)';ctx.fillRect(gx,m.y,gw,m.h*.3);
  ctx.fillStyle='#fff';ctx.fillRect(gx,m.y,2,m.h);ctx.fillRect(gx+gw-2,m.y,2,m.h);
  const px=m.x+(meter.target-ph)*m.w,pw=ph*2*m.w;
  ctx.fillStyle='#ffcf24';ctx.fillRect(px,m.y,pw,m.h);
  ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillRect(px,m.y,pw,m.h*.32);
  ctx.fillStyle='#fff';ctx.fillRect(px,m.y,2,m.h);ctx.fillRect(px+pw-2,m.y,2,m.h);
  ctx.restore();
  if(px-gx>=32)txt('GOOD',gx+(px-gx)/2,m.y+m.h/2+1,10,'#fff',{stroke:INK,sw:2.5});
  if(gx+gw-(px+pw)>=32)txt('GOOD',px+pw+(gx+gw-(px+pw))/2,m.y+m.h/2+1,10,'#fff',{stroke:INK,sw:2.5});
  txt('PERFECT',m.x+meter.target*m.w,m.y+m.h/2+1,pw<56?9.5:11.5,'#fff',{stroke:'#8a3600',sw:3});
  if(meter.flashT>0){
    const fx=m.x+meter.flashPos*m.w,a=clamp(meter.flashT/.28);
    const fc=meter.flashType==='perfect'?'#ffe600':(meter.flashType==='good'?'#00e5ff':'#ff4d6d');
    ctx.fillStyle=fc;ctx.globalAlpha=a;rr(fx-5,m.y-6,10,m.h+12,5);ctx.fill();ctx.globalAlpha=1;
  }
  const ptrX=m.x+meter.pos*m.w;
  const pc=inPerf?'#ffe600':(inGood?'#00e5ff':'#ffffff');
  ctx.save();
  ctx.shadowColor=pc;ctx.shadowBlur=inGood?16:8;
  const fl=13+Math.sin(time*34)*3;
  ctx.fillStyle='#ff5e14';ctx.beginPath();ctx.moveTo(ptrX-6,m.y-2);ctx.quadraticCurveTo(ptrX,m.y-fl-4,ptrX+6,m.y-2);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffe600';ctx.beginPath();ctx.moveTo(ptrX-3,m.y-2);ctx.quadraticCurveTo(ptrX,m.y-fl*.7,ptrX+3,m.y-2);ctx.closePath();ctx.fill();
  rr(ptrX-4.5,m.y-4,9,m.h+8,4);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=INK;ctx.stroke();
  rr(ptrX-2,m.y-1,4,m.h+2,2);ctx.fillStyle=pc;ctx.fill();
  ctx.restore();
}

function drawControls(){
  if(mode==='challenge'){
    const k0=L.keys[0],k2=L.keys[2],bw=k2.x+k2.w-k0.x+16;
    rr(k0.x-8,k0.y-6,bw,k0.h+14,16);ctx.fillStyle='#2a3f66';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
    L.keys.forEach((k,i)=>{
      const sel=facing===i,oy=sel?-3:0;
      rr(k.x,k.y+4,k.w,k.h,11);ctx.fillStyle='#14203b';ctx.fill();
      rr(k.x,k.y+oy,k.w,k.h,11);
      const kg=ctx.createLinearGradient(0,k.y+oy,0,k.y+oy+k.h);
      kg.addColorStop(0,sel?'#5eeeff':'#52a4e8');kg.addColorStop(1,sel?'#1d9cd6':'#2c68ad');
      ctx.fillStyle=kg;ctx.fill();
      ctx.lineWidth=2.8;ctx.strokeStyle=sel?'#ffd23f':'#c8e7ff';ctx.stroke();
      txt(['◀','▲','▶'][i],k.x+k.w/2,k.y+oy+k.h*.36,23,'#fff',{stroke:INK,sw:3.5});
      txt([T('laneL'),T('laneM'),T('laneR')][i],k.x+k.w/2,k.y+oy+k.h*.74,17,'#fff',{stroke:INK,sw:3.5});
    });
  }else{
    txt(T('easyTapHint'),16,L.shoot.y,I18N.isEn()?12:13,'rgba(255,255,255,.9)',{align:'left',stroke:INK,sw:3.5});
  }

  const s=L.shoot;
  const shk=shootBlockedT>0?Math.sin(shootBlockedT*95)*4:0;
  const cx=s.x+shk,cy=s.y;
  const onCool=shootCool>0;
  const ratio=onCool?clamp(shootCool/SHOOT_COOLDOWN):0;
  const inGood=!onCool&&Math.abs(meter.pos-meter.target)<=goodHalf();

  circle(cx,cy+4,s.r+8);ctx.fillStyle=INK;ctx.fill();
  circle(cx,cy,s.r+7);ctx.fillStyle='#2a3352';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();

  if(inGood&&scene==='play'){
    circle(cx,cy,s.r+12+Math.sin(time*18)*2);ctx.fillStyle='rgba(255,220,60,.36)';ctx.fill();
  }
  if(shootReadyFlash>0){
    circle(cx,cy,s.r+14*(1-shootReadyFlash/.35)+4);
    ctx.strokeStyle=`rgba(255,230,80,${shootReadyFlash/.35})`;ctx.lineWidth=4;ctx.stroke();
  }

  drawBall(cx,cy,s.r,.15,false);
  if(onCool){
    ctx.save();circle(cx,cy,s.r);ctx.clip();
    ctx.fillStyle='rgba(12,14,34,.64)';
    ctx.beginPath();ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,s.r+2,-Math.PI/2,-Math.PI/2+Math.PI*2*ratio,false);
    ctx.closePath();ctx.fill();ctx.restore();
    ctx.beginPath();ctx.arc(cx,cy,s.r+4,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-ratio));
    ctx.lineWidth=5;ctx.strokeStyle='#38e8ff';ctx.stroke();
    txt(shootCool.toFixed(1)+'s',cx,cy+1,18,'#7fdcff',{stroke:INK,sw:4.5});
  }else{
    circle(cx,cy,s.r+4);ctx.lineWidth=3.5;ctx.strokeStyle='#ffd23f';ctx.stroke();
    txt(T('btnShoot'),cx,cy,I18N.isEn()?16:20,'#fff',{stroke:INK,sw:5});
  }
}

function drawHUD(){
  const t=L.hudTop;
  skewPanel(12,t,138,48,-10);
  ctx.fillStyle='#1f3563';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#5fc8ff';ctx.stroke();
  txt('SCORE',26,t+14,11,'#5ff2ff',{align:'left',stroke:INK,sw:2.5});
  txt(String(st.score),26,t+35,24,'#ffd23f',{align:'left',stroke:INK,sw:3.5});
  const lb=getLeaderboard(mode),top1=lb[0].score,top5=(lb[4]?lb[4].score:lb[lb.length-1].score);
  let hint=st.score>top1?T('hintTop1'):(st.score>=top5?T('hintToTop1',{n:top1-st.score+1}):T('hintToTop5',{n:top5-st.score}));
  txt(hint,14,t+62,12,st.score>top1?'#ffd23f':'#fff',{align:'left',stroke:INK,sw:3});

  const remain=scene==='intro'?DURATION:Math.max(0,DURATION-playTime);
  const cx=L.cx,cy=t+28;
  circle(cx,cy,30);ctx.fillStyle='#1e2447';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
  ctx.beginPath();ctx.arc(cx,cy,27,-Math.PI/2,-Math.PI/2+Math.PI*2*(remain/DURATION));
  ctx.lineWidth=5;ctx.strokeStyle=remain<=10?'#ff4d6d':'#ffd23f';ctx.stroke();
  const pulse=remain<=10&&scene==='play'?1+.12*Math.max(0,Math.sin(time*Math.PI*2)):1;
  ctx.save();ctx.translate(cx,cy);ctx.scale(pulse,pulse);
  txt(String(Math.ceil(remain)),0,1,24,remain<=10?'#ff6b81':'#ffd23f',{stroke:INK,sw:3.5});ctx.restore();

  skewPanel(LW-136,t,124,44,-10);
  ctx.fillStyle=st.combo>=2?'#a82028':'#222c52';ctx.fill();
  ctx.lineWidth=3;ctx.strokeStyle=st.combo>=2?'#ffae34':'#5fc8ff';ctx.stroke();
  if(st.combo>=2){
    txt('COMBO ×'+st.combo,LW-74,t+22,16,'#ffd23f',{stroke:INK,sw:3.5});
  }else{
    txt(T(mode==='easy'?'hudEasy':'hudChallenge'),LW-74,t+22,12.5,'#fff',{stroke:INK,sw:3});
  }
  if(st.fire)txt(T('fireX2'),LW-16,t+60,15,'#ff8a00',{align:'right',stroke:INK,sw:4});
  drawViewToggle();
}

function drawCutIn(){
  if(cutIn.dur<=0||scene!=='play')return;
  const u=clamp(cutIn.t/.18)*(cutIn.t>cutIn.dur-.22?clamp((cutIn.dur-cutIn.t)/.22):1);
  if(u<=0)return;
  const w=94,h=94;
  const cx=lerp(LW+70,LW-w/2-12,ease(u)),cy=L.playerY-62;
  drawPortraitBox(cutIn.imgKey,cx,cy,w,h,-10);
  txt(cutIn.text,cx-6,cy+h/2-14,13.5,'#ffd23f',{stroke:INK,sw:4});
}

// ================== 幕布转场 ==================
function drawCurtain(){
  if(curtain.phase==='none')return;
  let k=0;
  if(curtain.phase==='closing')k=ease(clamp(curtain.t/.40));
  else if(curtain.phase==='hold')k=1;
  else k=1-ease(clamp(curtain.t/.48));
  const hw=LW/2*k;
  for(const side of [-1,1]){
    const x=side<0?0:LW-hw;
    const g=ctx.createLinearGradient(x,0,x+hw,0);
    g.addColorStop(0,side<0?'#470614':'#9a142d');g.addColorStop(.5,'#7c0e23');g.addColorStop(1,side<0?'#9a142d':'#470614');
    ctx.fillStyle=g;ctx.fillRect(x,0,hw+2,LH);
    ctx.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<5;i++)ctx.fillRect(x+(i+.5)*(hw/5)-3,0,6,LH);
    ctx.fillStyle='#ffd23f';ctx.fillRect(side<0?hw-6:LW-hw,0,6,LH);
  }
  if(k>.82){
    const a=clamp((k-.82)/.18);
    ctx.save();ctx.globalAlpha=a;ctx.translate(L.cx,LH*.46);
    const sc=curtain.phase==='hold'?1+.08*Math.sin(curtain.t*25):1;
    ctx.scale(sc,sc);
    drawBall(0,-34,24,time*4,false);
    txt(curtain.label||'GAME START!',0,20,30,'#ffd23f',{stroke:INK,sw:7});
    ctx.restore();
  }
}

// ================== 粒子、全服榜单弹窗与首页 ==================
function drawParts(){
  for(const p of parts){
    const a=1-p.t/p.life;ctx.globalAlpha=clamp(a);ctx.fillStyle=p.c;
    if(p.ring){ctx.strokeStyle=p.c;ctx.lineWidth=4*a;circle(p.x,p.y,p.s*(1+p.t*8));ctx.stroke();}
    else if(p.rect){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);ctx.restore();}
    else{circle(p.x,p.y,p.shrink?p.s*a:p.s);ctx.fill();}
  }
  ctx.globalAlpha=1;
}
function drawPops(){
  for(const p of pops){
    const a=1-Math.max(0,(p.t-p.life*.6)/(p.life*.4));
    const sc=p.t<.12?lerp(.4,1.15,p.t/.12):p.t<.2?lerp(1.15,1,(p.t-.12)/.08):1;
    ctx.save();ctx.globalAlpha=clamp(a);ctx.translate(p.x,p.y);ctx.scale(sc,sc);
    txt(p.text,0,0,p.size,p.color,{stroke:p.stroke||INK,sw:Math.max(3,p.size/6)});
    ctx.restore();
  }
}

function drawLeaderboardModal(){
  ctx.fillStyle='rgba(8,8,28,.75)';ctx.fillRect(0,0,LW,LH);
  const w=Math.min(346,LW-24),h=512,x=L.cx-w/2,y=Math.max(L.safeT+12,(LH-h)/2);
  rr(x,y,w,h,22);ctx.fillStyle='#1f2654';ctx.fill();ctx.lineWidth=3.5;ctx.strokeStyle='#ffd23f';ctx.stroke();
  txt(T('lbTitle'),L.cx,y+28,20.5,'#ffd23f',{stroke:INK,sw:5});
  const badge=lbLoading?T('lbSyncing'):(lbOnline[lbTab]?T('lbOnline'):T('lbLocal'));
  txt(badge,L.cx,y+52,11.5,lbOnline[lbTab]?'#7dff6b':'#ffd23f',{weight:'700'});
  const tw=(w-56)/3;
  [['easy',T('lbTabEasy')],['challenge',T('lbTabChallenge')],['rhythm',T('lbTabRhythm')]].forEach(([k,lb],i)=>{
    const bx=x+20+i*(tw+8),by=y+68,on=lbTab===k;
    rr(bx,by,tw,34,10);ctx.fillStyle=on?'#38e8ff':'rgba(255,255,255,.12)';ctx.fill();
    txt(lb,bx+tw/2,by+17,12,on?'#11173b':'#fff');
    uiBtns.push({x:bx,y:by,w:tw,h:34,act:()=>{lbTab=k;fetchGlobalLeaderboard(k);}});
  });
  const list=getLeaderboard(lbTab).slice(0,8);
  list.forEach((r,i)=>{
    const ry=y+112+i*38;
    rr(x+18,ry,w-36,33,9);
    const isMe=r.name===getDisplayName()&&!r.isNpc;
    ctx.fillStyle=isMe?'rgba(255,210,63,.22)':'rgba(255,255,255,.08)';ctx.fill();
    if(isMe){ctx.lineWidth=1.5;ctx.strokeStyle='#ffd23f';ctx.stroke();}
    const medal=i<3?['🥇','🥈','🥉'][i]:String(i+1);
    txt(medal,x+38,ry+16.5,i<3?17:13,i<3?'#fff':'#aab');
    const gIcon=r.gender==='girl'?'👧':(r.gender==='cat'?'🐱':'👦');
    const extra=(lbTab==='rhythm'&&r.stars)?' '+'★'.repeat(r.stars):'';
    txt(`${gIcon} ${dispLBName(r)}${extra}`,x+56,ry+16.5,12.5,isMe?'#ffd23f':'#fff',{align:'left'});
    txt(T('scoreUnit',{score:r.score}),x+w-28,ry+16.5,13,isMe?'#ffd23f':'#7fdcff',{align:'right'});
  });
  const half=(w-48)/2;
  const _t=(k,v)=>typeof I18N!=='undefined'?I18N.t(k,v):k;
  button(x+18,y+h-88,half,42,_t('lbRefresh'),'','#2f6fb5',()=>{fetchGlobalLeaderboard(lbTab);},{size:14,r:12,dark:'#1f4a7a'});
  button(x+30+half,y+h-88,half,42,_t('lbClose'),'','#3b4899',()=>{showLB=false;},{size:15,r:12,dark:'#252f6b'});
  txt(_t('lbFooter',{name:getDisplayName()}),L.cx,y+h-22,11.5,'rgba(255,255,255,.72)',{weight:'normal'});
}

function drawMenu(){
  const _t=(k,v)=>typeof I18N!=='undefined'?I18N.t(k,v):k;
  ctx.fillStyle='rgba(10,12,38,.45)';ctx.fillRect(0,0,LW,LH);
  drawViewToggle(L.safeT+14);
  const compact=(LH<660);
  const oy=compact?10:Math.max(L.safeT+14,(LH-720)/2+L.safeT*.35);
  const bob=Math.sin(time*3)*4;
  ctx.save();ctx.translate(L.cx,oy+(compact?46:66)+bob);ctx.rotate(-.03);
  txt(_t('gameTitle'),0,0,compact?34:38,'#ffd23f',{stroke:INK,sw:9});
  ctx.restore();
  txt(_t('welcomeSub',{icon:playerGender==='girl'?'👧':'👦',name:getDisplayName()}),L.cx,oy+(compact?84:110),13.5,'#7fdcff',{stroke:INK,sw:3.5});
  const charY=oy+(compact?212:248);
  drawFloorShadow(L.cx-68,charY+12,48,8);
  drawFloorShadow(L.cx+80,charY+12,38,9);
  drawPortraitBox('happy',L.cx-68,charY-44,compact?92:108,compact?92:108,-10);
  drawRaccoon(L.cx+80,charY+12,'smirk',time,false,-1);

  const bw=Math.min(344,LW-26),bx=L.cx-bw/2,btnY=oy+(compact?246:288);
  const cw=(bw-10)/2,ch=compact?62:70,rgap=compact?10:12;
  const lbE=getLeaderboard('easy'),lbC=getLeaderboard('challenge'),lbR=getLeaderboard('rhythm');
  const topE=lbE[0]?lbE[0].score:0,topC=lbC[0]?lbC[0].score:0,topR=lbR[0]?lbR[0].score:0;

  button(bx,btnY,cw,ch,_t('modeEasy'),_t('modeEasySub',{score:topE}),'#28c77b',()=>startTransition(_t('transEasy'),()=>startGame('easy')),{size:17,r:14,dark:'#188d55'});
  button(bx+cw+10,btnY,cw,ch,_t('modeChallenge'),_t('modeChallengeSub',{score:topC}),'#ff6b2b',()=>startTransition(_t('transChallenge'),()=>startGame('challenge')),{size:17,r:14,dark:'#c93c0e'});
  button(bx,btnY+ch+rgap,cw,ch,_t('modePk'),_t('modePkSub'),'#8a3ffc',()=>startTransition(_t('transPk'),()=>openPkLobby('duel')),{size:16.5,r:14,dark:'#5b21b6',border:'#ffd23f'});
  button(bx+cw+10,btnY+ch+rgap,cw,ch,_t('modeRhythm'),_t('modeRhythmSub',{score:topR}),'#0ea5e9',()=>startTransition(_t('transRhythm'),openRhythmLobby),{size:16.5,r:14,dark:'#0369a1',border:'#ffd23f'});

  const third=(bw-16)/3,uy=btnY+(ch+rgap)*2+2;
  button(bx,uy,third,40,_t('btnLeaderboard'),'','#3a4ab0',()=>{lbTab=mode;showLB=true;fetchGlobalLeaderboard(lbTab);},{size:13,r:12,dark:'#25317d'});
  button(bx+third+8,uy,third,40,_t('btnSettings'),'','#7042b8',openSettings,{size:13,r:12,dark:'#4c2985'});
  button(bx+(third+8)*2,uy,third,40,muted?_t('btnSoundOff'):_t('btnSoundOn'),'','#4b4f78',()=>{muted=!muted;},{size:13,r:12,dark:'#313456'});
  const tips=[_t('tip1'),_t('tip2'),_t('tip3')];
  tips.forEach((s,i)=>txt(s,L.cx,uy+58+i*20,11.5,i===1?'#ffd23f':'rgba(255,255,255,.88)',{weight:'600',stroke:INK,sw:3}));
  if(showLB)drawLeaderboardModal();
}

// ================== 结算三大动效 ==================
function drawRocket(x,y,sc,flameOn,shakeOn){
  ctx.save();ctx.translate(x+(shakeOn?Math.sin(time*90)*3:0),y);ctx.scale(sc,sc);
  if(flameOn){
    const fh=95+Math.sin(time*45)*25;
    const fg=ctx.createLinearGradient(0,48,0,48+fh);
    fg.addColorStop(0,'#fff');fg.addColorStop(.3,'#ffd23f');fg.addColorStop(.7,'#ff5500');fg.addColorStop(1,'rgba(255,40,0,0)');
    ctx.fillStyle=fg;ctx.beginPath();ctx.moveTo(-22,48);ctx.quadraticCurveTo(0,48+fh*1.2,22,48);ctx.closePath();ctx.fill();
  }
  const rImg=SPRITES.prop_rocket;
  if(rImg&&rImg._ready){
    const dh=240,dw=dh*(rImg.width/rImg.height);
    ctx.drawImage(rImg,-dw/2,-dh*.58,dw,dh);
    ctx.save();circle(0,-dh*.207,15);ctx.clip();
    const p=pPortrait('fire')||pPortrait('happy');
    if(p&&p._ready)ctx.drawImage(p,-17,-dh*.207-17,34,34);
    ctx.restore();
    ctx.restore();
    return;
  }
  ctx.strokeStyle=INK;ctx.lineWidth=3;ctx.fillStyle='#ff3b5c';
  rr(-30,-70,60,112,26);ctx.fill();ctx.stroke();
  ctx.restore();
}

function drawCrowd(){
  ctx.save();
  for(let i=0;i<14;i++){
    const cx=LW*(i+.5)/14,jump=Math.abs(Math.sin(time*9+i*1.1))*16;
    const cy=LH-18-jump;
    ctx.fillStyle=i%2?'#14122e':'#1d1a45';
    circle(cx,cy-18,11);ctx.fill();rr(cx-12,cy-8,24,30,8);ctx.fill();
    ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=5;ctx.lineCap='round';
    line(cx-8,cy-4,cx-18,cy-22-Math.sin(time*12+i)*6);
    line(cx+8,cy-4,cx+18,cy-22+Math.sin(time*12+i)*6);
  }
  ctx.restore();
}

const CHEER_MSG_KEYS=['cheer1','cheer2','cheer3','cheer4','cheer5','cheer6'];

function drawEndStage(){
  const out=endInfo.outcome;
  if(out==='fail'){
    ctx.fillStyle='rgba(20,35,70,.45)';ctx.fillRect(0,0,LW,LH);
    drawPlayerFront(L.cx-58,L.playerY,1.08,'cry');
    drawRaccoon(L.cx+74,L.playerY-4,'laugh',time,false,1);
    bubble(L.cx+74,L.playerY-114,T('raccoonEndFail'),'#385280');
  }else if(out==='win'){
    ctx.fillStyle='rgba(12,10,36,.38)';ctx.fillRect(0,0,LW,LH);
    for(let i=0;i<2;i++){
      ctx.save();ctx.translate(i?LW*.85:LW*.15,0);ctx.rotate((i?-.4:.4)+Math.sin(time*3+i)*.25);
      ctx.fillStyle=i?'rgba(56,232,255,.16)':'rgba(255,210,63,.16)';
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-90,LH);ctx.lineTo(90,LH);ctx.closePath();ctx.fill();ctx.restore();
    }
    drawPlayerFront(L.cx-50,L.playerY,1.1,'cheer');
    drawSprite(SPRITES.prop_trophy,L.cx+6,L.playerY-108,82,false);
    drawRaccoon(L.cx+78,L.playerY-4,'angry',time,false,-1);
    bubble(L.cx+78,L.playerY-114,T('raccoonEndWin'),'#d63031');
  }else{
    const t=time,skyMix=clamp((t-1.4)/1.6);
    if(skyMix>0){
      ctx.fillStyle=`rgba(8,6,34,${.78*skyMix})`;ctx.fillRect(0,0,LW,LH);
      ctx.save();ctx.globalAlpha=skyMix;
      const mx=LW*.82,my=L.safeT+110;
      circle(mx,my,26);ctx.fillStyle='#ffe885';ctx.fill();
      circle(mx+9,my-6,22);ctx.fillStyle='#0c0a2a';ctx.fill();
      const ang=t*1.6;
      drawRocket(mx+Math.cos(ang)*44,my+Math.sin(ang)*22,.22,true,false);
      ctx.restore();
    }else{
      ctx.fillStyle='rgba(18,10,45,.42)';ctx.fillRect(0,0,LW,LH);
    }
    const ry=t<1.4?L.playerY-40:lerp(L.playerY-40,-240,ease(clamp((t-1.4)/2.1)));
    if(t<3.9)drawRocket(L.cx,ry,1.15,t>=1.25,t>=1.1&&t<2.4);
    if(t>=1.4&&t<4.2){
      const u=clamp((t-1.4)/2.4);
      ctx.save();ctx.translate(lerp(L.cx+65,LW+60,u),lerp(L.base,90,u));ctx.rotate(t*14);
      drawRaccoon(0,0,'angry',t,true,0);ctx.restore();
      if(t<2.6)bubble(clamp(lerp(L.cx+65,LW-60,u),60,LW-60),lerp(L.base-80,100,u),T('raccoonRocket'),'#ff4d6d');
    }else if(t<1.4){
      drawRaccoon(L.cx+78,L.base,'angry',t,false,-1);
    }
    if(t<4.2)drawCrowd();
    if(t<.2||t<3.6){
      const ba=clamp(t/.25)*(t>3.0?clamp(1-(t-3.0)/.6):1);
      if(ba>0){
        ctx.save();ctx.globalAlpha=ba;
        rr(16,L.safeT+18,LW-32,46,14);ctx.fillStyle='#ff2e63';ctx.fill();ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.stroke();
        txt(T('champBanner'),L.cx,L.safeT+41,I18N.isEn()?15.5:17.5,'#ffd23f',{stroke:INK,sw:4});
        ctx.restore();
      }
      for(let i=0;i<6;i++){
        const dx=(LW+140-((t*150+i*110)%(LW+220)));
        const dy=L.safeT+90+(i%3)*55;
        txt(T(CHEER_MSG_KEYS[i]),dx,dy,22,'#fff',{stroke:'#ff3b6b',sw:5});
      }
    }
  }
}

function drawEnd(){
  drawEndStage();
  drawParts();
  const delay=endInfo.outcome==='champ'?3.3:1.45;
  const showT=clamp((time-delay)/.45);
  if(showT<=0)return;
  const w=Math.min(340,LW-24),h=500,x=L.cx-w/2;
  const topOffset=endInfo.submitted?16:74;
  const targetY=Math.max(L.safeT+topOffset,Math.min(LH-h-14,(LH-h)/2+26));
  const y=lerp(LH+40,targetY,ease(showT));
  ctx.save();
  rr(x,y,w,h,24);ctx.fillStyle='rgba(24,26,68,.94)';ctx.fill();
  ctx.lineWidth=3.5;ctx.strokeStyle=endInfo.outcome==='fail'?'#6b82b8':'#ffd23f';ctx.stroke();
  const pKey=endInfo.outcome==='champ'?'fire':(endInfo.outcome==='win'?'happy':'cry');
  drawPortraitBox(pKey,L.cx,y+44,72,72,-8);
  const title=endInfo.outcome==='champ'?T('endChamp'):(endInfo.outcome==='win'?T('endWin',{rank:endInfo.rank}):T('endFail'));
  txt(title,L.cx,y+96,17.5,endInfo.outcome==='fail'?'#a8c4ff':'#ffd23f',{stroke:INK,sw:5});
  const thr=mode==='rhythm'?rhythm.song.starsThreshold:STARS[mode];
  const nStar=thr.filter(v=>st.score>=v).length;
  for(let i=0;i<3;i++)star(L.cx+(i-1)*42,y+124,14,i<nStar);
  txt(T('scoreUnit',{score:st.score}),L.cx,y+160,34,'#fff',{stroke:INK,sw:6});
  if(mode==='rhythm'){
    txt(T('endRhythmStats',{title:T(rhythm.song.titleKey),n:rhythm.ankleBrokenCount,c:st.maxCombo}),L.cx,y+190,11,'#cde6ff',{weight:'600'});
  }else{
    const acc=st.shots?Math.round((st.perfect+st.good)/st.shots*100):0;
    txt(T('endStats',{p:st.perfect,g:st.good,acc,c:st.maxCombo}),L.cx,y+190,11,'#cde6ff',{weight:'600'});
  }
  txt(lbOnline[mode]?T('endTopOnline'):T('endTopLocal'),L.cx,y+208,11,lbOnline[mode]?'#7dff6b':'#ffd23f',{weight:'700'});
  const lb=getLeaderboard(mode).slice(0,6);
  lb.forEach((r,i)=>{
    const ry=y+220+i*29;
    const isCur=(endInfo.entryId&&r.id===endInfo.entryId);
    rr(x+16,ry,w-32,25,7);
    ctx.fillStyle=isCur?'rgba(255,210,63,.26)':'rgba(255,255,255,.07)';ctx.fill();
    if(isCur){ctx.lineWidth=1.5;ctx.strokeStyle='#ffd23f';ctx.stroke();}
    txt(i<3?['🥇','🥈','🥉'][i]:String(i+1),x+34,ry+12.5,13,'#fff');
    const gIc=r.gender==='girl'?'👧':(r.gender==='cat'?'🐱':'👦');
    txt(`${gIc} ${dispLBName(r)}`,x+52,ry+12.5,12.5,isCur?'#ffd23f':'#eef',{align:'left'});
    txt(T('scoreUnit',{score:r.score}),x+w-26,ry+12.5,12,isCur?'#ffd23f':'#7fdcff',{align:'right'});
  });
  if(mode==='rhythm'){
    button(x+22,y+h-100,w-44,42,T('btnReplaySong'),'','#ff6b2b',()=>startTransition(T('transReplaySong'),()=>startRhythmGame(rhythm.selectedSongId)),{size:16,r:14,dark:'#c93c0e'});
    const half=(w-52)/2;
    button(x+22,y+h-50,half,38,T('btnSwitchSong'),'','#0ea5e9',()=>startTransition(T('transRhythm'),openRhythmLobby),{size:13.5,r:12,dark:'#0369a1'});
    button(x+30+half,y+h-50,half,38,T('btnHome'),'','#3f4a96',()=>startTransition(T('transMenu'),()=>{scene='menu';time=0;}),{size:13.5,r:12,dark:'#2a326e'});
  }else{
    button(x+22,y+h-100,w-44,42,T('btnPlayAgain'),'','#ff6b2b',()=>startTransition(T('transPlayAgain'),()=>startGame(mode)),{size:16.5,r:14,dark:'#c93c0e'});
    button(x+22,y+h-50,w-44,38,T('btnHome'),'','#3f4a96',()=>startTransition(T('transMenu'),()=>{scene='menu';time=0;}),{size:15,r:14,dark:'#2a326e'});
  }
  ctx.restore();
}

// ================== 第二阶段：联机大厅 / 1v1 斗牛 / 竞速罚点 UI ==================
function drawGenderPortrait(gender,key,cx,cy,w,h,sk=-8){
  ctx.save();
  skewPanel(cx-w/2,cy-h/2,w,h,sk);
  ctx.fillStyle=key==='fire'?'#ff6b2b':(key==='cry'?'#425b84':'#ffb830');
  ctx.fill();
  ctx.save();ctx.clip();
  const img=gender==='cat'?PORTRAITS.cat:PORTRAITS[(gender==='girl'?'girl_':'')+key];
  if(img&&img._ready){const sz=Math.max(w,h)*1.06;ctx.drawImage(img,cx-sz/2,cy-sz/2,sz,sz);}
  else{circle(cx,cy,w*.3);ctx.fillStyle='#ffe2c4';ctx.fill();}
  ctx.restore();
  skewPanel(cx-w/2,cy-h/2,w,h,sk);
  ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
  ctx.restore();
}

function drawActorBack(x,y,gender,face,pose){
  let jy=0;
  if(pose==='cheer')jy=-Math.sin(Math.abs(Math.sin(time*7))*Math.PI)*18;
  else if(pose==='shoot')jy=-Math.sin((1-Math.min(1,player.shotT/.38))*Math.PI)*16;
  drawFloorShadow(x,y,30,8,jy);
  const prefix=gender==='girl'?'girl_':'player_';
  const h=viewMode==='ipad'?142:152;
  const img=SPRITES[prefix+(pose==='shoot'?'shoot':(pose==='cheer'?'cheer':'hold'))];
  if(drawSprite(img,x,y+jy,h,pose==='shoot'?face===2:face===0))return;
  ctx.fillStyle='#f8f7f2';circle(x,y-60+jy,22);ctx.fill();
}

function drawDefenderSprite(x,y,gender,leaping,jumpT){
  const jy=leaping?-Math.sin(clamp(jumpT)*Math.PI*0.65)*56:Math.sin(time*5)*2;
  drawFloorShadow(x,y,28,7,jy);
  if(leaping&&jumpT>0.05){
    ctx.save();
    for(let i=0;i<2;i++){
      ctx.strokeStyle=i?'rgba(255,255,255,.8)':'rgba(56,232,255,.85)';
      ctx.lineWidth=4-i*1.5;
      circle(x,y-58+jy,42+i*14+jumpT*16);
      ctx.stroke();
    }
    ctx.restore();
  }
  const prefix=gender==='girl'?'girl_':'player_';
  const img=SPRITES[prefix+(leaping?'block':'defend')]||SPRITES[prefix+(leaping?'cheer':'hold')];
  const h=viewMode==='ipad'?118:124;
  if(drawSprite(img,x,y+jy,h,false))return;
  ctx.fillStyle='#5fc8ff';circle(x,y-48+jy,20);ctx.fill();
}

function drawPipRow(shots,x,y,pipR,gap,alignRight=false){
  for(let i=0;i<10;i++){
    const idx=alignRight?(9-i):i;
    const px=x+(alignRight?-(i*(pipR*2+gap)):(i*(pipR*2+gap)));
    const s=shots[idx];
    circle(px,y,pipR);
    ctx.fillStyle=s==='perfect'?'#ffd23f':(s==='good'?'#28c77b':(s==='miss'?'#5c6784':'rgba(255,255,255,.16)'));
    ctx.fill();
    ctx.lineWidth=1.5;ctx.strokeStyle=s?INK:'rgba(255,255,255,.35)';ctx.stroke();
  }
}

function drawPkLobby(){
  ctx.fillStyle='rgba(10,12,38,.58)';ctx.fillRect(0,0,LW,LH);
  const topY=L.safeT+14;
  drawViewToggle(topY);
  button(14,topY,78,30,T('btnBack'),'','#3b4899',()=>startTransition(T('transMenu'),()=>{pkLeaveRoom();scene='menu';time=0;}),{size:13,r:10,dark:'#252f6b'});

  const compact=(LH<660);
  const cy0=topY+(compact?36:56);
  txt(T('pkLobbyTitle'),L.cx,cy0,compact?28:32,'#ffd23f',{stroke:INK,sw:7});
  txt(T('pkLobbySub'),L.cx,cy0+26,12,'#7fdcff',{stroke:INK,sw:3});

  // 模式选择双卡
  const cw=Math.min(344,LW-28),cx0=L.cx-cw/2,cardW=(cw-10)/2,cardH=compact?62:68,cardY=cy0+44;
  [
    ['duel',T('pkDuelCard'),T('pkDuelSub'),'#ff6b2b','#c93c0e'],
    ['speed',T('pkSpeedCard'),T('pkSpeedSub'),'#12b5e5','#0b6fa6']
  ].forEach(([m,title,sub,c1,c2],i)=>{
    const x=cx0+i*(cardW+10),on=pk.mode===m;
    rr(x,cardY+3,cardW,cardH,14);ctx.fillStyle=INK;ctx.fill();
    rr(x,cardY,cardW,cardH,14);
    const g=ctx.createLinearGradient(x,cardY,x,cardY+cardH);
    g.addColorStop(0,on?c1:'#29335c');g.addColorStop(1,on?c2:'#19203d');
    ctx.fillStyle=g;ctx.fill();
    ctx.lineWidth=on?3.5:2;ctx.strokeStyle=on?'#ffd23f':'#6878a8';ctx.stroke();
    txt(title,x+cardW/2,cardY+cardH*.38,16,'#fff',{stroke:INK,sw:4});
    txt(sub,x+cardW/2,cardY+cardH*.72,11,on?'#fff7cc':'#9eb6de',{stroke:INK,sw:2.5});
    uiBtns.push({x,y:cardY,w:cardW,h:cardH,act:()=>{SFX.tap();pkSetMode(m);}});
  });

  // VS 舞台（复用高清日漫精灵）
  const stageY=cardY+cardH+(compact?104:128);
  const myImg=pSprite('cheer')||pSprite('hold');
  const oppImg=SPRITES[(pk.oppInfo.gender==='girl'?'girl_':'player_')+'cheer'];
  drawSprite(myImg,L.cx-82,stageY,compact?98:116,false);
  if(pk.roomCode&&pk.meta&&pk.meta.players.length>=2){
    drawSprite(oppImg,L.cx+82,stageY,compact?98:116,true);
  }else{
    drawSprite(oppImg,L.cx+74,stageY,compact?92:110,true,0.86);
    drawRaccoon(L.cx+112,stageY+4,'smirk',time,false,-1);
  }
  ctx.save();ctx.translate(L.cx,stageY-48);ctx.rotate(-0.08);
  txt('VS',0,0,38,'#ff6b2b',{stroke:'#ffd23f',sw:6});
  ctx.restore();
  txt(getDisplayName(),L.cx-82,stageY+14,12.5,'#7fdcff',{stroke:INK,sw:3});
  const oppLabel=(pk.roomCode&&pk.meta&&pk.meta.players.length>=2)?pk.oppInfo.name:(pk.roomCode?T('pkWaitingFriend'):pk.oppInfo.name);
  txt(oppLabel,L.cx+82,stageY+14,12.5,'#ffd23f',{stroke:INK,sw:3});

  // 好友房面板
  const panelY=stageY+28,panelH=compact?72:82;
  rr(cx0,panelY,cw,panelH,14);ctx.fillStyle='rgba(20,26,64,.92)';ctx.fill();
  ctx.lineWidth=2.5;ctx.strokeStyle=pk.roomCode?'#ffd23f':'#5fc8ff';ctx.stroke();
  if(pk.roomCode){
    const ready=pk.meta&&pk.meta.players.length>=2;
    txt(T('pkRoomCode',{code:pk.roomCode}),L.cx,panelY+panelH*.36,24,'#ffd23f',{stroke:INK,sw:4.5});
    txt(ready?T('pkFriendReady',{name:pk.oppInfo.name}):T('pkWaitInvite'),L.cx,panelY+panelH*.74,11.5,ready?'#7dff6b':'#cde6ff',{weight:'700'});
  }else{
    txt(T('pkNoRoom'),L.cx,panelY+panelH*.36,15.5,'#fff',{stroke:INK,sw:3.5});
    txt(T('pkNoRoomSub'),L.cx,panelY+panelH*.72,11.5,'#9ed8ff',{weight:'700'});
  }

  // 底部按钮区（避开微信/平台底部栏）
  const botPad=viewMode==='ipad'?22:Math.max(76,56+L.safeB);
  const b2Y=LH-botPad-46,b1Y=b2Y-56;
  const half=(cw-10)/2;
  const modeShort=pk.mode==='duel'?T('pkDuelShort'):T('pkSpeedShort');

  if(!pk.roomCode){
    button(cx0,b1Y,half,48,T('pkBtnCreate'),'','#28c77b',pkCreateRoom,{size:15,r:13,dark:'#188d55'});
    button(cx0+half+10,b1Y,half,48,T('pkBtnJoin'),'','#2f6fb5',openJoinModal,{size:15,r:13,dark:'#1f4a7a'});
    button(cx0,b2Y,cw,48,T('pkBtnAi',{mode:modeShort}),'','#ff6b2b',()=>pkStartAIMatch(pk.mode),{size:15.5,r:13,dark:'#c93c0e',border:'#ffd23f'});
  }else if(pk.meta&&pk.meta.players.length>=2){
    button(cx0,b1Y,cw,50,T('pkBtnStart',{mode:modeShort}),'','#ff6b2b',()=>pkStartOnlineMatch(),{size:17,r:13,dark:'#c93c0e',border:'#ffd23f'});
    button(cx0,b2Y,half,44,T('pkBtnShare'),'','#28c77b',pkCopyWeChatInvite,{size:14,r:12,dark:'#188d55'});
    button(cx0+half+10,b2Y,half,44,T('pkBtnLeave'),'','#4b4f78',pkLeaveRoom,{size:14,r:12,dark:'#313456'});
  }else{
    button(cx0,b1Y,cw,48,T('pkBtnShareFull'),'','#28c77b',pkCopyWeChatInvite,{size:15,r:13,dark:'#188d55',border:'#ffd23f'});
    button(cx0,b2Y,half,44,T('pkBtnAiShort'),'','#ff6b2b',()=>pkStartAIMatch(pk.mode),{size:13.5,r:12,dark:'#c93c0e'});
    button(cx0+half+10,b2Y,half,44,T('pkBtnLeave'),'','#4b4f78',pkLeaveRoom,{size:13.5,r:12,dark:'#313456'});
  }

  if(pk.toastT>0&&pk.toast){
    const tw=Math.min(LW-24,336);
    rr(L.cx-tw/2,b1Y-42,tw,32,12);ctx.fillStyle='rgba(16,22,52,.95)';ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='#ffd23f';ctx.stroke();
    txt(pk.toast,L.cx,b1Y-26,12.5,'#ffd23f',{weight:'800'});
  }
}

function drawPkControls(actionLabel,actionSub,isDefense,locked,coolSec=0,maxCool=0.35){
  const k0=L.keys[0],k2=L.keys[2],bw=k2.x+k2.w-k0.x+16;
  rr(k0.x-8,k0.y-6,bw,k0.h+14,16);ctx.fillStyle='#2a3f66';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
  L.keys.forEach((k,i)=>{
    const sel=facing===i,oy=sel?-3:0;
    rr(k.x,k.y+4,k.w,k.h,11);ctx.fillStyle='#14203b';ctx.fill();
    rr(k.x,k.y+oy,k.w,k.h,11);
    const kg=ctx.createLinearGradient(0,k.y+oy,0,k.y+oy+k.h);
    kg.addColorStop(0,sel?'#5eeeff':'#52a4e8');kg.addColorStop(1,sel?'#1d9cd6':'#2c68ad');
    ctx.fillStyle=kg;ctx.fill();
    ctx.lineWidth=2.8;ctx.strokeStyle=sel?'#ffd23f':'#c8e7ff';ctx.stroke();
    txt(['◀','▲','▶'][i],k.x+k.w/2,k.y+oy+k.h*.36,23,'#fff',{stroke:INK,sw:3.5});
    txt([T('laneL'),T('laneM'),T('laneR')][i],k.x+k.w/2,k.y+oy+k.h*.74,17,'#fff',{stroke:INK,sw:3.5});
  });

  const s=L.shoot,cx=s.x,cy=s.y;
  circle(cx,cy+4,s.r+8);ctx.fillStyle=INK;ctx.fill();
  circle(cx,cy,s.r+7);ctx.fillStyle=isDefense?'#173a5e':'#2a3352';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();

  if(isDefense){
    const sg=ctx.createRadialGradient(cx,cy-6,6,cx,cy,s.r);
    sg.addColorStop(0,locked?'#3d5c7a':'#56f0ff');sg.addColorStop(1,locked?'#1c2d45':'#1175bd');
    ctx.fillStyle=sg;circle(cx,cy,s.r);ctx.fill();
    ctx.lineWidth=3.5;ctx.strokeStyle=locked?'#7c98b6':'#fff';ctx.stroke();
    txt(locked?T('btnLocked'):actionLabel,cx,cy-2,locked?(I18N.isEn()?13:15):(I18N.isEn()?14:18),'#fff',{stroke:INK,sw:4.5});
    if(actionSub&&!locked)txt(actionSub,cx,cy+18,10,'#dff9ff',{stroke:INK,sw:2.5});
  }else{
    drawBall(cx,cy,s.r,.15,false);
    if(coolSec>0){
      const ratio=clamp(coolSec/maxCool);
      ctx.save();circle(cx,cy,s.r);ctx.clip();
      ctx.fillStyle='rgba(12,14,34,.64)';
      ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,s.r+2,-Math.PI/2,-Math.PI/2+Math.PI*2*ratio,false);ctx.closePath();ctx.fill();ctx.restore();
      ctx.beginPath();ctx.arc(cx,cy,s.r+4,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-ratio));
      ctx.lineWidth=5;ctx.strokeStyle='#38e8ff';ctx.stroke();
      txt(coolSec.toFixed(1)+'s',cx,cy+1,17,'#7fdcff',{stroke:INK,sw:4});
    }else if(locked){
      circle(cx,cy,s.r);ctx.fillStyle='rgba(12,14,34,.58)';ctx.fill();
      circle(cx,cy,s.r+4);ctx.lineWidth=3;ctx.strokeStyle='#7dff6b';ctx.stroke();
      txt(T('btnLocked'),cx,cy,I18N.isEn()?13:15,'#7dff6b',{stroke:INK,sw:4});
    }else{
      circle(cx,cy,s.r+4);ctx.lineWidth=3.5;ctx.strokeStyle='#ffd23f';ctx.stroke();
      txt(actionLabel,cx,cy,I18N.isEn()?15.5:19,'#fff',{stroke:INK,sw:5});
    }
  }
}

function drawPkDuel(){
  const d=pk.duel;
  const isOff=pkDuelIsMyOffense();
  const myScore=d.scores[pk.mySlot],oppScore=d.scores[1-pk.mySlot];
  const attLane=d.phase==='reveal'?(isOff?d.myChoice.lane:d.oppChoice.lane):(isOff?facing:1);
  const defLane=d.phase==='reveal'?(isOff?d.oppChoice.lane:d.myChoice.lane):(!isOff?facing:1);

  // 球场与站位槽位
  for(let i=0;i<3;i++){
    const lx=L.cx+(i-1)*L.laneGap*0.72;
    const sel=(d.phase!=='reveal'&&facing===i);
    ctx.setLineDash([6,5]);ctx.strokeStyle=sel?'rgba(255,210,63,.85)':'rgba(255,255,255,.35)';
    ctx.lineWidth=sel?3:2;ell(lx,L.playerY+4,26,8);ctx.stroke();ctx.setLineDash([]);
  }

  drawHoopBack(L.lanes[1]);

  // 防守者在禁区内站位 / 飞身封盖
  const defX=L.cx+(defLane-1)*44;
  const defGender=isOff?pk.oppInfo.gender:playerGender;
  const leaping=(d.phase==='reveal'&&d.outcome&&(d.outcome.type==='block'||d.myChoice.lane===d.oppChoice.lane));
  drawDefenderSprite(defX,L.base+34,defGender,leaping,d.defJumpT);

  if(d.phase==='pick'||d.phase==='wait'){
    const sec=Math.ceil(d.phase==='pick'?d.pickTimer:d.waitTimer);
    const badgeText=d.oppLocked?T('pkOppLocked'):(d.phase==='wait'?T('pkOppLeft',{sec}):(isOff?T('pkOppPredict'):T('pkOppAim')));
    bubble(defX,L.base-96,badgeText,d.oppLocked?'#188d55':'#5b21b6');
  }

  pk.balls.filter(b=>b.phase==='drop'||b.phase==='rim'||b.phase==='rim50').forEach(b=>{ctx.globalAlpha=clamp(b.alpha);drawBall(b.x,b.y,b.r,b.rot,b.fire);ctx.globalAlpha=1;});
  drawHoopFront(L.lanes[1]);
  pk.balls.filter(b=>b.phase==='phys').forEach(b=>{ctx.globalAlpha=clamp(b.alpha);drawBall(b.x,b.y,b.r,b.rot,b.fire);ctx.globalAlpha=1;});

  // 虚线瞄准提示（暗选阶段）
  if(d.phase==='pick'){
    const sx=isOff?(L.cx+(facing-1)*L.laneGap*0.72):defX;
    const sy=isOff?(L.playerY-135):(L.base-50);
    ctx.setLineDash([7,8]);ctx.lineDashOffset=-time*45;
    ctx.strokeStyle=isOff?'rgba(255,210,63,.78)':'rgba(56,232,255,.78)';ctx.lineWidth=3.2;
    ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo((sx+L.lanes[1])/2,L.rimY-58,L.lanes[1],L.rimY+2);ctx.stroke();
    ctx.setLineDash([]);
  }

  // 进攻者站在三分弧位置
  const attX=L.cx+(attLane-1)*L.laneGap*0.72;
  const attGender=isOff?playerGender:pk.oppInfo.gender;
  const attPose=d.phase==='reveal'?'shoot':'hold';
  drawActorBack(attX,L.playerY,attGender,attLane,attPose);

  pk.balls.filter(b=>b.phase==='fly').forEach(b=>drawBall(b.x,b.y,b.r,b.rot,b.fire));

  // 右侧漫画特写
  if(d.phase==='pick'){
    drawGenderPortrait(playerGender,isOff?'fire':'happy',LW-48,L.playerY-70,74,74,-10);
  }else if(d.phase==='reveal'){
    drawGenderPortrait(playerGender,d.outcome&&d.outcome.scored&&isOff?'fire':'happy',LW-48,L.playerY-92,66,66,-10);
    drawGenderPortrait(pk.oppInfo.gender,d.outcome&&!d.outcome.scored?'fire':'cry',LW-48,L.playerY-18,66,66,-10);
  }

  // 顶部 HUD：VS 记分牌 + 角色横幅 + 力度条
  const t=L.hudTop;
  const sbW=viewMode==='ipad'?Math.min(420,LW-200):Math.min(350,LW-24),sbX=L.cx-sbW/2;
  rr(sbX,t,sbW,44,12);ctx.fillStyle='rgba(20,27,64,.92)';ctx.fill();
  ctx.lineWidth=2.5;ctx.strokeStyle='#5fc8ff';ctx.stroke();
  txt(T('pkYouScore',{s:myScore}),sbX+44,t+22,16.5,'#7fdcff',{stroke:INK,sw:3.5});
  const deuce=(myScore>=4||oppScore>=4);
  const clutchOt=(d.round>=10||myScore>=8||oppScore>=8);
  const ringX=L.cx,ringY=t+22;
  const activeCount=(d.phase==='pick'||d.phase==='wait');
  const remSec=d.phase==='pick'?d.pickTimer:d.waitTimer;
  const maxSec=d.phase==='pick'?pkDuelPressure(d.round).pickTime:5.0;
  const urgent=activeCount&&remSec<=2.0;
  circle(ringX,ringY,19);ctx.fillStyle='#192045';ctx.fill();ctx.lineWidth=2.5;
  ctx.strokeStyle=urgent?'#ff4d6d':(deuce?'#ff6b2b':'#ffd23f');ctx.stroke();
  if(activeCount&&maxSec>0){
    ctx.beginPath();ctx.arc(ringX,ringY,16,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(remSec/maxSec,0,1));
    ctx.lineWidth=3.5;ctx.strokeStyle=urgent?'#ff4d6d':(d.phase==='wait'?'#38e8ff':'#ffd23f');ctx.stroke();
  }
  const ringLabel=activeCount?`${Math.ceil(remSec)}s`:'VS';
  txt(ringLabel,ringX,ringY,13,urgent?'#ff6b81':(d.phase==='wait'?'#56f0ff':(deuce?'#ff8a00':'#ffd23f')),{stroke:INK,sw:3});
  txt(T('pkOppScore',{s:oppScore}),sbX+sbW-46,t+22,15.5,'#ffd23f',{stroke:INK,sw:3.5});
  const subLabel=clutchOt?T('pkClutchOt'):(deuce?T('pkDeuce'):T('pkDuelSub'));
  const subColor=clutchOt?'#ff6b6b':(deuce?'#ff8a00':'#cde6ff');
  if(viewMode==='ipad'){
    txt(subLabel,L.cx,t+56,11.5,subColor,{stroke:INK,sw:2.8});
  }else{
    txt(subLabel,14,t+66,10.5,subColor,{align:'left',stroke:INK,sw:2.8});
  }

  const by=viewMode==='ipad'?t+70:t+86;
  if(d.phase==='reveal'&&d.myChoice&&d.oppChoice){
    const attC=isOff?d.myChoice:d.oppChoice,defC=isOff?d.oppChoice:d.myChoice;
    const bw=Math.min(340,LW-24),bx=L.cx-bw/2;
    skewPanel(bx,by,bw/2-2,30,-6);ctx.fillStyle='#c93c0e';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#ffd23f';ctx.stroke();
    skewPanel(bx+bw/2+2,by,bw/2-2,30,-6);ctx.fillStyle='#1363a6';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#56f0ff';ctx.stroke();
    txt(T('pkOffTag',{lane:pkLaneLabel(attC.lane),tier:pkPickTierLabel(attC.tier)}),bx+bw*.24,by+15,11,'#fff',{stroke:INK,sw:3});
    txt(T('pkDefTag',{lane:pkLaneLabel(defC.lane),tier:pkPickTierLabel(defC.tier)}),bx+bw*.76,by+15,11,'#fff',{stroke:INK,sw:3});
    txt('⚡',L.cx,by+15,17,'#ffd23f',{stroke:INK,sw:3});
  }else{
    const bw=Math.min(280,LW-40);
    skewPanel(L.cx-bw/2,by,bw,28,-8);
    ctx.fillStyle=isOff?'#b82935':'#0e6ba8';ctx.fill();
    ctx.lineWidth=2.5;ctx.strokeStyle=isOff?'#ffd23f':'#56f0ff';ctx.stroke();
    const waitText=d.waitTimer>0?T('pkWaitLock',{sec:Math.ceil(d.waitTimer)}):T('pkTimeoutAuto');
    const msg=d.phase==='wait'?waitText:(isOff?T('pkTurnOff'):T('pkTurnDef'));
    txt(msg,L.cx,by+14,12,'#fff',{stroke:INK,sw:3});
  }

  drawViewToggle();
  drawMeter();
  drawPkControls(isOff?T('btnShoot'):T('btnBlock'),isOff?'':T('btnBlockSub'),!isOff,d.myLocked||d.phase==='reveal',0,1);
}

function drawPkSpeed(){
  const sp=pk.speed;
  // 同步捣蛋轨视觉提示
  ctx.save();
  ctx.strokeStyle='rgba(56,232,255,.45)';ctx.lineWidth=5;ctx.setLineDash([10,6]);
  line(L.lanes[0]-22,L.base+6,L.lanes[2]+22,L.base+6);
  ctx.setLineDash([]);
  txt(T('pkSyncTrack'),L.lanes[2]+10,L.base+22,10,'rgba(127,220,255,.85)',{align:'right',stroke:INK,sw:2.5});
  ctx.restore();

  drawLaneMarkers();
  drawHoopBack(hoopX);
  drawRaccoon(hoopX-56,L.base+6,sp.hoopInfo.state==='tele'?'sneaky':'smirk',time,sp.hoopInfo.state==='move',1);
  if(sp.hoopInfo.state==='tele'){
    bubble(hoopX-56,L.base-104,T(sp.hoopInfo.targetLane<sp.hoopInfo.fromLane?'pkMoveHoopL':'pkMoveHoopR'),'#e03131');
  }
  pk.balls.filter(b=>b.phase==='drop'||b.phase==='rim').forEach(b=>{ctx.globalAlpha=clamp(b.alpha);drawBall(b.x,b.y,b.r,b.rot,b.fire);ctx.globalAlpha=1;});
  drawHoopFront(hoopX);
  pk.balls.filter(b=>b.phase==='phys').forEach(b=>{ctx.globalAlpha=clamp(b.alpha);drawBall(b.x,b.y,b.r,b.rot,b.fire);ctx.globalAlpha=1;});

  if(sp.phase==='play'){
    ctx.setLineDash([7,8]);ctx.lineDashOffset=-time*45;
    const ok=(facing===sp.hoopInfo.lane);
    ctx.strokeStyle=ok?'rgba(105,255,140,.75)':'rgba(255,95,110,.58)';ctx.lineWidth=3.5;
    const sx=L.cx+(facing-1)*10,sy=L.playerY-135,tx=L.lanes[facing],ty=L.rimY+4;
    ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo((sx+tx)/2,ty-65,tx,ty);ctx.stroke();ctx.setLineDash([]);
  }
  drawActorBack(L.cx,L.playerY,playerGender,facing,player.shotT>0?'shoot':(player.cheerT>0?'cheer':'hold'));
  pk.balls.filter(b=>b.phase==='fly').forEach(b=>drawBall(b.x,b.y,b.r,b.rot,b.fire));

  // 顶部双人 10 球实时进度条
  const t=L.hudTop,rem=Math.max(0,SPEED_DURATION-sp.elapsed);
  const sideW=Math.min(138,(LW-76)/2);
  // 左侧：自己
  rr(10,t,sideW,46,10);ctx.fillStyle='rgba(20,30,68,.9)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#5fc8ff';ctx.stroke();
  txt(T('pkSpeedYou',{g:sp.myGoals,p:sp.myPerfects}),18,t+14,11.5,'#7fdcff',{align:'left',stroke:INK,sw:2.5});
  drawPipRow(sp.myShots,18,t+32,4.2,3.4,false);

  // 中间倒计时
  circle(L.cx,t+23,25);ctx.fillStyle='#1e2447';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=rem<=5?'#ff4d6d':'#ffd23f';ctx.stroke();
  txt(Math.ceil(rem)+'s',L.cx,t+22,18,rem<=5?'#ff6b81':'#ffd23f',{stroke:INK,sw:3.5});
  txt(T('pkSpeedRem',{n:Math.max(0,SPEED_MAX_SHOTS-sp.myShots.length)}),L.cx,t+56,10.5,'#fff',{stroke:INK,sw:2.8});

  // 右侧：对手
  const rx=LW-10-sideW;
  rr(rx,t,sideW,46,10);ctx.fillStyle='rgba(36,24,62,.9)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#ffd23f';ctx.stroke();
  txt(T('pkSpeedOpp',{g:sp.oppGoals,p:sp.oppPerfects}),rx+sideW-8,t+14,11.5,'#ffd23f',{align:'right',stroke:INK,sw:2.5});
  drawPipRow(sp.oppShots,rx+sideW-14,t+32,4.2,3.4,true);

  if(sp.oppToastT>0&&sp.oppToast){
    const ty=viewMode==='ipad'?t+52:t+86;
    rr(L.cx-72,ty,144,24,9);ctx.fillStyle='#ff5e14';ctx.fill();ctx.strokeStyle='#ffd23f';ctx.lineWidth=1.8;ctx.stroke();
    txt(sp.oppToast,L.cx,ty+12,11.5,'#fff',{stroke:INK,sw:2.5});
  }

  // 提速倍率角标（左上角，避开手机右上画幅切换键）
  const dur=speedMeterDur(sp.elapsed,sp.myShots.length);
  const mult=(1.55/dur).toFixed(1);
  const myBadgeY=t+54;
  rr(12,myBadgeY,88,22,7);
  ctx.fillStyle='#ff6b2b';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#ffd23f';ctx.stroke();
  txt(T('pkSpeedMult',{m:mult}),56,myBadgeY+11,10.5,'#fff',{stroke:INK,sw:2.5});

  if(sp.phase==='wait'){
    rr(L.cx-120,L.base-18,240,30,10);ctx.fillStyle='rgba(16,22,52,.92)';ctx.fill();ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.stroke();
    txt(T('pkSpeedDone'),L.cx,L.base-3,12,'#ffd23f');
  }

  drawCutIn();
  drawViewToggle();
  drawMeter();
  drawPkControls(T('btnRapid'),'',false,sp.myFinished||sp.phase!=='play',shootCool,SPEED_COOLDOWN);
}

function drawPkEnd(){
  const res=pk.end.result;
  ctx.fillStyle=res==='win'?'rgba(14,12,42,.48)':'rgba(18,28,62,.54)';ctx.fillRect(0,0,LW,LH);
  drawPlayerFront(L.cx-64,L.playerY,1.02,res==='lose'?'cry':'cheer');
  const oppGender=pk.oppInfo.gender;
  const oppImg=SPRITES[(oppGender==='girl'?'girl_':'player_')+(res==='win'?'cry':'cheer')];
  drawSprite(oppImg,L.cx+68,L.playerY,140,true);
  drawParts();

  const showT=clamp(time/0.45);
  const w=Math.min(342,LW-24),h=396,x=L.cx-w/2;
  const y=lerp(LH+40,Math.max(L.safeT+24,(LH-h)/2),ease(showT));
  rr(x,y,w,h,22);ctx.fillStyle='rgba(22,26,68,.95)';ctx.fill();
  ctx.lineWidth=3.5;ctx.strokeStyle=res==='win'?'#ffd23f':(res==='draw'?'#5fc8ff':'#6b82b8');ctx.stroke();

  const title=res==='win'?T('pkEndWin'):(res==='draw'?T('pkEndDraw'):T('pkEndLose'));
  txt(title,L.cx,y+36,20.5,res==='win'?'#ffd23f':(res==='draw'?'#7fdcff':'#a8c4ff'),{stroke:INK,sw:5});
  txt(pk.end.reason,L.cx,y+66,12,'#fff',{weight:'700'});

  // 比分主面板
  rr(x+18,y+86,w-36,88,14);ctx.fillStyle='rgba(255,255,255,.08)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#4c5d99';ctx.stroke();
  txt(getDisplayName(),x+w*.27,y+108,12,'#7fdcff');
  txt(pk.oppInfo.name,x+w*.73,y+108,12,'#ffd23f');
  txt(`${pk.end.myScore}  :  ${pk.end.oppScore}`,L.cx,y+142,34,'#fff',{stroke:INK,sw:6});

  if(pk.mode==='speed'){
    const sp=pk.speed;
    txt(T('pkEndSpeedYou',{g:sp.myGoals,p:sp.myPerfects}),x+24,y+192,12,'#7fdcff',{align:'left'});
    drawPipRow(sp.myShots,x+24,y+212,5.5,6,false);
    txt(T('pkEndSpeedOpp',{g:sp.oppGoals,p:sp.oppPerfects}),x+24,y+236,12,'#ffd23f',{align:'left'});
    drawPipRow(sp.oppShots,x+24,y+256,5.5,6,false);
  }else{
    txt(T('pkEndDuelRounds',{n:pk.duel.history.length}),L.cx,y+200,12,'#cde6ff');
    const hist=pk.duel.history.slice(-10);
    hist.forEach((h,i)=>{
      const px=L.cx-((hist.length-1)*24)/2+i*24;
      circle(px,y+236,9);
      ctx.fillStyle=h.scored?(h.offense?'#28c77b':'#ff4d6d'):(h.offense?'#6c768e':'#38e8ff');
      ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=INK;ctx.stroke();
      txt(h.offense?T('pkTagOff'):T('pkTagDef'),px,y+236,9.5,'#fff');
    });
  }

  button(x+20,y+h-114,w-40,42,T('pkBtnRematch'),'','#ff6b2b',()=>pkRematch(pk.mode),{size:16,r:13,dark:'#c93c0e',border:'#ffd23f'});
  const half=(w-48)/2;
  button(x+20,y+h-62,half,40,pk.mode==='duel'?T('pkBtnToSpeed'):T('pkBtnToDuel'),'','#12b5e5',()=>pkRematch(pk.mode==='duel'?'speed':'duel'),{size:13,r:12,dark:'#0b6fa6'});
  button(x+28+half,y+h-62,half,40,T('pkBtnLobby'),'','#3f4a96',()=>{scene='pk_lobby';time=0;},{size:13.5,r:12,dark:'#2a326e'});
}

function draw(){
  uiBtns=[];
  ctx.setTransform(DPR,0,0,DPR,0,0);
  const bg=ctx.createLinearGradient(0,0,0,CH);
  bg.addColorStop(0,'#1b1433');bg.addColorStop(.5,'#311f4c');bg.addColorStop(1,'#181b28');
  ctx.fillStyle=bg;ctx.fillRect(0,0,CW,CH);

  const sx=shake?(Math.random()-.5)*shake:0,sy=shake?(Math.random()-.5)*shake:0;
  ctx.setTransform(DPR*S,0,0,DPR*S,SX*DPR+sx*DPR*S,SY*DPR+sy*DPR*S);
  ctx.save();
  ctx.beginPath();ctx.rect(0,0,LW,LH);ctx.clip();

  if(scene==='rhythm_lobby'||scene==='rhythm_play')drawRhythmCourt();
  else drawCourt();
  if(scene==='menu'){drawParts();drawMenu();drawCurtain();ctx.restore();return;}
  if(scene==='pk_lobby'){drawParts();drawPkLobby();drawCurtain();ctx.restore();return;}
  if(scene==='pk_duel'){drawPkDuel();drawParts();drawPops();drawCurtain();ctx.restore();return;}
  if(scene==='pk_speed'){drawPkSpeed();drawParts();drawPops();drawCurtain();ctx.restore();return;}
  if(scene==='pk_end'){drawPkEnd();drawPops();drawCurtain();ctx.restore();return;}
  if(scene==='rhythm_lobby'){drawParts();drawRhythmLobby();drawCurtain();ctx.restore();return;}
  if(scene==='rhythm_play'){drawRhythm();drawParts();drawPops();drawCurtain();ctx.restore();return;}
  if(scene==='rhythm_end'){drawEnd();drawCurtain();ctx.restore();return;}
  drawLaneMarkers();
  drawHoopBack(hoopX);
  if(scene!=='end')drawPrankster();
  balls.filter(b=>b.phase==='drop'||b.phase==='rim').forEach(b=>{ctx.globalAlpha=clamp(b.alpha);drawBall(b.x,b.y,b.r,b.rot,b.fire);ctx.globalAlpha=1;});
  drawHoopFront(hoopX);
  balls.filter(b=>b.phase==='phys').forEach(b=>{ctx.globalAlpha=clamp(b.alpha);drawBall(b.x,b.y,b.r,b.rot,b.fire);ctx.globalAlpha=1;});
  drawAim();
  if(scene!=='end'){
    let pose='idle';
    if(scene==='intro'&&player.enter<1)pose='walk';
    else if(player.cheerT>0)pose='cheer';
    else if(player.shotT>0)pose='shoot';
    else if(player.sadT>0)pose='sad';
    else if(scene==='intro'||scene==='play')pose='hold';
    const py=lerp(LH+80,L.playerY,ease(player.enter));
    drawPlayerBack(L.cx,py,mode==='easy'?1:facing,pose);
  }
  balls.filter(b=>b.phase==='fly').forEach(b=>drawBall(b.x,b.y,b.r,b.rot,b.fire));
  if(scene!=='end')drawParts();
  if(scene!=='end'){drawCutIn();drawControls();drawHUD();drawMeter();}
  if(feverT>0){ctx.fillStyle=`hsla(${(time*400)%360},90%,60%,${.2*feverT/1.8})`;ctx.fillRect(0,0,LW,LH);}
  drawPops();
  if(scene==='end')drawEnd();
  drawCurtain();
  ctx.restore();

  if(SX>4||SY>4){
    ctx.strokeStyle='rgba(255,210,63,.35)';ctx.lineWidth=2;ctx.strokeRect(0,0,LW,LH);
  }
}
