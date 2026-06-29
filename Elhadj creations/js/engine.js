/* ============================================================
   Arcade basketball engine — top-down 5v5.
   You control your MyPlayer. AI runs the other 9.
   Returns a boxscore for your player + final score.
   ============================================================ */

const Engine = (function(){
  const W = 960, H = 540;
  const MARGIN = 60;
  const HOOP = { left:{x:MARGIN, y:H/2}, right:{x:W-MARGIN, y:H/2} };
  const ARC = 150;           // three-point radius from hoop
  const PLAYER_R = 13;
  const BALL_R = 7;

  let cv, ctx, raf;
  let state, onEnd, keys;

  function mkTeam(side, players, isUser){
    // side: 'home' attacks right, 'away' attacks left (flips each possession via state.dir)
    return players.map((p,i)=>({
      ref:p, side, idx:i, isUser: isUser && i===0,
      x: side==='home'? W*0.35 : W*0.65,
      y: MARGIN + (i+0.5)*((H-2*MARGIN)/players.length),
      vx:0, vy:0, ovr:p.ovr||70, attr:p.attr||{},
    }));
  }

  function start(cfg){
    // cfg: { canvas, user:{name,attr,ovr,pos,jersey,colors}, userTeam:[...4 mates], oppTeam:[...5], quarters, qlen, onEnd }
    cv = cfg.canvas; ctx = cv.getContext('2d');
    cv.width = W; cv.height = H;
    onEnd = cfg.onEnd;
    keys = {};
    const homeRoster = [cfg.user, ...cfg.userTeam].slice(0,5);
    const home = mkTeam('home', homeRoster, true);
    const away = mkTeam('away', cfg.oppTeam.slice(0,5), false);

    state = {
      home, away, all:[...home,...away],
      ball:{ x:W/2, y:H/2, carrier:home[0], flying:false, fx:0,fy:0, tx:0,ty:0, t:0, dur:0, val:0, shooter:null },
      dir: 1,                       // home attacks 'right' when dir=1
      score:{ home:0, away:0 },
      q:1, quarters:cfg.quarters||4, clock:(cfg.qlen||60), qlen:(cfg.qlen||60),
      box:{ pts:0, reb:0, ast:0, stl:0, blk:0, fgm:0, fga:0, tpm:0, tpa:0, buzzer:false },
      msg:'', msgT:0, paused:false, last:0, shotClock:24, userTeamSide:'home',
      flash:0,
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    state.last = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function kd(e){ keys[e.key.toLowerCase()]=true; if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase())) e.preventDefault(); }
  function ku(e){ keys[e.key.toLowerCase()]=false; }

  function stop(){
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', kd);
    window.removeEventListener('keyup', ku);
  }

  function attackHoop(team){
    // home attacks right when dir=1
    if(team==='home') return state.dir===1? HOOP.right : HOOP.left;
    return state.dir===1? HOOP.left : HOOP.right;
  }
  function defendHoop(team){ return attackHoop(team==='home'?'away':'home'); }

  function dist(a,b){ return Math.hypot(a.x-b.x, a.y-b.y); }

  function setMsg(m){ state.msg=m; state.msgT=1.6; }

  function loop(now){
    const dt = Math.min(0.033, (now-state.last)/1000); state.last=now;
    if(!state.paused){ update(dt); }
    render();
    raf = requestAnimationFrame(loop);
  }

  function update(dt){
    state.clock -= dt;
    state.shotClock -= dt;
    if(state.msgT>0) state.msgT-=dt;
    if(state.flash>0) state.flash-=dt;

    if(state.clock<=0){
      state.clock = state.qlen;
      if(state.q>=state.quarters){ return endGame(); }
      state.q++; setMsg('End of Q'+(state.q-1));
    }
    if(state.shotClock<=0 && !state.ball.flying){
      turnover(); setMsg('Shot clock!');
    }

    // ----- user control -----
    const u = state.home[0];
    const hasBall = state.ball.carrier===u && !state.ball.flying;
    let mvx=0,mvy=0;
    if(keys['arrowup']||keys['w']) mvy-=1;
    if(keys['arrowdown']||keys['s']) mvy+=1;
    if(keys['arrowleft']||keys['a']) mvx-=1;
    if(keys['arrowright']||keys['d']) mvx+=1;
    const spd = 150 + (u.attr.speed||70)*1.1;
    const ml = Math.hypot(mvx,mvy)||1;
    u.x = clamp(u.x + (mvx/ml)*spd*dt, MARGIN-20, W-MARGIN+20);
    u.y = clamp(u.y + (mvy/ml)*spd*dt, 30, H-30);

    // shoot / pass / steal-block
    if(state.ball.carrier && state.ball.carrier.side==='home'){
      // offense
      if(keys[' '] && hasBall){ shoot(u); }
      if((keys['e']||keys['shift']) && hasBall){ passBall(u); }
    } else {
      // defense — space attempts steal/contest
      if(keys[' ']){ tryDefend(u); keys[' ']=false; }
    }

    // ----- AI for everyone else -----
    for(const pl of state.all){
      if(pl===u) continue;
      aiMove(pl, dt);
    }

    // ----- ball -----
    if(state.ball.flying){
      const b=state.ball; b.t+=dt;
      const k=clamp(b.t/b.dur,0,1);
      b.x = b.fx+(b.tx-b.fx)*k;
      b.y = b.fy+(b.ty-b.fy)*k;
      if(k>=1){ resolveShot(); }
    } else if(state.ball.carrier){
      state.ball.x = state.ball.carrier.x;
      state.ball.y = state.ball.carrier.y - 4;
    }

    // separation so players don't fully overlap
    for(let i=0;i<state.all.length;i++)for(let j=i+1;j<state.all.length;j++){
      const a=state.all[i],bb=state.all[j]; const d=dist(a,bb);
      if(d>0 && d<PLAYER_R*2){ const o=(PLAYER_R*2-d)/2; const nx=(a.x-bb.x)/d,ny=(a.y-bb.y)/d;
        a.x+=nx*o; a.y+=ny*o; bb.x-=nx*o; bb.y-=ny*o; }
    }
  }

  function nearestOpp(pl){
    let best=null,bd=1e9;
    for(const o of state.all){ if(o.side===pl.side) continue; const d=dist(pl,o); if(d<bd){bd=d;best=o;} }
    return {o:best,d:bd};
  }

  function aiMove(pl,dt){
    const off = state.ball.carrier && state.ball.carrier.side===pl.side;
    const hoop = attackHoop(pl.side);
    const dhoop = defendHoop(pl.side);
    const spd = 120 + (pl.attr.speed||70)*1.0;
    let tx,ty;

    if(off){
      if(state.ball.carrier===pl && !state.ball.flying){
        // drive toward hoop; shoot when good look or pass when pressured
        const dh = dist(pl,hoop);
        const {d:pressure} = nearestOpp(pl);
        if(dh<70 || (dh<ARC && pressure>60 && Math.random()<0.02)){ shoot(pl); return; }
        if(pressure<26 && Math.random()<0.03){ aiPass(pl); return; }
        tx = hoop.x; ty = hoop.y + (pl.idx-2)*8;
      } else {
        // spot up around the arc
        const ang = (pl.idx/5)*Math.PI*1.2 - 0.6;
        tx = hoop.x - Math.cos(ang)*(ARC-14)*(state.dir*(pl.side==='home'?1:-1)>0?1:1);
        tx = hoop.x + (hoop.x<W/2? 1:-1) * (ARC-20) * Math.cos(ang) * (hoop.x<W/2?1:-1);
        // simpler: arrange on offensive half around hoop
        tx = hoop.x + (hoop.x<W/2? 1 : -1) * (40 + pl.idx*22);
        ty = MARGIN + (pl.idx+0.5)*((H-2*MARGIN)/5);
      }
    } else {
      // defense — guard nearest opponent / protect rim
      const man = nearestOpp(pl).o;
      if(man){ tx = man.x + (dhoop.x-man.x)*0.25; ty = man.y + (dhoop.y-man.y)*0.25; }
      else { tx=dhoop.x; ty=dhoop.y; }
      // contest if guarding the ball
      if(state.ball.carrier && dist(pl,state.ball.carrier)<26 && Math.random()<0.015){ tryDefend(pl); }
    }
    const dx=tx-pl.x, dy=ty-pl.y, l=Math.hypot(dx,dy)||1;
    pl.x = clamp(pl.x + dx/l*spd*dt, MARGIN-20, W-MARGIN+20);
    pl.y = clamp(pl.y + dy/l*spd*dt, 30, H-30);
  }

  function aiPass(pl){
    const mates = state.all.filter(p=>p.side===pl.side && p!==pl);
    const tgt = pick(mates);
    passTo(pl,tgt);
  }
  function passBall(from){
    // pass to most open teammate ahead
    const mates = state.all.filter(p=>p.side===from.side && p!==from);
    let best=mates[0],bs=-1;
    for(const m of mates){ const open=nearestOpp(m).d; const adv = open - dist(m, attackHoop(from.side))*0.2; if(adv>bs){bs=adv;best=m;} }
    passTo(from,best);
  }
  function passTo(from,to){
    if(!to) return;
    state._passFrom = from;
    state.ball.carrier = to;
    state.ball.x=to.x; state.ball.y=to.y;
  }

  function shoot(sh){
    const hoop = attackHoop(sh.side);
    const d = dist(sh,hoop);
    const three = d>ARC;
    const {d:contest} = nearestOpp(sh);
    // probability model
    const shootAttr = three? (sh.attr.shooting||65) : ((sh.attr.finishing||65)*0.6 + (sh.attr.shooting||65)*0.4);
    let p = 0.30 + (shootAttr-60)/120;        // base by skill
    p -= clamp((d-40)/600,0,0.35);            // distance penalty
    if(contest<24) p -= 0.22;                  // contested
    else if(contest<46) p -= 0.10;
    if(!three && d<60) p += 0.18;              // layup bonus
    p = clamp(p, 0.05, 0.92);

    state.ball.flying = true;
    state.ball.fx=sh.x; state.ball.fy=sh.y;
    state.ball.tx=hoop.x; state.ball.ty=hoop.y;
    state.ball.t=0; state.ball.dur = 0.45 + d/1400;
    state.ball.shooter = sh;
    state.ball.val = three?3:2;
    state.ball._make = Math.random()<p;
    state.shotClock = 24;
  }

  function resolveShot(){
    const b=state.ball; const sh=b.shooter; b.flying=false;
    const isUser = sh===state.home[0];
    const made = b._make;
    if(isUser){ state.box.fga++; if(b.val===3) state.box.tpa++; }
    if(made){
      const team = sh.side;
      state.score[team]+=b.val;
      if(isUser){ state.box.pts+=b.val; state.box.fgm++; if(b.val===3) state.box.tpm++;
        // assist credit to passer
        if(state._passFrom && state._passFrom.side===sh.side){}
        if(state.clock<3 && state.q>=state.quarters){ state.box.buzzer=true; }
      }
      // credit assist to last passer (if AI mate fed user we don't track user ast unless user passed)
      if(state._passFrom===state.home[0] && sh!==state.home[0]) state.box.ast++;
      state.flash = made?0.25:0;
      setMsg((b.val===3?'THREE! ':'Bucket! ')+ teamName(team));
      changePossession(team==='home'?'away':'home', true);
    } else {
      setMsg('Miss');
      rebound();
    }
    state._passFrom=null;
  }

  function rebound(){
    // weighted by rebounding + proximity to hoop
    const hoop = attackHoop(state.ball.shooter.side);
    let best=null,bs=-1;
    for(const p of state.all){
      const prox = 1/(1+dist(p,hoop)/120);
      const score = (p.attr.rebounding||60)/100 * 0.6 + prox*0.4 + Math.random()*0.5
                    + (p.side===state.ball.shooter.side? -0.05:0.05); // slight def edge
      if(score>bs){bs=score;best=p;}
    }
    state.ball.carrier=best; state.ball.x=best.x; state.ball.y=best.y;
    if(best===state.home[0]) state.box.reb++;
    if(best.side!==state.ball.shooter.side){
      // defensive rebound -> new possession that direction
      setOffense(best.side);
    } else {
      setMsg('Offensive board!');
    }
  }

  function tryDefend(def){
    // steal or block attempt vs ball carrier
    const bc = state.ball.carrier;
    if(!bc || bc.side===def.side) return;
    const d = dist(def,bc);
    if(state.ball.flying){
      // block
      if(d<40){ const pb = clamp(((def.attr.defense||65)-50)/120 + (def.attr.strength||60)/300,0.04,0.4);
        if(Math.random()<pb){ state.ball.flying=false; state.ball._make=false;
          if(def===state.home[0]) state.box.blk++;
          setMsg('BLOCKED!'); state.ball.carrier=def; setOffense(def.side); }
      }
      return;
    }
    if(d<30){
      const ps = clamp(((def.attr.defense||65)-55)/140 + (def.attr.speed||65)/400,0.03,0.35);
      if(Math.random()<ps){
        if(def===state.home[0]) state.box.stl++;
        state.ball.carrier=def; setMsg('STEAL!'); setOffense(def.side);
      }
    }
  }

  function setOffense(side){
    // side now on offense; set attack direction
    state.dir = side==='home'?1:-1;
    state.shotClock=24;
  }
  function changePossession(toSide, scored){
    state.ball.carrier = state[toSide][0];
    state.ball.x=state.ball.carrier.x; state.ball.y=state.ball.carrier.y;
    setOffense(toSide);
  }
  function turnover(){
    const cur = state.ball.carrier? state.ball.carrier.side : 'home';
    const other = cur==='home'?'away':'home';
    changePossession(other,false);
  }

  function teamName(side){ return side==='home'?'You':'OPP'; }

  function endGame(){
    stop();
    const res = {
      box: {...state.box},
      score: {...state.score},
      win: state.score.home>state.score.away,
    };
    onEnd && onEnd(res);
  }

  // ---------- render ----------
  function render(){
    ctx.clearRect(0,0,W,H);
    // floor
    ctx.fillStyle='#b5763a'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#c08646'; for(let i=0;i<W;i+=40){ ctx.globalAlpha=(i/40)%2?0.0:0.06; ctx.fillRect(i,0,40,H);} ctx.globalAlpha=1;
    // court lines
    ctx.strokeStyle='rgba(255,255,255,0.85)'; ctx.lineWidth=2;
    ctx.strokeRect(MARGIN-26,30,W-2*(MARGIN-26),H-60);
    ctx.beginPath(); ctx.moveTo(W/2,30); ctx.lineTo(W/2,H-30); ctx.stroke();
    ctx.beginPath(); ctx.arc(W/2,H/2,52,0,Math.PI*2); ctx.stroke();
    // arcs + paint + hoops
    drawHoopSide(HOOP.left,1); drawHoopSide(HOOP.right,-1);

    // players
    for(const p of state.all){ drawPlayer(p); }
    // ball
    ctx.beginPath(); ctx.fillStyle='#e8842b'; ctx.arc(state.ball.x,state.ball.y,BALL_R,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#7a3d10'; ctx.lineWidth=1.2; ctx.stroke();

    drawHUD();
    if(state.flash>0){ ctx.fillStyle=`rgba(255,255,120,${state.flash})`; ctx.fillRect(0,0,W,H); }
  }

  function drawHoopSide(h,dir){
    // dir = +1 for the left hoop (arc bulges right), -1 for the right hoop
    ctx.strokeStyle='rgba(255,255,255,0.85)'; ctx.lineWidth=2;
    // three-point arc (half circle opening toward sideline)
    ctx.beginPath();
    ctx.arc(h.x, h.y, ARC, -Math.PI/2, Math.PI/2, dir<0);
    ctx.stroke();
    // paint / key
    ctx.strokeRect(h.x, h.y-46, dir*70, 92);
    // rim
    ctx.beginPath(); ctx.fillStyle='#ff5a1f'; ctx.arc(h.x,h.y,8,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.stroke();
  }

  function drawPlayer(p){
    const me = p===state.home[0];
    const col = p.side==='home'? (p.ref.colors?p.ref.colors[0]:'#1b6ef3') : '#d23b3b';
    ctx.beginPath(); ctx.arc(p.x,p.y,PLAYER_R,0,Math.PI*2);
    ctx.fillStyle=col; ctx.fill();
    ctx.lineWidth= me?3:1.5; ctx.strokeStyle= me?'#ffe14d':'rgba(0,0,0,0.4)'; ctx.stroke();
    // jersey number
    ctx.fillStyle='#fff'; ctx.font='bold 11px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(p.ref.jersey!=null?p.ref.jersey:(p.idx+1), p.x, p.y);
    if(me){ ctx.fillStyle='#ffe14d'; ctx.font='bold 10px system-ui'; ctx.fillText('YOU', p.x, p.y-PLAYER_R-7); }
    if(state.ball.carrier===p && !state.ball.flying){ ctx.beginPath(); ctx.arc(p.x,p.y,PLAYER_R+4,0,Math.PI*2); ctx.strokeStyle='rgba(255,255,255,0.7)'; ctx.lineWidth=1.5; ctx.stroke(); }
  }

  function drawHUD(){
    ctx.fillStyle='rgba(0,0,0,0.55)'; ctx.fillRect(W/2-150,8,300,40);
    ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.font='bold 20px system-ui';
    ctx.fillText(`YOU  ${state.score.home}  -  ${state.score.away}  OPP`, W/2, 23);
    ctx.font='12px system-ui';
    ctx.fillText(`Q${state.q}  ${Math.ceil(state.clock)}s   •  shot ${Math.ceil(Math.max(0,state.shotClock))}`, W/2, 40);
    if(state.msgT>0){ ctx.font='bold 26px system-ui'; ctx.fillStyle='rgba(255,255,255,'+clamp(state.msgT,0,1)+')';
      ctx.fillText(state.msg, W/2, H/2-90); }
  }

  return { start, stop, pause:()=>{if(state)state.paused=!state.paused;} , W, H };
})();
