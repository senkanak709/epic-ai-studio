export function getMobileStandaloneHtml(): string {
  return String.raw`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
<meta name="theme-color" content="#05060D" />
<title>EPIC AI STUDIO — Offline Mobile Edition</title>
<style>
  :root {
    --bg: #05060D;
    --card: #0F1633;
    --card2: #080D22;
    --violet: #8B5CF6;
    --blue: #3B82F6;
    --cyan: #22D3EE;
    --pink: #EC4899;
    --emerald: #10B981;
    --text: #F4F7FF;
    --muted: #A5B4D4;
    --border: rgba(139,92,246,0.32);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background:
      radial-gradient(ellipse 80% 50% at 15% 0%, rgba(139,92,246,0.32), transparent 60%),
      radial-gradient(ellipse 70% 45% at 90% 10%, rgba(59,130,246,0.28), transparent 60%),
      linear-gradient(180deg, #05060D 0%, #090E21 100%);
    color: var(--text);
    min-height: 100vh;
    padding-bottom: 84px;
  }
  header {
    position: sticky; top: 0; z-index: 40;
    background: rgba(6,9,22,0.9);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--border);
    padding: 12px 16px;
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
  }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 16px; letter-spacing: -0.02em; }
  .brand-badge {
    font-size: 10px; font-weight: 700; padding: 4px 9px; border-radius: 999px;
    background: rgba(16,185,129,0.16); border: 1px solid rgba(16,185,129,0.45); color: #6EE7B7;
  }
  .grad {
    background: linear-gradient(90deg,#C084FC,#38BDF8,#F472B6);
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }
  main { max-width: 920px; margin: 0 auto; padding: 16px; display: flex; flex-direction: column; gap: 16px; }
  .card {
    background: linear-gradient(145deg, rgba(19,27,61,0.82), rgba(10,15,36,0.9));
    border: 1px solid var(--border);
    border-radius: 18px; padding: 16px;
    box-shadow: 0 16px 40px rgba(0,0,0,0.45);
    display: flex; flex-direction: column; gap: 12px;
  }
  .tabs { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; }
  .tab {
    flex: 0 0 auto; padding: 10px 14px; border-radius: 12px; font-size: 13px; font-weight: 700;
    border: 1px solid rgba(255,255,255,0.12); background: var(--card2); color: var(--muted); cursor: pointer;
  }
  .tab.active {
    background: linear-gradient(120deg,#7C3AED,#3B82F6,#06B6D4);
    color: #fff; border-color: transparent;
    box-shadow: 0 6px 20px rgba(124,58,237,0.4);
  }
  h2 { font-size: 18px; font-weight: 800; }
  p.sub { font-size: 12px; color: var(--muted); line-height: 1.5; }
  label.fld { font-size: 12px; color: var(--muted); display: flex; flex-direction: column; gap: 5px; }
  input[type="text"], input[type="number"], textarea, select {
    width: 100%; padding: 10px 12px; border-radius: 12px;
    background: #060916; border: 1px solid rgba(139,92,246,0.35);
    color: var(--text); font-size: 13px; outline: none;
  }
  input[type="range"] { width: 100%; accent-color: #22D3EE; }
  .row { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; }
  .btn {
    padding: 11px 16px; border-radius: 12px; font-size: 13px; font-weight: 700;
    border: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  }
  .btn-primary {
    background: linear-gradient(120deg,#7C3AED,#3B82F6,#06B6D4); color: #fff;
    box-shadow: 0 8px 24px rgba(124,58,237,0.38);
  }
  .btn-sec {
    background: rgba(19,27,61,0.85); color: #E2E8FF; border: 1px solid rgba(139,92,246,0.4);
  }
  .btn-ok { background: rgba(16,185,129,0.2); border: 1px solid rgba(16,185,129,0.45); color: #A7F3D0; }
  canvas {
    width: 100%; max-height: 360px; object-fit: contain; border-radius: 14px;
    background: #04060D; border: 1px solid rgba(34,211,238,0.32);
  }
  .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .metric { background: #060916; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 10px; }
  .metric small { display: block; font-size: 10px; color: var(--muted); }
  .metric strong { font-size: 16px; color: var(--cyan); font-family: monospace; }
  .toast {
    padding: 10px 14px; border-radius: 12px; font-size: 12px; font-weight: 600;
    background: rgba(16,185,129,0.16); border: 1px solid rgba(16,185,129,0.4); color: #A7F3D0; display: none;
  }
  .toast.show { display: block; }
  .panel { display: none; flex-direction: column; gap: 14px; }
  .panel.active { display: flex; }
  .prompter-box {
    height: 240px; overflow-y: auto; padding: 24px 16px; border-radius: 14px;
    background: #04060D; border: 1px solid rgba(34,211,238,0.4);
    font-size: 24px; font-weight: 700; line-height: 1.5; white-space: pre-wrap;
  }
  .notice {
    font-size: 11px; color: #FDE68A; background: rgba(245,158,11,0.12);
    border: 1px solid rgba(245,158,11,0.35); border-radius: 12px; padding: 10px 12px; line-height: 1.5;
  }
</style>
</head>
<body>
<header>
  <div class="brand">
    <svg width="30" height="30" viewBox="0 0 48 48" fill="none">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="48" y2="48">
          <stop offset="0%" stop-color="#C084FC"/><stop offset="50%" stop-color="#3B82F6"/><stop offset="100%" stop-color="#22D3EE"/>
        </linearGradient>
      </defs>
      <path d="M24 4L41.32 14V34L24 44L6.68 34V14L24 4Z" stroke="url(#g1)" stroke-width="3" fill="#0B112B"/>
      <path d="M18.5 15.5L33.5 24L18.5 32.5V15.5Z" fill="url(#g1)"/>
    </svg>
    <span>EPIC <span class="grad">AI STUDIO</span></span>
  </div>
  <span class="brand-badge">OFFLINE • FREE • NO LOGIN</span>
</header>

<main>
  <div class="tabs">
    <button class="tab active" onclick="showTab('music', this)">🎵 Music Video</button>
    <button class="tab" onclick="showTab('photo', this)">🖼️ Photo &amp; Poster</button>
    <button class="tab" onclick="showTab('voice', this)">🎙️ Voice &amp; SRT</button>
    <button class="tab" onclick="showTab('prompter', this)">📜 Teleprompter</button>
    <button class="tab" onclick="showTab('collage', this)">🧩 Collage</button>
  </div>

  <div id="toast" class="toast"></div>

  <!-- 1. MUSIC TO VIDEO -->
  <section id="panel-music" class="panel active">
    <div class="card">
      <h2>Music to Video (Offline Beat-Sync Studio)</h2>
      <p class="sub">MP3 / WAV upload karein ya Demo Track chalayein. BPM, mood, waveform &amp; synced lyrics video seedha phone mein export karein — bina internet, bina 403 error!</p>
      <div class="row">
        <label class="fld">Upload Song (MP3/WAV)
          <input type="file" id="musicInput" accept="audio/*" />
        </label>
        <label class="fld">Visual Style
          <select id="musicStyle">
            <option>Fantasy</option><option>Cinematic</option><option>Romantic</option>
            <option>Devotional</option><option>Cartoon</option><option>Realistic</option><option>3D</option>
          </select>
        </label>
      </div>
      <div class="row">
        <button class="btn btn-sec" onclick="loadDemoBeat()">⚡ Load 120 BPM Demo Track</button>
        <button class="btn btn-primary" onclick="exportMusicVideo()">🎬 Export Synced Video (.WebM)</button>
      </div>
      <div class="metrics">
        <div class="metric"><small>BPM</small><strong id="mBpm">120</strong></div>
        <div class="metric"><small>MOOD</small><strong id="mMood">Fantasy</strong></div>
        <div class="metric"><small>DURATION</small><strong id="mDur">12s</strong></div>
      </div>
      <audio id="musicPlayer" controls style="width:100%;"></audio>
      <canvas id="musicCanvas" width="720" height="405"></canvas>
      <label class="fld">Lyrics (1 line per scene — auto synced!)
        <textarea id="musicLyrics" rows="4">Beneath the violet skyline, the city starts to glow
Every heartbeat echoes through rivers made of light
We chase the midnight horizon until the stars collide
Turn the rhythm into cinema, shining through the night</textarea>
      </label>
      <button class="btn btn-ok" onclick="downloadSrtFromLines('musicLyrics', 3, 'epic-lyrics.srt')">⬇️ Download Lyrics Subtitles (.SRT)</button>
    </div>
  </section>

  <!-- 2. PHOTO / POSTER / THUMBNAIL / BG REMOVER -->
  <section id="panel-photo" class="panel">
    <div class="card">
      <h2>Photo Studio, Poster, Thumbnail &amp; BG Remover</h2>
      <p class="sub">Apni photo upload karein, text &amp; color glow adjust karein aur seedha HD PNG phone gallery mein save karein.</p>
      <div class="row">
        <label class="fld">Upload Photo
          <input type="file" id="photoInput" accept="image/*" />
        </label>
        <label class="fld">Format
          <select id="photoRatio" onchange="drawPhoto()">
            <option value="16:9">16:9 YouTube Thumbnail</option>
            <option value="9:16">9:16 Poster / Reel Cover</option>
            <option value="1:1">1:1 Instagram / Product Ad</option>
          </select>
        </label>
      </div>
      <canvas id="photoCanvas" width="960" height="540"></canvas>
      <div class="row">
        <label class="fld">Headline Text<input type="text" id="pTitle" value="CREATE EPIC AI VIDEOS" oninput="drawPhoto()" /></label>
        <label class="fld">Subtitle<input type="text" id="pSub" value="FREE • NO LOGIN • OFFLINE READY" oninput="drawPhoto()" /></label>
      </div>
      <div class="row">
        <label class="fld">Brightness <span id="bVal">105%</span><input type="range" id="pBright" min="50" max="160" value="105" oninput="drawPhoto()" /></label>
        <label class="fld">Contrast <span id="cVal">115%</span><input type="range" id="pContrast" min="60" max="180" value="115" oninput="drawPhoto()" /></label>
        <label class="fld">Saturation <span id="sVal">120%</span><input type="range" id="pSat" min="0" max="200" value="120" oninput="drawPhoto()" /></label>
        <label class="fld">BG Remove Strength <span id="bgVal">0</span><input type="range" id="pBgCut" min="0" max="110" value="0" oninput="drawPhoto()" /></label>
      </div>
      <div class="row">
        <button class="btn btn-primary" onclick="downloadCanvas('photoCanvas', 'epic-ai-poster.png')">⬇️ Download HD PNG</button>
        <button class="btn btn-sec" onclick="resetPhoto()">↺ Reset</button>
      </div>
    </div>
  </section>

  <!-- 3. VOICE & SUBTITLES -->
  <section id="panel-voice" class="panel">
    <div class="card">
      <h2>Hindi / English / Odia Voiceover &amp; Subtitles</h2>
      <p class="sub">Phone ke built-in Speech Engine se free voice preview sunein aur timed .SRT subtitles export karein.</p>
      <div class="row">
        <label class="fld">Language
          <select id="vLang" onchange="setSampleScript()">
            <option value="hi-IN">Hindi (हिन्दी)</option>
            <option value="en-US">English</option>
            <option value="or-IN">Odia (ଓଡ଼ିଆ)</option>
          </select>
        </label>
        <label class="fld">Voice Style
          <select id="vGender"><option value="female">Female Voice</option><option value="male">Male Voice</option></select>
        </label>
      </div>
      <label class="fld">Script
        <textarea id="vText" rows="5">नमस्ते दोस्तों! एपिक एआई स्टूडियो में आपका स्वागत है। बिना किसी लॉगिन के अपनी शानदार वीडियो और फोटो बनाएं।</textarea>
      </label>
      <div class="row">
        <button class="btn btn-primary" onclick="speakPreview()">▶️ Play Voice Preview</button>
        <button class="btn btn-ok" onclick="downloadSrtFromLines('vText', 3, 'epic-voiceover.srt')">⬇️ Download .SRT Subtitles</button>
      </div>
    </div>
  </section>

  <!-- 4. TELEPROMPTER -->
  <section id="panel-prompter" class="panel">
    <div class="card">
      <h2>Creator Teleprompter</h2>
      <div id="prompterBox" class="prompter-box">Welcome creators! EPIC AI STUDIO ab aapke phone mein bina internet aur bina 403 error ke direct chal raha hai.

Apni script niche edit karein, Play dabakar scrolling start karein, aur apni Reels aasaani se record karein!</div>
      <div class="row">
        <label class="fld">Scroll Speed<input type="range" id="prSpeed" min="15" max="100" value="40" /></label>
        <label class="fld">Font Size<input type="range" id="prSize" min="16" max="44" value="24" oninput="document.getElementById('prompterBox').style.fontSize=this.value+'px'" /></label>
      </div>
      <div class="row">
        <button class="btn btn-primary" id="prBtn" onclick="togglePrompter()">▶️ Start Scroll</button>
        <button class="btn btn-sec" onclick="document.getElementById('prompterBox').scrollTop=0">↺ Top</button>
        <button class="btn btn-sec" onclick="toggleMirror()">↔️ Mirror</button>
      </div>
      <label class="fld">Edit Script
        <textarea rows="4" oninput="document.getElementById('prompterBox').innerText=this.value">Welcome creators! EPIC AI STUDIO ab aapke phone mein bina internet aur bina 403 error ke direct chal raha hai.

Apni script niche edit karein, Play dabakar scrolling start karein, aur apni Reels aasaani se record karein!</textarea>
      </label>
    </div>
  </section>

  <!-- 5. COLLAGE MAKER -->
  <section id="panel-collage" class="panel">
    <div class="card">
      <h2>Neon Collage Maker</h2>
      <p class="sub">2 se 4 photos select karein aur neon-framed square collage PNG download karein.</p>
      <label class="fld">Select up to 4 Photos
        <input type="file" id="collageInput" accept="image/*" multiple />
      </label>
      <canvas id="collageCanvas" width="800" height="800"></canvas>
      <button class="btn btn-primary" onclick="downloadCanvas('collageCanvas', 'epic-collage.png')">⬇️ Download Collage PNG</button>
    </div>
  </section>

  <div class="notice">
    <strong>Offline Safe Notice:</strong> Ye file aapke phone/laptop mein 100% offline chalti hai (koi login, server, ya 403 error nahi). Browser data clear karne par local edits hat sakte hain — apni videos, PNG posters aur .SRT files seedha download kar lein!
  </div>
</main>

<script>
function notify(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3500);
}

function showTab(name, btn) {
  document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.getElementById("panel-" + name).classList.add("active");
  btn.classList.add("active");
  if (name === "photo") drawPhoto();
  if (name === "collage") drawCollage();
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function downloadCanvas(id, name) {
  document.getElementById(id).toBlob(b => {
    if (b) { downloadBlob(b, name); notify("Downloaded " + name); }
  }, "image/png");
}

function fmtSrt(s) {
  const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), sec = Math.floor(s%60);
  return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0")+",000";
}

function downloadSrtFromLines(inputId, secPerLine, name) {
  const text = document.getElementById(inputId).value.trim();
  const lines = text.includes("\n") ? text.split("\n").map(l=>l.trim()).filter(Boolean) : text.match(/.{1,42}(\s|$)/g) || [text];
  const srt = lines.map((ln,i) => (i+1)+"\n"+fmtSrt(i*secPerLine)+" --> "+fmtSrt((i+1)*secPerLine)+"\n"+ln.trim()+"\n").join("\n");
  downloadBlob(new Blob([srt], {type:"text/plain"}), name);
  notify("Downloaded " + name);
}

// === MUSIC TO VIDEO ENGINE ===
let musicDur = 12;
const mCanvas = document.getElementById("musicCanvas");
const mCtx = mCanvas.getContext("2d");
const mPlayer = document.getElementById("musicPlayer");

function encodeWav(buffer) {
  const ch = 1, sr = buffer.sampleRate, len = buffer.length;
  const ab = new ArrayBuffer(44 + len * 2), v = new DataView(ab);
  const ws = (o, s) => { for (let i=0;i<s.length;i++) v.setUint8(o+i, s.charCodeAt(i)); };
  ws(0,"RIFF"); v.setUint32(4,36+len*2,true); ws(8,"WAVE"); ws(12,"fmt ");
  v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,ch,true);
  v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true);
  v.setUint16(34,16,true); ws(36,"data"); v.setUint32(40,len*2,true);
  const data = buffer.getChannelData(0);
  for (let i=0;i<len;i++) v.setInt16(44+i*2, Math.max(-1,Math.min(1,data[i]))*0x7fff, true);
  return new Blob([ab], {type:"audio/wav"});
}

async function loadDemoBeat() {
  try {
    const sr = 22050, dur = 12;
    const off = new OfflineAudioContext(1, sr*dur, sr);
    for (let b=0; b<24; b++) {
      const t = b*0.5;
      const o = off.createOscillator(), g = off.createGain();
      o.type="sine"; o.frequency.setValueAtTime(140,t); o.frequency.exponentialRampToValueAtTime(42,t+0.15);
      g.gain.setValueAtTime(0.6,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.25);
      o.connect(g); g.connect(off.destination); o.start(t); o.stop(t+0.28);
      const a = off.createOscillator(), ag = off.createGain();
      a.type="triangle"; a.frequency.setValueAtTime([330,392,440,523][b%4],t+0.25);
      ag.gain.setValueAtTime(0.18,t+0.25); ag.gain.exponentialRampToValueAtTime(0.001,t+0.46);
      a.connect(ag); ag.connect(off.destination); a.start(t+0.25); a.stop(t+0.48);
    }
    const buf = await off.startRendering();
    mPlayer.src = URL.createObjectURL(encodeWav(buf));
    musicDur = dur;
    document.getElementById("mBpm").textContent = "120";
    document.getElementById("mMood").textContent = "Energetic";
    document.getElementById("mDur").textContent = dur + "s";
    notify("120 BPM Demo Track loaded! Press Play.");
  } catch (e) { notify("Audio preview not supported here."); }
}

document.getElementById("musicInput").addEventListener("change", (e) => {
  const f = e.target.files[0]; if (!f) return;
  mPlayer.src = URL.createObjectURL(f);
  mPlayer.onloadedmetadata = () => {
    musicDur = Math.max(4, Math.round(mPlayer.duration || 12));
    document.getElementById("mDur").textContent = musicDur + "s";
  };
  document.getElementById("mMood").textContent = document.getElementById("musicStyle").value;
  notify("Loaded: " + f.name);
});

function renderMusicLoop(now) {
  const t = !mPlayer.paused ? mPlayer.currentTime : (now / 1000) % musicDur;
  const w = mCanvas.width, h = mCanvas.height;
  const style = document.getElementById("musicStyle").value;
  const pulse = Math.abs(Math.sin(t * Math.PI * 2));
  const bg = mCtx.createLinearGradient(0,0,w,h);
  bg.addColorStop(0, style==="Romantic" ? "#1E0922" : style==="Devotional" ? "#1D0E06" : "#050714");
  bg.addColorStop(0.5, style==="Romantic" ? "#45103B" : style==="Devotional" ? "#431D08" : "#111A42");
  bg.addColorStop(1, "#1D0B38");
  mCtx.fillStyle = bg; mCtx.fillRect(0,0,w,h);

  const cx = w/2, cy = h*0.42, r = 68 + pulse*18;
  for (let i=0;i<36;i++) {
    const a = (i/36)*Math.PI*2 + t*0.4;
    const len = 14 + Math.abs(Math.sin(t*4+i*0.5))*38;
    mCtx.strokeStyle = i%2===0 ? "#22D3EE" : "#A855F7";
    mCtx.lineWidth = 4; mCtx.lineCap = "round";
    mCtx.beginPath(); mCtx.moveTo(cx+Math.cos(a)*r, cy+Math.sin(a)*r);
    mCtx.lineTo(cx+Math.cos(a)*(r+len), cy+Math.sin(a)*(r+len)); mCtx.stroke();
  }
  const lines = document.getElementById("musicLyrics").value.split("\n").filter(l=>l.trim());
  const idx = Math.floor((t / Math.max(1,musicDur)) * lines.length) % Math.max(1,lines.length);
  const line = lines[idx] || "EPIC AI STUDIO";
  mCtx.fillStyle = "rgba(5,8,20,0.68)"; mCtx.fillRect(28, h*0.72, w-56, 68);
  mCtx.fillStyle = "#fff"; mCtx.font = "700 22px sans-serif"; mCtx.textAlign = "center";
  mCtx.fillText(line.slice(0,58), w/2, h*0.72 + 42);
  mCtx.textAlign = "left";
  mCtx.fillStyle = "#22D3EE"; mCtx.font = "700 13px monospace";
  mCtx.fillText("EPIC AI STUDIO • " + style.toUpperCase(), 20, 28);
  requestAnimationFrame(renderMusicLoop);
}
requestAnimationFrame(renderMusicLoop);

function exportMusicVideo() {
  if (typeof MediaRecorder === "undefined") { notify("Video recording not supported in this browser."); return; }
  const stream = mCanvas.captureStream(25);
  const rec = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported("video/webm") ? "video/webm" : "" });
  const chunks = [];
  rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  rec.start();
  if (mPlayer.src) { mPlayer.currentTime = 0; mPlayer.play().catch(()=>{}); }
  notify("Recording 6-second synced video...");
  setTimeout(() => {
    rec.stop();
    if (!mPlayer.paused) mPlayer.pause();
  }, 6000);
  rec.onstop = () => {
    downloadBlob(new Blob(chunks, {type:"video/webm"}), "epic-music-video.webm");
    notify("Music Video downloaded (.webm)!");
  };
}

// === PHOTO STUDIO ===
let userPhoto = null;
document.getElementById("photoInput").addEventListener("change", (e) => {
  const f = e.target.files[0]; if (!f) return;
  const img = new Image();
  img.onload = () => { userPhoto = img; drawPhoto(); };
  img.src = URL.createObjectURL(f);
});

function drawPhoto() {
  const c = document.getElementById("photoCanvas"), ctx = c.getContext("2d");
  const ratio = document.getElementById("photoRatio").value;
  c.width = ratio==="9:16" ? 540 : ratio==="1:1" ? 720 : 960;
  c.height = ratio==="9:16" ? 960 : ratio==="1:1" ? 720 : 540;
  const br = document.getElementById("pBright").value;
  const ct = document.getElementById("pContrast").value;
  const st = document.getElementById("pSat").value;
  const bgCut = Number(document.getElementById("pBgCut").value);
  document.getElementById("bVal").textContent = br+"%";
  document.getElementById("cVal").textContent = ct+"%";
  document.getElementById("sVal").textContent = st+"%";
  document.getElementById("bgVal").textContent = bgCut;

  ctx.clearRect(0,0,c.width,c.height);
  if (bgCut === 0) {
    const g = ctx.createLinearGradient(0,0,c.width,c.height);
    g.addColorStop(0,"#0C0A24"); g.addColorStop(0.5,"#3B1C75"); g.addColorStop(1,"#083C5C");
    ctx.fillStyle = g; ctx.fillRect(0,0,c.width,c.height);
  }
  if (userPhoto) {
    const off = document.createElement("canvas"); off.width = c.width; off.height = c.height;
    const ox = off.getContext("2d");
    ox.filter = "brightness("+br+"%) contrast("+ct+"%) saturate("+st+"%)";
    const ir = userPhoto.width/userPhoto.height, cr = c.width/c.height;
    let dw=c.width, dh=c.height;
    if (ir > cr) { dw = c.height * ir; } else { dh = c.width / ir; }
    ox.drawImage(userPhoto, (c.width-dw)/2, (c.height-dh)/2, dw, dh);
    if (bgCut > 0) {
      const id = ox.getImageData(0,0,c.width,c.height), d = id.data;
      const r0=d[0], g0=d[1], b0=d[2], thr = bgCut * 2.1;
      for (let i=0;i<d.length;i+=4) {
        if (Math.hypot(d[i]-r0, d[i+1]-g0, d[i+2]-b0) < thr) d[i+3] = 0;
      }
      ox.putImageData(id,0,0);
    }
    ctx.drawImage(off,0,0);
  }
  const sc = ctx.createLinearGradient(0,c.height*0.48,0,c.height);
  sc.addColorStop(0,"transparent"); sc.addColorStop(1,"rgba(5,6,14,0.92)");
  ctx.fillStyle = sc; ctx.fillRect(0,c.height*0.48,c.width,c.height*0.52);

  ctx.fillStyle = "#22D3EE"; ctx.fillRect(36, 36, 120, 6);
  ctx.fillStyle = "#FFFFFF"; ctx.font = "800 44px sans-serif";
  ctx.fillText((document.getElementById("pTitle").value||"").toUpperCase(), 36, c.height - 96, c.width - 72);
  ctx.fillStyle = "#CBD5F5"; ctx.font = "600 20px sans-serif";
  ctx.fillText(document.getElementById("pSub").value||"", 36, c.height - 54, c.width - 72);
}
function resetPhoto() {
  document.getElementById("pBright").value=105; document.getElementById("pContrast").value=115;
  document.getElementById("pSat").value=120; document.getElementById("pBgCut").value=0; drawPhoto();
}
drawPhoto();

// === VOICE ===
function setSampleScript() {
  const l = document.getElementById("vLang").value;
  document.getElementById("vText").value = l==="hi-IN"
    ? "नमस्ते दोस्तों! एपिक एआई स्टूडियो में आपका स्वागत है। बिना किसी लॉगिन के शानदार वीडियो बनाएं।"
    : l==="or-IN"
      ? "ନମସ୍କାର! ଏପିକ୍ ଏଆଇ ଷ୍ଟୁଡିଓକୁ ସ୍ୱାଗତ। ଆପଣଙ୍କର ଭିଡିଓ ଏବଂ ଭଏସଓଭର ତିଆରି କରନ୍ତୁ।"
      : "Welcome to EPIC AI STUDIO! Create stunning AI videos, posters, and voiceovers completely free.";
}
function speakPreview() {
  if (!("speechSynthesis" in window)) { notify("Speech preview unavailable."); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(document.getElementById("vText").value);
  u.lang = document.getElementById("vLang").value;
  u.pitch = document.getElementById("vGender").value === "female" ? 1.1 : 0.88;
  window.speechSynthesis.speak(u);
  notify("Playing Voice Preview...");
}

// === TELEPROMPTER ===
let prRun = false, prTimer = null, prMirror = false;
function togglePrompter() {
  prRun = !prRun;
  document.getElementById("prBtn").textContent = prRun ? "⏸️ Pause" : "▶️ Start Scroll";
  if (prRun) {
    prTimer = setInterval(() => {
      const b = document.getElementById("prompterBox");
      b.scrollTop += Number(document.getElementById("prSpeed").value) / 20;
    }, 33);
  } else { clearInterval(prTimer); }
}
function toggleMirror() {
  prMirror = !prMirror;
  document.getElementById("prompterBox").style.transform = prMirror ? "scaleX(-1)" : "none";
}

// === COLLAGE ===
let collageImgs = [];
document.getElementById("collageInput").addEventListener("change", (e) => {
  collageImgs = [];
  const files = Array.from(e.target.files).slice(0,4);
  files.forEach(f => {
    const img = new Image();
    img.onload = () => { collageImgs.push(img); drawCollage(); };
    img.src = URL.createObjectURL(f);
  });
});
function drawCollage() {
  const c = document.getElementById("collageCanvas"), ctx = c.getContext("2d");
  ctx.fillStyle="#05060D"; ctx.fillRect(0,0,800,800);
  const gap=16, sz=(800-gap*3)/2;
  const slots=[{x:gap,y:gap},{x:gap*2+sz,y:gap},{x:gap,y:gap*2+sz},{x:gap*2+sz,y:gap*2+sz}];
  slots.forEach((s,i)=>{
    ctx.fillStyle="#0F1633"; ctx.fillRect(s.x,s.y,sz,sz);
    const img = collageImgs[i];
    if (img) {
      const r=img.width/img.height; let dw=sz, dh=sz;
      if (r>1) dw=sz*r; else dh=sz/r;
      ctx.save(); ctx.beginPath(); ctx.rect(s.x,s.y,sz,sz); ctx.clip();
      ctx.drawImage(img, s.x+(sz-dw)/2, s.y+(sz-dh)/2, dw, dh);
      ctx.restore();
    }
    ctx.strokeStyle = i%2===0 ? "#8B5CF6" : "#22D3EE"; ctx.lineWidth = 4;
    ctx.strokeRect(s.x,s.y,sz,sz);
  });
}
drawCollage();
</script>
</body>
</html>`;
}
