// Sons et musique entièrement synthétisés (aucun fichier audio).
var Plouf = globalThis.Plouf = globalThis.Plouf || {};
{
  let ctx, master, music, noiseBuf, next = 0, beat = 0, on = true, mood = { shift: 0, tempo: 138, wave: 'sine' };
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  function tone(out, f, t, dur, vol, type = 'sine', to) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02);
  }
  function noise(t, dur, vol, f, q = 1, to) {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; b.type = 'bandpass'; b.Q.value = q;
    b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(b).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur);
  }

  // Petite valse originale, 16 mesures en ré majeur : boîte à musique et pizzicati.
  const bars = [
    [50, 'D', [78, 0, 81]], [50, 'D', [79, 78, 74]], [55, 'G', [76, 0, 79]], [55, 'G', [78, 76, 71]],
    [57, 'A', [73, 76, 81]], [57, 'A', [79, 0, 76]], [50, 'D', [78, 74, 69]], [50, 'D', [74, 0, 0]],
    [47, 'b', [78, 0, 83]], [47, 'b', [81, 78, 74]], [52, 'e', [79, 0, 83]], [52, 'e', [81, 79, 76]],
    [55, 'G', [74, 78, 79]], [57, 'A', [81, 79, 73]], [50, 'D', [74, 81, 78]], [50, 'D', [86, 0, 0]],
  ];
  const chords = { D: [66, 69], G: [67, 71], A: [64, 67], b: [66, 71], e: [67, 71] };
  function schedule() {
    if (!ctx || ctx.state !== 'running') return;
    if (next < ctx.currentTime) next = ctx.currentTime + .05;
    while (next < ctx.currentTime + .4) {
      const pass = Math.floor(beat / 48) % 3, [bass, c, mel] = bars[Math.floor(beat / 3) % 16], b = beat % 3, n = mel[b];
      if (b === 0) tone(music, hz(bass + mood.shift), next, .5, .3, 'triangle');
      else for (const m of chords[c]) tone(music, hz(m - 12 + mood.shift), next, .16, .1, 'triangle');
      if (n && !(pass === 1 && b === 2)) {
        const m = n - (pass === 2 ? 12 : 0) + mood.shift;
        tone(music, hz(m), next, 1, mood.wave === 'sine' ? .13 : .09, mood.wave); tone(music, hz(m + 12), next, .35, .04); tone(music, hz(m) * 5.4, next, .06, .015);
      }
      next += 60 / mood.tempo; beat++;
    }
  }

  const play = {
    cut(t) { noise(t, .05, .5, 5200, 2); noise(t + .045, .06, .45, 3600, 2); tone(master, 520, t, .14, .16, 'triangle', 260); },
    lemon(t, n = 0) { [0, 4, 7].forEach((d, i) => tone(master, hz(83 + n * 2 + d), t + i * .055, .4, .13)); },
    spoon(t, v) { tone(master, 1250, t, .7, .12 * v); tone(master, 3420, t, .4, .05 * v); tone(master, 190, t, .22, .3 * v, 'sine', 420); },
    sugar(t) { noise(t, .1, .35, 2300, 1.5); },
    shelf(t, v) { tone(master, 170, t, .1, .3 * v, 'triangle', 90); },
    cup(t, v) { tone(master, 2100, t, .35, .12 * v); tone(master, 2950, t, .25, .06 * v); },
    crumble(t) { for (let i = 0; i < 5; i++) noise(t + i * .035, .06, .3, 1500 + Math.random() * 2500, 2); },
    kettle(t, up) { noise(t, up ? .6 : .25, .3, up ? 1500 : 3500, .8, up ? 5000 : 900); if (up) tone(master, 1500, t + .1, .5, .035, 'sine', 2300); },
    bug(t, v) { tone(master, 240, t, .2, .32 * v, 'triangle', 620); tone(master, 900, t + .05, .12, .08 * v, 'square', 1300); },
    moon(t, v) { tone(master, 330, t, .8, .2 * v); tone(master, 495, t, .6, .1 * v); },
    hand(t, v) { tone(master, 1700, t, .3, .13 * v, 'triangle'); tone(master, 2550, t + .01, .2, .06 * v); noise(t, .03, .4 * v, 3000, 3); },
    cloud(t) { noise(t, .5, .22, 500, .6, 1400); tone(master, 520, t, .4, .06, 'sine', 700); },
    stick(t) { tone(master, 300, t, .25, .3, 'sine', 110); noise(t, .1, .2, 600, 1); },
    free(t) { tone(master, 160, t, .16, .3, 'sine', 640); noise(t + .1, .05, .3, 1800, 2); },
    hat(t) { noise(t, .3, .3, 900, .8, 5000); [79, 83, 86, 91, 95].forEach((m, i) => tone(master, hz(m), t + .06 + i * .05, .35, .08)); },
    lift(t) { tone(master, 300, t, .5, .16, 'sine', 760); noise(t, .12, .15, 2400, 2); },
    pop(t) { noise(t, .06, .8, 1900, .8); tone(master, 420, t, .12, .25, 'triangle', 120); },
    flask(t) { [0, 1, 2, 3, 4].forEach(i => tone(master, 380 + i * 130, t + i * .06, .16, .13, 'sine', 700 + i * 190)); noise(t, .08, .3, 5200, 4); },
    geyser(t) { noise(t, .7, .16, 420, .7, 1900); },
    belt(t, v) { tone(master, 130, t, .12, .3 * v, 'triangle', 80); noise(t, .06, .2 * v, 900, 2); },
    reverse(t) { noise(t, .04, .35, 2600, 4); tone(master, 260, t + .03, .16, .16, 'square', 170); },
    ghost(t, v) { tone(master, 392, t, .5, .13 * v, 'sine', 330); tone(master, 588, t, .4, .07 * v, 'sine', 494); },
    chili(t) { noise(t, .6, .5, 700, .7, 4200); tone(master, 220, t, .45, .2, 'sawtooth', 880); },
    crack(t) { for (let i = 0; i < 4; i++) noise(t + i * .025, .05, .4, 4000 + Math.random() * 4000, 4); tone(master, 2600, t, .25, .1); },
    freeze(t) { [96, 100, 103].forEach((m, i) => tone(master, hz(m), t + i * .04, .3, .05)); },
    won(t) {
      tone(master, 420, t, .22, .4, 'sine', 90); noise(t, .45, .6, 900, .7, 300);
      for (let i = 0; i < 6; i++) tone(master, 300 + Math.random() * 500, t + .18 + i * .07, .09, .12, 'sine', 900 + Math.random() * 500);
      [74, 78, 81, 86].forEach((m, i) => tone(master, hz(m), t + .5 + i * .11, .7, .14));
    },
    lost(t) { tone(master, 620, t, .6, .16, 'triangle', 130); },
    burnt(t) { noise(t, .7, .45, 5200, .6, 1200); tone(master, 330, t + .1, .5, .12, 'triangle', 110); },
  };

  Plouf.audio = {
    get on() { return on; },
    mood(m) { mood = m; },
    // À appeler depuis un geste du joueur : les navigateurs l'exigent.
    unlock() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = on ? .7 : 0; master.connect(ctx.destination);
        music = ctx.createGain(); music.gain.value = .5; music.connect(master);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        setInterval(schedule, 120);
      }
      if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
    },
    sleep() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); },
    wake() { if (ctx) this.unlock(); },
    set(v) { on = v; if (master) master.gain.setTargetAtTime(v ? .7 : 0, ctx.currentTime, .03); },
    play(name, arg) { if (ctx && on && ctx.state === 'running' && play[name]) play[name](ctx.currentTime + .005, arg); },
  };
}
