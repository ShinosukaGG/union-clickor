// script.js content from earlier
// ===== Brand constants =====
const CYAN = '#A8ECFD';

// ===== State =====
let current = 0;
const highKey = 'unionClickorHighScore';
let high = Number(localStorage.getItem(highKey) || 0);
const milestones = [
  { clicks: 1,   label: 'Testor'     },
  { clicks: 100, label: 'TGE'        },
  { clicks: 200, label: 'Roadmap'    },
  { clicks: 300, label: 'Tokenomics' },
  { clicks: 400, label: 'Checker'    },
  { clicks: 500, label: 'Mainnet'    },
];
const achieved = new Set();

// ===== DOM =====
const currentEl = document.getElementById('currentScore');
const highEl = document.getElementById('highScore');
const btn = document.getElementById('clickBtn');
const shareBtn = document.getElementById('shareBtn');
const fx = document.getElementById('fx');
const fill = document.getElementById('fill');
const ticksWrap = document.getElementById('ticks');
const toast = document.getElementById('toast');
const logo = document.getElementById('logo');
const rain = document.getElementById('rain');

highEl.textContent = high.toLocaleString();

// Build ticks
function buildTicks(){
  ticksWrap.innerHTML = '';
  milestones.forEach(m => {
    const row = document.createElement('div');
    row.className = 'tick';
    row.dataset.clicks = m.clicks;
    row.innerHTML = `<span class="dot"></span><span class="label">${m.label}</span>`;
    ticksWrap.appendChild(row);
  });
}
buildTicks();

// XP words
const WORDS = [
  "zkGM","zkBa5ed","Union Maxi","zkWizard","zkProofed",
  "Goblin Dev","zkGrail","zkMessiah","zkChad","zkTunnel",
  "zkBlink","zkBeyond","zkArcade","zkEnergy","zkGrinder",
  "zkDreamer","zkTestor","zkClique","zkRugged","zkAscend"
];
function spawnXP(){
  const rect = btn.getBoundingClientRect();
  const x = rect.left + rect.width/2 + (Math.random()*rect.width/2 - rect.width/4);
  const y = rect.top + rect.height/2 - 6 + (Math.random()*16-8);
  const el = document.createElement('span');
  el.className = 'xp';
  el.textContent = WORDS[(Math.random()*WORDS.length)|0];
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  fx.appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}

// Tube progress + milestone flash
function updateTube(){
  const max = milestones[milestones.length-1].clicks;
  const pct = Math.max(0, Math.min(1, current / max));
  fill.style.height = (pct*100).toFixed(2) + '%';

  milestones.forEach(m => {
    const tick = [...ticksWrap.children].find(n => +n.dataset.clicks === m.clicks);
    if (current >= m.clicks){
      if (!achieved.has(m.clicks)){
        achieved.add(m.clicks);
        tick.classList.add('hit');
        showToast(`Unlocked: ${m.label}`);
        flashTube();
      } else {
        tick.classList.add('hit');
      }
    }
  });
}
function showToast(text){
  toast.textContent = text;
  toast.classList.remove('show');
  void toast.offsetWidth; // restart anim
  toast.classList.add('show');
}
function flashTube(){
  fill.style.boxShadow = '0 0 40px rgba(168,236,253,0.8)';
  setTimeout(()=> fill.style.boxShadow = '0 0 22px rgba(168,236,253,0.45)', 260);
}

// Share intent (your copy refined)
function shareScore(){
  const url = 'https://union-clickor.vercel.app'; // swap if hosting elsewhere
  const text = [
    `I just clicked ${current.toLocaleString()} proofs on Union Clickor.\n`,
    `Union proves at the speed of a blink 😉\n`,
    `Click! Click! Prove!: ${url}`,
    `Let’s see if you can beat me :)\n`,
    `#zkgm`
  ].join('\n');
  const intent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
  const w = 560, h = 620;
  const y = window.top.outerHeight / 2 + window.top.screenY - ( h / 2);
  const x = window.top.outerWidth  / 2 + window.top.screenX - ( w / 2);
  window.open(intent, 'tweet', `width=${w},height=${h},left=${x},top=${y},noopener`);
}
shareBtn.addEventListener('click', shareScore);

// Click handling + easter eggs
let lastClickAt = 0;
let konami = { seq: [], active:false, until:0 };

function onClick(){
  const now = performance.now();

  // Konami multiplier
  const multiplier = (konami.active && now < konami.until) ? 10 : 1;

  current += multiplier;
  currentEl.textContent = current.toLocaleString();

  if (current > high){
    high = current;
    highEl.textContent = high.toLocaleString();
    localStorage.setItem(highKey, String(high));
  }

  // Perfect 200ms timing (±20ms)
  const delta = now - lastClickAt;
  if (lastClickAt && Math.abs(delta - 200) <= 20){
    showToast('Perfect Proof!');
    const orig = btn.style.boxShadow;
    btn.style.boxShadow = 'inset 0 8px 18px rgba(255,255,255,0.08), inset 0 -10px 24px rgba(0,0,0,0.7), 0 0 0 4px rgba(168,236,253,0.28)';
    setTimeout(()=> btn.style.boxShadow = orig, 220);
  }
  lastClickAt = now;

  // 1000 celebration
  if (current === 1000){
    showToast('zkEndgame Unlocked');
    btn.classList.add('rainbow');
    setTimeout(()=> btn.classList.remove('rainbow'), 5000);
  }

  spawnXP();
  updateTube();
}
btn.addEventListener('click', onClick);

// Keyboard support
window.addEventListener('keydown', (e)=>{
  if (e.key === ' ' || e.key === 'Enter'){
    e.preventDefault(); onClick();
  } else if (e.key.toLowerCase() === 's'){
    shareScore();
  }
  // Konami
  const map = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  konami.seq.push(e.key);
  if (konami.seq.length > map.length) konami.seq.shift();
  if (map.every((k,i)=> konami.seq[i]?.toLowerCase() === k.toLowerCase())){
    konami.active = true; konami.until = performance.now() + 10000;
    showToast('zkGod Mode: x10 for 10s');
    konami.seq = [];
  }
});

// Logo rain easter egg
let logoClicks = 0, logoTimer = null;
logo.addEventListener('click', ()=>{
  logoClicks++;
  clearTimeout(logoTimer);
  logoTimer = setTimeout(()=> logoClicks = 0, 1500);
  if (logoClicks >= 5){
    logoClicks = 0; makeItRain();
  }
});
function makeItRain(){
  const N = 64;
  for (let i=0;i<N;i++){
    const d = document.createElement('div');
    d.className = 'drop';
    d.textContent = 'zkba5ed';
    d.style.left = Math.random()*100 + '%';
    const dur = 1800 + Math.random()*1400;
    d.style.animationDuration = dur + 'ms';
    rain.appendChild(d);
    setTimeout(()=> d.remove(), dur + 100);
  }
}

// Cosmic energy canvas
const canvas = document.getElementById('cosmic');
const ctx = canvas.getContext('2d');
let DPR = Math.min(window.devicePixelRatio || 1, 2);
let particles = [];
let center = { x: 0, y: 0 };
let raf;

function resizeCanvas(){
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.floor(rect.width * DPR);
  canvas.height = Math.floor(rect.height * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  updateCenter();
}
function updateCenter(){
  const r = btn.getBoundingClientRect();
  const c = canvas.getBoundingClientRect();
  center.x = (r.left + r.width/2) - c.left;
  center.y = (r.top  + r.height/2) - c.top;
}
function initParticles(){
  particles = [];
  const COUNT = 180;
  for (let i=0;i<COUNT;i++){
    particles.push({
      angle: Math.random()*Math.PI*2,
      radius: 80 + Math.random()*160,
      speed: 0.002 + Math.random()*0.003,
      size: 1 + Math.random()*2,
      twinkle: Math.random()*Math.PI*2
    });
  }
}
function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const grad = ctx.createRadialGradient(center.x, center.y, 10, center.x, center.y, 340);
  grad.addColorStop(0, 'rgba(168,236,253,0.08)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.rect(0,0,canvas.width,canvas.height); ctx.fill();

  for (const p of particles){
    p.angle += p.speed;
    const x = center.x + Math.cos(p.angle)*p.radius;
    const y = center.y + Math.sin(p.angle)*p.radius*0.55;
    const tw = (Math.sin(p.twinkle += 0.05)+1)/2;
    ctx.beginPath();
    ctx.arc(x, y, p.size*(0.6+tw*0.8), 0, Math.PI*2);
    ctx.fillStyle = `rgba(168,236,253,${0.25 + tw*0.55})`;
    ctx.shadowColor = CYAN;
    ctx.shadowBlur = 10 + tw*16;
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  raf = requestAnimationFrame(draw);
}

// Init
const ro = new ResizeObserver(()=> { resizeCanvas(); updateCenter(); });
ro.observe(document.body);
window.addEventListener('scroll', updateCenter, { passive:true });
window.addEventListener('resize', ()=> { DPR = Math.min(window.devicePixelRatio || 1, 2); resizeCanvas(); updateCenter(); });

resizeCanvas(); initParticles(); draw();
setTimeout(updateCenter, 300);

updateTube();

// Keyboard focus outline for accessibility
(function(){
  let usingMouse = false;
  window.addEventListener('mousedown', ()=> usingMouse = true);
  window.addEventListener('keydown', ()=> usingMouse = false);
  document.body.addEventListener('focusin', (e)=>{
    if (!usingMouse) e.target.style.outline = `2px solid ${CYAN}`;
  });
  document.body.addEventListener('focusout', (e)=> e.target.style.outline = 'none');
})();
