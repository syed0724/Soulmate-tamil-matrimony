// ═══════════════════════════════════════════════════════════════
//  SOULMATE — ADVANCED TAMIL CHARACTER ANIMATION ENGINE v2
//  Male: Tamil Groom in Veshti + Red Sherwani (NOT bride look)
//  Female: Tamil Bride in Kanjivaram Silk Saree
//  Features: Cinematic lighting, Parallax, Glassmorphism cards,
//             Particle FX, Scroll storytelling phases
// ═══════════════════════════════════════════════════════════════

class SoulmateAnimation {
  constructor(canvasId, gender) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.gender = gender;
    this.phase = 'sad';
    this.frame = 0;
    this.phaseFrame = 0;
    this.bodyBounce = 0;
    this.armL = 0; this.armR = 0;
    this.legL = 0; this.legR = 0;
    this.headTilt = 0;
    this.eyeScale = 1;
    this.mouthCurve = -1;
    this.tears = []; this.hearts = []; this.notes = [];
    this.confetti = []; this.sparkles = []; this.petals = [];
    this.mx = 0; this.my = 0;
    this.px = [0,0,0]; this.py = [0,0,0];
    this.cardAlpha = 0; this.cardScale = 0; this.cardX = 0;
    this.sentAnim = 0; this.celebrationAlpha = 0;
    this.lightAngle = 0; this.glowPulse = 0;
    this.resize();
    this.bindEvents();
    this.spawnPetals();
  }

  resize() {
    this.canvas.width  = this.canvas.offsetWidth  || 600;
    this.canvas.height = this.canvas.offsetHeight || 340;
    this.cx = this.canvas.width  / 2;
    this.cy = this.canvas.height / 2 + 20;
  }

  bindEvents() {
    this.canvas.addEventListener('mousemove', e => {
      const r = this.canvas.getBoundingClientRect();
      this.mx = (e.clientX - r.left - r.width/2) / r.width;
      this.my = (e.clientY - r.top - r.height/2) / r.height;
    });
    this.canvas.addEventListener('mouseleave', () => { this.mx=0; this.my=0; });
  }

  spawnPetals() {
    for (let i=0;i<14;i++) this.petals.push({
      x: Math.random()*(this.canvas.width||600),
      y: Math.random()*(this.canvas.height||340),
      vx:(Math.random()-.5)*.6, vy:Math.random()*.8+.3,
      rot:Math.random()*Math.PI*2, rotV:(Math.random()-.5)*.04,
      size:5+Math.random()*8, alpha:.4+Math.random()*.5,
      color:['#FF80AB','#FFD700','#FF6B9D','#FFAB91','#F48FB1'][Math.floor(Math.random()*5)]
    });
  }

  updateParallax() {
    [.05,.12,.22].forEach((s,i)=>{
      this.px[i]+=(this.mx*20*(i+1)-this.px[i])*s;
      this.py[i]+=(this.my*12*(i+1)-this.py[i])*s;
    });
  }

  nextPhase() {
    const seq=['sad','notice','dance','send','celebrate'];
    const idx=seq.indexOf(this.phase);
    this.phase=seq[Math.min(idx+1,seq.length-1)];
    this.phaseFrame=0;
    if(this.phase==='dance'||this.phase==='celebrate') this.spawnConfetti(60);
  }

  spawnConfetti(n) {
    for(let i=0;i<n;i++) this.confetti.push({
      x:Math.random()*this.canvas.width,
      y:Math.random()*this.canvas.height*.5,
      vx:(Math.random()-.5)*2, vy:Math.random()*2+.5,
      rot:Math.random()*Math.PI*2, rotV:(Math.random()-.5)*.12,
      size:5+Math.random()*10, alpha:1,
      color:['#E91E8C','#FFD700','#4FACFE','#00E676','#FF6B35','#CE93D8'][Math.floor(Math.random()*6)]
    });
  }

  updatePhase() {
    const dur={sad:200,notice:130,dance:240,send:160,celebrate:999};
    this.phaseFrame++;
    if(this.phaseFrame>=dur[this.phase]) this.nextPhase();
    const f=this.frame, pf=this.phaseFrame;

    if(this.phase==='sad'){
      this.bodyBounce=Math.sin(f*.025)*3-3;
      this.armL=.25+Math.sin(f*.02)*.04; this.armR=-.25;
      this.legL=.05; this.legR=-.05;
      this.headTilt=-.15+Math.sin(f*.03)*.05;
      this.mouthCurve=-1; this.eyeScale=.9;
      if(f%22===0) this.tears.push({x:this.cx+(Math.random()>.5?-14:14),y:this.cy-18,vy:1.8,alpha:1});
    } else if(this.phase==='notice'){
      const t=Math.min(1,pf/40);
      this.bodyBounce=Math.sin(f*.2)*5*t;
      this.armL=-.6*t; this.armR=-.6*t;
      this.headTilt=Math.sin(f*.1)*.2;
      this.mouthCurve=t; this.eyeScale=1+t*.3;
      this.cardAlpha=Math.min(1,pf/30);
      this.cardScale=.5+Math.min(.5,pf/60);
      this.cardX=this.cx+125;
      if(f%8===0){const a=Math.random()*Math.PI*2,r=30+Math.random()*50;this.sparkles.push({x:this.cx+Math.cos(a)*r,y:this.cy-20+Math.sin(a)*r,size:4+Math.random()*8,alpha:1,life:0});}
    } else if(this.phase==='dance'){
      const b=Math.sin(f*.2),b2=Math.sin(f*.2+Math.PI);
      this.bodyBounce=Math.abs(b)*18;
      this.armL=b*.85-.4; this.armR=b2*.85+.4;
      this.legL=b*.45; this.legR=b2*.45;
      this.headTilt=b*.3; this.mouthCurve=1; this.eyeScale=1.15;
      if(f%12===0) this.notes.push({x:this.cx+(Math.random()-.5)*70,y:this.cy-60,vy:-2.5,alpha:1,rot:(Math.random()-.5)*.5,size:13+Math.random()*9,symbol:['♪','♫','♩','♬'][Math.floor(Math.random()*4)]});
      if(f%18===0) this.hearts.push({x:this.cx+(Math.random()-.5)*80,y:this.cy-40,vy:-1.8,vx:(Math.random()-.5)*1.5,alpha:1,size:14+Math.random()*10});
    } else if(this.phase==='send'){
      this.bodyBounce=Math.sin(f*.12)*8;
      this.armR=-1.1; this.armL=.3;
      this.headTilt=.1; this.mouthCurve=1;
      this.sentAnim=Math.min(1,pf/90);
      this.cardAlpha=.7;
    } else if(this.phase==='celebrate'){
      const b=Math.sin(f*.25);
      this.bodyBounce=Math.abs(b)*15;
      this.armL=b*1.1; this.armR=-b*1.1;
      this.legL=b*.4; this.legR=-b*.4;
      this.headTilt=b*.25; this.mouthCurve=1;
      this.celebrationAlpha=Math.min(1,pf/30);
    }

    this.tears.forEach(t=>{t.y+=t.vy;t.alpha-=.02;}); this.tears=this.tears.filter(t=>t.alpha>0);
    this.notes.forEach(n=>{n.y+=n.vy;n.x+=Math.sin(n.rot+f*.05)*1.2;n.alpha-=.016;}); this.notes=this.notes.filter(n=>n.alpha>0);
    this.hearts.forEach(h=>{h.y+=h.vy;h.x+=h.vx;h.alpha-=.014;}); this.hearts=this.hearts.filter(h=>h.alpha>0);
    this.sparkles.forEach(s=>{s.alpha-=.025;s.life++;}); this.sparkles=this.sparkles.filter(s=>s.alpha>0);
    this.confetti.forEach(cf=>{cf.y+=cf.vy;cf.x+=cf.vx;cf.rot+=cf.rotV;cf.alpha-=.005;}); this.confetti=this.confetti.filter(cf=>cf.alpha>0);
    this.petals.forEach(p=>{p.x+=p.vx+Math.sin(f*.02)*.3;p.y+=p.vy;p.rot+=p.rotV;if(p.y>this.canvas.height+20){p.y=-10;p.x=Math.random()*this.canvas.width;}});
    this.lightAngle=f*.015;
    this.glowPulse=Math.sin(f*.08)*.3+.7;
  }

  // ════════════════════════════════════
  //  TAMIL GROOM — Veshti + Red Sherwani
  //  Masculine, traditional, handsome
  // ════════════════════════════════════
  drawGroom(x, y) {
    const c=this.ctx, bb=this.bodyBounce;
    const skin='#C8855A', skinD='#A86840';
    const veshti='#FFFFF0', gold='#D4AF37';
    const sherwani='#8B0000'; // deep maroon red sherwani

    // Shadow
    c.beginPath(); c.ellipse(x,y+128,38,10,0,0,Math.PI*2);
    const sg=c.createRadialGradient(x,y+128,0,x,y+128,38);
    sg.addColorStop(0,'rgba(0,0,0,.25)'); sg.addColorStop(1,'transparent');
    c.fillStyle=sg; c.fill();

    // ── VESHTI (lower garment — cream with gold border) ──
    c.beginPath();
    c.moveTo(x-25,y+52+bb); c.quadraticCurveTo(x-29,y+90+bb,x-21,y+116+bb);
    c.lineTo(x+21,y+116+bb); c.quadraticCurveTo(x+29,y+90+bb,x+25,y+52+bb); c.closePath();
    c.fillStyle=veshti; c.fill();
    // Gold zari border
    c.strokeStyle=gold; c.lineWidth=4;
    c.beginPath(); c.moveTo(x-21,y+113+bb); c.lineTo(x+21,y+113+bb); c.stroke();
    c.lineWidth=2;
    c.beginPath(); c.moveTo(x-21,y+109+bb); c.lineTo(x+21,y+109+bb); c.stroke();
    c.lineWidth=3;
    c.beginPath(); c.moveTo(x-23,y+54+bb); c.quadraticCurveTo(x-27,y+84+bb,x-20,y+113+bb); c.stroke();
    c.beginPath(); c.moveTo(x+23,y+54+bb); c.quadraticCurveTo(x+27,y+84+bb,x+20,y+113+bb); c.stroke();
    // Pleats
    c.strokeStyle='rgba(200,200,170,.4)'; c.lineWidth=1;
    for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(x+i*9,y+54+bb);c.quadraticCurveTo(x+i*11,y+85+bb,x+i*9,y+111+bb);c.stroke();}

    // ── LEGS ──
    for(const [dx,rot] of [[-13,this.legL],[13,this.legR]]){
      c.save(); c.translate(x+dx,y+112+bb); c.rotate(rot);
      c.fillStyle=skin; c.beginPath(); c.roundRect(-5,0,10,14,3); c.fill();
      // Paadhai (traditional sandal)
      c.fillStyle='#7B3510'; c.beginPath(); c.ellipse(0,17,9,5,0,0,Math.PI*2); c.fill();
      c.fillStyle=gold; c.beginPath(); c.ellipse(0,14,7,3,0,0,Math.PI*2); c.fill();
      c.restore();
    }

    // ── SHERWANI JACKET (masculine!) ──
    const sGrad=c.createLinearGradient(x-24,y+5+bb,x+24,y+55+bb);
    sGrad.addColorStop(0,'#A50000'); sGrad.addColorStop(.5,sherwani); sGrad.addColorStop(1,'#6A0000');
    c.fillStyle=sGrad;
    c.beginPath(); c.roundRect(x-24,y+5+bb,48,50,[8,8,0,0]); c.fill();
    // Sherwani collar
    c.fillStyle=veshti;
    c.beginPath(); c.moveTo(x-9,y+5+bb); c.lineTo(x,y+22+bb); c.lineTo(x+9,y+5+bb); c.fill();
    // Gold buttons
    for(let i=0;i<4;i++){c.beginPath();c.arc(x,y+10+i*10+bb,2.5,0,Math.PI*2);c.fillStyle=gold;c.fill();}
    // Gold zari embroidery
    c.strokeStyle=gold; c.lineWidth=1.5; c.globalAlpha=.55;
    c.beginPath(); c.arc(x-14,y+16+bb,6,0,Math.PI*2); c.stroke();
    c.beginPath(); c.arc(x+14,y+16+bb,6,0,Math.PI*2); c.stroke();
    c.globalAlpha=.35; c.fillStyle=gold;
    c.beginPath(); c.arc(x-14,y+16+bb,2.5,0,Math.PI*2); c.fill();
    c.beginPath(); c.arc(x+14,y+16+bb,2.5,0,Math.PI*2); c.fill();
    c.globalAlpha=1;

    // ── ARMS ──
    for(const [dx,rot,side] of [[-24,this.armL,-1],[24,this.armR,1]]){
      c.save(); c.translate(x+dx,y+8+bb); c.rotate(rot);
      const aGrad=c.createLinearGradient(0,0,0,42);
      aGrad.addColorStop(0,'#900000'); aGrad.addColorStop(1,skin);
      c.fillStyle=aGrad; c.beginPath(); c.roundRect(-7,0,14,42,6); c.fill();
      // Gold bracelet
      c.strokeStyle=gold; c.lineWidth=3; c.beginPath(); c.arc(0,33,7.5,0,Math.PI*2); c.stroke();
      // Hand
      c.fillStyle=skin; c.beginPath(); c.ellipse(0,44,7,8,0,0,Math.PI*2); c.fill();
      for(let f=0;f<5;f++){c.beginPath();c.ellipse(-8+f*4,50,2.5,5,.1*(f-2),0,Math.PI*2);c.fill();}
      c.restore();
    }

    // ── NECK ──
    c.fillStyle=skin; c.beginPath(); c.roundRect(x-7,y-2+bb,14,14,4); c.fill();

    // ── HEAD (masculine Tamil man) ──
    const hx=x+this.headTilt*10, hy=y-22+bb;
    const hGrad=c.createRadialGradient(hx-5,hy-8,2,hx,hy,32);
    hGrad.addColorStop(0,'#D49060'); hGrad.addColorStop(1,skin);
    c.fillStyle=hGrad; c.beginPath(); c.ellipse(hx,hy,30,34,this.headTilt*.08,0,Math.PI*2); c.fill();

    // Jaw
    c.fillStyle=skinD; c.beginPath(); c.ellipse(hx,hy+19,22,10,0,0,Math.PI); c.fill();
    c.fillStyle=skin; c.beginPath(); c.ellipse(hx,hy+17,20,9,0,0,Math.PI); c.fill();

    // Ears
    c.fillStyle=skinD;
    c.beginPath(); c.ellipse(hx-30,hy,7,10,0,0,Math.PI*2); c.fill();
    c.beginPath(); c.ellipse(hx+30,hy,7,10,0,0,Math.PI*2); c.fill();
    c.fillStyle=skin;
    c.beginPath(); c.ellipse(hx-29,hy,5,8,0,0,Math.PI*2); c.fill();
    c.beginPath(); c.ellipse(hx+29,hy,5,8,0,0,Math.PI*2); c.fill();

    // ── HAIR — neat short Tamil groom ──
    c.fillStyle='#0C0400';
    c.beginPath(); c.ellipse(hx,hy-25,31,16,0,0,Math.PI); c.fill();
    c.beginPath(); c.ellipse(hx-25,hy-10,10,16,.2,0,Math.PI*2); c.fill();
    c.beginPath(); c.ellipse(hx+25,hy-10,10,16,-.2,0,Math.PI*2); c.fill();
    c.fillStyle='rgba(50,20,5,.55)'; c.beginPath(); c.ellipse(hx-5,hy-28,8,5,-.3,0,Math.PI*2); c.fill();

    // ── FOREHEAD MARK (nam) ──
    c.fillStyle='#FF4500';
    c.beginPath(); c.ellipse(hx,hy-32,3,5,0,0,Math.PI*2); c.fill();
    c.fillStyle='white'; c.beginPath(); c.ellipse(hx,hy-34,1.5,2.5,0,0,Math.PI*2); c.fill();

    // ── EYES (masculine) ──
    const ey=hy-5;
    const blink=Math.sin(this.frame*.07)>.92;
    const bh=blink?1:10;
    for(const [dx,hdir] of [[-11,-1],[11,1]]){
      c.beginPath(); c.ellipse(hx+dx,ey,10,bh,0,0,Math.PI*2); c.fillStyle='white'; c.fill();
      c.beginPath(); c.ellipse(hx+dx,ey+1,6,Math.min(6,bh),0,0,Math.PI*2); c.fillStyle='#140600'; c.fill();
      c.beginPath(); c.arc(hx+dx+hdir*2,ey-2,2,0,Math.PI*2); c.fillStyle='white'; c.fill();
      c.strokeStyle='#0C0400'; c.lineWidth=1.5;
      c.beginPath(); c.ellipse(hx+dx,ey,10,Math.min(10,bh*1.1),0,Math.PI,Math.PI*2); c.stroke();
    }
    // Eyebrows (thick, masculine)
    c.strokeStyle='#0C0400'; c.lineWidth=3; c.lineCap='round';
    if(this.phase==='sad'){
      c.beginPath();c.moveTo(hx-20,ey-14);c.quadraticCurveTo(hx-11,ey-10,hx-2,ey-13);c.stroke();
      c.beginPath();c.moveTo(hx+2,ey-13);c.quadraticCurveTo(hx+11,ey-10,hx+20,ey-14);c.stroke();
    } else {
      c.beginPath();c.moveTo(hx-20,ey-16);c.quadraticCurveTo(hx-11,ey-21,hx-2,ey-16);c.stroke();
      c.beginPath();c.moveTo(hx+2,ey-16);c.quadraticCurveTo(hx+11,ey-21,hx+20,ey-16);c.stroke();
    }

    // Nose (prominent, masculine)
    c.fillStyle=skinD;
    c.beginPath();c.moveTo(hx,ey+8);c.quadraticCurveTo(hx-5,ey+16,hx-8,ey+19);
    c.quadraticCurveTo(hx-4,ey+21,hx,ey+20);c.quadraticCurveTo(hx+4,ey+21,hx+8,ey+19);
    c.quadraticCurveTo(hx+5,ey+16,hx,ey+8);c.fill();
    c.fillStyle='rgba(0,0,0,.2)';
    c.beginPath();c.ellipse(hx-5,ey+19,4,3,0,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(hx+5,ey+19,4,3,0,0,Math.PI*2);c.fill();

    // Mouth
    c.lineWidth=2.5;
    if(this.mouthCurve<0){
      c.beginPath();c.arc(hx,ey+30,10,.3,Math.PI-.3);c.strokeStyle='#7A3020';c.stroke();
    } else {
      c.beginPath();c.arc(hx,ey+22,11,0,Math.PI);c.fillStyle='#CC1500';c.fill();
      c.strokeStyle='#8B0000';c.stroke();
      c.fillStyle='white';c.beginPath();c.rect(hx-8,ey+22,16,5);c.fill();
    }

    // Mustache (thick Tamil groom style!)
    c.fillStyle='#0C0400';
    c.beginPath();c.ellipse(hx-7,ey+22,9,4,-.15,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(hx+7,ey+22,9,4,.15,0,Math.PI*2);c.fill();
    // Mustache highlight
    c.fillStyle='rgba(60,30,5,.4)';
    c.beginPath();c.ellipse(hx-7,ey+20,7,2,-.1,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(hx+7,ey+20,7,2,.1,0,Math.PI*2);c.fill();

    // Garland (maalai) — flower garland around neck
    c.strokeStyle=gold; c.lineWidth=4;
    c.beginPath(); c.arc(hx,y+6+bb,14,.2,Math.PI-.2); c.stroke();
    for(let g=0;g<5;g++){
      const ga=.2+(g/4)*(Math.PI-.4);
      c.beginPath(); c.arc(hx+Math.cos(ga)*14,y+6+bb+Math.sin(ga)*14,3.5,0,Math.PI*2);
      c.fillStyle=g%2===0?'#FF80AB':'#FFE066'; c.fill();
    }

    // Tears (sad)
    if(this.phase==='sad'){
      this.tears.forEach(t=>{
        c.save();c.globalAlpha=t.alpha;c.fillStyle='rgba(100,170,255,.85)';
        c.beginPath();c.ellipse(t.x+this.headTilt*8,t.y,2.5,4,0,0,Math.PI*2);c.fill();c.restore();
      });
    }
  }

  // ════════════════════════════════════
  //  TAMIL BRIDE — Kanjivaram Silk Saree
  //  Deep magenta with gold zari work
  // ════════════════════════════════════
  drawBride(x, y) {
    const c=this.ctx, bb=this.bodyBounce;
    const skin='#E8B898', skinD='#C89070';
    const sareeMain='#8B0045', silk2='#C0006B';
    const gold='#D4AF37', blouseC='#6B0035';

    // Shadow
    c.beginPath();c.ellipse(x,y+128,36,9,0,0,Math.PI*2);
    const sg=c.createRadialGradient(x,y+128,0,x,y+128,36);
    sg.addColorStop(0,'rgba(0,0,0,.2)');sg.addColorStop(1,'transparent');
    c.fillStyle=sg;c.fill();

    // ── SAREE SKIRT ──
    const sGrad=c.createLinearGradient(x-28,y+45+bb,x+28,y+122+bb);
    sGrad.addColorStop(0,sareeMain);sGrad.addColorStop(.5,silk2);sGrad.addColorStop(1,sareeMain);
    c.fillStyle=sGrad;
    c.beginPath();c.moveTo(x-28,y+50+bb);
    c.bezierCurveTo(x-32,y+80+bb,x-30,y+107+bb,x-24,y+124+bb);
    c.lineTo(x+24,y+124+bb);
    c.bezierCurveTo(x+30,y+107+bb,x+32,y+80+bb,x+28,y+50+bb);
    c.closePath();c.fill();
    // Gold border
    c.strokeStyle=gold;c.lineWidth=5;
    c.beginPath();c.moveTo(x-24,y+121+bb);c.lineTo(x+24,y+121+bb);c.stroke();
    c.lineWidth=2;c.beginPath();c.moveTo(x-24,y+115+bb);c.lineTo(x+24,y+115+bb);c.stroke();
    // Pleats
    c.strokeStyle='rgba(255,210,200,.2)';c.lineWidth=1.2;
    for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(x+i*8,y+52+bb);c.bezierCurveTo(x+i*10,y+82+bb,x+i*9,y+102+bb,x+i*8,y+120+bb);c.stroke();}

    // Legs
    for(const [dx,rot] of [[-11,this.legL],[11,this.legR]]){
      c.save();c.translate(x+dx,y+120+bb);c.rotate(rot);
      c.fillStyle=skin;c.beginPath();c.roundRect(-5,0,10,8,3);c.fill();
      c.strokeStyle=gold;c.lineWidth=2.5;c.beginPath();c.arc(0,11,5.5,0,Math.PI*2);c.stroke();
      c.restore();
    }

    // ── BLOUSE ──
    c.fillStyle=blouseC;c.beginPath();c.roundRect(x-19,y+12+bb,38,42,[8,8,0,0]);c.fill();
    c.fillStyle=blouseC;c.beginPath();c.arc(x,y+12+bb,10,Math.PI,Math.PI*2);c.fill();

    // ── PALLU (saree drape over shoulder) ──
    const pGrad=c.createLinearGradient(x-22,y+10+bb,x-42,y+65+bb);
    pGrad.addColorStop(0,silk2);pGrad.addColorStop(1,sareeMain);
    c.fillStyle=pGrad;
    c.beginPath();c.moveTo(x-18,y+14+bb);c.bezierCurveTo(x-30,y+28+bb,x-42,y+48+bb,x-36,y+68+bb);
    c.bezierCurveTo(x-32,y+71+bb,x-24,y+60+bb,x-18,y+52+bb);c.bezierCurveTo(x-20,y+36+bb,x-14,y+24+bb,x-14,y+14+bb);c.fill();
    c.strokeStyle=gold;c.lineWidth=2.5;
    c.beginPath();c.moveTo(x-18,y+14+bb);c.bezierCurveTo(x-30,y+28+bb,x-42,y+48+bb,x-36,y+68+bb);c.stroke();

    // ── ARMS with bangles ──
    const bColors=[gold,'#FF6B9D',gold,'#FF6B9D',gold];
    for(const [dx,rot] of [[-19,this.armL],[19,this.armR]]){
      c.save();c.translate(x+dx,y+14+bb);c.rotate(rot);
      c.fillStyle=skin;c.beginPath();c.roundRect(-6,0,12,38,5);c.fill();
      bColors.forEach((bc,i)=>{c.strokeStyle=bc;c.lineWidth=3;c.beginPath();c.arc(0,26+i*3,6.5,0,Math.PI*2);c.stroke();});
      c.fillStyle=skin;c.beginPath();c.ellipse(0,40,6,7,0,0,Math.PI*2);c.fill();
      c.restore();
    }

    // ── NECK ──
    c.fillStyle=skin;c.beginPath();c.roundRect(x-6,y+0+bb,12,16,4);c.fill();

    // Necklace
    c.strokeStyle=gold;c.lineWidth=2;c.beginPath();c.arc(x,y+14+bb,12,.1,Math.PI-.1);c.stroke();
    for(let n=0;n<7;n++){
      const na=.1+(n/6)*(Math.PI-.2);
      c.beginPath();c.arc(x+Math.cos(na)*12,y+14+bb+Math.sin(na)*12,3,0,Math.PI*2);
      c.fillStyle=n===3?'#E91E8C':gold;c.fill();
    }
    c.strokeStyle='#8B6914';c.lineWidth=1;c.beginPath();c.arc(x,y+20+bb,16,.2,Math.PI-.2);c.stroke();
    c.fillStyle='#2C1A0E';c.beginPath();c.arc(x,y+22+bb,4,0,Math.PI*2);c.fill();

    // ── HEAD ──
    const hx=x+this.headTilt*9, hy=y-22+bb;
    const hGrad=c.createRadialGradient(hx-4,hy-6,2,hx,hy,28);
    hGrad.addColorStop(0,'#F0C8A8');hGrad.addColorStop(1,skin);
    c.fillStyle=hGrad;c.beginPath();c.ellipse(hx,hy,26,30,this.headTilt*.06,0,Math.PI*2);c.fill();

    // Cheeks
    c.fillStyle='rgba(255,120,120,.35)';
    c.beginPath();c.ellipse(hx-19,hy-2,8,6,0,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(hx+19,hy-2,8,6,0,0,Math.PI*2);c.fill();

    // ── BRIDAL HAIR ──
    c.fillStyle='#0C0400';
    // Bun
    c.beginPath();c.ellipse(hx+6,hy-34,18,13,.4,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(hx,hy-40,14,10,0,0,Math.PI*2);c.fill();
    c.fillStyle='rgba(45,15,0,.5)';c.beginPath();c.ellipse(hx+3,hy-38,7,4,.4,0,Math.PI*2);c.fill();
    c.fillStyle='#0C0400';c.beginPath();c.ellipse(hx,hy-24,27,14,0,0,Math.PI);c.fill();
    c.beginPath();c.ellipse(hx-23,hy-8,8,15,.15,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(hx+23,hy-8,8,15,-.15,0,Math.PI*2);c.fill();
    // Jasmine flowers in bun
    for(let f=0;f<6;f++){
      const fa=f/6*Math.PI, fx=hx+Math.cos(fa)*14, fy=hy-34+Math.sin(fa)*8;
      c.fillStyle='white';c.beginPath();c.arc(fx,fy,4,0,Math.PI*2);c.fill();
      c.fillStyle=gold;c.beginPath();c.arc(fx,fy,1.8,0,Math.PI*2);c.fill();
    }

    // Maang tikka
    c.strokeStyle=gold;c.lineWidth=1.5;c.beginPath();c.moveTo(hx,hy-44);c.lineTo(hx,hy-30);c.stroke();
    c.fillStyle='#E91E8C';c.beginPath();c.arc(hx,hy-44,5,0,Math.PI*2);c.fill();
    c.strokeStyle=gold;c.lineWidth=1;c.stroke();

    // Bindi
    c.beginPath();c.arc(hx,hy-28,4.5,0,Math.PI*2);c.fillStyle='#CC0044';c.fill();
    c.fillStyle='rgba(255,80,80,.4)';c.beginPath();c.arc(hx,hy-28,6.5,0,Math.PI*2);c.fill();

    // Earrings (jhumka)
    for(const ex of [hx-26,hx+26]){
      c.fillStyle=gold;c.beginPath();c.arc(ex,hy-4,5,0,Math.PI*2);c.fill();
      c.fillStyle=gold;c.beginPath();c.arc(ex,hy+8,6,0,Math.PI*2);c.fill();
      c.fillStyle='#E91E8C';c.beginPath();c.arc(ex,hy+8,3,0,Math.PI*2);c.fill();
    }

    // ── EYES (feminine, kajal) ──
    const ey=hy-5;
    const bh=Math.sin(this.frame*.07)>.92?1:9;
    for(const [dx,dir] of [[-10,1],[10,-1]]){
      c.beginPath();c.ellipse(hx+dx,ey,9,bh,0,0,Math.PI*2);c.fillStyle='white';c.fill();
      c.beginPath();c.ellipse(hx+dx,ey+1,5.5,Math.min(5.5,bh),0,0,Math.PI*2);c.fillStyle='#140600';c.fill();
      c.beginPath();c.arc(hx+dx+dir*2,ey-1,1.8,0,Math.PI*2);c.fillStyle='white';c.fill();
      c.strokeStyle='#000';c.lineWidth=2;
      c.beginPath();c.moveTo(hx+dx-9*-dir,ey);c.lineTo(hx+dx-13*-dir,ey-3);c.stroke();
    }
    // Eyebrows
    c.strokeStyle='#140600';c.lineWidth=2;c.lineCap='round';
    if(this.phase==='sad'){
      c.beginPath();c.moveTo(hx-18,ey-14);c.quadraticCurveTo(hx-10,ey-10,hx-3,ey-13);c.stroke();
      c.beginPath();c.moveTo(hx+3,ey-13);c.quadraticCurveTo(hx+10,ey-10,hx+18,ey-14);c.stroke();
    } else {
      c.beginPath();c.moveTo(hx-18,ey-16);c.quadraticCurveTo(hx-10,ey-21,hx-3,ey-16);c.stroke();
      c.beginPath();c.moveTo(hx+3,ey-16);c.quadraticCurveTo(hx+10,ey-21,hx+18,ey-16);c.stroke();
    }
    // Nose & ring
    c.fillStyle='rgba(170,100,70,.5)';c.beginPath();c.ellipse(hx,ey+8,3.5,3,0,0,Math.PI*2);c.fill();
    c.strokeStyle=gold;c.lineWidth=1.5;c.beginPath();c.arc(hx+7,ey+10,4,0,Math.PI*2);c.stroke();
    // Lips
    c.fillStyle='#C0002A';c.beginPath();c.ellipse(hx,ey+18,9,4.5,0,0,Math.PI*2);c.fill();
    c.fillStyle='#E8003A';c.beginPath();c.ellipse(hx,ey+16,9,3,0,0,Math.PI);c.fill();
    c.strokeStyle='#900020';c.lineWidth=1.5;
    if(this.mouthCurve<0){c.beginPath();c.arc(hx,ey+22,8,.3,Math.PI-.3);c.stroke();}
    else{c.beginPath();c.arc(hx,ey+18,10,0,Math.PI);c.stroke();}

    // Tears
    if(this.phase==='sad'){
      this.tears.forEach(t=>{c.save();c.globalAlpha=t.alpha;c.fillStyle='rgba(120,180,255,.8)';c.beginPath();c.ellipse(t.x+this.headTilt*7,t.y,2,3.5,0,0,Math.PI*2);c.fill();c.restore();});
    }
  }

  drawPartnerCard(x, y) {
    if(this.cardAlpha<=0||this.cardScale<=0) return;
    const c=this.ctx;
    c.save();c.globalAlpha=this.cardAlpha;c.translate(x,y);c.scale(this.cardScale,this.cardScale);
    // Glow
    const glow=c.createRadialGradient(0,0,10,0,0,65);
    glow.addColorStop(0,`rgba(233,30,140,${this.glowPulse*.25})`);glow.addColorStop(1,'transparent');
    c.fillStyle=glow;c.beginPath();c.arc(0,0,65,0,Math.PI*2);c.fill();
    // Glass card
    c.shadowColor='rgba(233,30,140,.45)';c.shadowBlur=18;
    c.fillStyle='rgba(255,255,255,.18)';c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1.2;
    c.beginPath();c.roundRect(-44,-68,88,120,14);c.fill();c.stroke();c.shadowBlur=0;
    const cG=c.createLinearGradient(-44,-68,44,52);
    cG.addColorStop(0,'rgba(255,255,255,.1)');cG.addColorStop(1,'rgba(255,150,200,.08)');
    c.fillStyle=cG;c.beginPath();c.roundRect(-44,-68,88,120,14);c.fill();
    c.fillStyle=this.gender==='male'?'rgba(255,182,193,.3)':'rgba(173,216,230,.3)';
    c.beginPath();c.roundRect(-36,-60,72,68,8);c.fill();
    c.font='28px serif';c.textAlign='center';c.fillText(this.gender==='male'?'👩':'👨',0,-24);
    const tG=c.createLinearGradient(-36,12,36,28);
    tG.addColorStop(0,this.gender==='male'?'#C0005A':'#0050A0');tG.addColorStop(1,this.gender==='male'?'#900040':'#003080');
    c.fillStyle=tG;c.beginPath();c.roundRect(-36,12,72,22,6);c.fill();
    c.fillStyle='white';c.font='bold 9px system-ui';c.fillText(this.gender==='male'?'Kavitha R.':'Arjun S.',0,25);
    c.font='bold 10px system-ui';c.fillStyle='rgba(255,255,255,.9)';c.fillText('💯 92% Match!',0,45);
    c.restore();
  }

  drawSentHeart(fx, fy, t) {
    if(t<=0) return;
    const c=this.ctx, tx=this.cardX+this.px[1], ty=this.cy-20;
    const mx2=(fx+tx)/2, my2=Math.min(fy,ty)-80;
    const bx=(1-t)*(1-t)*fx+2*(1-t)*t*mx2+t*t*tx;
    const by=(1-t)*(1-t)*fy+2*(1-t)*t*my2+t*t*ty;
    c.save();c.globalAlpha=Math.max(0,1-Math.max(0,(t-.8)*5));
    c.shadowColor='#E91E8C';c.shadowBlur=12;
    c.fillStyle='#E91E8C';c.beginPath();c.roundRect(bx-20,by-14,40,28,5);c.fill();
    c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1;
    c.beginPath();c.moveTo(bx-20,by-14);c.lineTo(bx,by+2);c.lineTo(bx+20,by-14);c.stroke();
    c.font='14px serif';c.textAlign='center';c.fillStyle='white';c.fillText('💌',bx,by+8);
    c.shadowBlur=0;c.restore();
  }

  drawBackground() {
    const c=this.ctx, W=this.canvas.width, H=this.canvas.height;
    if(this.phase==='sad'){
      const bg=c.createLinearGradient(0,0,W,H);
      bg.addColorStop(0,'#090916');bg.addColorStop(.5,'#180720');bg.addColorStop(1,'#0E0916');
      c.fillStyle=bg;c.fillRect(0,0,W,H);
      c.strokeStyle='rgba(70,110,200,.16)';c.lineWidth=1;
      for(let i=0;i<20;i++){const rx=(i*67+this.frame*2.5)%(W+20)-10,ry=(i*53+this.frame*4)%H;c.beginPath();c.moveTo(rx+this.px[0],ry+this.py[0]);c.lineTo(rx+4+this.px[0],ry+16+this.py[0]);c.stroke();}
      const vg=c.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,H*.9);
      vg.addColorStop(0,'transparent');vg.addColorStop(1,'rgba(0,0,0,.55)');
      c.fillStyle=vg;c.fillRect(0,0,W,H);
    } else if(this.phase==='notice'){
      const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#180530');bg.addColorStop(1,'#2C0420');
      c.fillStyle=bg;c.fillRect(0,0,W,H);
      const sp=c.createRadialGradient(this.cx+this.px[0],this.cy-20+this.py[0],10,this.cx+this.px[0],this.cy-20+this.py[0],160);
      sp.addColorStop(0,'rgba(255,200,100,.12)');sp.addColorStop(1,'transparent');
      c.fillStyle=sp;c.fillRect(0,0,W,H);
    } else if(this.phase==='dance'){
      const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#18003C');bg.addColorStop(.4,'#38006A');bg.addColorStop(1,'#18003C');
      c.fillStyle=bg;c.fillRect(0,0,W,H);
      c.globalAlpha=.12;
      const b1=c.createRadialGradient(W*.2+this.px[0],H*.3+this.py[0],0,W*.2+this.px[0],H*.3+this.py[0],120);
      b1.addColorStop(0,'#FF6B9D');b1.addColorStop(1,'transparent');c.fillStyle=b1;c.fillRect(0,0,W,H);
      c.globalAlpha=.1;
      const b2=c.createRadialGradient(W*.8+this.px[1],H*.6+this.py[1],0,W*.8+this.px[1],H*.6+this.py[1],100);
      b2.addColorStop(0,'#4FACFE');b2.addColorStop(1,'transparent');c.fillStyle=b2;c.fillRect(0,0,W,H);
      c.globalAlpha=1;
      this.confetti.forEach(cf=>{c.save();c.translate(cf.x+this.px[2],cf.y+this.py[2]);c.rotate(cf.rot);c.globalAlpha=cf.alpha*.9;c.fillStyle=cf.color;c.fillRect(-cf.size/2,-cf.size*.3,cf.size,cf.size*.6);c.restore();});
    } else {
      const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#180020');bg.addColorStop(.5,'#2A004E');bg.addColorStop(1,'#180020');
      c.fillStyle=bg;c.fillRect(0,0,W,H);
      if(this.phase==='celebrate'){
        c.globalAlpha=this.celebrationAlpha*.12;
        const burst=c.createRadialGradient(this.cx,this.cy,0,this.cx,this.cy,200);
        burst.addColorStop(0,'#FFD700');burst.addColorStop(1,'transparent');
        c.fillStyle=burst;c.fillRect(0,0,W,H);c.globalAlpha=1;
        this.confetti.forEach(cf=>{c.save();c.translate(cf.x+this.px[2],cf.y+this.py[2]);c.rotate(cf.rot);c.globalAlpha=cf.alpha;c.fillStyle=cf.color;c.fillRect(-cf.size/2,-cf.size*.3,cf.size,cf.size*.6);c.restore();});
      }
    }
    // Petals
    this.petals.forEach(p=>{c.save();c.globalAlpha=p.alpha*.5;c.translate(p.x+this.px[2]*.5,p.y+this.py[2]*.3);c.rotate(p.rot);c.fillStyle=p.color;c.beginPath();c.ellipse(0,0,p.size*.6,p.size,0,0,Math.PI*2);c.fill();c.restore();});
    const gnd=c.createLinearGradient(0,H-30,0,H);
    gnd.addColorStop(0,this.phase==='sad'?'rgba(15,0,35,.6)':'rgba(70,0,110,.35)');gnd.addColorStop(1,'transparent');
    c.fillStyle=gnd;c.fillRect(0,H-30,W,30);
  }

  drawBubble(x, y) {
    const c=this.ctx;
    const texts={sad:this.gender==='male'?'என் மனைவி எங்கே? 😔':'ஒரு நல்ல வரன் வேண்டும்... 😢',notice:this.gender==='male'?'அவள் யார்?! 😍❤️':'இவர் யார்?! 🤩💕',dance:this.gender==='male'?'என் ராணி வந்தாள்! 🎉':'என் இளவரசன்! 💃🎊',send:'💌 Request அனுப்புகிறேன்!',celebrate:'🎊 இணைந்தோம்! 💍'};
    const text=texts[this.phase]||'';
    [5,8,11].forEach((r,i)=>{c.beginPath();c.arc(x+i*9,y+14-i*7,r,0,Math.PI*2);c.fillStyle='rgba(255,255,255,.85)';c.strokeStyle='rgba(233,30,140,.3)';c.lineWidth=1;c.fill();c.stroke();});
    const bw=Math.max(text.length*7.5+24,110), bh=40, bx=x-bw/2+22, by=y-52;
    c.fillStyle='rgba(255,255,255,.15)';c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1.2;
    c.beginPath();c.roundRect(bx,by,bw,bh,16);c.fill();c.stroke();
    c.fillStyle='rgba(255,255,255,.08)';c.beginPath();c.roundRect(bx+2,by+2,bw-4,bh/2,[14,14,0,0]);c.fill();
    c.fillStyle='white';c.font='bold 11px "Noto Serif Tamil",system-ui,sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.shadowColor='rgba(233,30,140,.5)';c.shadowBlur=6;
    c.fillText(text,bx+bw/2,by+bh/2);c.shadowBlur=0;
  }

  drawFX() {
    const c=this.ctx;
    this.notes.forEach(n=>{c.save();c.globalAlpha=n.alpha;c.fillStyle='#FFD700';c.shadowColor='#FF6B9D';c.shadowBlur=8;c.font=`bold ${n.size}px serif`;c.textAlign='center';c.fillText(n.symbol,n.x+this.px[2],n.y);c.shadowBlur=0;c.restore();});
    this.hearts.forEach(h=>{c.save();c.globalAlpha=h.alpha;c.font=`${h.size}px serif`;c.textAlign='center';c.fillText('❤️',h.x+this.px[2],h.y);c.restore();});
    this.sparkles.forEach(s=>{
      c.save();c.globalAlpha=s.alpha*this.glowPulse;c.fillStyle='#FFD700';
      c.beginPath();for(let i=0;i<4;i++){const a=i/4*Math.PI*2+this.frame*.05;c.lineTo(s.x+this.px[1]+Math.cos(a)*s.size,s.y+Math.sin(a)*s.size);c.lineTo(s.x+this.px[1]+Math.cos(a+Math.PI/4)*s.size*.4,s.y+Math.sin(a+Math.PI/4)*s.size*.4);}
      c.closePath();c.fill();c.restore();
    });
  }

  drawLabel() {
    const c=this.ctx, W=this.canvas.width, H=this.canvas.height;
    const labels={sad:this.gender==='male'?'😔 திருமண துணை தேடும் இளைஞன்...':'😢 ஒரு நல்ல வரன் தேடும் தமிழ் மங்கை...',notice:this.gender==='male'?'😍 அவளை பார்த்தான் — இதயம் தாளமிட்டது!':'😍 இவரை பார்த்தாள் — காதல் மலர்ந்தது!',dance:this.gender==='male'?'🕺 ஆனந்த நடனம் ஆடுகிறான்!':'💃 மகிழ்ச்சியில் ஆடுகிறாள்!',send:'💌 இதய வேண்டுகோள் அனுப்புகிறார்கள்!',celebrate:'💍 🎊 இணைந்தோம் — ஒரே சோல்மேட்! 🎊 💍'};
    const lw=W*.88, lh=32, lx=(W-lw)/2, ly=H-40;
    c.fillStyle='rgba(0,0,0,.45)';c.strokeStyle='rgba(255,255,255,.15)';c.lineWidth=.8;
    c.beginPath();c.roundRect(lx,ly,lw,lh,16);c.fill();c.stroke();
    c.fillStyle='rgba(255,255,255,.95)';c.font='bold 12px "Noto Serif Tamil",system-ui,sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillText(labels[this.phase]||'',W/2,ly+lh/2);
  }

  draw() {
    const c=this.ctx;
    c.clearRect(0,0,this.canvas.width,this.canvas.height);
    this.drawBackground();
    if(this.phase!=='sad') this.drawPartnerCard(this.cardX+this.px[1],this.cy-15+this.py[1]);
    const charX=this.cx+this.px[2]*.6, charY=this.cy+10+this.py[2]*.4;
    if(this.gender==='male') this.drawGroom(charX,charY);
    else this.drawBride(charX,charY);
    this.drawFX();
    this.drawBubble(charX,charY-60+this.bodyBounce);
    if(this.phase==='send'&&this.sentAnim>0) this.drawSentHeart(charX+20,charY-20,this.sentAnim);
    this.drawLabel();
    // Cinematic letterbox
    c.fillStyle='rgba(0,0,0,.55)';
    c.fillRect(0,0,this.canvas.width,14);
    c.fillRect(0,this.canvas.height-14,this.canvas.width,14);
  }

  start() {
    const loop=()=>{this.frame++;this.updateParallax();this.updatePhase();this.draw();this.raf=requestAnimationFrame(loop);};
    loop();
  }

  stop(){if(this.raf)cancelAnimationFrame(this.raf);}

  restart(){
    this.phase='sad';this.phaseFrame=0;this.frame=0;
    this.tears=[];this.notes=[];this.hearts=[];this.confetti=[];this.sparkles=[];
    this.cardAlpha=0;this.cardScale=0;this.sentAnim=0;this.celebrationAlpha=0;
  }

  skipToPhase(p){
    const seq=['sad','notice','dance','send','celebrate'];
    if(seq.includes(p)){
      this.phase=p;this.phaseFrame=0;
      if(p==='dance'||p==='celebrate')this.spawnConfetti(60);
      if(p!=='sad'){this.cardAlpha=1;this.cardScale=1;this.cardX=this.cx+125;}
    }
  }
}

window.SoulmateAnimation=SoulmateAnimation;
