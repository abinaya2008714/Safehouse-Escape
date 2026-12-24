const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const statusText = document.getElementById("status-text");
const levelBadge = document.getElementById("level-badge");
const restartBtn = document.getElementById("restart-btn");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayMessage = document.getElementById("overlay-message");
const overlayBtn = document.getElementById("overlay-btn");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// Input state
const keys = {};
let gameState = "playing"; // "playing" | "caught" | "won"
let currentLevelIndex = 0;

const LEVELS = [
  {
    name: "Level 1 – Beginner (Easy)",
    walls: [
      // Outer perimeter
      { x: 20, y: 20, w: 760, h: 16 },
      { x: 20, y: 484, w: 760, h: 16 },
      { x: 20, y: 20, w: 16, h: 480 },
      { x: 764, y: 20, w: 16, h: 480 },

      // Entry room divider (left)
      { x: 200, y: 36, w: 16, h: 150 },
      { x: 200, y: 256, w: 16, h: 228 },

      // Central security office
      { x: 360, y: 140, w: 180, h: 16 },
      { x: 360, y: 350, w: 180, h: 16 },
      { x: 360, y: 156, w: 16, h: 70 },
      { x: 360, y: 296, w: 16, h: 54 },

      // Right hallway divider
      { x: 610, y: 36, w: 16, h: 180 },
      { x: 610, y: 286, w: 16, h: 198 }
    ],
    doors: [
      { x: 200, y: 186, w: 16, h: 70, isOpen: false, orientation: "vertical" },
      { x: 360, y: 226, w: 16, h: 70, isOpen: false, orientation: "vertical" },
      { x: 610, y: 216, w: 16, h: 70, isOpen: false, orientation: "vertical" }
    ],
    furniture: [
      { x: 70, y: 210, w: 56, h: 42, label: "Crate", color: "#78350f", border: "#b45309" },
      { x: 70, y: 310, w: 72, h: 36, label: "Desk", color: "#713f12", border: "#a16207" },
      { x: 268, y: 250, w: 36, h: 36, label: "Pillar", color: "#334155", border: "#64748b" },
      { x: 430, y: 210, w: 70, h: 44, label: "Table", color: "#713f12", border: "#a16207" },
      { x: 670, y: 245, w: 52, h: 42, label: "Crate", color: "#78350f", border: "#b45309" },
      { x: 670, y: 330, w: 48, h: 36, label: "Cabinet", color: "#3f3f46", border: "#71717a" }
    ],
    exitZone: { x: 685, y: 410, w: 64, h: 60 },
    playerStart: { x: 105, y: 420, angle: -Math.PI / 2 },
    guards: [
      {
        x: 285,
        y: 100,
        radius: 14,
        speed: 78,
        angle: Math.PI / 2,
        visionRange: 175,
        visionAngle: Math.PI / 3.2,
        waypoints: [
          { x: 285, y: 100 },
          { x: 285, y: 420 }
        ],
        currentWaypoint: 1,
        waitTimer: 0
      },
      {
        x: 470,
        y: 255,
        radius: 14,
        speed: 70,
        angle: 0,
        visionRange: 165,
        visionAngle: Math.PI / 3.2,
        waypoints: [
          { x: 420, y: 255 },
          { x: 560, y: 255 },
          { x: 560, y: 420 },
          { x: 420, y: 420 }
        ],
        currentWaypoint: 1,
        waitTimer: 0
      },
      {
        x: 115,
        y: 95,
        radius: 14,
        stationary: true,
        angle: Math.PI / 4,
        visionRange: 155,
        visionAngle: Math.PI / 3
      },
      {
        x: 695,
        y: 120,
        radius: 14,
        stationary: true,
        angle: Math.PI / 2,
        visionRange: 170,
        visionAngle: Math.PI / 3.2
      }
    ],
    cameras: [
      {
        x: 540,
        y: 150,
        baseAngle: 0,
        sweepAngle: Math.PI * 0.65,
        sweepSpeed: 1.2,
        visionRange: 155,
        visionAngle: Math.PI / 4,
        phase: 0
      }
    ]
  },
  {
    name: "Level 2 – Beginner to Intermediate",
    walls: [
      // Outer perimeter
      { x: 20, y: 20, w: 760, h: 16 },
      { x: 20, y: 484, w: 760, h: 16 },
      { x: 20, y: 20, w: 16, h: 480 },
      { x: 764, y: 20, w: 16, h: 480 },

      // Left wing horizontal divider
      { x: 36, y: 240, w: 130, h: 16 },
      { x: 236, y: 240, w: 80, h: 16 },

      // Left-to-center vertical wall
      { x: 300, y: 36, w: 16, h: 120 },
      { x: 300, y: 226, w: 16, h: 258 },

      // Central server room
      { x: 430, y: 120, w: 16, h: 150 },
      { x: 430, y: 340, w: 16, h: 144 },
      { x: 446, y: 120, w: 140, h: 16 },
      { x: 446, y: 340, w: 140, h: 16 },

      // Right security checkpoint
      { x: 640, y: 36, w: 16, h: 180 },
      { x: 640, y: 286, w: 16, h: 198 }
    ],
    doors: [
      { x: 166, y: 240, w: 70, h: 16, isOpen: false, orientation: "horizontal" },
      { x: 300, y: 156, w: 16, h: 70, isOpen: false, orientation: "vertical" },
      { x: 430, y: 270, w: 16, h: 70, isOpen: false, orientation: "vertical" },
      { x: 640, y: 216, w: 16, h: 70, isOpen: false, orientation: "vertical" }
    ],
    furniture: [
      { x: 80, y: 340, w: 68, h: 38, label: "Desk", color: "#713f12", border: "#a16207" },
      { x: 200, y: 110, w: 50, h: 40, label: "Crate", color: "#78350f", border: "#b45309" },
      { x: 350, y: 380, w: 40, h: 40, label: "Pillar", color: "#334155", border: "#64748b" },
      { x: 495, y: 195, w: 64, h: 42, label: "Server", color: "#1e3a8a", border: "#3b82f6" },
      { x: 505, y: 405, w: 56, h: 38, label: "Cabinet", color: "#3f3f46", border: "#71717a" },
      { x: 690, y: 290, w: 48, h: 42, label: "Crate", color: "#78350f", border: "#b45309" }
    ],
    exitZone: { x: 690, y: 55, w: 64, h: 56 },
    playerStart: { x: 85, y: 430, angle: -Math.PI / 2 },
    guards: [
      // Stationary guard in upper-left room
      {
        x: 95,
        y: 90,
        radius: 14,
        stationary: true,
        angle: Math.PI / 4,
        visionRange: 170,
        visionAngle: Math.PI / 3
      },
      // Patrolling guard in central corridor
      {
        x: 370,
        y: 90,
        radius: 14,
        speed: 92,
        angle: Math.PI / 2,
        visionRange: 185,
        visionAngle: Math.PI / 3,
        waypoints: [
          { x: 370, y: 90 },
          { x: 370, y: 430 }
        ],
        currentWaypoint: 1,
        waitTimer: 0.4
      },
      // Patrolling guard in server room
      {
        x: 565,
        y: 230,
        radius: 14,
        speed: 88,
        angle: Math.PI,
        visionRange: 175,
        visionAngle: Math.PI / 3,
        waypoints: [
          { x: 590, y: 170 },
          { x: 590, y: 310 },
          { x: 470, y: 310 },
          { x: 470, y: 170 }
        ],
        currentWaypoint: 1,
        waitTimer: 0.3
      },
      // Stationary guard watching the exit approach
      {
        x: 715,
        y: 210,
        radius: 14,
        stationary: true,
        angle: -Math.PI / 2,
        visionRange: 165,
        visionAngle: Math.PI / 3.1
      }
    ],
    cameras: [
      {
        x: 316,
        y: 245,
        baseAngle: 0,
        sweepAngle: Math.PI * 0.7,
        sweepSpeed: 1.4,
        visionRange: 155,
        visionAngle: Math.PI / 4,
        phase: 0
      },
      {
        x: 640,
        y: 150,
        baseAngle: Math.PI,
        sweepAngle: Math.PI * 0.6,
        sweepSpeed: 1.5,
        visionRange: 160,
        visionAngle: Math.PI / 4,
        phase: 1.5
      }
    ]
  }
];

let walls = [];
let doors = [];
let furniture = [];
let exitZone = {};
let player = {};
let guards = [];
let cameras = [];
let elapsedTime = 0;

function resetGame() {
  const level = LEVELS[currentLevelIndex];
  gameState = "playing";
  walls = level.walls;
  doors = level.doors.map((d) => ({ ...d }));
  furniture = level.furniture;
  exitZone = level.exitZone;

  levelBadge.textContent = level.name;

  player = {
    x: level.playerStart.x,
    y: level.playerStart.y,
    radius: 13,
    speed: 175,
    sneakSpeed: 95,
    vx: 0,
    vy: 0,
    accel: 1400,
    friction: 1200,
    turnSpeed: 12,
    angle: level.playerStart.angle
  };

  guards = level.guards.map((g) => ({
    ...g,
    waypoints: g.waypoints ? g.waypoints.map((w) => ({ ...w })) : undefined
  }));

  cameras = (level.cameras || []).map((c) => ({
    ...c,
    angle: c.baseAngle
  }));
  elapsedTime = 0;

  statusText.textContent = "Status: Undetected";
  statusText.className = "status";
  overlay.classList.add("hidden");
}

// Collision helpers
function circleRectCollide(cx, cy, cr, rect) {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

function getSolidRects() {
  const solids = [...walls, ...furniture];
  for (const d of doors) {
    if (!d.isOpen) solids.push(d);
  }
  return solids;
}

function canMoveTo(x, y, radius) {
  const solids = getSolidRects();
  for (const rect of solids) {
    if (circleRectCollide(x, y, radius, rect)) return false;
  }
  return true;
}

// Ray-segment vs AABB intersection for vision cone
function rayIntersectsRect(ox, oy, dx, dy, maxDist, rect) {
  let tmin = 0;
  let tmax = maxDist;

  if (Math.abs(dx) < 1e-8) {
    if (ox < rect.x || ox > rect.x + rect.w) return null;
  } else {
    const invD = 1 / dx;
    let t1 = (rect.x - ox) * invD;
    let t2 = (rect.x + rect.w - ox) * invD;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }

  if (Math.abs(dy) < 1e-8) {
    if (oy < rect.y || oy > rect.y + rect.h) return null;
  } else {
    const invD = 1 / dy;
    let t1 = (rect.y - oy) * invD;
    let t2 = (rect.y + rect.h - oy) * invD;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }

  return tmin >= 0 && tmin <= maxDist ? tmin : null;
}

function castRay(ox, oy, angle, maxDist) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let closest = maxDist;

  for (const rect of getSolidRects()) {
    const hit = rayIntersectsRect(ox, oy, dx, dy, closest, rect);
    if (hit !== null && hit < closest) {
      closest = hit;
    }
  }
  return closest;
}

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function isPlayerInGuardVision(guard) {
  const dx = player.x - guard.x;
  const dy = player.y - guard.y;
  const dist = Math.hypot(dx, dy);

  if (dist > guard.visionRange + player.radius * 0.5) return false;

  const angleToPlayer = Math.atan2(dy, dx);
  const diff = Math.abs(normalizeAngle(angleToPlayer - guard.angle));
  if (diff > guard.visionAngle / 2) return false;

  const rayDist = castRay(guard.x, guard.y, angleToPlayer, guard.visionRange);
  return dist <= rayDist + 4;
}

function toggleNearestDoor() {
  let nearest = null;
  let minDist = 58;

  for (const d of doors) {
    const cx = d.x + d.w / 2;
    const cy = d.y + d.h / 2;
    const dist = Math.hypot(player.x - cx, player.y - cy);
    if (dist < minDist) {
      minDist = dist;
      nearest = d;
    }
  }

  if (nearest) {
    // Prevent closing a door directly on top of the player
    if (nearest.isOpen && circleRectCollide(player.x, player.y, player.radius, nearest)) {
      return;
    }
    nearest.isOpen = !nearest.isOpen;
  }
}

function updatePlayer(dt) {
  let mx = 0;
  let my = 0;

  if (keys["KeyW"] || keys["ArrowUp"]) my -= 1;
  if (keys["KeyS"] || keys["ArrowDown"]) my += 1;
  if (keys["KeyA"] || keys["ArrowLeft"]) mx -= 1;
  if (keys["KeyD"] || keys["ArrowRight"]) mx += 1;

  const isSneaking = keys["ShiftLeft"] || keys["ShiftRight"];
  const maxSpeed = isSneaking ? player.sneakSpeed : player.speed;

  if (mx !== 0 || my !== 0) {
    const len = Math.hypot(mx, my);
    mx /= len;
    my /= len;

    // Smoothly accelerate toward target velocity
    const targetVx = mx * maxSpeed;
    const targetVy = my * maxSpeed;
    const dvx = targetVx - player.vx;
    const dvy = targetVy - player.vy;
    const dvLen = Math.hypot(dvx, dvy);
    const maxDelta = player.accel * dt;

    if (dvLen <= maxDelta) {
      player.vx = targetVx;
      player.vy = targetVy;
    } else {
      player.vx += (dvx / dvLen) * maxDelta;
      player.vy += (dvy / dvLen) * maxDelta;
    }

    // Smoothly rotate facing angle toward movement direction
    const targetAngle = Math.atan2(my, mx);
    const angleDiff = normalizeAngle(targetAngle - player.angle);
    player.angle = normalizeAngle(
      player.angle + angleDiff * Math.min(1, player.turnSpeed * dt)
    );
  } else {
    // Smoothly decelerate when no movement keys are pressed
    const speed = Math.hypot(player.vx, player.vy);
    const decel = player.friction * dt;
    if (speed <= decel) {
      player.vx = 0;
      player.vy = 0;
    } else {
      player.vx -= (player.vx / speed) * decel;
      player.vy -= (player.vy / speed) * decel;
    }
  }

  const nextX = player.x + player.vx * dt;
  const nextY = player.y + player.vy * dt;

  if (canMoveTo(nextX, player.y, player.radius)) {
    player.x = nextX;
  } else {
    player.vx = 0;
  }
  if (canMoveTo(player.x, nextY, player.radius)) {
    player.y = nextY;
  } else {
    player.vy = 0;
  }

  // Check win condition (player reaches exit)
  if (
    player.x > exitZone.x &&
    player.x < exitZone.x + exitZone.w &&
    player.y > exitZone.y &&
    player.y < exitZone.y + exitZone.h
  ) {
    gameState = "won";
    statusText.textContent = "Status: Escaped!";
    statusText.className = "status win";
    if (currentLevelIndex < LEVELS.length - 1) {
      overlayTitle.textContent = `Level ${currentLevelIndex + 1} Complete!`;
      overlayMessage.textContent = "You slipped past the guards and reached the exit.";
      overlayBtn.textContent = "Next Level";
    } else {
      overlayTitle.textContent = "All Levels Complete!";
      overlayMessage.textContent = "You escaped every safehouse!";
      overlayBtn.textContent = "Play Again (Level 1)";
    }
    overlay.classList.remove("hidden");
  }
}

function updateGuards(dt) {
  for (const g of guards) {
    if (!g.stationary && g.waypoints && g.waypoints.length > 0) {
      if (g.waitTimer > 0) {
        g.waitTimer -= dt;
      } else {
        const target = g.waypoints[g.currentWaypoint];
        const dx = target.x - g.x;
        const dy = target.y - g.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 4) {
          g.currentWaypoint = (g.currentWaypoint + 1) % g.waypoints.length;
          g.waitTimer = 0.6;
        } else {
          const targetAngle = Math.atan2(dy, dx);
          const angleDiff = normalizeAngle(targetAngle - g.angle);
          g.angle += angleDiff * Math.min(1, dt * 6);

          g.x += (dx / dist) * g.speed * dt;
          g.y += (dy / dist) * g.speed * dt;
        }
      }
    }

    if (isPlayerInGuardVision(g)) {
      gameState = "caught";
      statusText.textContent = "Status: Detected!";
      statusText.className = "status alert";
      overlayTitle.textContent = "Detected!";
      overlayMessage.textContent = "A guard spotted you. Stay out of their vision cone!";
      overlayBtn.textContent = "Try Again";
      overlay.classList.remove("hidden");
    }
  }
}

function updateCameras(dt) {
  elapsedTime += dt;
  for (const c of cameras) {
    c.angle =
      c.baseAngle +
      Math.sin(elapsedTime * c.sweepSpeed + c.phase) * (c.sweepAngle / 2);

    if (isPlayerInGuardVision(c)) {
      gameState = "caught";
      statusText.textContent = "Status: Detected!";
      statusText.className = "status alert";
      overlayTitle.textContent = "Detected!";
      overlayMessage.textContent = "A security camera spotted you!";
      overlayBtn.textContent = "Try Again";
      overlay.classList.remove("hidden");
    }
  }
}

function drawFloorGrid() {
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1;
  const step = 40;
  for (let x = 0; x <= WIDTH; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y <= HEIGHT; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }
}

function drawExit() {
  ctx.save();
  ctx.fillStyle = "rgba(34, 197, 94, 0.22)";
  ctx.strokeStyle = "#22c55e";
  ctx.lineWidth = 2.5;
  ctx.fillRect(exitZone.x, exitZone.y, exitZone.w, exitZone.h);
  ctx.strokeRect(exitZone.x, exitZone.y, exitZone.w, exitZone.h);

  ctx.fillStyle = "#4ade80";
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("EXIT", exitZone.x + exitZone.w / 2, exitZone.y + exitZone.h / 2);
  ctx.restore();
}

function drawWalls() {
  ctx.fillStyle = "#475569";
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1;
  for (const w of walls) {
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.strokeRect(w.x, w.y, w.w, w.h);
  }
}

function drawDoors() {
  for (const d of doors) {
    if (d.isOpen) {
      // Draw open door swung aside
      ctx.fillStyle = "rgba(245, 158, 11, 0.25)";
      ctx.strokeStyle = "#f59e0b";
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(d.x, d.y, d.w, d.h);
      ctx.setLineDash([]);
    } else {
      ctx.fillStyle = "#d97706";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.5;
      ctx.fillRect(d.x, d.y, d.w, d.h);
      ctx.strokeRect(d.x, d.y, d.w, d.h);
    }
  }
}

function drawGuardVision(guard) {
  const rays = 36;
  const startAngle = guard.angle - guard.visionAngle / 2;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(guard.x, guard.y);

  for (let i = 0; i <= rays; i++) {
    const a = startAngle + (guard.visionAngle * i) / rays;
    const dist = castRay(guard.x, guard.y, a, guard.visionRange);
    ctx.lineTo(guard.x + Math.cos(a) * dist, guard.y + Math.sin(a) * dist);
  }

  ctx.closePath();
  ctx.fillStyle = gameState === "caught"
    ? "rgba(239, 68, 68, 0.35)"
    : "rgba(250, 204, 21, 0.2)";
  ctx.fill();
  ctx.restore();
}

function drawGuards() {
  for (const g of guards) {
    drawGuardVision(g);

    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(g.angle);

    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(0, 0, g.radius, 0, Math.PI * 2);
    ctx.fill();

    // Direction indicator
    ctx.fillStyle = "#fee2e2";
    ctx.beginPath();
    ctx.arc(g.radius * 0.45, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);

  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#e0f2fe";
  ctx.beginPath();
  ctx.arc(player.radius * 0.45, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFurniture() {
  ctx.save();
  ctx.font = "10px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (const f of furniture) {
    ctx.fillStyle = f.color;
    ctx.strokeStyle = f.border;
    ctx.lineWidth = 1.5;
    ctx.fillRect(f.x, f.y, f.w, f.h);
    ctx.strokeRect(f.x, f.y, f.w, f.h);

    ctx.fillStyle = "rgba(248, 250, 252, 0.7)";
    ctx.fillText(f.label, f.x + f.w / 2, f.y + f.h / 2);
  }
  ctx.restore();
}

function drawPatrolPaths() {
  ctx.save();
  ctx.strokeStyle = "rgba(239, 68, 68, 0.18)";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);

  for (const g of guards) {
    if (g.stationary || !g.waypoints || g.waypoints.length < 2) continue;
    ctx.beginPath();
    ctx.moveTo(g.waypoints[0].x, g.waypoints[0].y);
    for (let i = 1; i < g.waypoints.length; i++) {
      ctx.lineTo(g.waypoints[i].x, g.waypoints[i].y);
    }
    if (g.waypoints.length > 2) {
      ctx.closePath();
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawCameras() {
  const rays = 28;
  for (const c of cameras) {
    const startAngle = c.angle - c.visionAngle / 2;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);

    for (let i = 0; i <= rays; i++) {
      const a = startAngle + (c.visionAngle * i) / rays;
      const dist = castRay(c.x, c.y, a, c.visionRange);
      ctx.lineTo(c.x + Math.cos(a) * dist, c.y + Math.sin(a) * dist);
    }

    ctx.closePath();
    ctx.fillStyle =
      gameState === "caught"
        ? "rgba(239, 68, 68, 0.35)"
        : "rgba(168, 85, 247, 0.22)";
    ctx.fill();

    // Camera body
    ctx.translate(c.x, c.y);
    ctx.rotate(c.angle);
    ctx.fillStyle = "#a855f7";
    ctx.strokeStyle = "#e9d5ff";
    ctx.lineWidth = 1.5;
    ctx.fillRect(-7, -6, 14, 12);
    ctx.strokeRect(-7, -6, 14, 12);

    // Lens
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.arc(6, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function render() {
  drawFloorGrid();
  drawPatrolPaths();
  drawExit();
  drawWalls();
  drawFurniture();
  drawDoors();
  drawCameras();
  drawGuards();
  drawPlayer();
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (gameState === "playing") {
    updatePlayer(dt);
    updateGuards(dt);
    updateCameras(dt);
  }

  render();
  requestAnimationFrame(loop);
}

// Event listeners
window.addEventListener("keydown", (e) => {
  keys[e.code] = true;

  if (e.code === "KeyE" && gameState === "playing") {
    toggleNearestDoor();
  }
  if (e.code === "KeyR") {
    resetGame();
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

restartBtn.addEventListener("click", resetGame);
overlayBtn.addEventListener("click", () => {
  if (gameState === "won") {
    currentLevelIndex = (currentLevelIndex + 1) % LEVELS.length;
  }
  resetGame();
});

resetGame();
requestAnimationFrame(loop);
