const STATIONS = [
  { name: '磁带小夜曲', frequency: '88.3', description: '柔和弦音与磁带底噪', interval: 0.46 },
  { name: '夜航', frequency: '94.7', description: '低音脉冲与合成器琶音', interval: 0.28 },
  { name: '雨天', frequency: '103.5', description: '窗外雨声与零星雨滴', interval: 0.62 },
];

const TAPE_CHORDS = [
  [45, 57, 60, 64, 67], [41, 57, 60, 64, 65],
  [48, 55, 59, 62, 64], [43, 55, 59, 62, 67],
];
const NIGHT_ROOTS = [33, 29, 36, 31];
const NIGHT_ARPEGGIO = [12, 19, 24, 15, 22, 19, 27, 24];

function makeNoise(context) {
  const length = context.sampleRate * 4;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  let drift = 0;
  for (let index = 0; index < length; index += 1) {
    const white = Math.random() * 2 - 1;
    drift = drift * 0.97 + white * 0.03;
    samples[index] = white * 0.49 + drift * 1.1;
  }
  return buffer;
}

function makeEngine(context) {
  const volume = context.createGain();
  const analyser = context.createAnalyser();
  const samples = new Float32Array(512);
  analyser.fftSize = samples.length;
  const noise = makeNoise(context);
  volume.gain.value = 0;
  analyser.connect(volume).connect(context.destination);

  let bus;
  let timer;

  function sound(time, pitch, duration, level, type = 'sine', attack = 0.045, bend = 0, pan = 0) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const frequency = 440 * 2 ** ((pitch - 69) / 12);
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, time);
    if (bend) oscillator.frequency.exponentialRampToValueAtTime(frequency * bend, time + duration * 0.55);
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(level, time + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    oscillator.connect(envelope);
    const panner = pan && context.createStereoPanner ? context.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = pan;
      envelope.connect(panner).connect(bus.output);
    } else {
      envelope.connect(bus.output);
    }
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
      panner?.disconnect();
    };
    oscillator.start(time);
    oscillator.stop(time + duration + 0.015);
  }

  function startNoise(station) {
    if (station === 1) return;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noise;
    source.loop = true;
    source.playbackRate.value = station === 2 ? 0.89 : 0.73;
    filter.type = 'bandpass';
    filter.frequency.value = station === 2 ? 980 : 2400;
    filter.Q.value = station === 2 ? 0.45 : 0.9;
    gain.gain.value = station === 2 ? 0.21 : 0.026;
    source.connect(filter).connect(gain).connect(bus.output);
    source.start();
    bus.noise = source;
    if (station !== 2) return;

    const ebb = context.createOscillator();
    const amount = context.createGain();
    ebb.frequency.value = 0.21;
    amount.gain.value = 0.047;
    ebb.connect(amount).connect(gain.gain);
    ebb.start();
    bus.ebb = ebb;
  }

  function sequence(station, steps, time) {
    const beat = steps % 8;
    const bar = Math.floor(steps / 8) % 4;
    if (station === 0) {
      const [bass, ...notes] = TAPE_CHORDS[bar];
      if (beat === 0) {
        notes.forEach((note, index) => {
          sound(time + index * 0.022, note, 3.7, 0.038, 'sine', 0.23, 0, (index - 1.5) * 0.32);
        });
      }
      if (beat % 4 === 0) sound(time, bass, 1.8, 0.13, 'sine', 0.15);
      if (beat === 1 || beat === 4 || beat === 6) {
        const note = notes[(beat + bar) % notes.length] + 12;
        sound(time, note, 0.78, 0.047, 'triangle', 0.019);
        sound(time + 0.25, note, 0.7, 0.013, 'sine', 0.045, 0, beat === 4 ? 0.6 : -0.6);
      }
    } else if (station === 1) {
      const bass = NIGHT_ROOTS[bar];
      if (beat % 2 === 0) sound(time, 38, 0.22, 0.27, 'sine', 0.018, 0.44);
      if (beat !== 3 && beat !== 7) sound(time + 0.021, bass + (beat === 6 ? 12 : 0), 0.27, 0.12, 'triangle', 0.026);
      const lead = bass + 12 + NIGHT_ARPEGGIO[beat];
      sound(time + 0.046, lead, 0.3, 0.045, 'triangle', 0.035);
      sound(time + 0.19, lead, 0.34, 0.018, 'sine', 0.05, 0, beat % 2 ? 0.65 : -0.65);
    } else if (beat === 0 || beat === 3 || Math.random() > 0.57) {
      sound(time + Math.random() * 0.2, 78 + Math.random() * 8, 0.18 + Math.random() * 0.23, 0.018, 'sine', 0.012, 0.59, Math.random() * 1.5 - 0.75);
    }
  }

  function stop() {
    window.clearInterval(timer);
    if (!bus) return;
    const previous = bus;
    bus = null;
    const now = context.currentTime;
    previous.output.gain.setTargetAtTime(0, now, 0.021);
    previous.noise?.stop(now + 0.12);
    previous.ebb?.stop(now + 0.12);
    window.setTimeout(() => previous.output.disconnect(), 145);
  }

  function tune(station) {
    stop();
    bus = { output: context.createGain() };
    bus.output.gain.setValueAtTime(0, context.currentTime);
    bus.output.gain.setTargetAtTime(1, context.currentTime, 0.035);
    bus.output.connect(analyser);
    startNoise(station);
    let beat = 0;
    let next = context.currentTime + 0.045;
    function schedule() {
      if (next < context.currentTime) next = context.currentTime + 0.03;
      while (next < context.currentTime + 0.15) {
        sequence(station, beat, next);
        beat += 1;
        next += STATIONS[station].interval;
      }
    }
    schedule();
    timer = window.setInterval(schedule, 48);
  }

  return {
    analyser,
    samples,
    tune,
    stop,
    setVolume(level) {
      volume.gain.setTargetAtTime(level, context.currentTime, 0.025);
    },
  };
}

function paintScreen(scope, samples, signal) {
  const width = scope.canvas.width;
  const height = scope.canvas.height;
  scope.clearRect(0, 0, width, height);
  scope.fillStyle = '#263f35';
  for (let x = 0; x <= width; x += 16) scope.fillRect(x, 0, 1, height - 10);
  for (let y = 0; y <= height - 10; y += 10) scope.fillRect(0, y, width, 1);

  const center = Math.floor((height - 10) / 2);
  scope.fillStyle = '#3c6250';
  scope.fillRect(0, center, width, 1);
  scope.fillStyle = signal ? '#c7ff9d' : '#65926c';
  let peak = 0;
  let previous = center;
  for (let x = 0; x < width; x += 2) {
    const input = samples?.[Math.floor(x / width * samples.length)] ?? 0;
    const y = Math.max(0, Math.min(height - 10, center + Math.round(input * 165)));
    scope.fillRect(x, Math.min(y, previous), 2, Math.max(1, Math.abs(y - previous)));
    previous = y;
    peak = Math.max(peak, Math.abs(input));
  }

  const meter = Math.min(20, Math.ceil(peak * 76));
  for (let index = 0; index < 20; index += 1) {
    scope.fillStyle = index >= meter ? '#294d3d' : index < 14 ? '#a9e58c' : '#f6b960';
    scope.fillRect(index * 8 + 1, height - 6, 6, 5);
  }
}

export function mountPixelRadio(container, options = {}) {
  container.innerHTML = `
    <section class="pixel-radio" aria-label="像素电台">
      <header class="pixel-radio-heading"><strong>PIXEL RADIO</strong><span>立体声合成电台</span></header>
      <div class="pixel-radio-display">
        <div class="pixel-radio-tuning">
          <div><strong data-radio-frequency></strong> <small>MHz</small></div>
          <span class="pixel-radio-signal" data-radio-signal role="status">待机</span>
        </div>
        <canvas width="160" height="60" aria-hidden="true"></canvas>
      </div>
      <div class="pixel-radio-presets" role="group" aria-label="电台预设">
        ${STATIONS.map((station, index) => `<button type="button" data-radio-preset="${index}" aria-pressed="${index === 0}"><strong>${station.name}</strong><span>${station.description}</span></button>`).join('')}
      </div>
      <div class="pixel-radio-controls">
        <button type="button" data-radio-play>播放</button>
        <label class="pixel-radio-volume"><span>音量</span><input type="range" min="0" max="100" value="55" aria-label="电台音量"></label>
        <output data-radio-level aria-hidden="true">55%</output>
      </div>
    </section>
  `;

  const root = container.firstElementChild;
  const frequency = root.querySelector('[data-radio-frequency]');
  const signal = root.querySelector('[data-radio-signal]');
  const play = root.querySelector('[data-radio-play]');
  const slider = root.querySelector('input');
  const level = root.querySelector('output');
  const presets = [...root.querySelectorAll('[data-radio-preset]')];
  const scope = root.querySelector('canvas').getContext('2d');
  const events = new AbortController();
  const listenerOptions = { signal: events.signal };
  const Audio = window.AudioContext || window.webkitAudioContext;

  let muted = options.muted ?? document.querySelector('#volume')?.getAttribute('aria-pressed') === 'false';
  let station = 0;
  let playing = false;
  let disposed = false;
  let hasError = !Audio;
  let context;
  let engine;
  let frame;
  let request = 0;

  function render() {
    frequency.textContent = STATIONS[station].frequency;
    signal.textContent = hasError ? '声音不可用' : muted ? '已静音' : playing ? '播放中' : '待机';
    root.dataset.radioActive = String(playing && !muted);
    play.textContent = playing ? '暂停' : '播放';
    play.disabled = !Audio;
    level.textContent = `${slider.value}%`;
    presets.forEach((preset, index) => preset.setAttribute('aria-pressed', String(index === station)));
  }

  function setLevel() {
    const ratio = Number(slider.value) / 100;
    engine?.setVolume(muted ? 0 : ratio ** 1.65 * 0.52);
  }

  function draw() {
    if (playing && scope && engine) {
      const audible = !muted && slider.value !== '0';
      if (audible) engine.analyser.getFloatTimeDomainData(engine.samples);
      paintScreen(scope, audible ? engine.samples : null, audible);
      frame = requestAnimationFrame(draw);
    } else if (scope) {
      paintScreen(scope, null, false);
    }
  }

  function pause() {
    request += 1;
    playing = false;
    engine?.stop();
    cancelAnimationFrame(frame);
    draw();
    render();
  }

  play.addEventListener('click', async () => {
    if (playing) {
      pause();
      return;
    }
    const current = ++request;
    try {
      context ??= new Audio({ latencyHint: 'playback' });
      await context.resume();
      if (disposed || current !== request || document.hidden) return;
      engine ??= makeEngine(context);
      playing = true;
      hasError = false;
      setLevel();
      engine.tune(station);
      draw();
    } catch {
      if (!disposed && current === request) {
        playing = false;
        hasError = true;
      }
    }
    if (!disposed) render();
  }, listenerOptions);

  slider.addEventListener('input', () => {
    setLevel();
    render();
  }, listenerOptions);

  presets.forEach((preset, index) => preset.addEventListener('click', () => {
    if (station === index) return;
    station = index;
    if (playing) engine.tune(station);
    render();
  }, listenerOptions));

  document.addEventListener('desklog:mute', event => {
    if (typeof event.detail !== 'boolean') return;
    muted = event.detail;
    setLevel();
    render();
  }, listenerOptions);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  }, listenerOptions);
  container.addEventListener('desklog:hide', pause, listenerOptions);

  draw();
  render();

  return () => {
    disposed = true;
    events.abort();
    pause();
    if (context && context.state !== 'closed') void context.close().catch(() => {});
    root.remove();
  };
}
