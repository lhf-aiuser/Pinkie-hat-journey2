// 對話系統:DLG.show(lines, onDone, lastLabel)
// lines: [{ w:'p'|'m'|'n', t:'文字' }]  p=Pinkie  m=Mochi  n=旁白
const DLG = (() => {
  const el = document.getElementById('dlg');
  const pimg = document.getElementById('pimg'), pfb = document.getElementById('pfb');
  const mcv = document.getElementById('mcv');
  const dname = document.getElementById('dname'), dline = document.getElementById('dline');
  const dnext = document.getElementById('dnext');
  let lines = [], i = 0, cb = null, label = '出發 ✦', typing = false, timer = null;
  const api = { open: false };

  function drawMochiPortrait() {
    const c = mcv.getContext('2d'); c.clearRect(0, 0, 140, 140);
    const circ = (x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); };
    const tri = (p, f) => { c.beginPath(); c.moveTo(...p[0]); c.lineTo(...p[1]); c.lineTo(...p[2]); c.closePath(); c.fillStyle = f; c.fill(); };
    tri([[22, 62], [30, 8], [66, 40]], '#cfd8e3'); tri([[118, 62], [110, 8], [74, 40]], '#cfd8e3');
    tri([[30, 52], [34, 22], [54, 40]], '#f8bbd0'); tri([[110, 52], [106, 22], [86, 40]], '#f8bbd0');
    circ(70, 80, 46, '#eceff4'); circ(48, 92, 20, '#fff'); circ(92, 92, 20, '#fff');
    circ(52, 74, 5, '#3e2723'); circ(88, 74, 5, '#3e2723');
    circ(54, 72, 1.8, '#fff'); circ(90, 72, 1.8, '#fff');
    circ(36, 88, 7, 'rgba(255,105,150,.5)'); circ(104, 88, 7, 'rgba(255,105,150,.5)');
    circ(70, 90, 4.5, '#ff7043');
    c.beginPath(); c.arc(70, 94, 7, 0.1 * Math.PI, 0.9 * Math.PI); c.strokeStyle = '#3e2723'; c.lineWidth = 2; c.stroke();
    circ(70, 130, 8, '#ffd54f'); circ(70, 132, 2, '#ff8f00');
  }
  drawMochiPortrait();
  const mimg = new Image();
  mimg.onload = () => { const c = mcv.getContext('2d'); c.clearRect(0, 0, 140, 140); c.drawImage(mimg, 0, 0, 140, 140); };
  mimg.src = 'assets/mochi.png';
  pimg.onerror = () => { pimg.style.display = 'none'; pfb.style.display = 'block'; };

  function finishTyping() {
    clearInterval(timer); typing = false;
    dline.textContent = lines[i].t;
    dnext.textContent = (i === lines.length - 1) ? label : '▶';
  }
  function render() {
    const l = lines[i];
    el.className = l.w;
    pimg.parentElement.style.display = l.w === 'p' ? 'block' : 'none';
    mcv.style.display = l.w === 'm' ? 'block' : 'none';
    dname.textContent = l.w === 'p' ? 'Pinkie' : l.w === 'm' ? 'Mochi' : '';
    dline.textContent = ''; dnext.textContent = '';
    let k = 0; typing = true; clearInterval(timer);
    timer = setInterval(() => {
      k++; dline.textContent = l.t.slice(0, k);
      if (k >= l.t.length) finishTyping();
    }, 32);
  }
  function close() {
    el.hidden = true; api.open = false;
    const f = cb; cb = null; if (f) f();
  }
  function next() {
    if (!api.open) return;
    if (typing) { finishTyping(); return; }
    i++;
    if (i >= lines.length) close(); else render();
  }
  api.show = (ls, done, lastLabel) => {
    lines = ls; i = 0; cb = done || null; label = lastLabel || '出發 ✦';
    api.open = true; el.hidden = false; render();
  };
  el.addEventListener('click', next);
  document.addEventListener('keydown', e => {
    if (api.open && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); next(); }
  });
  return api;
})();
