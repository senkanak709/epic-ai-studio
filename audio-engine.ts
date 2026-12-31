// Real browser Web Audio API engine for beat detection, mood analysis,
// demo beat synthesis, audio cleanup, and 16-bit PCM WAV export.

export interface AudioAnalysisResult {
  duration: number;
  bpm: number;
  mood: string;
  energy: number; // 0-1
  bassIntensity: number; // 0-1
  brightness: number; // 0-1
  waveformPeaks: number[]; // normalized 0-1 array (128 bars)
  beatTimestamps: number[];
}

export function encodeAudioBufferToWav(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;
  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  for (let i = 0; i < length; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(
        offset,
        sample < 0 ? sample * 0x8000 : sample * 0x7fff,
        true
      );
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
}

export function analyzeAudioBuffer(buffer: AudioBuffer): AudioAnalysisResult {
  const data = buffer.getChannelData(0);
  const sampleRate = buffer.sampleRate;
  const duration = buffer.duration;

  // 1. Waveform peaks (128 bars)
  const barCount = 128;
  const samplesPerBar = Math.max(1, Math.floor(data.length / barCount));
  const waveformPeaks: number[] = [];
  let maxPeak = 0.001;

  for (let i = 0; i < barCount; i++) {
    let sum = 0;
    const start = i * samplesPerBar;
    const end = Math.min(data.length, start + samplesPerBar);
    for (let j = start; j < end; j += 4) {
      sum += Math.abs(data[j]);
    }
    const avg = sum / Math.max(1, (end - start) / 4);
    waveformPeaks.push(avg);
    if (avg > maxPeak) maxPeak = avg;
  }

  for (let i = 0; i < waveformPeaks.length; i++) {
    waveformPeaks[i] = Math.min(1, Math.max(0.08, waveformPeaks[i] / maxPeak));
  }

  // 2. Energy & beat peak detection using short windows (50ms)
  const windowSize = Math.floor(sampleRate * 0.05);
  const energies: number[] = [];
  let totalEnergy = 0;

  for (let i = 0; i + windowSize < data.length; i += windowSize) {
    let e = 0;
    for (let j = 0; j < windowSize; j += 2) {
      const val = data[i + j];
      e += val * val;
    }
    const rms = Math.sqrt(e / (windowSize / 2));
    energies.push(rms);
    totalEnergy += rms;
  }

  const avgEnergy = totalEnergy / Math.max(1, energies.length);
  const beatTimestamps: number[] = [];
  const minBeatGap = 0.34; // ~176 BPM max
  let lastBeatTime = -1;

  for (let i = 1; i < energies.length - 1; i++) {
    const localAvg =
      (energies[i - 1] + energies[i] + energies[i + 1]) / 3;
    const time = (i * windowSize) / sampleRate;
    if (
      energies[i] > avgEnergy * 1.28 &&
      energies[i] >= localAvg &&
      time - lastBeatTime >= minBeatGap
    ) {
      beatTimestamps.push(Number(time.toFixed(2)));
      lastBeatTime = time;
    }
  }

  // Estimate BPM from beat intervals
  let bpm = 112;
  if (beatTimestamps.length >= 3) {
    const intervals: number[] = [];
    for (let i = 1; i < beatTimestamps.length; i++) {
      const diff = beatTimestamps[i] - beatTimestamps[i - 1];
      if (diff >= 0.35 && diff <= 1.2) {
        intervals.push(diff);
      }
    }
    if (intervals.length > 0) {
      intervals.sort((a, b) => a - b);
      const median = intervals[Math.floor(intervals.length / 2)];
      bpm = Math.round(Math.min(165, Math.max(72, 60 / median)));
    }
  }

  // Spectral brightness estimation via zero-crossing rate
  let zeroCrossings = 0;
  const step = Math.max(1, Math.floor(data.length / 20000));
  let checked = 0;
  for (let i = step; i < data.length; i += step) {
    if (
      (data[i] >= 0 && data[i - step] < 0) ||
      (data[i] < 0 && data[i - step] >= 0)
    ) {
      zeroCrossings++;
    }
    checked++;
  }
  const zcr = zeroCrossings / Math.max(1, checked);
  const brightness = Math.min(1, zcr * 8);
  const energy = Math.min(1, avgEnergy * 4.5);
  const bassIntensity = Math.min(1, (beatTimestamps.length / Math.max(1, duration)) * 0.6);

  let mood = "Cinematic";
  if (bpm >= 124 && energy > 0.52) {
    mood = "Energetic / Festival";
  } else if (bpm >= 110 && brightness > 0.35) {
    mood = "Euphoric / Fantasy";
  } else if (bpm < 95 && brightness < 0.32) {
    mood = "Devotional / Serene";
  } else if (bpm < 105) {
    mood = "Romantic / Emotional";
  } else {
    mood = "Cinematic / Dramatic";
  }

  return {
    duration: Number(duration.toFixed(2)),
    bpm,
    mood,
    energy: Number(energy.toFixed(2)),
    bassIntensity: Number(bassIntensity.toFixed(2)),
    brightness: Number(brightness.toFixed(2)),
    waveformPeaks,
    beatTimestamps: beatTimestamps.slice(0, 64),
  };
}

export async function analyzeAudioFile(
  file: File
): Promise<{ analysis: AudioAnalysisResult; audioUrl: string }> {
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const analysis = analyzeAudioBuffer(decoded);
    const audioUrl = URL.createObjectURL(file);
    return { analysis, audioUrl };
  } finally {
    await ctx.close().catch(() => {});
  }
}

// Synthesizes a crisp, musical 12-second electronic cinematic beat in browser
export async function createDemoBeatTrack(): Promise<{
  wavBlob: Blob;
  wavFile: File;
  analysis: AudioAnalysisResult;
  audioUrl: string;
}> {
  const sampleRate = 44100;
  const duration = 12;
  const offline = new OfflineAudioContext(2, sampleRate * duration, sampleRate);

  // Warm atmospheric synth pad chords (Am - F - C - G)
  const chordFreqs = [
    [220, 261.63, 329.63],
    [174.61, 220, 261.63],
    [261.63, 329.63, 392],
    [196, 246.94, 293.66],
  ];

  chordFreqs.forEach((chord, idx) => {
    const start = idx * 3;
    chord.forEach((freq) => {
      const osc = offline.createOscillator();
      const gain = offline.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, start);

      const filter = offline.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, start);
      filter.frequency.exponentialRampToValueAtTime(1800, start + 1.5);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.08, start + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 2.95);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(offline.destination);
      osc.start(start);
      osc.stop(start + 2.98);
    });
  });

  // 120 BPM Kick + Hi-hat pulse (every 0.5s)
  for (let beat = 0; beat < 24; beat++) {
    const t = beat * 0.5;
    const kickOsc = offline.createOscillator();
    const kickGain = offline.createGain();
    kickOsc.type = "sine";
    kickOsc.frequency.setValueAtTime(140, t);
    kickOsc.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    kickGain.gain.setValueAtTime(0.55, t);
    kickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    kickOsc.connect(kickGain);
    kickGain.connect(offline.destination);
    kickOsc.start(t);
    kickOsc.stop(t + 0.26);

    // Melodic arpeggio pluck on off-beats
    const arpOsc = offline.createOscillator();
    const arpGain = offline.createGain();
    const notes = [440, 523.25, 659.25, 783.99];
    arpOsc.type = "triangle";
    arpOsc.frequency.setValueAtTime(notes[beat % notes.length], t + 0.25);
    arpGain.gain.setValueAtTime(0.11, t + 0.25);
    arpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
    arpOsc.connect(arpGain);
    arpGain.connect(offline.destination);
    arpOsc.start(t + 0.25);
    arpOsc.stop(t + 0.48);
  }

  const rendered = await offline.startRendering();
  const wavBlob = encodeAudioBufferToWav(rendered);
  const wavFile = new File([wavBlob], "epic-studio-demo-120bpm.wav", {
    type: "audio/wav",
  });
  const analysis = analyzeAudioBuffer(rendered);
  const audioUrl = URL.createObjectURL(wavBlob);

  return { wavBlob, wavFile, analysis, audioUrl };
}

export interface AudioCleanupOptions {
  highPassHz: number;
  vocalBoostDb: number;
  compression: number; // 0 - 1
  normalize: boolean;
}

export async function processAudioCleanup(
  file: File,
  options: AudioCleanupOptions
): Promise<{ wavBlob: Blob; url: string }> {
  const arrayBuffer = await file.arrayBuffer();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  const decodeCtx = new AudioCtx();
  const decoded = await decodeCtx.decodeAudioData(arrayBuffer.slice(0));
  await decodeCtx.close().catch(() => {});

  const offline = new OfflineAudioContext(
    decoded.numberOfChannels,
    decoded.length,
    decoded.sampleRate
  );

  const source = offline.createBufferSource();
  source.buffer = decoded;

  // High-pass filter for rumble removal
  const highPass = offline.createBiquadFilter();
  highPass.type = "highpass";
  highPass.frequency.value = options.highPassHz;

  // Vocal presence peaking EQ around 2.8 kHz
  const vocalEq = offline.createBiquadFilter();
  vocalEq.type = "peaking";
  vocalEq.frequency.value = 2800;
  vocalEq.Q.value = 1.2;
  vocalEq.gain.value = options.vocalBoostDb;

  // Dynamics compressor
  const compressor = offline.createDynamicsCompressor();
  compressor.threshold.value = -26 + (1 - options.compression) * 14;
  compressor.ratio.value = 2 + options.compression * 8;
  compressor.attack.value = 0.005;
  compressor.release.value = 0.18;

  source.connect(highPass);
  highPass.connect(vocalEq);
  vocalEq.connect(compressor);
  compressor.connect(offline.destination);

  source.start(0);
  const cleaned = await offline.startRendering();

  if (options.normalize) {
    let peak = 0.001;
    for (let c = 0; c < cleaned.numberOfChannels; c++) {
      const ch = cleaned.getChannelData(c);
      for (let i = 0; i < ch.length; i++) {
        const a = Math.abs(ch[i]);
        if (a > peak) peak = a;
      }
    }
    const gain = Math.min(2.5, 0.92 / peak);
    for (let c = 0; c < cleaned.numberOfChannels; c++) {
      const ch = cleaned.getChannelData(c);
      for (let i = 0; i < ch.length; i++) {
        ch[i] = Math.max(-1, Math.min(1, ch[i] * gain));
      }
    }
  }

  const wavBlob = encodeAudioBufferToWav(cleaned);
  const url = URL.createObjectURL(wavBlob);
  return { wavBlob, url };
}
