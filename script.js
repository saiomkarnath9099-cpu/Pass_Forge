/* ========================================================================== */
/* CONSTANTS & UTILS */
/* ========================================================================== */
const leaked = ["password", "123", "admin", "qwerty", "letmein", "123456", "12345678", "111111"];
const ALL_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";

const WORDS = ["Cyber", "Neon", "Ghost", "Shell", "Matrix", "Tiger", "Runner", "Night", "Blade", "Hacker", "System", "Data", "Byte", "Core", "Flux", "Pulse", "Quantum", "Nexus", "Void", "Shadow", "Zero", "Echo", "Grid", "Glitch", "Protocol", "Synth", "Wave", "Cipher", "Stealth", "Proxy", "Breach", "Uplink", "Neural", "Punk", "Vortex", "Orbital", "Vector", "Plasma"];

/* ========================================================================== */
/* NAVIGATION & REVEALS */
/* ========================================================================== */
function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
  
  const targetPage = document.getElementById(id);
  if(targetPage) targetPage.classList.add("active");
  
  const activeLink = Array.from(document.querySelectorAll(".nav-link")).find(l => l.textContent.toLowerCase() === id.toLowerCase());
  if(activeLink) activeLink.classList.add("active");

  if(id === 'about') {
    triggerAboutAnimations();
  }
}

function triggerAboutAnimations() {
  const cards = document.querySelectorAll('.about-card');
  cards.forEach(card => card.classList.remove('visible'));
  
  setTimeout(() => {
    cards.forEach((card, index) => {
      setTimeout(() => {
        card.classList.add('visible');
      }, index * 150);
    });
  }, 100);
}

document.addEventListener('DOMContentLoaded', () => {
  triggerAboutAnimations();
  initBackground();
  initTilt();
  renderCharPool();
  initGenerator();
});

/* ========================================================================== */
/* 3D TILT EFFECT */
/* ========================================================================== */
function initTilt() {
  const cards = document.querySelectorAll('.tilt-card');
  
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      const rotateX = ((y - centerY) / centerY) * -10;
      const rotateY = ((x - centerX) / centerX) * 10;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    });
  });
}

/* ========================================================================== */
/* SECURITY & ENTROPY UTILS */
/* ========================================================================== */
function calculateEntropy(pwd) {
  if (!pwd) return 0;
  let poolSize = 0;
  if (/[a-z]/.test(pwd)) poolSize += 26;
  if (/[A-Z]/.test(pwd)) poolSize += 26;
  if (/\d/.test(pwd)) poolSize += 10;
  if (/[^A-Za-z0-9]/.test(pwd)) poolSize += 32;

  if (poolSize === 0) return 0;
  return pwd.length * Math.log2(poolSize);
}

function formatCrackTime(entropy) {
  if (entropy === 0) return "--";
  const guessesPerSecond = 1e10; // 10 billion per sec assumption
  const totalGuesses = Math.pow(2, entropy);
  const seconds = totalGuesses / guessesPerSecond;

  if (seconds < 1) return "Instant";
  if (seconds < 60) return `${Math.round(seconds)} Seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} Minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} Hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} Days`;
  let years = seconds / 31536000;
  
  if (years < 1000) return `${Math.round(years)} Years`;
  if (years < 1_000_000) return `${Math.round(years / 1000)} Thousand Yrs`;
  if (years < 1_000_000_000) return `${Math.round(years / 1_000_000)} Million Yrs`;
  if (years < 1_000_000_000_000) return `${Math.round(years / 1_000_000_000)} Billion Yrs`;
  if (years < 1_000_000_000_000_000) return `${Math.round(years / 1_000_000_000_000)} Trillion Yrs`;
  return '> 1 Quadrillion Yrs';
}

function getStrengthLabel(entropy) {
  if (entropy < 40) return { label: "WEAK", color: "var(--neon-red)" };
  if (entropy < 60) return { label: "MEDIUM", color: "var(--neon-orange)" };
  if (entropy < 80) return { label: "STRONG", color: "var(--neon-green)" };
  return { label: "VERY STRONG", color: "var(--neon-blue)" };
}

/* ========================================================================== */
/* PASSWORD ANALYZER */
/* ========================================================================== */
const pwdInput = document.getElementById("password");
const strengthRing = document.getElementById("strength-ring");
const strengthPercent = document.getElementById("strength-percent");
const strengthText = document.getElementById("strength-text");
const crackTime = document.getElementById("crack-time");
const exposureText = document.getElementById("exposure-warning");
const weakAlert = document.getElementById("weak-alert");

const rules = {
  length: document.getElementById("rule-length"),
  upper: document.getElementById("rule-upper"),
  number: document.getElementById("rule-number"),
  special: document.getElementById("rule-special")
};

const circum = 339.292;

pwdInput?.addEventListener("input", (e) => {
  const p = e.target.value;
  
  const hasLen = p.length >= 8;
  const hasUpper = /[A-Z]/.test(p);
  const hasNum = /\d/.test(p);
  const hasSpec = /[^A-Za-z0-9]/.test(p);

  toggleRule(rules.length, hasLen);
  toggleRule(rules.upper, hasUpper);
  toggleRule(rules.number, hasNum);
  toggleRule(rules.special, hasSpec);

  let isExposed = false;
  if (p.length > 0 && leaked.some(x => p.toLowerCase().includes(x))) {
    isExposed = true;
  }

  updateAnalyzerUI(p, isExposed);
  renderEntropyVis(p);
});

function toggleRule(el, isValid) {
  if(isValid) el.classList.add('valid');
  else el.classList.remove('valid');
}

function updateAnalyzerUI(p, isExposed) {
  if (p.length === 0) {
    setRing(0, "var(--neon-blue)");
    strengthText.textContent = "Awaiting Input";
    strengthText.style.color = "#fff";
    crackTime.textContent = "--";
    weakAlert.classList.add("hidden");
    return;
  }

  let entropy = calculateEntropy(p);
  if (isExposed) {
    entropy = Math.min(entropy, 25);
  }

  let percent = Math.min(100, (entropy / 100) * 100);
  strengthPercent.textContent = Math.round(percent) + "%";

  if (isExposed) {
    weakAlert.classList.remove("hidden");
    exposureText.textContent = "Pattern found in known leaked databases.";
  } else {
    weakAlert.classList.add("hidden");
  }

  const strInfo = getStrengthLabel(entropy);
  
  if (isExposed) {
    setRing(Math.max(10, percent), "var(--neon-red)");
    strengthText.textContent = "CRITICAL VULNERABILITY";
    strengthText.style.color = "var(--neon-red)";
    crackTime.textContent = "Instant / Seconds";
  } else {
    setRing(percent, strInfo.color);
    strengthText.textContent = strInfo.label;
    strengthText.style.color = strInfo.color;
    crackTime.textContent = formatCrackTime(entropy);
  }
}

function setRing(percent, color) {
  const offset = circum - (percent / 100) * circum;
  strengthRing.style.strokeDashoffset = offset;
  strengthRing.style.stroke = color;
  strengthRing.style.filter = `drop-shadow(0 0 5px ${color})`;
}

function renderEntropyVis(pwd) {
  const vis = document.getElementById("entropy-vis");
  vis.innerHTML = "";
  if(pwd.length === 0) return;
  
  const barsCount = 15;
  for(let i=0; i<barsCount; i++) {
    const bar = document.createElement("div");
    bar.className = "entropy-bar";
    
    if(i < pwd.length) {
      const charCode = pwd.charCodeAt(i);
      const height = 10 + (charCode % 14);
      bar.style.height = `${height}px`;
      
      let color = "rgba(0, 243, 255, 0.5)";
      if(/[A-Z]/.test(pwd[i])) color = "rgba(157, 0, 255, 0.6)"; 
      if(/\d/.test(pwd[i])) color = "rgba(255, 170, 0, 0.6)"; 
      if(/[^A-Za-z0-9]/.test(pwd[i])) color = "rgba(0, 255, 102, 0.6)"; 
      
      bar.style.background = color;
      bar.style.boxShadow = `0 0 5px ${color}`;
    } else {
      bar.style.height = "2px";
    }
    vis.appendChild(bar);
  }
}

function togglePwd() {
  pwdInput.type = pwdInput.type === "password" ? "text" : "password";
}

/* ========================================================================== */
/* GENERATOR LOGIC & TABS */
/* ========================================================================== */
let currentGenMode = "random";
const generatedPwdDisplay = document.getElementById("generated-password");

function initGenerator() {
  // Tabs Toggle
  document.querySelectorAll('.cyber-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      document.querySelectorAll('.cyber-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      
      e.target.classList.add('active');
      currentGenMode = e.target.getAttribute('data-tab');
      document.getElementById(`tab-${currentGenMode}`).classList.add('active');
    });
  });

  // Length input range updater
  const lengthSlider = document.getElementById("length");
  const lenValueDisplay = document.getElementById("lenValue");
  if(lengthSlider) {
    lengthSlider.oninput = () => {
      lenValueDisplay.textContent = lengthSlider.value;
    };
  }

  // Word count input range updater
  const wordsSlider = document.getElementById("words");
  const wordValueDisplay = document.getElementById("wordValue");
  if(wordsSlider) {
    wordsSlider.oninput = () => {
      wordValueDisplay.textContent = wordsSlider.value;
    };
  }

  // Separator dropdown updater
  const sepSelect = document.getElementById("separator");
  const sepValueDisplay = document.getElementById("sepValue");
  if(sepSelect) {
    sepSelect.onchange = () => {
      sepValueDisplay.textContent = sepSelect.options[sepSelect.selectedIndex].text;
    };
  }
}

function renderCharPool() {
  const poolContainer = document.getElementById("char-pool");
  if(!poolContainer) return;
  let html = "";
  for(let i=0; i < 200; i++) {
    html += ALL_CHARS[Math.floor(Math.random() * ALL_CHARS.length)];
  }
  poolContainer.innerHTML = html;
}

function highlightPool() {
  const poolContainer = document.getElementById("char-pool");
  if(!poolContainer) return;
  let chars = poolContainer.innerText.split('');
  for(let i=0; i<5; i++) {
    const idx = Math.floor(Math.random() * chars.length);
    chars[idx] = `<span class="highlight-char">${chars[idx]}</span>`;
  }
  poolContainer.innerHTML = chars.join('');
}

function genRandom() {
  const len = parseInt(document.getElementById("length").value);
  const useUpper = document.getElementById("chk-upper").checked;
  const useLower = document.getElementById("chk-lower").checked;
  const useNum = document.getElementById("chk-num").checked;
  const useSym = document.getElementById("chk-sym").checked;

  let pool = "";
  if(useUpper) pool += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if(useLower) pool += "abcdefghijklmnopqrstuvwxyz";
  if(useNum) pool += "0123456789";
  if(useSym) pool += "!@#$%^&*()_+~`|}{[]:;?><,./-=";

  if(!pool) pool = "abcdefghijklmnopqrstuvwxyz"; // fallback

  let pass = "";
  for(let i=0; i<len; i++) {
    pass += pool[Math.floor(Math.random() * pool.length)];
  }
  return pass;
}

function genSmart() {
  const color = document.getElementById("smart-color").value.trim() || "Neon";
  const pet = document.getElementById("smart-pet").value.trim() || "Tiger";
  const year = document.getElementById("smart-year").value.trim() || "2077";
  const symbol = document.getElementById("smart-symbol").value.trim() || "@";

  // Basic leetspeak map
  const leet = { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7' };

  let applyLeet = (word) => {
    return word.split('').map(c => {
      let lower = c.toLowerCase();
      // Only apply leet 60% of time to make it somewhat tricky
      if(leet[lower] && Math.random() > 0.4) {
        return leet[lower];
      }
      return c;
    }).join('');
  }

  let cWord = color.charAt(0).toUpperCase() + color.slice(1).toLowerCase();
  let pWord = pet.charAt(0).toUpperCase() + pet.slice(1).toLowerCase();

  cWord = applyLeet(cWord);
  pWord = applyLeet(pWord);

  const extras = "!@#$%^&*-=_+";
  const extraSym = extras[Math.floor(Math.random() * extras.length)];
  const secureNum = Math.floor(Math.random() * 90 + 10); // 10-99

  return `${cWord}${symbol}${pWord}${year}${extraSym}${secureNum}`;
}

function genPassphrase() {
  const count = parseInt(document.getElementById("words").value);
  const sep = document.getElementById("separator").value;

  let passWords = [];
  for(let i=0; i<count; i++) {
    let w = WORDS[Math.floor(Math.random() * WORDS.length)];
    if(sep === 'camel') {
      w = w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    } else {
      w = w.toLowerCase();
    }
    passWords.push(w);
  }

  const randomNum = Math.floor(Math.random() * 900 + 100);

  if(sep === 'camel') {
    return passWords.join('') + randomNum;
  } else {
    return passWords.join(sep) + sep + randomNum;
  }
}

function generatePassword() {
  const loader = document.getElementById("console-loader");
  loader.classList.remove("hidden");
  generatedPwdDisplay.textContent = "..................";
  generatedPwdDisplay.style.color = "rgba(255,255,255,0.5)";

  document.getElementById("gen-strength").textContent = "--";
  document.getElementById("gen-crack-time").textContent = "--";
  document.getElementById("gen-strength").style.color = "#fff";

  let finalPass = "";

  // Fake server delay
  setTimeout(() => {
    if (currentGenMode === "random") {
      finalPass = genRandom();
    } else if (currentGenMode === "smart") {
      finalPass = genSmart();
    } else if (currentGenMode === "passphrase") {
      finalPass = genPassphrase();
    }

    loader.classList.add("hidden");

    streamText(finalPass);
  }, 1000); 
}

function streamText(finalPass) {
  let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  let iterations = 0;
  const maxIterations = 15;
  const streamInterval = setInterval(() => {
    let temp = "";
    for(let i=0; i<finalPass.length; i++) {
        if(i < (iterations / maxIterations) * finalPass.length) {
            temp += finalPass[i];
        } else {
            temp += chars[Math.floor(Math.random() * chars.length)];
        }
    }
    generatedPwdDisplay.textContent = temp;
    
    // Animate pool if in random mode
    if(currentGenMode === "random") highlightPool();

    iterations++;
    if(iterations > maxIterations) {
      clearInterval(streamInterval);
      finalizeOutput(finalPass);
    }
  }, 40);
}

function finalizeOutput(finalPass) {
  generatedPwdDisplay.textContent = finalPass;
  generatedPwdDisplay.style.color = "var(--neon-green)";
  generatedPwdDisplay.style.textShadow = "0 0 10px rgba(0,255,102,0.5)";
  
  spawnParticles();

  const entropy = calculateEntropy(finalPass);
  const strength = getStrengthLabel(entropy);
  const cTime = formatCrackTime(entropy);

  const strLabel = document.getElementById("gen-strength");
  strLabel.textContent = strength.label;
  strLabel.style.color = strength.color;
  strLabel.style.textShadow = `0 0 5px ${strength.color}`;

  document.getElementById("gen-crack-time").textContent = cTime;
}

function spawnParticles() {
  const container = document.getElementById("gen-particles");
  container.innerHTML = "";
  
  for(let i=0; i<20; i++) {
    const p = document.createElement("div");
    p.style.position = "absolute";
    p.style.width = "4px";
    p.style.height = "4px";
    p.style.background = "var(--neon-green)";
    p.style.boxShadow = "0 0 5px var(--neon-green)";
    p.style.borderRadius = "50%";
    
    p.style.left = "50%";
    p.style.top = "50%";
    
    const tx = (Math.random() - 0.5) * 200;
    const ty = (Math.random() - 0.5) * 100;
    
    p.animate([
      { transform: `translate(-50%, -50%) scale(1)`, opacity: 1 },
      { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0)`, opacity: 0 }
    ], {
      duration: 600 + Math.random() * 400,
      easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
    });
    
    container.appendChild(p);
  }
}

function copyPassword() {
  const p = generatedPwdDisplay.textContent;
  if (!p || p === "OUTPUT_READY" || p.includes("......")) return alert("Generate first!");
  
  navigator.clipboard.writeText(p);
  
  const overlay = document.querySelector(".flash-overlay");
  overlay.classList.remove("active");
  void overlay.offsetWidth; 
  overlay.classList.add("active");
}

/* ========================================================================== */
/* DYNAMIC CANVAS BACKGROUND. (Grid + Particles) */
/* ========================================================================== */
function initBackground() {
  const canvas = document.getElementById("cyber-bg");
  const ctx = canvas.getContext("2d");
  
  let w, h;
  let particles = [];
  let mouse = { x: null, y: null };
  
  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  
  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  class Particle {
    constructor() {
      this.x = Math.random() * w;
      this.y = Math.random() * h;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5;
      this.size = Math.random() * 2 + 1;
      this.color = Math.random() > 0.5 ? 'rgba(0, 243, 255, 0.6)' : 'rgba(157, 0, 255, 0.6)';
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      
      if(mouse.x != null) {
        const dx = (mouse.x - w/2) * 0.0005;
        const dy = (mouse.y - h/2) * 0.0005;
        this.x -= dx;
        this.y -= dy;
      }

      if (this.x < 0) this.x = w;
      if (this.x > w) this.x = 0;
      if (this.y < 0) this.y = h;
      if (this.y > h) this.y = 0;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }

  for (let i = 0; i < 60; i++) {
    particles.push(new Particle());
  }

  function drawGrid() {
    ctx.strokeStyle = "rgba(0, 243, 255, 0.03)";
    ctx.lineWidth = 1;
    const gridSize = 50;
    
    let offsetX = mouse.x ? (mouse.x - w/2) * 0.02 : 0;
    let offsetY = mouse.y ? (mouse.y - h/2) * 0.02 : 0;

    ctx.beginPath();
    for(let x = (offsetX % gridSize); x < w; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for(let y = (offsetY % gridSize); y < h; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  }

  function animate() {
    ctx.clearRect(0, 0, w, h);
    
    drawGrid();

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
      
      for (let j = i; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        if (dist < 150) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0, 243, 255, ${0.15 - dist/1000})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    
    requestAnimationFrame(animate);
  }
  
  animate();
}