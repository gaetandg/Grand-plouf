// Boucle de jeu, gestes et écrans.
{
  const { Sim, DT, levels, worlds, view, audio } = Plouf, $ = id => document.getElementById(id);
  const cv = $('scene'), KEY = 'grand-plouf-1';
  const TITLE = { name: '', hero: [200, 340], ropes: [[200, 215, 135]], cup: [200, 520] };
  let save = { best: [], mute: false }, screen = 'title', n = 0, sim, last = 0, acc = 0, t = 0, since = 0, done = false;
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.best)) save = s; } catch {}
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
  const isWon = i => Number.isInteger(save.best[i]);
  const worldOf = i => worlds[levels[Math.max(0, i)].world];
  // Dans chaque monde, le premier niveau pas encore réussi est ouvert.
  const openIn = w => { for (let i = w.from; i < w.to; i++) if (!isWon(i)) return i; return -1; };
  const resume = () => {
    const a = Math.min(levels.length - 1, Math.max(0, save.last | 0)), w = levels[a].world;
    for (let k = 0; k < worlds.length; k++) { const i = openIn(worlds[(w + k) % worlds.length]); if (i >= 0) return i; }
    return a;
  };
  let shown = 0;
  function dress(w) {
    view.setTheme(w.id); audio.mood(w.mood);
    const t = view.C, r = document.documentElement.style; r.setProperty('--wall', t.wall); r.setProperty('--deep', t.deep);
    document.querySelector('meta[name=theme-color]').content = t.wall;
  }
  const fruit = k => [0, 1, 2].map(i => `<span class="lemon${i < k ? ' got' : ''}"></span>`).join('');

  // Sur le site public, le navigateur peut garder une ancienne page : si une version plus récente existe,
  // on recharge, sans jamais interrompre une partie et une seule fois par version.
  let newer = false;
  async function lookForUpdate() {
    if (newer || !/\.github\.io$/.test(location.hostname)) return;
    try {
      const mine = document.querySelector('meta[name=version]').content;
      const html = await (await fetch(location.pathname, { cache: 'no-store' })).text(), v = html.match(/name="version" content="(\w+)"/)?.[1];
      if (!v || v === mine || sessionStorage.getItem('grand-plouf-maj') === v) return;
      sessionStorage.setItem('grand-plouf-maj', v); newer = true;
      if ((screen === 'title' && sim.state === 'play') || (screen === 'levels' && !$('confirm').open)) location.reload();
    } catch {}
  }
  function show(s) {
    screen = s; document.body.dataset.view = s;
    if (newer && s !== 'play' && s !== 'result') return location.reload();
    if (s === 'levels') { shown = levels[n < 0 ? resume() : n].world; drawGrid(); }
  }
  function load(i) {
    n = i; sim = new Sim(i < 0 ? TITLE : levels[i]); acc = since = 0; done = false; view.clear();
    dress(worldOf(i < 0 ? resume() : i));
    if (i < 0) return show('title');
    save.last = i; store();
    $('hint').textContent = levels[i].hint || `${levels[i].num}. ${levels[i].name}`; $('hint').className = '';
    score(); show('play');
  }
  function score() {
    const k = sim.lemons.filter(l => l.got).length;
    $('score').innerHTML = fruit(k); $('score').setAttribute('aria-label', `Niveau ${n < 0 ? 0 : levels[n].num}, ${k} citron${k > 1 ? 's' : ''} sur 3`);
  }
  function drawGrid() {
    const w = worlds[shown], open = openIn(w), sum = (a, b) => { let k = 0; for (let i = a; i < b; i++) k += save.best[i] || 0; return k; };
    dress(w);
    $('worlds').innerHTML = worlds.map((v, i) => `<button data-w="${i}" aria-pressed="${i === shown}" aria-label="${v.name}" style="--c:${view.THEMES[v.id].wall || '#2456c4'}"><svg viewBox="0 0 24 24" aria-hidden="true">${v.icon}</svg></button>`).join('');
    $('world-name').textContent = w.name; $('world-note').textContent = `${w.note} ${sum(w.from, w.to)}\u00a0citrons sur\u00a0${(w.to - w.from) * 3}.`;
    $('grid').innerHTML = levels.slice(w.from, w.to).map((l, k) => {
      const i = w.from + k, off = !isWon(i) && i !== open;
      return `<li><button data-i="${i}"${off ? ' disabled' : ''} aria-label="Niveau ${l.num}, ${l.name}${off ? ', verrouillé' : isWon(i) ? `, ${save.best[i]} citrons sur 3` : ''}"><b>${l.num}</b><span>${l.name}</span><i>${fruit(save.best[i] || 0)}</i></button></li>`;
    }).join('');
    $('reset').hidden = !save.best.some(Number.isInteger);
    $('total').textContent = `${sum(0, levels.length)} citrons sur ${levels.length * 3}`;
  }
  function finish() {
    done = true;
    if (sim.state !== 'won') return load(n);
    if (n < 0) return load(resume());
    const k = sim.lemons.filter(l => l.got).length, end = n === levels.length - 1;
    save.best[n] = Math.max(k, save.best[n] || 0); store();
    $('verdict').textContent = ['Un peu tiède…', 'Infusion légère', 'Bien infusé\u00a0!', 'Parfaitement infusé\u00a0!'][k];
    $('lemons').innerHTML = fruit(k); $('lemons').setAttribute('aria-label', `${k} citrons sur 3`);
    $('next').textContent = end ? 'Tous les niveaux' : levels[n + 1].world !== levels[n].world ? 'Monde suivant' : 'Niveau suivant';
    show('result');
  }

  function react(e) {
    const { C, burst } = view;
    if (e.type === 'cut') { audio.play('cut'); burst(e.x, e.y, 8, [C.white, C.red], 90, 0, 2.5); navigator.vibrate?.(12); if (n >= 0) $('hint').className = 'off'; }
    if (e.type === 'lemon') { score(); audio.play('lemon', sim.lemons.filter(l => l.got).length - 1); burst(e.x, e.y, 14, [C.lemon, '#fff6b8'], 170); }
    if (e.type === 'hit') { audio.play(e.on, Math.min(1, e.v / 500 + .2)); burst(e.x, e.y, 5, [C.white], 80, 0, 3); }
    if (e.type === 'crumble') { audio.play('crumble'); for (let x = e.seg.x1; x <= e.seg.x2; x += 12) burst(x, e.seg.y1, 5, [C.white, C.shade], 90, 0, 5); }
    if (e.type === 'crack') { audio.play('crack'); burst(e.x, e.y, 14, ['#e9fcff', '#8fe6f7'], 140, 0, 4); navigator.vibrate?.(8); $('hint').className = 'off'; }
    if (e.type === 'freeze') audio.play('freeze');
    if (e.type === 'chili') { audio.play('chili'); burst(e.x, e.y, 18, ['#ff8a1f', '#ffe680', '#f03a2e'], 180, 0, 5); }
    if (e.type === 'cloud') { audio.play('cloud'); burst(e.x, e.y, 9, ['#fff', '#eadcf6'], 90, 0, 6); }
    if (e.type === 'stick') { audio.play('stick'); burst(e.x, e.y, 8, ['#e8a03a', '#ffe3a4'], 110, 0, 4); }
    if (e.type === 'free') { audio.play('free'); burst(e.x, e.y, 12, ['#e8a03a', '#c9761c', '#ffe3a4'], 150, 0, 4); navigator.vibrate?.(12); $('hint').className = 'off'; }
    if (e.type === 'hat') { audio.play('hat'); burst(e.x, e.y, 14, ['#ffe9a8', '#7b4fd0', '#fff'], 150, 40, 4); burst(e.x2, e.y2, 18, ['#ffe9a8', '#7b4fd0', '#fff'], 190, 90, 4); }
    if (e.type === 'lift') { audio.play('lift'); burst(e.x, e.y, 8, ['#fff', '#ffd42e'], 90, 0, 3); }
    if (e.type === 'pop') { audio.play('pop'); burst(e.x, e.y, 16, ['#ff5d6e', '#ffb3bb', '#fff'], 190, 0, 4); navigator.vibrate?.(12); $('hint').className = 'off'; }
    if (e.type === 'flask') { audio.play('flask'); burst(e.x, e.y, 18, ['#b6ff5a', '#eaffc4', '#5fd0c0'], 170, 0, 4); }
    if (e.type === 'geyser') audio.play('geyser');
    if (e.type === 'reverse') { audio.play('reverse'); navigator.vibrate?.(8); $('hint').className = 'off'; }
    if (e.type === 'kettle') { audio.play('kettle', e.on); $('hint').className = 'off'; }
    if (e.type === 'won') { audio.play('won'); burst(sim.cup.x, sim.cup.y, 34, [C.tea, C.tea, C.teaDark, C.white], 210, 190, 5.5); navigator.vibrate?.(35); }
    if (e.type === 'burnt') { audio.play('burnt'); burst(e.x, e.y, 24, ['#ff8a1f', '#5b6480', '#ffe680', '#2b3557'], 130, 60, 5); }
    if (e.type === 'lost') audio.play('lost');
  }

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; t += dt;
    if (screen !== 'levels') {
      for (acc += dt; acc >= DT; acc -= DT) sim.step();
      if (sim.state !== 'play') since += dt;
      for (const e of sim.events.splice(0)) react(e);
      if (!done && since > (sim.state === 'won' ? 1.3 : .8)) finish();
    }
    const r = sim.ropes[0];
    view.draw(sim, t, dt, {
      since, kettleHint: screen === 'play' && !!levels[n]?.hint,
      finger: screen !== 'levels' && n <= 0 && sim.state === 'play' && !r.cut ? { x: r.x, y: r.y + r.len * .42 } : null,
    });
    requestAnimationFrame(frame);
  }

  function resize() {
    const top = 56 + (parseFloat(getComputedStyle($('hud')).top) || 6) - 6;
    view.resize(cv, innerWidth, innerHeight, top);
  }

  // Gestes : glisser coupe les fils, toucher une bouilloire l'actionne, toucher un caramel ou un ballon libère Théodule, toucher un tapis l'inverse. Plusieurs doigts à la fois.
  const fingers = new Map();
  cv.addEventListener('pointerdown', e => {
    audio.unlock();
    if (screen !== 'play' && screen !== 'title') return;
    const p = view.toWorld(e.clientX, e.clientY);
    try { cv.setPointerCapture(e.pointerId); } catch {}
    fingers.set(e.pointerId, { p, from: p, t: performance.now(), moved: 0 });
    view.trail.push({ ...p, t: performance.now(), start: true });
  });
  cv.addEventListener('pointermove', e => {
    const f = fingers.get(e.pointerId); if (!f) return;
    const p = view.toWorld(e.clientX, e.clientY); f.moved = Math.max(f.moved, Math.hypot(p.x - f.from.x, p.y - f.from.y));
    // Un léger tremblement ne coupe rien.
    if (f.moved > 8) { sim.slice(f.p, p); f.p = p; if (fingers.size === 1) view.trail.push({ ...p, t: performance.now() }); }
  });
  const lift = e => {
    const f = fingers.get(e.pointerId); fingers.delete(e.pointerId);
    if (!f || e.type === 'pointercancel' || f.moved > 14 || screen !== 'play' || sim.state !== 'play') return;
    if (sim.stuck && Math.hypot(sim.stuck.x - f.p.x, sim.stuck.y - f.p.y) < 56) return sim.free();
    if (sim.fly && Math.hypot(sim.hero.x - f.p.x, sim.hero.y - 30 - f.p.y) < 66) return sim.pop();
    // Distance du doigt à un tapis roulant.
    const belt = sim.segs.filter(s => s.type === 'belt').findIndex(s => { const ex = s.x2 - s.x1, ey = s.y2 - s.y1, u = Math.max(0, Math.min(1, ((f.p.x - s.x1) * ex + (f.p.y - s.y1) * ey) / (ex * ex + ey * ey))); return Math.hypot(f.p.x - s.x1 - ex * u, f.p.y - s.y1 - ey * u) < 38; });
    if (belt >= 0) return sim.reverse(belt);
    const i = sim.kettles.findIndex(k => Math.hypot(k.hx - f.p.x, k.hy - f.p.y) < 46);
    if (i >= 0) sim.toggle(i);
  };
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);

  const click = (id, fn) => $(id).addEventListener('click', () => { audio.unlock(); fn(); });
  click('play', () => { if (sim.state === 'play') sim.cut(0, 5); });
  click('levels-open', () => show('levels'));
  click('menu', () => show('levels'));
  // Remise à zéro : efface niveaux et citrons, garde le réglage du son.
  click('reset', () => $('confirm').showModal());
  click('reset-no', () => $('confirm').close());
  click('reset-yes', () => {
    save = { best: [], mute: save.mute }; $('confirm').close();
    load(-1); store(); show('levels'); $('levels').scrollTop = 0; $('worlds').children[0].focus({ preventScroll: true });
  });
  click('retry', () => load(n));
  click('again', () => load(n));
  click('next', () => n + 1 < levels.length ? load(n + 1) : show('levels'));
  const mute = m => { save.mute = m; audio.set(!m); $('sound').setAttribute('aria-pressed', m); $('sound').setAttribute('aria-label', m ? 'Remettre le son' : 'Couper le son'); };
  click('sound', () => { mute(!save.mute); store(); });
  $('grid').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { audio.unlock(); load(+b.dataset.i); } });
  $('worlds').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { audio.unlock(); shown = +b.dataset.w; drawGrid(); $('worlds').children[shown].focus({ preventScroll: true }); } });
  addEventListener('keydown', e => {
    if ($('confirm').open) return;
    if (e.key === 'r' && (screen === 'play' || screen === 'result')) load(n);
    if (e.key === 'm') $('sound').click();
    if (e.key === 'Escape') show('levels');
  });
  document.addEventListener('visibilitychange', () => document.hidden ? audio.sleep() : (audio.wake(), lookForUpdate()));
  addEventListener('resize', resize);

  const hot = window.claude?.hot;
  function start(d) {
    mute(!!save.mute); load(-1); resize();
    // Après une mise à jour de la page, on revient au niveau en cours.
    if (d && Number.isInteger(d.n) && d.n >= 0 && d.n < levels.length) load(d.n);
    requestAnimationFrame(frame); lookForUpdate();
  }
  hot?.snapshot?.(() => ({ n: screen === 'title' ? -1 : n }));
  hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
  Plouf.debug = { get sim() { return sim; }, get screen() { return screen; }, load };
}
