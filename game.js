const T = 48;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');

const MONSTERS = {
  '1': { n: '風團精', kind: 'wind',    hp: 28,  atk: 17, def: 1  },
  '2': { n: '雷精',   kind: 'thunder', hp: 50,  atk: 30, def: 4  },
  '3': { n: '眠精',   kind: 'sleep',   hp: 60,  atk: 24, def: 6  },
  '4': { n: '水精',   kind: 'water',   hp: 70,  atk: 32, def: 8  },
  '5': { n: '火精',   kind: 'fire',    hp: 90,  atk: 40, def: 10 },
  '6': { n: '鏡精',   kind: 'mirror',  hp: 90,  atk: 38, def: 12 },
  '7': { n: '影精',   kind: 'shadow',  hp: 110, atk: 46, def: 14 },
  '8': { n: '星光精', kind: 'light',   hp: 130, atk: 52, def: 16 },
  '9': { n: '偷帽魔王', kind: 'boss',  hp: 220, atk: 56, def: 18 }
};

const hero = { x: 0, y: 0, hp: 80, atk: 10, def: 8, ky: 0, kb: 0 };
const pet = { x: 0, y: 0 };
let floor = 0, over = false;
const maps = LEVELS.map(l => l.map.map(r => r.split('')));

(function findStart() {
  maps[0].forEach((row, y) => row.forEach((c, x) => {
    if (c === 'P') { hero.x = x; hero.y = y; row[x] = '.'; }
  }));
  pet.x = hero.x; pet.y = hero.y;
})();

function say(t) { document.getElementById('msg').textContent = t; }
function theme() { return LEVELS[floor].theme; }
const seen = new Set();
function mon(id) {
  const sk = LEVELS[floor].skin || {};
  return Object.assign({}, MONSTERS[id], sk[id] || (id !== '9' ? sk.all : null) || {});
}
function enterFloor(f) {
  if (seen.has(f)) return;
  seen.add(f);
  if (LEVELS[f].intro) DLG.show(LEVELS[f].intro, null, '出發 ✦');
}

/* ---------- 繪圖工具 ---------- */
const SKIN = '#8d5a3b', HAIR = '#2b1a14';
function circ(x, y, r, f) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = f; ctx.fill(); }
function box(x, y, w, h, r, f) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = f; ctx.fill(); }
function poly(pts, f) {
  ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.closePath(); ctx.fillStyle = f; ctx.fill();
}
function face(cx, cy, s) {
  circ(cx - 6 * s, cy, 2.6 * s, '#3e2723'); circ(cx + 6 * s, cy, 2.6 * s, '#3e2723');
  circ(cx - 5 * s, cy - s, s, '#fff'); circ(cx + 7 * s, cy - s, s, '#fff');
  circ(cx - 10 * s, cy + 4 * s, 2.6 * s, 'rgba(255,105,150,.55)');
  circ(cx + 10 * s, cy + 4 * s, 2.6 * s, 'rgba(255,105,150,.55)');
  ctx.beginPath(); ctx.arc(cx, cy + 3 * s, 3 * s, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 1.5; ctx.stroke();
}

/* ---------- Pinkie ---------- */
function drawPinkie(x, y) {
  const cx = x + T / 2, cy = y + T / 2;
  box(cx - 11, cy + 8, 22, 15, 6, '#ff6fa5');
  box(cx - 4, cy + 8, 8, 5, 2, '#fff');
  circ(cx - 19, cy + 6, 5, HAIR); circ(cx - 19, cy + 15, 4.5, HAIR);
  circ(cx + 19, cy + 6, 5, HAIR); circ(cx + 19, cy + 15, 4.5, HAIR);
  circ(cx - 19, cy + 21, 3, '#ff6fa5'); circ(cx + 19, cy + 21, 3, '#ff6fa5');
  circ(cx, cy - 2, 16, SKIN);
  ctx.beginPath(); ctx.arc(cx, cy - 4, 16.5, Math.PI, 0); ctx.fillStyle = HAIR; ctx.fill();
  circ(cx - 14, cy - 4, 4, HAIR); circ(cx + 14, cy - 4, 4, HAIR);
  circ(cx - 14, cy - 8, 3.5, '#ff6fa5'); circ(cx + 14, cy - 8, 3.5, '#ff6fa5');
  face(cx, cy - 1, 1);
}

/* ---------- 寵物:Mochi(銀毛小狐狸) ---------- */
function drawPet(x, y) {
  const cx = x + T / 2, cy = y + T / 2 + 6;
  circ(cx + 16, cy + 8, 7, '#eceff4'); circ(cx + 19, cy + 4, 4, '#fff');
  circ(cx, cy + 7, 11, '#cfd8e3');
  poly([[cx - 12, cy - 4], [cx - 9, cy - 20], [cx - 1, cy - 8]], '#cfd8e3');
  poly([[cx + 12, cy - 4], [cx + 9, cy - 20], [cx + 1, cy - 8]], '#cfd8e3');
  poly([[cx - 10, cy - 6], [cx - 9, cy - 15], [cx - 4, cy - 8]], '#f8bbd0');
  poly([[cx + 10, cy - 6], [cx + 9, cy - 15], [cx + 4, cy - 8]], '#f8bbd0');
  circ(cx, cy - 3, 11, '#eceff4');
  circ(cx - 7, cy + 1, 5, '#fff'); circ(cx + 7, cy + 1, 5, '#fff');
  circ(cx - 4, cy - 4, 1.8, '#3e2723'); circ(cx + 4, cy - 4, 1.8, '#3e2723');
  circ(cx, cy - 1, 1.8, '#ff7043');
  circ(cx, cy + 12, 3, '#ffd54f');
}

/* ---------- 精靈怪獸 ---------- */
function magicCircle(cx, cy) {
  ctx.save();
  ctx.strokeStyle = 'rgba(244,143,177,.7)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * 4 * Math.PI / 5;
    ctx.lineTo(cx + 20 * Math.cos(a), cy + 20 * Math.sin(a));
  }
  ctx.closePath(); ctx.stroke();
  ctx.restore();
}

function drawSpirit(x, y, mo) {
  const cx = x + T / 2, cy = y + T / 2;
  magicCircle(cx, cy);
  const k = mo.kind;
  if (k === 'wind') {
    [[-9, 4], [0, -3], [9, 4]].forEach(p => circ(cx + p[0], cy + p[1], 11, '#b9f6ca'));
    box(cx - 18, cy + 2, 36, 12, 6, '#b9f6ca');
    ctx.beginPath(); ctx.arc(cx + 16, cy - 8, 5, 0, 4.5);
    ctx.strokeStyle = '#4db6ac'; ctx.lineWidth = 2; ctx.stroke();
  } else if (k === 'fire') {
    poly([[cx, cy - 18], [cx + 14, cy + 2], [cx + 10, cy + 14], [cx - 10, cy + 14], [cx - 14, cy + 2]], '#ff8a65');
    poly([[cx, cy - 6], [cx + 8, cy + 6], [cx + 5, cy + 14], [cx - 5, cy + 14], [cx - 8, cy + 6]], '#ffd54f');
  } else if (k === 'water') {
    poly([[cx, cy - 18], [cx + 14, cy + 4], [cx - 14, cy + 4]], '#81d4fa');
    circ(cx, cy + 6, 14, '#81d4fa'); circ(cx - 6, cy - 2, 3, 'rgba(255,255,255,.7)');
  } else if (k === 'flower') {
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      circ(cx + 11 * Math.cos(a), cy + 11 * Math.sin(a), 8, '#f8bbd0');
    }
    circ(cx, cy, 10, '#fff59d');
  } else if (k === 'sleep') {
    circ(cx, cy + 2, 15, '#b39ddb'); circ(cx + 7, cy - 3, 13, '#e1bee7');
    ctx.fillStyle = '#7b1fa2'; ctx.font = '12px serif'; ctx.fillText('z', cx + 14, cy - 14);
  } else if (k === 'mirror') {
    poly([[cx, cy - 18], [cx + 13, cy], [cx, cy + 18], [cx - 13, cy]], '#cfd8dc');
    poly([[cx, cy - 18], [cx + 13, cy], [cx, cy]], 'rgba(255,255,255,.7)');
  } else if (k === 'shadow' || k === 'boss') {
    ctx.beginPath(); ctx.ellipse(cx, cy + 4, 17, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = k === 'boss' ? '#311b92' : '#5e35b1'; ctx.fill();
    poly([[cx - 14, cy - 6], [cx - 9, cy - 18], [cx - 3, cy - 8]], k === 'boss' ? '#311b92' : '#5e35b1');
    poly([[cx + 14, cy - 6], [cx + 9, cy - 18], [cx + 3, cy - 8]], k === 'boss' ? '#311b92' : '#5e35b1');
    if (k === 'boss') {
      ctx.beginPath(); ctx.ellipse(cx, cy - 16, 15, 5, 0, 0, Math.PI * 2); ctx.fillStyle = '#ff80ab'; ctx.fill();
      box(cx - 8, cy - 26, 16, 12, 5, '#ff80ab');
    }
  } else if (k === 'thunder') {
    circ(cx - 9, cy - 4, 10, '#cfd8ff'); circ(cx + 2, cy - 8, 12, '#e3e8ff');
    circ(cx + 12, cy - 3, 9, '#cfd8ff');
    box(cx - 18, cy - 4, 34, 12, 6, '#cfd8ff');
    poly([[cx + 2, cy + 4], [cx - 6, cy + 4], [cx - 2, cy + 12], [cx - 10, cy + 12], [cx + 4, cy + 22],
          [cx + 1, cy + 14], [cx + 8, cy + 14]], '#ffd600');
  } else if (k === 'light') {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      poly([[cx + 15 * Math.cos(a - .2), cy + 15 * Math.sin(a - .2)],
            [cx + 22 * Math.cos(a), cy + 22 * Math.sin(a)],
            [cx + 15 * Math.cos(a + .2), cy + 15 * Math.sin(a + .2)]], '#ffe082');
    }
    circ(cx, cy, 15, '#fff176');
  }
  face(cx, cy + 2, 0.9);
}

/* ---------- 道具、門、樓梯 ---------- */
function drawItem(c, x, y) {
  const cx = x + T / 2, cy = y + T / 2;
  if (c === 'y' || c === 'b') {
    const col = c === 'y' ? '#ffca28' : '#42a5f5';
    box(x + 5, y + 3, T - 10, T - 6, 8, col);
    box(x + 10, y + 8, T - 20, T - 16, 5, 'rgba(255,255,255,.35)');
    circ(cx + 6, cy + 2, 3, '#fff');
  } else if (c === 'Y' || c === 'B') {
    const col = c === 'Y' ? '#ffb300' : '#1e88e5';
    circ(cx - 8, cy - 4, 8, col); circ(cx - 8, cy - 4, 3.5, '#fff');
    box(cx - 3, cy - 6, 20, 5, 2, col);
    box(cx + 8, cy - 1, 4, 8, 1, col); box(cx + 14, cy - 1, 4, 6, 1, col);
  } else if (c === 'r' || c === 'u') {
    const col = c === 'r' ? '#ff5252' : '#448aff';
    box(cx - 5, cy - 16, 10, 8, 2, '#ddd'); box(cx - 8, cy - 18, 16, 4, 2, '#8d6e63');
    circ(cx, cy + 3, 13, 'rgba(255,255,255,.7)'); circ(cx, cy + 5, 10, col);
    circ(cx - 4, cy, 2.5, 'rgba(255,255,255,.8)');
  } else if (c === 'a' || c === 'd') {
    const col = c === 'a' ? '#ff4d6d' : '#29b6f6';
    poly([[cx, cy - 15], [cx + 14, cy - 3], [cx, cy + 15], [cx - 14, cy - 3]], col);
    poly([[cx, cy - 15], [cx + 14, cy - 3], [cx, cy - 3]], 'rgba(255,255,255,.4)');
  } else if (c === '>' || c === '<') {
    box(x + 4, y + 4, T - 8, T - 8, 8, '#ce93d8');
    const d = c === '>' ? -1 : 1;
    poly([[cx, cy + d * 12], [cx + 12, cy - d * 6], [cx - 12, cy - d * 6]], '#fff');
  } else if (c === 'H') {
    ctx.beginPath(); ctx.ellipse(cx, cy + 6, 20, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ff80ab'; ctx.fill();
    box(cx - 11, cy - 14, 22, 20, 7, '#ff80ab'); box(cx - 11, cy - 2, 22, 5, 0, '#fff');
    circ(cx + 7, cy - 4, 3, '#ffd54f');
  }
}

/* ---------- 主題:牆、地面裝飾 ---------- */
function hash(x, y) { return (x * 73 + y * 151 + floor * 31) % 11; }

function drawWall(px, py, x, y, th) {
  const s = th.ws;
  box(px + 1, py + 1, T - 2, T - 2, 6, th.wall);
  if (s === 'brick') {
    ctx.fillStyle = 'rgba(0,0,0,.15)';
    ctx.fillRect(px + 2, py + T / 2, T - 4, 2);
    ctx.fillRect(px + T / 3, py + 3, 2, T / 2 - 3);
    ctx.fillRect(px + 2 * T / 3, py + T / 2, 2, T / 2 - 3);
    if (hash(x, y) % 4 === 0) box(px + 16, py + 16, 14, 16, 3, '#fff59d');
  } else if (s === 'hedge') {
    [[12, 12], [34, 14], [22, 28], [10, 36], [36, 36]].forEach(p => circ(px + p[0], py + p[1], 8, '#81c784'));
    if (hash(x, y) % 3 === 0) circ(px + 24, py + 20, 3.5, '#f48fb1');
  } else if (s === 'stripe') {
    for (let i = -1; i < 4; i++)
      poly([[px + i * 14, py + T], [px + i * 14 + 7, py + T], [px + i * 14 + 7 + T, py], [px + i * 14 + T, py]], 'rgba(255,255,255,.55)');
  } else if (s === 'crystal') {
    poly([[px + 24, py + 6], [px + 38, py + 24], [px + 24, py + 42], [px + 10, py + 24]], 'rgba(255,255,255,.4)');
    poly([[px + 24, py + 6], [px + 38, py + 24], [px + 24, py + 24]], 'rgba(255,255,255,.4)');
  } else if (s === 'cloud') {
    circ(px + 14, py + 28, 10, '#fff'); circ(px + 26, py + 22, 12, '#fff'); circ(px + 36, py + 30, 9, '#fff');
  }
  if (y === 0) poly([[px, py + 8], [px + T / 2, py - 6], [px + T, py + 8]], th.roof);
}

function drawDeco(type, px, py, th) {
  const x = px + 12, y = py + 34;
  if (type === 'lamp') { box(x - 1, y - 14, 3, 18, 1, '#78909c'); circ(x, y - 16, 5, '#ffe082'); }
  else if (type === 'flower') { [[-4,0],[4,0],[0,-4],[0,4]].forEach(p => circ(x + p[0], y + p[1], 3, '#f48fb1')); circ(x, y, 2.5, '#fff59d'); }
  else if (type === 'lolli') { box(x - 1, y - 2, 3, 14, 1, '#fff'); circ(x, y - 4, 6, '#f06292'); circ(x, y - 4, 2.5, '#fff'); }
  else if (type === 'crystal') poly([[x, y - 12], [x + 6, y], [x, y + 6], [x - 6, y]], '#4dd0e1');
  else if (type === 'gear') { circ(x, y, 7, '#bcaaa4'); circ(x, y, 3, th.fa); }
  else if (type === 'shard') poly([[x - 6, y + 4], [x, y - 10], [x + 6, y + 4]], 'rgba(176,190,197,.9)');
  else if (type === 'cloud') { circ(x - 4, y, 5, '#fff'); circ(x + 3, y - 2, 6, '#fff'); circ(x + 8, y + 1, 4, '#fff'); }
  else if (type === 'moon') { circ(x, y, 6, '#fff59d'); circ(x + 3, y - 2, 5, th.fa); }
  else if (type === 'star') poly([[x, y - 8], [x + 3, y - 2], [x + 8, y], [x + 3, y + 2], [x, y + 8], [x - 3, y + 2], [x - 8, y], [x - 3, y - 2]], '#ffd54f');
}

/* ---------- 主繪製 ---------- */
function draw() {
  const m = maps[floor], th = theme();
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  m.forEach((row, y) => row.forEach((c, x) => {
    const px = x * T, py = y * T;
    ctx.fillStyle = (x + y) % 2 ? th.fa : th.fb;
    ctx.fillRect(px, py, T, T);
    if (c === '#') drawWall(px, py, x, y, th);
    else if (MONSTERS[c]) drawSpirit(px, py, mon(c));
    else if (c === '.') { if (hash(x, y) < 2) drawDeco(th.deco, px, py, th); }
    else drawItem(c, px, py);
  }));
  if (pet.x !== hero.x || pet.y !== hero.y) drawPet(pet.x * T, pet.y * T);
  drawPinkie(hero.x * T, hero.y * T);
  document.getElementById('stats').innerHTML =
    `<span class="fl">✦ ${LEVELS[floor].name} ✦</span>` +
    `<span>❤️ ${hero.hp}</span><span>⚔️ ${hero.atk}</span><span>🛡️ ${hero.def}</span>` +
    `<span>🔑 ${hero.ky}</span><span>🗝️ ${hero.kb}</span>`;
}

/* ---------- 戰鬥 ---------- */
function fight(id) {
  const mo = mon(id);
  const pd = hero.atk - mo.def, md = Math.max(0, mo.atk - hero.def);
  if (pd <= 0) { say(`打唔穿${mo.n}!先搵寶石變強啦`); return false; }
  const turns = Math.ceil(mo.hp / pd);
  const loss = (turns - 1) * md;
  if (loss >= hero.hp) { say(`打${mo.n}會輸(要蝕 ${loss} 血)!`); return false; }
  hero.hp = hero.hp - loss + 3;
  say(`打贏${mo.n}!蝕咗 ${loss} 血,Mochi 幫你回 3 血 🦊`);
  return true;
}

/* ---------- 移動 ---------- */
function move(dx, dy) {
  if (over || DLG.open) return;
  const nx = hero.x + dx, ny = hero.y + dy, m = maps[floor];
  if (!m[ny] || !m[ny][nx]) return;
  const c = m[ny][nx];
  if (c === '#') return;
  if (c === 'y') { if (!hero.ky) { say('要黃鎖匙先開到門'); return; } hero.ky--; }
  else if (c === 'b') { if (!hero.kb) { say('要藍鎖匙先開到門'); return; } hero.kb--; }
  else if (MONSTERS[c]) { if (!fight(c)) return; }
  else if (c === 'Y') { hero.ky++; say('執到黃鎖匙'); }
  else if (c === 'B') { hero.kb++; say('執到藍鎖匙'); }
  else if (c === 'r') { hero.hp += 40; say('紅藥水 +40 血'); }
  else if (c === 'u') { hero.hp += 100; say('藍藥水 +100 血'); }
  else if (c === 'a') { hero.atk += 3; say('攻擊 +3'); }
  else if (c === 'd') { hero.def += 3; say('防禦 +3'); }
  else if (c === '>' || c === '<') {
    const to = floor + (c === '>' ? 1 : -1);
    if (!maps[to]) { say('前面未開放'); return; }
    floor = to;
    const back = c === '>' ? '<' : '>';
    maps[floor].forEach((row, y) => row.forEach((k, x) => {
      if (k === back) { hero.x = x; hero.y = y; }
    }));
    pet.x = hero.x; pet.y = hero.y;
    say(LEVELS[floor].name);
    draw(); enterFloor(floor); return;
  }
  else if (c === 'H') { over = true; say('🎉 搵返頂帽!Pinkie 返到屋企喇!'); DLG.show(STORY.ending, null, '完 ✦'); }
  m[ny][nx] = '.';
  pet.x = hero.x; pet.y = hero.y;
  hero.x = nx; hero.y = ny;
  draw();
}

/* ---------- 控制 ---------- */
const KEYS = {
  ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1],
  ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0]
};
document.addEventListener('keydown', e => {
  const k = KEYS[e.key];
  if (k) { e.preventDefault(); move(k[0], k[1]); }
});
const PAD = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
document.querySelectorAll('#pad button').forEach(b =>
  b.onclick = () => move(...PAD[b.dataset.k]));

draw();
DLG.show(STORY.prologue, () => enterFloor(0), '開始旅程 ✦');
