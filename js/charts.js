/* =========================================================================
   Tiny dependency-free SVG charts with hover tooltips.
   bar · line · donut · gauge.  All colours come from CSS tokens.
   ========================================================================= */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const registry = new Set();
  const tt = () => document.getElementById('tt');

  let showTip = function (x, y, html) { const t = tt(); t.innerHTML = html; t.hidden = false; t.style.left = x + 'px'; t.style.top = y + 'px'; }
  function hideTip() { const t = tt(); if (t) t.hidden = true; }

  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  }
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function svgFor(host, h) {
    host.innerHTML = '';
    const w = Math.max(240, host.clientWidth);
    const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, height: h, role: 'img' }, host);
    return { svg, w, h };
  }
  // bar with 4px rounded top, square at baseline
  function barPath(x, y, w, h, r) {
    r = Math.min(r, w / 2, h);
    return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  }
  function register(host, draw) {
    host.__draw = draw; registry.add(host); draw();
  }
  // touch devices: hide the tooltip when tapping elsewhere or scrolling, and after a few seconds
  let tipTimer;
  const origShow = showTip;
  showTip = function (x, y, html) { origShow(x, y, html); clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 2500); };
  document.addEventListener('touchstart', (e) => { if (!e.target.closest || !e.target.closest('.chart')) hideTip(); }, { passive: true });
  window.addEventListener('scroll', () => hideTip(), { passive: true });
  const fit = (label, px) => { const max = Math.max(3, Math.floor(px / 6.4)); return label.length > max ? label.slice(0, max - 1) + '…' : label; };
  let rt;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => registry.forEach((h) => (document.body.contains(h) ? h.__draw() : registry.delete(h))), 120);
  });

  /** Vertical bars, single series. opts: labels, values, color, fmt, height */
  function bar(host, o) {
    register(host, () => {
      const H = o.height || 220, m = { t: 12, r: 8, b: 26, l: 44 };
      const { svg, w } = svgFor(host, H);
      svg.setAttribute('aria-label', o.title || 'Bar chart');
      const iw = w - m.l - m.r, ih = H - m.t - m.b;
      const max = niceMax(Math.max(...o.values));
      const fmt = o.fmt || ((v) => v);
      const g = el('g', { class: 'axis' }, svg);
      for (let i = 0; i <= 4; i++) {
        const y = m.t + ih - (ih * i) / 4;
        if (i) el('line', { x1: m.l, x2: w - m.r, y1: y, y2: y, class: 'grid-line' }, g);
        const t = el('text', { x: m.l - 8, y: y + 4, 'text-anchor': 'end' }, g); t.textContent = (o.axisFmt || fmt)((max * i) / 4);
      }
      el('line', { x1: m.l, x2: w - m.r, y1: m.t + ih, y2: m.t + ih, class: 'base-line' }, svg);
      const step = iw / o.values.length, bw = Math.max(6, Math.min(44, step * 0.62));
      const every = Math.ceil(o.labels.length / Math.max(1, Math.floor(iw / 46)));
      o.values.forEach((v, i) => {
        const x = m.l + step * i + (step - bw) / 2, bh = (ih * v) / max, y = m.t + ih - bh;
        const p = el('path', { d: barPath(x, y, bw, Math.max(bh, 0.5), 4), style: `fill:${(o.colors && o.colors[i]) || o.color || 'var(--brand)'}` }, svg);
        if (i % every === 0) { const t = el('text', { x: x + bw / 2, y: H - 8, 'text-anchor': 'middle', class: 'axis' }, svg); t.textContent = fit(String(o.labels[i]), step * every - 4); }
        const hit = el('rect', { x: m.l + step * i, y: m.t, width: step, height: ih, fill: 'transparent' }, svg);
        const on = (ev) => { p.style.opacity = 0.8; const r = hit.getBoundingClientRect(); showTip(r.left + r.width / 2, host.getBoundingClientRect().top + y, `<div>${o.labels[i]}</div><b>${fmt(v)}</b>`); };
        hit.addEventListener('mousemove', on); hit.addEventListener('touchstart', on, { passive: true });
        hit.addEventListener('mouseleave', () => { p.style.opacity = 1; hideTip(); });
      });
    });
  }

  /** Multi-series line with crosshair. opts: labels, series:[{name, values, color}], fmt, min, max */
  function line(host, o) {
    register(host, () => {
      const H = o.height || 230, m = { t: 14, r: 14, b: 26, l: 40 };
      const { svg, w } = svgFor(host, H);
      svg.setAttribute('aria-label', o.title || 'Line chart');
      const iw = w - m.l - m.r, ih = H - m.t - m.b;
      const all = o.series.flatMap((s) => s.values);
      const lo = o.min != null ? o.min : 0, hi = o.max != null ? o.max : niceMax(Math.max(...all));
      const fmt = o.fmt || ((v) => v);
      const X = (i) => m.l + (iw * i) / (o.labels.length - 1), Y = (v) => m.t + ih - (ih * (v - lo)) / (hi - lo);
      const g = el('g', { class: 'axis' }, svg);
      for (let i = 0; i <= 4; i++) {
        const v = lo + ((hi - lo) * i) / 4, y = Y(v);
        el('line', { x1: m.l, x2: w - m.r, y1: y, y2: y, class: i ? 'grid-line' : 'base-line' }, g);
        const t = el('text', { x: m.l - 8, y: y + 4, 'text-anchor': 'end' }, g); t.textContent = (o.axisFmt || fmt)(v);
      }
      const every = Math.ceil(o.labels.length / Math.max(1, Math.floor(iw / 44)));
      o.labels.forEach((l, i) => { if (i % every === 0 || i === o.labels.length - 1) { const t = el('text', { x: X(i), y: H - 8, 'text-anchor': 'middle', class: 'axis' }, svg); t.textContent = l; } });
      o.series.forEach((s) => {
        if (o.area && o.series.length === 1) el('path', { d: `M${X(0)},${Y(lo)} ` + s.values.map((v, i) => `L${X(i)},${Y(v)}`).join(' ') + ` L${X(s.values.length - 1)},${Y(lo)}Z`, style: `fill:${s.color};opacity:.1` }, svg);
        el('path', { d: s.values.map((v, i) => `${i ? 'L' : 'M'}${X(i)},${Y(v)}`).join(' '), style: `fill:none;stroke:${s.color};stroke-width:2;stroke-linejoin:round;stroke-linecap:round` }, svg);
        const li = s.values.length - 1; // end marker + direct label
        el('circle', { cx: X(li), cy: Y(s.values[li]), r: 4, style: `fill:${s.color};stroke:var(--surface);stroke-width:2` }, svg);
      });
      const cross = el('line', { y1: m.t, y2: m.t + ih, class: 'hl', visibility: 'hidden' }, svg);
      const dots = o.series.map((s) => el('circle', { r: 4.5, style: `fill:${s.color};stroke:var(--surface);stroke-width:2`, visibility: 'hidden' }, svg));
      const hit = el('rect', { x: m.l, y: m.t, width: iw, height: ih, fill: 'transparent' }, svg);
      const move = (cx) => {
        const r = svg.getBoundingClientRect(), sx = ((cx - r.left) / r.width) * w;
        const i = Math.max(0, Math.min(o.labels.length - 1, Math.round(((sx - m.l) / iw) * (o.labels.length - 1))));
        cross.setAttribute('x1', X(i)); cross.setAttribute('x2', X(i)); cross.setAttribute('visibility', 'visible');
        o.series.forEach((s, k) => { dots[k].setAttribute('cx', X(i)); dots[k].setAttribute('cy', Y(s.values[i])); dots[k].setAttribute('visibility', 'visible'); });
        const top = Math.min(...o.series.map((s) => Y(s.values[i])));
        showTip(r.left + (X(i) / w) * r.width, r.top + (top / H) * r.height, `<div>${o.labels[i]}</div>` + o.series.map((s) => `<div class="row"><i style="background:${s.color}"></i>${s.name}&nbsp;<b>${fmt(s.values[i])}</b></div>`).join(''));
      };
      hit.addEventListener('mousemove', (e) => move(e.clientX));
      hit.addEventListener('touchmove', (e) => move(e.touches[0].clientX), { passive: true });
      hit.addEventListener('mouseleave', () => { cross.setAttribute('visibility', 'hidden'); dots.forEach((d) => d.setAttribute('visibility', 'hidden')); hideTip(); });
    });
  }

  /** Donut with legend. opts: items:[{label, value, color}], center, sub, fmt */
  function donut(host, o) {
    register(host, () => {
      const size = o.size || 170, r = size / 2, ir = r * 0.64;
      const total = o.items.reduce((a, b) => a + b.value, 0) || 1;
      const fmt = o.fmt || ((v) => v);
      host.innerHTML = `<div class="donut-wrap"><div class="dsvg" style="width:${size}px;height:${size}px;position:relative"></div><div class="donut-legend">${o.items.map((it) => `<div><i style="background:${it.color}"></i>${it.label}<b>${fmt(it.value)}</b></div>`).join('')}</div></div>`;
      const svg = el('svg', { viewBox: `0 0 ${size} ${size}`, width: size, height: size, role: 'img', 'aria-label': o.title || 'Donut chart' }, host.querySelector('.dsvg'));
      let a0 = -Math.PI / 2;
      o.items.forEach((it) => {
        const a1 = a0 + (it.value / total) * Math.PI * 2;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const p = (a, rad) => `${r + rad * Math.cos(a)},${r + rad * Math.sin(a)}`;
        const d = it.value >= total ? `M${r},${r - r}A${r},${r} 0 1 1 ${r - 0.01},0Z` : `M${p(a0, r)}A${r},${r} 0 ${large} 1 ${p(a1, r)}L${p(a1, ir)}A${ir},${ir} 0 ${large} 0 ${p(a0, ir)}Z`;
        const path = el('path', { d, style: `fill:${it.color};stroke:var(--surface);stroke-width:2` }, svg);
        const on = (e) => { path.style.opacity = 0.82; const x = e.touches ? e.touches[0].clientX : e.clientX, y = e.touches ? e.touches[0].clientY : e.clientY; showTip(x, y, `<div class="row"><i style="background:${it.color}"></i>${it.label}</div><b>${fmt(it.value)}</b> · ${Math.round((it.value / total) * 100)}%`); };
        path.addEventListener('mousemove', on); path.addEventListener('touchstart', on, { passive: true });
        path.addEventListener('mouseleave', () => { path.style.opacity = 1; hideTip(); });
        a0 = a1;
      });
      const c = el('text', { x: r, y: r + 2, 'text-anchor': 'middle', style: 'font-size:24px;font-weight:700;fill:var(--ink)' }, svg); c.textContent = o.center != null ? o.center : total;
      const s = el('text', { x: r, y: r + 20, 'text-anchor': 'middle', style: 'font-size:11px;fill:var(--ink-3)' }, svg); s.textContent = o.sub || 'Total';
    });
  }

  /** Semicircle gauge. opts: value (0-100), label, target */
  function gauge(host, o) {
    register(host, () => {
      const w = 220, h = 130, r = 92, cx = w / 2, cy = 112, sw = 16;
      host.innerHTML = '';
      const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, style: `max-width:${w + 40}px;margin:0 auto`, role: 'img', 'aria-label': `${o.label}: ${o.value}%` }, host);
      const arc = (from, to) => { const a0 = Math.PI * (1 - from), a1 = Math.PI * (1 - to); return `M${cx + r * Math.cos(a0)},${cy - r * Math.sin(a0)}A${r},${r} 0 0 1 ${cx + r * Math.cos(a1)},${cy - r * Math.sin(a1)}`; };
      el('path', { d: arc(0, 1), style: `fill:none;stroke:var(--surface-3);stroke-width:${sw};stroke-linecap:round` }, svg);
      el('path', { d: arc(0, o.value / 100), style: `fill:none;stroke:var(--brand);stroke-width:${sw};stroke-linecap:round` }, svg);
      if (o.target) { const a = Math.PI * (1 - o.target / 100); el('line', { x1: cx + (r - 14) * Math.cos(a), y1: cy - (r - 14) * Math.sin(a), x2: cx + (r + 14) * Math.cos(a), y2: cy - (r + 14) * Math.sin(a), style: 'stroke:var(--ink);stroke-width:2' }, svg); }
      const t = el('text', { x: cx, y: cy - 14, 'text-anchor': 'middle', style: 'font-size:34px;font-weight:700;fill:var(--ink)' }, svg); t.textContent = o.value + '%';
      const s = el('text', { x: cx, y: cy + 8, 'text-anchor': 'middle', style: 'font-size:12px;fill:var(--ink-3)' }, svg); s.textContent = o.label + (o.target ? ` · target ${o.target}%` : '');
    });
  }

  window.Charts = { bar, line, donut, gauge, hideTip };
})();
