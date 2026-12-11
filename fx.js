(() => {
  const root = document.documentElement;
  const h1 = document.querySelector('.hero h1');
  const hero = document.querySelector('.hero');
  if (!h1 || !hero || matchMedia('(prefers-reduced-motion: reduce)').matches) { root.classList.remove('fx'); return; }

  const COLORS = ['#94d2fb', '#7e98f9', '#b080f6', '#c07cff', '#e59aef', '#f492e7'];
  const finish = () => { root.classList.add('fx-done'); };

  const start = () => {
    const hr = hero.getBoundingClientRect();
    const W = Math.ceil(hr.width), H = Math.ceil(hr.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mobile = W < 720;
    const gap = mobile ? 3 : 4;

    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const o = off.getContext('2d');
    o.textBaseline = 'alphabetic';
    const walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let node;
    while ((node = walker.nextNode())) {
      const cs = getComputedStyle(node.parentElement);
      o.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      o.fillStyle = cs.color;
      const text = node.textContent;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (!ch.trim()) continue;
        range.setStart(node, i); range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        if (!r.width) continue;
        const m = o.measureText(ch);
        const asc = m.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.9;
        const desc = m.fontBoundingBoxDescent || parseFloat(cs.fontSize) * 0.2;
        const base = r.top - hr.top + (r.height - (asc + desc)) / 2 + asc;
        o.fillText(ch, r.left - hr.left, base);
      }
    }

    const data = o.getImageData(0, 0, W, H).data;
    let pts = [];
    for (let y = 0; y < H; y += gap) {
      for (let x = 0; x < W; x += gap) {
        const i = (y * W + x) * 4;
        if (data[i + 3] > 128) pts.push([x + (Math.random() - .5) * gap * .4, y + (Math.random() - .5) * gap * .4, data[i], data[i + 1], data[i + 2]]);
      }
    }
    const max = mobile ? 2600 : 6000;
    if (pts.length > max) {
      const keep = max / pts.length;
      pts = pts.filter(() => Math.random() < keep);
    }
    if (!pts.length) { finish(); return; }

    const cv = document.createElement('canvas');
    cv.className = 'fx-canvas';
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    hero.appendChild(cv);
    const c = cv.getContext('2d');
    c.scale(dpr, dpr);

    let minX = W, maxX = 0;
    pts.forEach(([x]) => { if (x < minX) minX = x; if (x > maxX) maxX = x; });
    const size = mobile ? 1.6 : 2;
    const endR = gap * 0.62;
    const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
    const parts = pts.map(([tx, ty, tr, tg, tb]) => {
      const a = Math.random() * Math.PI * 2;
      const d = Math.max(W, H) * (0.45 + Math.random() * 0.5);
      const t = (tx - minX) / Math.max(1, maxX - minX);
      return {
        sx: W / 2 + Math.cos(a) * d, sy: H / 2 + Math.sin(a) * d,
        tx, ty,
        delay: Math.random() * 500 + t * 300,
        dur: 1100 + Math.random() * 500,
        from: hex(COLORS[Math.min(COLORS.length - 1, Math.floor(t * COLORS.length))]),
        to: [tr, tg, tb],
        r: size * (0.7 + Math.random() * 0.6)
      };
    });

    const ease = (k) => 1 - Math.pow(1 - k, 4);
    const t0 = performance.now();
    const total = Math.max(...parts.map((p) => p.delay + p.dur));
    let doneFlag = false;
    const frame = (now) => {
      const el = now - t0;
      c.clearRect(0, 0, W, H);
      for (const p of parts) {
        const k = Math.min(1, Math.max(0, (el - p.delay) / p.dur));
        const e = ease(k);
        const x = p.sx + (p.tx - p.sx) * e;
        const y = p.sy + (p.ty - p.sy) * e;
        const m = Math.min(1, Math.max(0, (k - 0.55) / 0.45));
        const mm = m * m * (3 - 2 * m);
        const col = p.from.map((v, j) => Math.round(v + (p.to[j] - v) * mm));
        c.globalAlpha = 0.25 + 0.75 * e;
        c.fillStyle = 'rgb(' + col[0] + ',' + col[1] + ',' + col[2] + ')';
        c.beginPath(); c.arc(x, y, p.r + (endR - p.r) * mm, 0, Math.PI * 2); c.fill();
      }
      if (!doneFlag && el > total * 0.9) { doneFlag = true; finish(); }
      if (el < total + 1400) requestAnimationFrame(frame);
      else cv.remove();
    };
    requestAnimationFrame(frame);
  };

  const go = () => requestAnimationFrame(() => requestAnimationFrame(start));
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
  setTimeout(() => { finish(); const cv = document.querySelector('.fx-canvas'); if (cv) setTimeout(() => cv.remove(), 1200); }, 5000);
})();
