/* ============================================================
   My Player career controller + UI router.
   ============================================================ */

const Game = (function(){
  const SAVE_KEY = 'college_hoops_save_v1';
  let S = null;            // career save state
  const app = () => document.getElementById('app');

  /* ---------- generated roster players ---------- */
  function genPlayer(prestige, posHint){
    const pos = posHint || pick(POSITIONS);
    const baseOvr = clamp(Math.round(58 + prestige*0.18 + (rnd(16)-8)), 52, 92);
    const attr = {};
    ATTR_KEYS.forEach(k=> attr[k]=clamp(baseOvr + rnd(18)-9, 40, 99));
    return { name:randName(), pos, ovr:baseOvr, attr, jersey:rnd(40), year:pick(['Fr','So','Jr','Sr']) };
  }
  function genRoster(school, n=9){
    const arr=[];
    const need=['PG','SG','SF','PF','C','PG','SF','PF','C'];
    for(let i=0;i<n;i++) arr.push(genPlayer(school.prestige, need[i%need.length]));
    return arr;
  }

  /* ---------- new career ---------- */
  function newCareer(form){
    const arch = ARCHETYPES.find(a=>a.id===form.archetype);
    const attr = {...arch.base};
    // small randomization + position lean
    ATTR_KEYS.forEach(k=> attr[k]=clamp(attr[k]+rnd(7)-3,40,95));
    const ovr = Math.round(ATTR_KEYS.reduce((s,k)=>s+attr[k],0)/ATTR_KEYS.length);
    const school = schoolById(form.school);

    S = {
      player:{
        first:form.first, last:form.last, name:form.first+' '+form.last,
        pos:form.pos, archetype:arch.id, jersey:form.jersey,
        attr, ovr, colors:school.colors,
        height:form.height, hometown:form.hometown,
      },
      schoolId:school.id,
      year:1, yearName:'Freshman',
      skillPoints:0, badges:[],
      season:null,             // current season state
      history:[],              // past seasons
      careerTotals:{ g:0,pts:0,reb:0,ast:0,stl:0,blk:0,fgm:0,fga:0,tpm:0,tpa:0 },
      teamRecord:{w:0,l:0},
      finished:false, drafted:null,
      log:[],
    };
    startSeason();
    save();
    route('hub');
  }

  /* ---------- season setup ---------- */
  function startSeason(){
    const school = schoolById(S.schoolId);
    // teammates (4 around you) generated, plus league teams
    const teammates = genRoster(school, 8);
    // schedule: conference + a few non-conf, 16 games
    const confTeams = schoolsInConf(school.conf).filter(s=>s.id!==school.id);
    const nonConf = SCHOOLS.filter(s=>s.conf!==school.conf);
    const sched=[];
    confTeams.forEach((t,i)=> sched.push({opp:t.id, home:i%2===0, type:'CONF'}));
    confTeams.forEach((t,i)=> sched.push({opp:t.id, home:i%2!==0, type:'CONF'}));
    while(sched.length<18){ sched.push({opp:pick(nonConf).id, home:Math.random()<0.6, type:'NC'}); }
    // shuffle non-conf in front-ish
    for(let i=sched.length-1;i>0;i--){ const j=rnd(i+1); [sched[i],sched[j]]=[sched[j],sched[i]]; }
    sched.forEach((g,i)=> g.idx=i);

    S.season = {
      gameIdx:0, schedule:sched, teammates,
      results:[],
      totals:{ g:0,pts:0,reb:0,ast:0,stl:0,blk:0,fgm:0,fga:0,tpm:0,tpa:0 },
      record:{w:0,l:0,confW:0,confL:0},
      stage:'regular',          // regular -> conf_tourney -> ncaa -> done
      postseason:null,
    };
  }

  /* ---------- opponent strength / sim ---------- */
  function teamStrength(schoolId){ return schoolById(schoolId).prestige; }

  function simOppPlayerLine(){ return null; }

  // Simulate a single game's result given user performance line + opp strength.
  function simResult(oppId, userLine){
    const school = schoolById(S.schoolId);
    const opp = schoolById(oppId);
    const myBase = school.prestige + (S.player.ovr-70)*0.6 + rnd(20)-10;
    const opBase = opp.prestige + rnd(22)-11;
    let myScore = Math.round(58 + (myBase-60)*0.7 + (userLine.pts-12)*0.5 + rnd(10));
    let opScore = Math.round(58 + (opBase-60)*0.7 + rnd(12));
    myScore = clamp(myScore,48,108); opScore=clamp(opScore,48,108);
    if(myScore===opScore) myScore+= (Math.random()<0.5?1:-1)*2;
    return { myScore, opScore, win: myScore>opScore };
  }

  // Auto-generate a user stat line when simming (not playing) a game.
  function autoLine(){
    const p=S.player; const u=v=>clamp(v,0,99);
    const shoot=p.attr.shooting, fin=p.attr.finishing, pm=p.attr.playmaking, def=p.attr.defense, reb=p.attr.rebounding;
    const fga = Math.round(8 + (shoot+fin)/30 + rnd(6));
    const fgPct = clamp(0.36 + (shoot+fin-130)/400, 0.28, 0.62);
    const fgm = Math.round(fga*fgPct);
    const tpa = Math.round(fga*clamp((shoot-50)/120,0.1,0.6));
    const tpm = Math.round(tpa*clamp(0.27 + (shoot-60)/300,0.18,0.5));
    const pts = (fgm-tpm)*2 + tpm*3 + Math.round(rnd(5)); // + FTs approx
    return {
      pts, reb:Math.round(2+reb/22+rnd(4)), ast:Math.round(1+pm/22+rnd(4)),
      stl:Math.round(def/55+rnd(2)), blk:Math.round((p.pos==='C'||p.pos==='PF'?def/45:def/120)+rnd(2)),
      fgm, fga, tpm, tpa, buzzer:false,
    };
  }

  function applyGame(oppId, line, res, opts={}){
    const s=S.season; const g=s.schedule[s.gameIdx] || opts.game;
    // accumulate
    ['pts','reb','ast','stl','blk','fgm','fga','tpm','tpa'].forEach(k=> s.totals[k]+=line[k]||0);
    s.totals.g++;
    if(res.win){ s.record.w++; if(g&&g.type==='CONF') s.record.confW++; }
    else      { s.record.l++; if(g&&g.type==='CONF') s.record.confL++; }
    s.results.push({ opp:oppId, ...res, line, type:g?g.type:'PO', stage:opts.stage||'regular' });
    // development XP
    awardXP(line, res);
    checkBadges(line, res);
    S.careerTotals.g++;
    ['pts','reb','ast','stl','blk','fgm','fga','tpm','tpa'].forEach(k=> S.careerTotals[k]+=line[k]||0);
  }

  function awardXP(line, res){
    let xp = 0;
    xp += line.pts*0.05 + line.reb*0.08 + line.ast*0.1 + line.stl*0.18 + line.blk*0.18;
    if(res.win) xp += 1.2;
    xp = Math.round(xp);
    S._xpBank = (S._xpBank||0) + xp;
    while(S._xpBank>=10){ S._xpBank-=10; S.skillPoints++; }
  }

  function checkBadges(line,res){
    const add=(id)=>{ if(!S.badges.includes(id)){ S.badges.push(id); toast('🏅 Badge unlocked: '+BADGES.find(b=>b.id===id).name); } };
    if(line.buzzer && res.win) add('closer');
    if(line.stl>=4) add('lockdown');
    if(line.reb>=12) add('glass');
    if(line.tpm>=5) add('deadeye');
    if(line.pts>=30) add('poster');
  }

  /* ---------- advancing the season ---------- */
  function avg(tot,k){ return tot.g? (tot[k]/tot.g):0; }

  function finishRegularSeason(){
    const s=S.season; s.stage='conf_tourney';
    buildConfTourney();
  }

  function buildConfTourney(){
    const school=schoolById(S.schoolId);
    const field = schoolsInConf(school.conf).slice().sort((a,b)=> b.prestige-a.prestige);
    S.season.postseason = { kind:'CONF', name:school.conf+' Tournament', round:0, alive:true, opp:null, field };
    nextTourneyGame('CONF');
  }

  function startNCAA(seeded){
    // 16-team single-elim bracket of strongest schools incl. you
    const others = SCHOOLS.filter(s=>s.id!==S.schoolId).sort((a,b)=>b.prestige-a.prestige).slice(0,15);
    const field=[schoolById(S.schoolId),...others];
    S.season.postseason = { kind:'NCAA', name:'March Madness', round:0, alive:true, opp:null, field, seed:seeded };
    S.season.stage='ncaa';
    nextTourneyGame('NCAA');
  }

  function nextTourneyGame(kind){
    const ps=S.season.postseason;
    const pool = ps.field.filter(s=>s.id!==S.schoolId);
    // opponent strength grows with round
    const tier = pool.sort((a,b)=>b.prestige-a.prestige);
    const idx = clamp(ps.round, 0, tier.length-1);
    ps.opp = tier[ps.round % tier.length].id;
    ps.roundName = roundLabel(kind, ps.round);
  }

  function roundLabel(kind, r){
    if(kind==='CONF'){ return ['Quarterfinal','Semifinal','Championship'][Math.min(r,2)]; }
    return ['Round of 64','Round of 32','Sweet 16','Elite 8','Final Four','National Championship'][Math.min(r,5)];
  }

  /* ---------- play or sim a single matchup ---------- */
  function playGame(){
    const s=S.season;
    if(s.stage==='regular'){
      const g=s.schedule[s.gameIdx];
      launchEngine(g.opp, (line,res)=>{ applyGame(g.opp,line,res); s.gameIdx++; afterGame(); });
    } else {
      const ps=s.postseason;
      launchEngine(ps.opp,(line,res)=>{ applyGame(ps.opp,line,res,{stage:ps.kind,game:{type:ps.kind==='CONF'?'CONF':'NC'}}); afterTourney(line,res); });
    }
  }
  function simGame(){
    const s=S.season;
    if(s.stage==='regular'){
      const g=s.schedule[s.gameIdx];
      const line=autoLine(); const res=simResult(g.opp,line);
      applyGame(g.opp,line,res); s.gameIdx++; afterGame();
    } else {
      const ps=s.postseason;
      const line=autoLine(); const res=simResult(ps.opp,line);
      applyGame(ps.opp,line,res,{stage:ps.kind}); afterTourney(line,res);
    }
  }
  function simWeek(){
    const s=S.season;
    const target=Math.min(s.schedule.length, s.gameIdx+5);
    while(s.stage==='regular' && s.gameIdx<target){
      const g=s.schedule[s.gameIdx]; const line=autoLine(); const res=simResult(g.opp,line);
      applyGame(g.opp,line,res); s.gameIdx++;
    }
    afterGame(true);
  }

  function afterGame(silent){
    const s=S.season;
    if(s.gameIdx>=s.schedule.length){ finishRegularSeason(); }
    save();
    route('hub');
  }

  function afterTourney(line,res){
    const ps=S.season.postseason;
    if(!res.win){
      ps.alive=false;
      const where = ps.kind==='CONF' ? 'Lost in the '+ps.roundName : 'Eliminated in the '+ps.roundName;
      finishSeason(where);
      return;
    }
    // won
    ps.round++;
    if(ps.kind==='CONF'){
      if(ps.round>2){ // won the conf tournament
        S.season._confChamp=true; toast('🏆 '+schoolById(S.schoolId).conf+' Champions!');
        startNCAA(true); save(); route('hub'); return;
      }
      nextTourneyGame('CONF');
    } else {
      if(ps.round>5){ S.season._natChamp=true; finishSeason('🏆 NATIONAL CHAMPIONS'); return; }
      nextTourneyGame('NCAA');
    }
    save(); route('hub');
  }

  /* ---------- end of season ---------- */
  function finishSeason(outcome){
    const s=S.season;
    const tot=s.totals;
    const awards = computeAwards(tot);
    const summary = {
      year:S.year, yearName:S.yearName, schoolId:S.schoolId,
      record:{...s.record}, totals:{...tot}, outcome,
      confChamp:!!s._confChamp, natChamp:!!s._natChamp,
      awards, ovr:S.player.ovr,
    };
    S.history.push(summary);
    S.teamRecord.w+=s.record.w; S.teamRecord.l+=s.record.l;
    S._lastSummary = summary;
    route('offseason');
    save();
  }

  function computeAwards(tot){
    const a=[]; const g=tot.g||1;
    const ppg=tot.pts/g, rpg=tot.reb/g, apg=tot.ast/g;
    const school=schoolById(S.schoolId);
    if(ppg>=20 || (ppg>=16&&apg>=5)) a.push('All-'+school.conf+' First Team');
    else if(ppg>=14) a.push('All-'+school.conf+' Second Team');
    if(ppg>=22 && S.player.ovr>=84) a.push('Consensus All-American');
    if(ppg>=24 && (S.season._natChamp||S.season._confChamp)) a.push('National Player of the Year (finalist)');
    if(S.year===1 && ppg>=15) a.push(school.conf+' Freshman of the Year');
    return a;
  }

  /* ---------- offseason: develop, advance year or declare ---------- */
  function spendSkill(attrKey){
    if(S.skillPoints<=0) return;
    if(S.player.attr[attrKey]>=99) return;
    S.player.attr[attrKey]=clamp(S.player.attr[attrKey]+1,0,99);
    S.skillPoints--;
    recalcOvr(); save(); route('offseason');
  }
  function recalcOvr(){ S.player.ovr=Math.round(ATTR_KEYS.reduce((s,k)=>s+S.player.attr[k],0)/ATTR_KEYS.length); }

  function advanceYear(){
    // natural growth bump
    ATTR_KEYS.forEach(k=>{ if(Math.random()<0.6) S.player.attr[k]=clamp(S.player.attr[k]+rnd(2),0,99); });
    recalcOvr();
    S.year++;
    S.yearName=['Freshman','Sophomore','Junior','Senior'][S.year-1]||'Senior';
    if(S.year>4){ declareDraft(); return; }
    startSeason(); save(); route('hub');
  }

  function declareDraft(){
    const ovr=S.player.ovr;
    const careerPpg = S.careerTotals.g? S.careerTotals.pts/S.careerTotals.g:0;
    let stock = ovr + careerPpg*0.6 + (S.history.some(h=>h.natChamp)?6:0) + (S.badges.length*1.2);
    let pick, round, where;
    if(stock>=98){ pick=1+rnd(3); round=1; where='Lottery — Top 5'; }
    else if(stock>=92){ pick=4+rnd(10); round=1; where='Lottery pick'; }
    else if(stock>=86){ pick=14+rnd(16); round=1; where='First round'; }
    else if(stock>=80){ pick=31+rnd(20); round=2; where='Second round'; }
    else { pick=null; round=null; where='Undrafted — Two-way / G-League invite'; }
    S.drafted={ pick, round, where, stock:Math.round(stock) };
    S.finished=true;
    save(); route('draft');
  }

  /* ---------- engine launch ---------- */
  function launchEngine(oppId, done){
    const opp=schoolById(oppId);
    const oppRoster = genRoster(opp,5).map((p,i)=>({...p, colors:opp.colors, jersey:p.jersey}));
    const mates = S.season.teammates.slice(0,4).map(p=>({...p, colors:schoolById(S.schoolId).colors}));
    const userEntity={ name:S.player.name, attr:S.player.attr, ovr:S.player.ovr, pos:S.player.pos,
      jersey:S.player.jersey, colors:schoolById(S.schoolId).colors };
    route('court', {opp});
    requestAnimationFrame(()=>{
      const cv=document.getElementById('court');
      Engine.start({
        canvas:cv, user:userEntity, userTeam:mates, oppTeam:oppRoster,
        quarters:4, qlen:45,
        onEnd:(res)=>{
          const line={ pts:res.box.pts, reb:res.box.reb, ast:res.box.ast, stl:res.box.stl, blk:res.box.blk,
            fgm:res.box.fgm, fga:res.box.fga, tpm:res.box.tpm, tpa:res.box.tpa, buzzer:res.box.buzzer };
          const r={ myScore:res.score.home, opScore:res.score.away, win:res.win };
          showPostGame(opp, line, r, done);
        }
      });
    });
  }

  /* ---------- persistence ---------- */
  function save(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){} }
  function load(){ try{ const d=localStorage.getItem(SAVE_KEY); if(d){ S=JSON.parse(d); return true; } }catch(e){} return false; }
  function wipe(){ localStorage.removeItem(SAVE_KEY); S=null; route('title'); }

  /* ---------- tiny toast ---------- */
  let toasts=[];
  function toast(msg){ const el=document.getElementById('toasts'); if(!el) return;
    const d=document.createElement('div'); d.className='toast'; d.textContent=msg; el.appendChild(d);
    setTimeout(()=>{ d.classList.add('show'); },10);
    setTimeout(()=>{ d.classList.remove('show'); setTimeout(()=>d.remove(),400); },3200);
  }

  /* expose */
  return {
    boot(){ UI.init(); if(load()){ route(S.finished?'draft':'hub'); } else route('title'); },
    state:()=>S, newCareer, playGame, simGame, simWeek, spendSkill, advanceYear, declareDraft, wipe,
    startNCAA, avg, save, toast, schoolById, route:(...a)=>route(...a),
    _showPostGame:showPostGame,
  };

  /* ---------- routing delegates to UI ---------- */
  function route(screen, ctx){ UI.render(screen, S, ctx); }
  function showPostGame(opp,line,res,done){ UI.postGame(opp,line,res,()=>{ done(line,res); }); }
})();

window.addEventListener('DOMContentLoaded', ()=> Game.boot());
