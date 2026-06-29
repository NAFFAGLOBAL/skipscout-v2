/* ============================================================
   UI rendering — screens & components.
   ============================================================ */

const UI = (function(){
  let root;
  function init(){ root=document.getElementById('app'); }
  const el = (h)=>{ root.innerHTML=h; };
  const esc = (s)=> (s==null?'':String(s)).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  function teamChip(id,small){ const s=schoolById(id); return `<span class="chip" style="--c:${s.colors[0]};--c2:${s.colors[1]}">${s.abbr}</span>`; }
  function pct(m,a){ return a? Math.round(m/a*100):0; }

  /* ---------------- TITLE ---------------- */
  function title(){
    el(`
      <div class="screen title">
        <div class="logo">
          <div class="ball">🏀</div>
          <h1>COLLEGE HOOPS</h1>
          <div class="sub">MY&nbsp;PLAYER</div>
        </div>
        <p class="tag">Build a player. Pick a blue-blood. Chase a ring &amp; the draft.</p>
        <div class="menu">
          <button class="btn big" id="b-new">New Career</button>
          <button class="btn ghost" id="b-cont">Continue</button>
        </div>
        <p class="fine">Real schools &amp; conferences. Rosters around you are generated (NIL-safe). You are the star.</p>
      </div>`);
    document.getElementById('b-new').onclick=()=>render('create');
    const c=document.getElementById('b-cont');
    if(localStorage.getItem('college_hoops_save_v1')) c.onclick=()=>{ location.reload(); };
    else { c.disabled=true; c.title='No save found'; }
  }

  /* ---------------- CREATE PLAYER ---------------- */
  function create(){
    const archCards = ARCHETYPES.map(a=>`
      <label class="arch" data-id="${a.id}">
        <input type="radio" name="arch" value="${a.id}">
        <div class="arch-body">
          <div class="arch-name">${a.name}</div>
          <div class="arch-desc">${a.desc}</div>
          <div class="arch-pos">${a.pos.join(' · ')}</div>
        </div>
      </label>`).join('');

    const confGroups = Object.keys(CONFERENCES).map(c=>{
      const opts = schoolsInConf(c).map(s=>`<option value="${s.id}">${s.name} ${s.mascot}</option>`).join('');
      return `<optgroup label="${CONFERENCES[c]}">${opts}</optgroup>`;
    }).join('');

    el(`
      <div class="screen create">
        <h2>Create Your Player</h2>
        <div class="form-grid">
          <div class="col">
            <label class="fld"><span>First name</span><input id="f-first" maxlength="14" value="Mamadou"></label>
            <label class="fld"><span>Last name</span><input id="f-last" maxlength="16" value="Diallo"></label>
            <div class="row2">
              <label class="fld"><span>Position</span>
                <select id="f-pos">${POSITIONS.map(p=>`<option value="${p}">${p} — ${POSITION_NAMES[p]}</option>`).join('')}</select>
              </label>
              <label class="fld"><span>Jersey #</span><input id="f-jersey" type="number" min="0" max="55" value="3"></label>
            </div>
            <div class="row2">
              <label class="fld"><span>Height</span>
                <select id="f-height">${heightOpts()}</select></label>
              <label class="fld"><span>Hometown</span><input id="f-home" value="Harlem, NY"></label>
            </div>
            <label class="fld"><span>School</span><select id="f-school">${confGroups}</select></label>
            <div class="school-preview" id="school-prev"></div>
          </div>
          <div class="col">
            <div class="lbl">Archetype</div>
            <div class="arch-list">${archCards}</div>
            <div class="ratings" id="rat"></div>
          </div>
        </div>
        <div class="actions">
          <button class="btn ghost" id="b-back">Back</button>
          <button class="btn big" id="b-start">Start Career →</button>
        </div>
      </div>`);

    const sel=document.getElementById('f-school');
    const prev=document.getElementById('school-prev');
    function drawPrev(){ const s=schoolById(sel.value);
      prev.innerHTML=`<div class="sp" style="--c:${s.colors[0]};--c2:${s.colors[1]}">
        <span class="sp-dot"></span><b>${s.name}</b> ${s.mascot} · ${CONFERENCES[s.conf]} · Prestige ${s.prestige}</div>`; }
    sel.onchange=drawPrev; drawPrev();

    function selArch(id){ document.querySelectorAll('.arch').forEach(a=>{
        const on=a.dataset.id===id; a.classList.toggle('on',on); a.querySelector('input').checked=on; });
      const ar=ARCHETYPES.find(a=>a.id===id); drawRatings(ar.base); }
    document.querySelectorAll('.arch').forEach(a=> a.onclick=()=>{ a.querySelector('input').checked=true; selArch(a.dataset.id); });
    selArch(ARCHETYPES[0].id);

    function drawRatings(base){ document.getElementById('rat').innerHTML=
      `<div class="lbl">Starting ratings</div>`+ ATTR_KEYS.map(k=>bar(ATTR_LABELS[k],base[k])).join('')
      + `<div class="ovr-pill">OVR <b>${Math.round(ATTR_KEYS.reduce((s,k)=>s+base[k],0)/ATTR_KEYS.length)}</b></div>`; }

    document.getElementById('b-back').onclick=()=>render('title');
    document.getElementById('b-start').onclick=()=>{
      const arch=document.querySelector('input[name=arch]:checked').value;
      Game.newCareer({
        first:(document.getElementById('f-first').value||'My').trim(),
        last:(document.getElementById('f-last').value||'Player').trim(),
        pos:document.getElementById('f-pos').value,
        jersey:clamp(parseInt(document.getElementById('f-jersey').value)||0,0,55),
        height:document.getElementById('f-height').value,
        hometown:document.getElementById('f-home').value,
        school:sel.value, archetype:arch,
      });
    };
  }
  function heightOpts(){ const a=[]; for(let f=5;f<=7;f++)for(let i=0;i<12;i++){ if(f===5&&i<9)continue; if(f===7&&i>4)break; a.push(`${f}'${i}"`);} return a.map(h=>`<option ${h==="6'4\""?'selected':''}>${h}</option>`).join(''); }
  function bar(label,v){ return `<div class="bar"><span class="bl">${label}</span><div class="bt"><i style="width:${v}%"></i></div><span class="bv">${v}</span></div>`; }

  /* ---------------- SEASON HUB ---------------- */
  function hub(S){
    const school=schoolById(S.schoolId);
    const s=S.season; const tot=s.totals;
    const g=tot.g||0;
    const next = nextMatchupInfo(S);
    const standings = confStandings(S);

    el(`
      <div class="screen hub" style="--team:${school.colors[0]};--team2:${school.colors[1]}">
        <header class="hub-top">
          <div class="ident">
            <div class="jersey">${S.player.jersey}</div>
            <div>
              <div class="pname">${esc(S.player.name)} <span class="pos">${S.player.pos}</span></div>
              <div class="pmeta">${esc(school.name)} ${esc(school.mascot)} · ${S.yearName} · OVR <b>${S.player.ovr}</b></div>
            </div>
          </div>
          <div class="hub-actions">
            <button class="btn sm" id="b-team">My Player</button>
            <button class="btn sm ghost" id="b-hist">History</button>
          </div>
        </header>

        <div class="hub-grid">
          <section class="card next">
            <div class="card-h">${next.header}</div>
            ${next.body}
            <div class="play-row">
              ${next.canPlay?`<button class="btn big" id="b-play">▶ Play Game</button>
              <button class="btn" id="b-sim">Sim Game</button>
              ${s.stage==='regular'?`<button class="btn ghost" id="b-simw">Sim 5 »</button>`:''}`:next.cta}
            </div>
          </section>

          <section class="card">
            <div class="card-h">Season — ${s.record.w}-${s.record.l} <span class="muted">(${s.record.confW}-${s.record.confL} ${school.conf})</span></div>
            <div class="statline">
              ${statbox('PPG', g?(tot.pts/g).toFixed(1):'—')}
              ${statbox('RPG', g?(tot.reb/g).toFixed(1):'—')}
              ${statbox('APG', g?(tot.ast/g).toFixed(1):'—')}
              ${statbox('FG%', g?pct(tot.fgm,tot.fga)+'%':'—')}
              ${statbox('3P%', g?pct(tot.tpm,tot.tpa)+'%':'—')}
            </div>
            <div class="mini-extra">${statbox('SPG', g?(tot.stl/g).toFixed(1):'—')} ${statbox('BPG', g?(tot.blk/g).toFixed(1):'—')} ${statbox('GP', g)}</div>
          </section>

          <section class="card">
            <div class="card-h">Development <span class="sp-badge">${S.skillPoints} SP</span></div>
            <div class="muted small">Earn skill points by playing well. Spend in My Player.</div>
            <div class="badge-row">${S.badges.length?S.badges.map(id=>badgePill(id)).join(''):'<span class="muted small">No badges yet — go get buckets.</span>'}</div>
            <button class="btn sm" id="b-dev">Spend Skill Points →</button>
          </section>

          <section class="card">
            <div class="card-h">${school.conf} Standings</div>
            <table class="stand">${standings}</table>
          </section>

          <section class="card schedule">
            <div class="card-h">Schedule</div>
            <div class="sched-list">${scheduleList(S)}</div>
          </section>
        </div>
        <div class="hub-foot"><button class="btn ghost sm" id="b-menu">Save &amp; Menu</button></div>
      </div>`);

    const on=(id,fn)=>{ const e=document.getElementById(id); if(e) e.onclick=fn; };
    on('b-play',()=>Game.playGame());
    on('b-sim',()=>Game.simGame());
    on('b-simw',()=>Game.simWeek());
    on('b-dev',()=>render('dev'));
    on('b-team',()=>render('dev'));
    on('b-hist',()=>render('history'));
    on('b-menu',()=>{ Game.save(); render('title'); });
    if(next.onCta) next.onCta();
  }

  function nextMatchupInfo(S){
    const s=S.season;
    if(s.stage==='regular'){
      if(s.gameIdx>=s.schedule.length) return { header:'Regular season complete', body:'', canPlay:false, cta:'', onCta:null };
      const g=s.schedule[s.gameIdx]; const opp=schoolById(g.opp);
      return { header:`Game ${s.gameIdx+1} of ${s.schedule.length}`,
        body:`<div class="match"><div class="vs"><b>${g.home?'vs':'@'}</b> <span class="opp" style="--c:${opp.colors[0]}">${opp.name} ${opp.mascot}</span></div>
          <div class="tag2">${g.type==='CONF'?school2(S.schoolId).conf+' game':'Non-conference'} · Opp prestige ${opp.prestige}</div></div>`,
        canPlay:true };
    }
    const ps=s.postseason;
    if(!ps) return {header:'—',body:'',canPlay:false,cta:''};
    if(ps.kind==='CONF' && s.stage==='conf_tourney'){
      const opp=schoolById(ps.opp);
      return { header:`${ps.name} · ${ps.roundName}`,
        body:`<div class="match po"><div class="vs">vs <span class="opp" style="--c:${opp.colors[0]}">${opp.name}</span></div><div class="tag2">Win or go home</div></div>`,
        canPlay:true };
    }
    if(ps.kind==='NCAA'){
      const opp=schoolById(ps.opp);
      return { header:`🏀 ${ps.name} · ${ps.roundName}`,
        body:`<div class="match po madness"><div class="vs">vs <span class="opp" style="--c:${opp.colors[0]}">${opp.name}</span></div><div class="tag2">Single elimination</div></div>`,
        canPlay:true };
    }
    return {header:'—',body:'',canPlay:false,cta:''};
  }
  function school2(id){ return schoolById(id); }

  function scheduleList(S){
    const s=S.season;
    return s.schedule.map((g,i)=>{
      const opp=schoolById(g.opp);
      const r=s.results[i];
      let res='', cls='';
      if(r){ res=`<b class="${r.win?'w':'l'}">${r.win?'W':'L'} ${r.myScore}-${r.opScore}</b>`; cls=r.win?'won':'lost'; }
      else if(i===s.gameIdx && s.stage==='regular') cls='now';
      return `<div class="srow ${cls}">
        <span class="si">${i+1}</span>
        <span class="so">${g.home?'vs':'@'} ${opp.abbr}</span>
        <span class="st">${g.type}</span>
        <span class="sr">${res}</span></div>`;
    }).join('');
  }

  function confStandings(S){
    const school=schoolById(S.schoolId);
    const teams=schoolsInConf(school.conf).map(t=>{
      if(t.id===school.id) return { t, w:S.season.record.confW, l:S.season.record.confL, me:true };
      // pseudo-record from prestige + noise, deterministic-ish per season game count
      const gp=S.season.record.confW+S.season.record.confL;
      const w=Math.round((t.prestige-72)/6 + gp*0.4 + (t.id.charCodeAt(0)%3));
      return { t, w:clamp(w,0,18), l:clamp(gp-Math.round(gp*0.3)- (t.id.charCodeAt(1)%3),0,18), me:false };
    }).sort((a,b)=> b.w-a.w);
    return `<tr><th>#</th><th>Team</th><th>Conf</th></tr>`+teams.map((r,i)=>
      `<tr class="${r.me?'me':''}"><td>${i+1}</td><td>${r.t.abbr} ${r.t.mascot}</td><td>${r.w}-${r.l}</td></tr>`).join('');
  }

  function statbox(l,v){ return `<div class="sb"><div class="sv">${v}</div><div class="sl">${l}</div></div>`; }
  function badgePill(id){ const b=BADGES.find(x=>x.id===id); return `<span class="bp ${b.tier}" title="${b.req}">🏅 ${b.name}</span>`; }

  /* ---------------- DEV / MY PLAYER ---------------- */
  function dev(S){
    const school=schoolById(S.schoolId);
    el(`
      <div class="screen dev" style="--team:${school.colors[0]};--team2:${school.colors[1]}">
        <header class="dev-top">
          <button class="btn sm ghost" id="b-back">← Hub</button>
          <h2>My Player</h2>
          <div class="sp-badge big">${S.skillPoints} SP</div>
        </header>
        <div class="dev-grid">
          <div class="card">
            <div class="player-card">
              <div class="pc-jersey" style="background:${school.colors[0]};color:#fff">${S.player.jersey}</div>
              <div>
                <div class="pc-name">${esc(S.player.name)}</div>
                <div class="pc-meta">${POSITION_NAMES[S.player.pos]} · ${esc(S.player.height||'')} · ${esc(S.player.hometown||'')}</div>
                <div class="pc-meta">${esc(school.name)} · ${S.yearName} · <b>OVR ${S.player.ovr}</b></div>
              </div>
            </div>
            <div class="badge-row big">${S.badges.map(id=>badgePill(id)).join('')||'<span class="muted small">No badges yet</span>'}</div>
          </div>
          <div class="card">
            <div class="card-h">Attributes — click + to upgrade</div>
            <div class="attr-list">${ATTR_KEYS.map(k=>attrRow(k,S.player.attr[k],S.skillPoints>0)).join('')}</div>
          </div>
        </div>
        <div class="dev-foot"><button class="btn big" id="b-done">Back to Season</button></div>
      </div>`);
    document.getElementById('b-back').onclick=()=>render('hub');
    document.getElementById('b-done').onclick=()=>render('hub');
    document.querySelectorAll('.attr-up').forEach(b=> b.onclick=()=>Game.spendSkill(b.dataset.k));
  }
  function attrRow(k,v,can){
    return `<div class="arow">
      <span class="al">${ATTR_LABELS[k]}</span>
      <div class="bt big"><i style="width:${v}%"></i></div>
      <span class="av">${v}</span>
      <button class="attr-up" data-k="${k}" ${can&&v<99?'':'disabled'}>+</button>
    </div>`;
  }

  /* ---------------- COURT ---------------- */
  function court(S,ctx){
    const school=schoolById(S.schoolId);
    el(`
      <div class="screen court-screen">
        <div class="court-bar">
          <span class="ct" style="--c:${school.colors[0]}">${school.abbr}</span>
          <span class="ctrls">Move <kbd>WASD</kbd>/<kbd>↑↓←→</kbd> · Shoot <kbd>Space</kbd> · Pass <kbd>E</kbd> · D-up <kbd>Space</kbd></span>
          <span class="ct" style="--c:${ctx&&ctx.opp?ctx.opp.colors[0]:'#d23b3b'}">${ctx&&ctx.opp?ctx.opp.abbr:'OPP'}</span>
        </div>
        <canvas id="court"></canvas>
        <div class="court-tip">Quarters are 45s. Drive, kick, and get a good look. Good luck.</div>
      </div>`);
  }

  /* ---------------- POST GAME ---------------- */
  function postGame(opp,line,res,cont){
    const wrap=document.createElement('div'); wrap.className='overlay';
    wrap.innerHTML=`
      <div class="modal post ${res.win?'win':'loss'}">
        <div class="post-h">${res.win?'WIN':'LOSS'} <span class="score">${res.myScore} - ${res.opScore}</span></div>
        <div class="post-sub">vs ${opp.name} ${opp.mascot}</div>
        <div class="boxline">
          ${statbox('PTS',line.pts)}${statbox('REB',line.reb)}${statbox('AST',line.ast)}
          ${statbox('STL',line.stl)}${statbox('BLK',line.blk)}
          ${statbox('FG',line.fgm+'/'+line.fga)}${statbox('3PT',line.tpm+'/'+line.tpa)}
        </div>
        ${line.buzzer&&res.win?'<div class="buzzer">🚨 BUZZER BEATER 🚨</div>':''}
        <button class="btn big" id="b-cont">Continue →</button>
      </div>`;
    document.body.appendChild(wrap);
    document.getElementById('b-cont').onclick=()=>{ wrap.remove(); cont(); };
  }

  /* ---------------- OFFSEASON ---------------- */
  function offseason(S){
    const sum=S._lastSummary; const school=schoolById(S.schoolId);
    const g=sum.totals.g||1;
    el(`
      <div class="screen offseason" style="--team:${school.colors[0]};--team2:${school.colors[1]}">
        <h2>${S.yearName} Season — Complete</h2>
        <div class="season-card">
          <div class="big-outcome ${sum.natChamp?'champ':''}">${esc(sum.outcome)}</div>
          <div class="rec">Record ${sum.record.w}-${sum.record.l}</div>
          <div class="statline">
            ${statbox('PPG',(sum.totals.pts/g).toFixed(1))}
            ${statbox('RPG',(sum.totals.reb/g).toFixed(1))}
            ${statbox('APG',(sum.totals.ast/g).toFixed(1))}
            ${statbox('FG%',pct(sum.totals.fgm,sum.totals.fga)+'%')}
            ${statbox('3P%',pct(sum.totals.tpm,sum.totals.tpa)+'%')}
          </div>
          ${sum.awards.length?`<div class="awards">${sum.awards.map(a=>`<span class="award">🏆 ${a}</span>`).join('')}</div>`:'<div class="muted small">No major awards this year — keep grinding.</div>'}
        </div>
        <div class="card">
          <div class="card-h">Spend Skill Points <span class="sp-badge">${S.skillPoints} SP</span></div>
          <div class="attr-list">${ATTR_KEYS.map(k=>attrRow(k,S.player.attr[k],S.skillPoints>0)).join('')}</div>
        </div>
        <div class="offseason-foot">
          ${S.year<4?`<button class="btn big" id="b-next">Advance to ${['','Sophomore','Junior','Senior'][S.year]||'next'} Year →</button>
            <button class="btn" id="b-declare">Declare for NBA Draft</button>`
          :`<button class="btn big" id="b-declare">Declare for NBA Draft →</button>`}
        </div>
      </div>`);
    document.querySelectorAll('.attr-up').forEach(b=> b.onclick=()=>Game.spendSkill(b.dataset.k));
    const nx=document.getElementById('b-next'); if(nx) nx.onclick=()=>Game.advanceYear();
    document.getElementById('b-declare').onclick=()=>{
      if(confirm('Declare for the NBA Draft and end your college career?')) Game.declareDraft();
    };
  }

  /* ---------------- DRAFT ---------------- */
  function draft(S){
    const d=S.drafted; const school=schoolById(S.schoolId);
    const ct=S.careerTotals; const g=ct.g||1;
    el(`
      <div class="screen draft">
        <div class="draft-stage">
          <div class="draft-h">NBA DRAFT</div>
          ${d.pick?`<div class="pick-num">PICK ${d.pick}</div>
            <div class="pick-round">Round ${d.round} · ${d.where}</div>`
          :`<div class="pick-num undr">UNDRAFTED</div><div class="pick-round">${d.where}</div>`}
          <div class="draft-name">${esc(S.player.name)}</div>
          <div class="draft-school">${esc(school.name)} · ${S.player.pos} · OVR ${S.player.ovr}</div>
        </div>
        <div class="card career-sum">
          <div class="card-h">College Career</div>
          <div class="statline">
            ${statbox('GP',ct.g)}
            ${statbox('PPG',(ct.pts/g).toFixed(1))}
            ${statbox('RPG',(ct.reb/g).toFixed(1))}
            ${statbox('APG',(ct.ast/g).toFixed(1))}
            ${statbox('FG%',pct(ct.fgm,ct.fga)+'%')}
            ${statbox('3P%',pct(ct.tpm,ct.tpa)+'%')}
          </div>
          <div class="badge-row big">${S.badges.map(id=>badgePill(id)).join('')||''}</div>
          <div class="season-history">${S.history.map(h=>seasonRow(h)).join('')}</div>
        </div>
        <div class="draft-foot">
          <button class="btn big" id="b-new">New Career</button>
          <button class="btn ghost" id="b-wipe">Delete Save</button>
        </div>
      </div>`);
    document.getElementById('b-new').onclick=()=>{ Game.wipe(); render('create'); };
    document.getElementById('b-wipe').onclick=()=>{ if(confirm('Delete your save?')) Game.wipe(); };
  }
  function seasonRow(h){
    return `<div class="hrow"><span class="hy">${h.yearName}</span>
      <span class="ho">${(h.totals.pts/(h.totals.g||1)).toFixed(1)} ppg</span>
      <span class="hr2">${h.record.w}-${h.record.l}</span>
      <span class="hx">${h.natChamp?'🏆':(h.confChamp?'🥇':'')} ${h.awards[0]?'· '+h.awards[0]:''}</span></div>`;
  }

  /* ---------------- HISTORY ---------------- */
  function history(S){
    el(`
      <div class="screen history">
        <header class="dev-top"><button class="btn sm ghost" id="b-back">← Hub</button><h2>Career History</h2><span></span></header>
        <div class="card">
          ${S.history.length?S.history.map(h=>seasonRow(h)).join(''):'<div class="muted">No completed seasons yet.</div>'}
        </div>
        <div class="card">
          <div class="card-h">Career Totals</div>
          <div class="statline">
            ${statbox('GP',S.careerTotals.g)}
            ${statbox('PTS',S.careerTotals.pts)}
            ${statbox('REB',S.careerTotals.reb)}
            ${statbox('AST',S.careerTotals.ast)}
          </div>
        </div>
      </div>`);
    document.getElementById('b-back').onclick=()=>render('hub');
  }

  /* ---------------- router ---------------- */
  function render(screen,S,ctx){
    S = S || (Game.state&&Game.state());
    switch(screen){
      case 'title': title(); break;
      case 'create': create(); break;
      case 'hub': hub(S); break;
      case 'dev': dev(S); break;
      case 'court': court(S,ctx); break;
      case 'offseason': offseason(S); break;
      case 'draft': draft(S); break;
      case 'history': history(S); break;
      default: title();
    }
    window.scrollTo(0,0);
  }

  return { init, render, postGame };
})();
