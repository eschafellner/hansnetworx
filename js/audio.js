/* Procedural, dependency-free music and effects. Audio is created on interaction. */
(function () {
  'use strict';
  const HN = window.HN = window.HN || {};
  let context = null, musicBus = null, effectsBus = null, master = null;
  let noiseBuffer = null, timer = null, nextStepAt = 0, step = 0;
  let trackName = null, paused = false, muted = false;
  let musicVolume = 0.32, effectsVolume = 0.62;
  let volumeChosen = false, mobileDefault = false;
  const musicVoices = new Set();
  const midi = n => 440 * Math.pow(2, (n - 69) / 12);
  const clamp = value => Math.max(0, Math.min(1, Number(value) || 0));

  // Each entry is an eighth note. Rests leave room for the oom-pah accompaniment.
  const tracks = {
    hall: {
      bpm: 132, root: 48, key: 0,
      melody: [72,76,79,76, 74,77,81,77, 76,79,84,79, 77,76,74,0,
        72,76,79,84, 83,81,79,77, 76,74,72,71, 72,0,67,0,
        76,79,84,79, 77,81,86,81, 79,83,86,83, 84,83,81,0,
        79,76,77,74, 76,72,74,71, 72,76,79,76, 72,0,0,0],
      chords: [[48,52,55],[48,52,55],[53,57,60],[55,59,62],
        [48,52,55],[53,57,60],[55,59,62],[48,52,55]]
    },
    field: {
      bpm: 120, root: 50, key: 2,
      melody: [74,0,74,78, 81,0,81,0, 83,81,78,0, 76,0,0,0,
        74,0,74,78, 81,83,86,0, 85,81,78,76, 74,0,0,0,
        78,0,78,81, 83,0,83,0, 86,85,83,81, 78,0,0,0,
        79,79,78,76, 78,81,76,0, 74,78,81,78, 74,0,0,0],
      chords: [[50,54,57],[50,54,57],[55,59,62],[57,61,64],
        [50,54,57],[55,59,62],[57,61,64],[50,54,57]]
    },
    boss: {
      bpm: 158, root: 48, key: 0,
      melody: [72,76,79,84, 83,79,77,74, 72,76,79,84, 86,84,83,79,
        77,81,84,89, 88,84,81,77, 79,83,86,83, 79,77,76,74,
        72,0,79,0, 84,83,81,79, 77,0,81,0, 86,84,83,81,
        79,83,86,89, 88,86,84,83, 84,79,76,74, 72,0,67,0],
      chords: [[48,52,55],[48,52,55],[53,57,60],[55,59,62],
        [53,57,60],[53,57,60],[55,59,62],[48,52,55]]
    },
    market: {
      bpm: 138, root: 53, key: 5,
      melody: [77,81,84,0, 81,77,79,81, 82,86,89,86, 84,81,79,0,
        77,81,84,89, 88,84,82,79, 81,84,79,76, 77,0,72,0,
        81,84,89,84, 82,86,89,86, 84,88,91,88, 89,88,86,0,
        84,81,82,79, 81,77,79,76, 77,81,84,81, 77,0,0,0],
      chords: [[53,57,60],[53,57,60],[58,62,65],[60,64,67],
        [53,57,60],[58,62,65],[60,64,67],[53,57,60]]
    }
  };
  // The final audit has the familiar boss tune in a higher key and brisk tempo.
  // It shares the one scheduler and gain buses with every other track.
  tracks.cashier = {
    bpm: 176, root: 50, key: 2,
    melody: tracks.boss.melody.map((note, index) => note ? note + 2 + (index % 16 === 12 ? 12 : 0) : 0),
    chords: tracks.boss.chords.map(chord => chord.map(note => note + 2))
  };

  function tone(frequency, at, duration, volume, type, bus, endFrequency) {
    if (!context || !frequency || duration <= 0) return;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(Math.max(20, frequency), at);
    if (endFrequency) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), at + duration);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + Math.min(0.008, duration / 5));
    gain.gain.setValueAtTime(volume * 0.75, at + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(gain);
    gain.connect(bus);
    if (bus === musicBus) musicVoices.add(osc);
    osc.onended = function () {
      musicVoices.delete(osc);
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(at);
    osc.stop(at + duration + 0.015);
  }

  function noise(at, duration, volume, bus, cutoff) {
    if (!context || !noiseBuffer) return;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noiseBuffer;
    filter.type = 'lowpass';
    filter.frequency.value = cutoff || 2400;
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    if (bus === musicBus) musicVoices.add(source);
    source.onended = function () {
      musicVoices.delete(source);
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    source.start(at);
    source.stop(at + duration);
  }

  function stopMusicVoices() {
    musicVoices.forEach(voice => {
      try { voice.stop(); } catch (_) { /* A note may already have ended. */ }
    });
    musicVoices.clear();
  }

  function scheduleMusic() {
    if (!context || context.state !== 'running' || !trackName || paused) return;
    const song = tracks[trackName];
    if (!song) return;
    const eighth = 60 / song.bpm / 2;
    // Do not catch up a backlog after a hidden tab or suspended audio context.
    if (nextStepAt < context.currentTime - eighth) nextStepAt = context.currentTime + 0.025;
    while (nextStepAt < context.currentTime + 0.11) {
      const s = step % song.melody.length;
      const note = song.melody[s];
      const chord = song.chords[Math.floor(s / 8)];
      const urgent = trackName === 'boss' || trackName === 'cashier';
      if (note) tone(midi(note), nextStepAt, eighth * 0.69, urgent ? 0.048 : 0.043, 'square', musicBus);
      // Alternating root/fifth bass and short offbeat chords give a small brass-band swing.
      if (s % 4 === 0) tone(midi(chord[0] - 12), nextStepAt, eighth * 1.25, 0.115, 'triangle', musicBus);
      if (s % 4 === 2) tone(midi(chord[0] - 5), nextStepAt, eighth * 1.1, 0.095, 'triangle', musicBus);
      if (s % 2 === 1) chord.forEach(n => tone(midi(n + 12), nextStepAt, eighth * 0.38, 0.014, 'square', musicBus));
      if (s % 4 === 0) tone(120, nextStepAt, 0.075, 0.14, 'sine', musicBus, 45);
      if (s % 4 === 2) noise(nextStepAt, 0.065, 0.033, musicBus, 2600);
      if (trackName === 'field' && (s % 8 === 3 || s % 8 === 6 || s % 8 === 7)) {
        // A dry little clap pattern echoes a stadium chant.
        noise(nextStepAt, 0.045, 0.025, musicBus, 1500);
      } else if (s % 2 === 1) noise(nextStepAt, 0.025, 0.012, musicBus, 4800);
      step += 1;
      nextStepAt += eighth;
    }
  }

  function applyVolumes() {
    if (!context) return;
    const now = context.currentTime;
    master.gain.setTargetAtTime(muted ? 0 : 0.7, now, 0.015);
    musicBus.gain.setTargetAtTime(paused ? musicVolume * 0.28 : musicVolume, now, 0.015);
    effectsBus.gain.setTargetAtTime(effectsVolume, now, 0.015);
  }

  function unlock() {
    if (!context) {
      const Constructor = window.AudioContext || window.webkitAudioContext;
      if (!Constructor) return;
      try {
        context = new Constructor();
        context.addEventListener('statechange', function () {
          // Mobile OS interruptions can suspend audio without hiding the page.
          if ((context.state === 'interrupted' || context.state === 'suspended') && HN.Game) HN.Game.autoPause();
        });
        master = context.createGain();
        musicBus = context.createGain();
        effectsBus = context.createGain();
        musicBus.connect(master);
        effectsBus.connect(master);
        master.connect(context.destination);
        noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        // An offline-generated buffer; no audio files, network calls, or worklets.
        for (let n = 0; n < data.length; n += 1) data[n] = Math.random() * 2 - 1;
        applyVolumes();
        nextStepAt = context.currentTime + 0.04;
        timer = window.setInterval(scheduleMusic, 25);
      } catch (_) {
        context = null;
        return;
      }
    }
    if (context.state !== 'running' && context.state !== 'closed') {
      const pending = context.resume();
      if (pending && pending.catch) pending.catch(function () {});
    }
    scheduleMusic();
  }

  function setTrack(name) {
    const next = tracks[name] ? name : null;
    if (next === trackName) return;
    stopMusicVoices();
    trackName = next;
    step = 0;
    if (context) nextStepAt = context.currentTime + 0.035;
    scheduleMusic();
  }

  function sequence(notes, spacing, duration, volume, type) {
    const now = context.currentTime + 0.005;
    notes.forEach((note, index) => {
      if (note) tone(midi(note), now + index * spacing, duration, volume, type || 'square', effectsBus);
    });
  }

  function sfx(name) {
    if (!context || context.state !== 'running' || muted) return;
    const now = context.currentTime + 0.005;
    switch (name) {
      case 'jump': tone(260, now, 0.105, 0.11, 'square', effectsBus, 560); break;
      case 'doubleJump':
        tone(450, now, 0.115, 0.095, 'square', effectsBus, 1000);
        tone(670, now + 0.045, 0.09, 0.055, 'triangle', effectsBus, 1350); break;
      case 'whip':
        noise(now, 0.10, 0.13, effectsBus, 4200);
        tone(420, now + 0.015, 0.07, 0.055, 'triangle', effectsBus, 120); break;
      case 'hit':
        noise(now, 0.055, 0.12, effectsBus, 1800);
        tone(250, now, 0.075, 0.12, 'square', effectsBus, 80); break;
      case 'cry':
        tone(700, now, 0.16, 0.05, 'triangle', effectsBus, 360);
        tone(590, now + 0.19, 0.19, 0.045, 'triangle', effectsBus, 270); break;
      case 'hurt':
        tone(230, now, 0.16, 0.13, 'square', effectsBus, 75);
        noise(now, 0.10, 0.055, effectsBus, 900); break;
      case 'cartRattle':
        // Four dry wheel knocks form a clear warning before a cart is visible.
        for(let n=0;n<4;n++){
          noise(now+n*.075, .045, .085-(n%2)*.018, effectsBus, 1600+n*170);
          tone(n%2?210:160, now+n*.075, .035, .035, 'triangle', effectsBus, 95);
        }
        break;
      case 'cartImpact':
        noise(now,.11,.13,effectsBus,1300);
        tone(185,now,.12,.095,'triangle',effectsBus,55);
        tone(530,now+.025,.055,.04,'square',effectsBus,260);
        break;
      case 'folderThrow':
        noise(now,.08,.045,effectsBus,2900);
        tone(420,now,.08,.03,'triangle',effectsBus,170);
        break;
      case 'folderHit':
        noise(now,.065,.10,effectsBus,1700);
        tone(300,now,.07,.07,'triangle',effectsBus,95);
        break;
      case 'pizza': sequence([72,76,79], 0.065, 0.11, 0.095, 'triangle'); break;
      case 'beer': sequence([67,74], 0.055, 0.12, 0.08, 'square'); break;
      case 'switch': sequence([76,79,84,88], 0.055, 0.10, 0.075, 'square'); break;
      case 'checkpoint': sequence([60,64,67,72,76], 0.07, 0.15, 0.085, 'triangle'); break;
      case 'bossHit':
        tone(170, now, 0.12, 0.13, 'square', effectsBus, 65);
        noise(now, 0.08, 0.14, effectsBus, 2200);
        tone(760, now + 0.025, 0.11, 0.065, 'triangle', effectsBus, 340); break;
      case 'land': noise(now, 0.035, 0.045, effectsBus, 700); break;
      case 'levelEnd':
        sequence([72,76,79,84,0,79,84], 0.105, 0.20, 0.08, 'square');
        sequence([48,55,60,64], 0.21, 0.23, 0.12, 'triangle'); break;
      case 'gameOver':
        sequence([72,71,69,67,0,64,60], 0.14, 0.23, 0.08, 'triangle'); break;
      case 'victory':
        sequence([72,72,76,79,84,0,83,84,88,91,96], 0.11, 0.21, 0.072, 'square');
        sequence([48,55,60,55,53,55,60], 0.22, 0.25, 0.12, 'triangle'); break;
      default: break;
    }
  }

  HN.Audio = {
    unlock: unlock,
    suspend: function () {if(context&&context.state==='running'){const pending=context.suspend();if(pending&&pending.catch)pending.catch(function(){});}},
    useMobileDefaults: function () {if(!mobileDefault){mobileDefault=true;if(!volumeChosen){musicVolume=.22;applyVolumes();}}},
    setTrack: setTrack,
    sfx: sfx,
    setVolumes: function (music, effects) {
      volumeChosen = true;
      musicVolume = clamp(music);
      effectsVolume = clamp(effects);
      applyVolumes();
    },
    getVolumes: function () { return { music: musicVolume, effects: effectsVolume }; },
    toggleMute: function () { muted = !muted; applyVolumes(); return muted; },
    isMuted: function () { return muted; },
    pause: function (value) {
      paused = Boolean(value);
      stopMusicVoices();
      if (context) nextStepAt = context.currentTime + 0.035;
      applyVolumes();
      if (!paused) scheduleMusic();
    },
    // Useful to test capability without constructing or resuming an AudioContext.
    supported: function () { return Boolean(window.AudioContext || window.webkitAudioContext); }
  };
}());
