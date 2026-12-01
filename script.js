const canvas = document.getElementById('venomCanvas');
const ctx = canvas.getContext('2d');
const btn = document.getElementById('venomBtn');
const statusHint = document.getElementById('statusHint');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener('resize', () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
});

// Mouse tracking
const mouse = {
  x: width / 2,
  y: height / 2,
  active: false
};

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.active = true;
});

// State
let isVenomUnleashed = false;
let time = 0;

// Giant Venom Creature State
const venom = {
  x: width / 2,
  y: height / 2 - 140,
  vx: 0,
  vy: 0,
  scale: 0,
  targetScale: 0,
  lookX: 0,
  lookY: 0,
  tentacles: []
};

// Initialize Creature Back Tentacles
for (let i = 0; i < 10; i++) {
  venom.tentacles.push({
    angleOffset: (i / 10) * Math.PI * 2,
    length: 110 + Math.random() * 70,
    speed: 0.04 + Math.random() * 0.03,
    phase: Math.random() * Math.PI * 2,
    thickness: 14 + Math.random() * 8
  });
}

// Button Hover Tentacles (like in the reference image)
const btnTentacles = [];
for (let i = 0; i < 8; i++) {
  btnTentacles.push({
    phase: i * 0.8,
    speed: 0.06 + Math.random() * 0.04,
    spread: (Math.random() - 0.5) * 45,
    thickness: 3 + Math.random() * 4
  });
}

// Toggle Venom on Button Click
btn.addEventListener('click', () => {
  isVenomUnleashed = !isVenomUnleashed;
  btn.classList.toggle('active', isVenomUnleashed);
  document.body.classList.toggle('venom-unleashed', isVenomUnleashed);

  if (isVenomUnleashed) {
    const rect = btn.getBoundingClientRect();
    venom.x = rect.left + rect.width / 2;
    venom.y = rect.top + rect.height / 2;
    venom.targetScale = 1;
    btn.querySelector('.btn-text').textContent = 'Recall Venom';
    statusHint.textContent = 'Move your cursor — Venom is hunting!';
  } else {
    venom.targetScale = 0;
    btn.querySelector('.btn-text').textContent = 'Venom Button';
    statusHint.textContent = 'Hover near the button or click to unleash Venom';
  }
});

// Draw Organic Symbiote Tendril between two points
function drawTendril(x1, y1, x2, y2, thickness, waveAmp, phase) {
  const segments = 18;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const angle = Math.atan2(dy, dx);
  const perpX = -Math.sin(angle);
  const perpY = Math.cos(angle);

  ctx.beginPath();
  ctx.moveTo(x1, y1);

  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const envelope = Math.sin(t * Math.PI);
    const wave = Math.sin(t * 7 + phase) * waveAmp * envelope;
    const px = x1 + dx * t + perpX * wave;
    const py = y1 + dy * t + perpY * wave;

    ctx.lineWidth = thickness * (1 - t * 0.85);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#050507';
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px, py);
  }
}

// Draw Button Symbiote Webs reaching for cursor
function drawButtonSymbiote() {
  const rect = btn.getBoundingClientRect();
  const btnCenterX = rect.left + rect.width / 2;
  const btnCenterY = rect.top + rect.height / 2;

  const dist = Math.hypot(mouse.x - btnCenterX, mouse.y - btnCenterY);
  const maxReach = 260;

  if (dist < maxReach && mouse.active) {
    const pullStrength = 1 - dist / maxReach;

    btnTentacles.forEach((ten, idx) => {
      ten.phase += ten.speed;
      // Anchor near bottom/edge of button
      const anchorX = btnCenterX + ((idx - 3.5) / 4) * (rect.width * 0.38);
      const anchorY = rect.bottom - 6;

      const targetX = anchorX + (mouse.x - anchorX) * (0.4 + pullStrength * 0.65);
      const targetY = anchorY + (mouse.y - anchorY) * (0.4 + pullStrength * 0.65);

      drawTendril(
        anchorX,
        anchorY,
        targetX,
        targetY,
        ten.thickness * (0.6 + pullStrength * 0.6),
        14 * pullStrength,
        ten.phase + ten.spread
      );
    });
  }
}

// Draw Giant Venom Symbiote Creature
function drawVenomCreature() {
  // Smooth scale animation
  venom.scale += (venom.targetScale - venom.scale) * 0.08;
  if (venom.scale < 0.01) return;

  // Smoothly follow the mouse with organic lag
  const offsetX = Math.sin(time * 0.03) * 35;
  const offsetY = Math.cos(time * 0.025) * 25 - 20;
  const targetX = mouse.x + offsetX;
  const targetY = mouse.y + offsetY;

  venom.vx += (targetX - venom.x) * 0.0045;
  venom.vy += (targetY - venom.y) * 0.0045;
  venom.vx *= 0.88;
  venom.vy *= 0.88;
  venom.x += venom.vx;
  venom.y += venom.vy;

  // Eye & Head look-around tracking
  const lookTargetX = Math.max(-18, Math.min(18, (mouse.x - venom.x) * 0.08));
  const lookTargetY = Math.max(-14, Math.min(14, (mouse.y - venom.y) * 0.08));
  const idleScanX = Math.sin(time * 0.05) * 6;
  const idleScanY = Math.cos(time * 0.04) * 4;

  venom.lookX += (lookTargetX + idleScanX - venom.lookX) * 0.1;
  venom.lookY += (lookTargetY + idleScanY - venom.lookY) * 0.1;

  ctx.save();
  ctx.translate(venom.x, venom.y);
  ctx.scale(venom.scale, venom.scale);

  // 1. Writhing Symbiote Tentacles behind head
  venom.tentacles.forEach((t, i) => {
    t.phase += t.speed;
    const baseAngle = t.angleOffset + Math.sin(time * 0.02 + i) * 0.25;
    const endX = Math.cos(baseAngle) * (t.length + Math.sin(t.phase) * 25);
    const endY = Math.sin(baseAngle) * (t.length + Math.cos(t.phase) * 25);

    // Reach extra toward cursor if nearby
    const reachX = endX + (mouse.x - venom.x) * 0.18;
    const reachY = endY + (mouse.y - venom.y) * 0.18;

    drawTendril(0, 0, reachX, reachY, t.thickness, 22, t.phase);
  });

  // 2. Massive Symbiote Head Silhouette
  ctx.save();
  ctx.translate(venom.lookX * 0.5, venom.lookY * 0.5);

  const headGrad = ctx.createRadialGradient(-20, -30, 10, 0, 0, 95);
  headGrad.addColorStop(0, '#27272c');
  headGrad.addColorStop(0.5, '#0b0b0e');
  headGrad.addColorStop(1, '#000000');

  ctx.fillStyle = headGrad;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 30;

  ctx.beginPath();
  ctx.moveTo(0, -82);
  ctx.bezierCurveTo(68, -82, 84, -20, 62, 42);
  ctx.bezierCurveTo(45, 88, -45, 88, -62, 42);
  ctx.bezierCurveTo(-84, -20, -68, -82, 0, -82);
  ctx.fill();

  // Wet Symbiote Specular Sheen on Forehead
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.ellipse(-18, -46, 26, 12, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // 3. Jagged White Venom Eyes (tracking mouse & looking around)
  ctx.save();
  ctx.translate(venom.lookX, venom.lookY);

  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
  ctx.shadowBlur = 12;

  // Left Eye
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(-54, -36);
  ctx.quadraticCurveTo(-60, -10, -44, 6);
  ctx.quadraticCurveTo(-26, 2, -12, -10);
  ctx.fill();

  // Right Eye
  ctx.beginPath();
  ctx.moveTo(12, -10);
  ctx.lineTo(54, -36);
  ctx.quadraticCurveTo(60, -10, 44, 6);
  ctx.quadraticCurveTo(26, 2, 12, -10);
  ctx.fill();

  // 4. Menacing Symbiote Grin & Sharp Fangs
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#2a0404';
  ctx.beginPath();
  ctx.moveTo(-48, 22);
  ctx.quadraticCurveTo(0, 45, 48, 22);
  ctx.quadraticCurveTo(32, 74, 0, 74);
  ctx.quadraticCurveTo(-32, 74, -48, 22);
  ctx.fill();

  // Upper & Lower Fangs
  ctx.fillStyle = '#f4f4f6';
  const teethCount = 9;
  for (let i = 0; i < teethCount; i++) {
    const t = (i + 0.5) / teethCount;
    const tx = -42 + t * 84;
    const archY = 23 + Math.sin(t * Math.PI) * 11;
    const fangLen = 12 + (i % 2) * 5;

    // Top fang
    ctx.beginPath();
    ctx.moveTo(tx - 4, archY);
    ctx.lineTo(tx, archY + fangLen);
    ctx.lineTo(tx + 4, archY);
    ctx.fill();

    // Bottom fang
    const botY = 44 + Math.sin(t * Math.PI) * 24;
    ctx.beginPath();
    ctx.moveTo(tx - 3.5, botY);
    ctx.lineTo(tx, botY - (fangLen - 2));
    ctx.lineTo(tx + 3.5, botY);
    ctx.fill();
  }

  // Animated Venom Tongue
  const tongueWave = Math.sin(time * 0.14) * 14;
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.bezierCurveTo(
    15 + tongueWave,
    75,
    -15 + tongueWave,
    98,
    8 + tongueWave * 1.3,
    118
  );
  ctx.stroke();

  ctx.restore(); // End Eye/Mouth look offset
  ctx.restore(); // End Head offset
  ctx.restore(); // End Venom Creature transform
}

// Main Animation Loop
function animate() {
  time++;
  ctx.clearRect(0, 0, width, height);

  // Always draw button tendrils when hovering near button
  drawButtonSymbiote();

  // Draw giant Venom creature when clicked
  drawVenomCreature();

  requestAnimationFrame(animate);
}

animate();