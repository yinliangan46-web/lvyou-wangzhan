/* 足迹地图控制器（d3-geo + 原生 WebGL / 2D 五模式）
   对照开源模板 photo-travel-homepage-template 移植，适配本站 MYL_GLOBE 打卡数据。
   模式：globe(3D) / street(街道瓦片) / sat(卫星瓦片) / flat(平面) / china(中国轮廓) */
import {
  geoDistance, geoEquirectangular, geoGraticule, geoInterpolate,
  geoMercator, geoOrthographic, geoPath, feature,
} from './lib/d3-geo.mjs';

/* ============================== 类型与色板 ============================== */

const graticule = geoGraticule().step([15, 15])();
const graticuleLight = geoGraticule().step([20, 20])();

const GOLD = {
  bg: '#070709', oceanDeep: '#0d0d12', oceanMid: '#131219',
  grid: 'rgba(205,165,86,.14)', land: '#262119',
  landStroke: 'rgba(229,193,123,.48)', chinaFill: '#5d4620', chinaStroke: '#f5d996',
  rim: 'rgba(235,197,118,.65)', arc: 'rgba(244,211,138,.78)', arcGlow: 'rgba(224,174,78,.25)',
  pinFill: '#e2bc71', pinActive: '#fff0c4', pinText: '#120e07', pinRim: '#110f0c',
  pinHalo: 'rgba(235,196,116,.34)', text: '#f6eedc', pillBg: '#121116',
  pillBorder: 'rgba(229,193,123,.42)',
};

/* ============================== 地理底图数据 ============================== */

let geoReq = 110, geoCache = null, geoDetail = null;

async function loadGeoData(res) {
  const [wRes, cRes] = await Promise.all([
    fetch(`./assets/geo/countries-${res}m.json`),
    fetch('./assets/geo/china.json?v=1'),
  ]);
  if (!wRes.ok) throw new Error('世界底图加载失败');
  if (!cRes.ok) throw new Error('国界数据加载失败');
  const topo = await wRes.json();
  const china = await cRes.json();
  const world = feature(topo, topo.objects.countries);
  const land = {
    type: 'FeatureCollection',
    features: world.features.filter(c => !['156', '158'].includes(String(c.id))),
  };
  land.features.push(china);
  return { land, china };
}

async function ensureGeo() {
  if (geoCache) return geoCache;
  geoCache = await loadGeoData(110).catch(() => loadGeoData(50));
  return geoCache;
}

/* 烘焙等距圆柱世界贴图，供 WebGL GPU 球体零 CPU 采样 */
const atlasCache = new Map();
function bakeAtlas(geo, res, maxTex) {
  const cached = atlasCache.get(res);
  if (cached) return cached;
  const width = res === 50 && maxTex >= 4096 ? 4096 : 2048;
  const height = width / 2;
  const off = document.createElement('canvas');
  off.width = width; off.height = height;
  const ctx = off.getContext('2d', { alpha: false });
  const sea = ctx.createLinearGradient(0, 0, 0, height);
  sea.addColorStop(0, '#0a0a0e'); sea.addColorStop(.5, '#111017'); sea.addColorStop(1, '#09090d');
  ctx.fillStyle = sea; ctx.fillRect(0, 0, width, height);
  const proj = geoEquirectangular().fitExtent([[0, 0], [width, height]], { type: 'Sphere' });
  const path = geoPath(proj, ctx);
  ctx.beginPath(); path(graticuleLight);
  ctx.strokeStyle = 'rgba(205,165,86,.11)'; ctx.lineWidth = width >= 4096 ? 1.2 : .75; ctx.stroke();
  ctx.beginPath(); path(geo.land); ctx.fillStyle = '#28221a'; ctx.fill();
  ctx.strokeStyle = 'rgba(226,189,114,.52)'; ctx.lineWidth = width >= 4096 ? 1.5 : .9; ctx.stroke();
  if (geo.china) {
    ctx.beginPath(); path(geo.china); ctx.fillStyle = '#6b4f22'; ctx.fill();
    ctx.strokeStyle = '#f8dea0'; ctx.lineWidth = width >= 4096 ? 2.4 : 1.4; ctx.stroke();
  }
  atlasCache.set(res, off);
  return off;
}

/* 硬件加速 WebGL 检测（排除 SwiftShader/llvmpipe 软件光栅化） */
let cachedHw = null;
function hasHardwareWebGL() {
  if (cachedHw !== null) return cachedHw;
  try {
    const test = document.createElement('canvas');
    const gl = test.getContext('webgl', { failIfMajorPerformanceCaveat: true })
      || test.getContext('experimental-webgl', { failIfMajorPerformanceCaveat: true });
    if (!gl) { cachedHw = false; return false; }
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) { cachedHw = false; return false; }
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedHw = true; return true;
  } catch { cachedHw = false; return false; }
}

/* ============================== WebGL 球体着色器 ============================== */

const VERT = `
attribute vec2 a_pos; varying vec2 v_uv;
void main(){ v_uv = a_pos*.5+.5; gl_Position = vec4(a_pos,0.,1.); }`;

const FRAG = `
precision highp float; varying vec2 v_uv;
uniform sampler2D u_tex; uniform vec2 u_res; uniform float u_radius;
uniform vec2 u_rot; uniform float u_hasTex;
const float PI = 3.14159265359;
void main(){
  vec2 px = vec2(v_uv.x*u_res.x, (1.-v_uv.y)*u_res.y);
  vec2 center = u_res*.5; vec2 d = (px-center)/max(u_radius,1.);
  vec2 p = vec2(d.x, -d.y); float r2 = dot(p,p); float r = sqrt(r2);
  vec3 bg = vec3(.027,.027,.035);
  float halo = exp(-max(0.,r-.995)*7.8)*.42;
  float hmask = smoothstep(1.36,.98,r);
  vec3 haloC = vec3(.86,.67,.34)*halo*hmask;
  float bgg = exp(-r2*.65)*.055;
  vec3 finalBg = bg + vec3(.75,.56,.25)*bgg + haloC;
  float edgePx = 1.6/max(u_radius,1.);
  float sphere = 1.-smoothstep(1.-edgePx,1.+edgePx,r);
  if (sphere<=.001){ gl_FragColor=vec4(finalBg,1.); return; }
  float xs = sqrt(max(0.,1.-min(r2,1.))); float ys=p.x; float zs=p.y;
  float cLat=cos(u_rot.y), sLat=sin(u_rot.y);
  float X = cLat*xs + sLat*zs; float Y = ys; float Z = -sLat*xs + cLat*zs;
  float phi = asin(clamp(Z,-1.,1.)); float lam = atan(Y,X)-u_rot.x;
  float u = fract(lam/(2.*PI)+.5); float v = clamp(.5-phi/PI,.0005,.9995);
  vec3 texCol = u_hasTex>.5 ? texture2D(u_tex,vec2(u,v)).rgb : vec3(.08,.075,.10);
  vec3 N = normalize(vec3(ys,zs,xs)); vec3 L = normalize(vec3(-.48,.44,.76));
  vec3 V = vec3(0.,0.,1.); vec3 H = normalize(L+V);
  float diff = clamp(dot(N,L),0.,1.); float shade = .58+.56*diff;
  float spec = pow(max(dot(N,H),0.),34.)*.22;
  float fres = pow(1.-clamp(xs,0.,1.),3.1);
  vec3 goldRim = vec3(.95,.79,.44)*fres*.78;
  vec3 specCol = vec3(1.,.90,.66)*spec;
  vec3 globeCol = texCol*shade + specCol + goldRim;
  float rimLine = smoothstep(.972,.996,r)*(1.-smoothstep(.996,1.01,r));
  globeCol += vec3(.98,.85,.55)*rimLine*.45;
  vec3 col = mix(finalBg, globeCol, sphere);
  gl_FragColor = vec4(col,1.);
}`;

class WebGLGlobe {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'gm-canvas gm-gl-canvas';
    const gl = this.canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true })
      || this.canvas.getContext('experimental-webgl');
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;
    this.maxTex = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 2048;
    const vs = this.compile(gl.VERTEX_SHADER, VERT);
    const fs = this.compile(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('shader link failed');
    this.prog = prog; gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(prog, 'u_tex'), 0);
    this.uRes = gl.getUniformLocation(prog, 'u_res');
    this.uRadius = gl.getUniformLocation(prog, 'u_radius');
    this.uRot = gl.getUniformLocation(prog, 'u_rot');
    this.uHasTex = gl.getUniformLocation(prog, 'u_hasTex');
    this.hasTex = false;
  }
  compile(type, src) {
    const gl = this.gl; const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  uploadAtlas(canvas) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.generateMipmap(gl.TEXTURE_2D); this.hasTex = true;
  }
  render(w, h, dpr, radius, rotLon, rotLat) {
    const pw = Math.round(w*dpr), ph = Math.round(h*dpr);
    if (this.canvas.width !== pw || this.canvas.height !== ph) { this.canvas.width = pw; this.canvas.height = ph; }
    const gl = this.gl;
    gl.viewport(0, 0, pw, ph); gl.useProgram(this.prog);
    gl.uniform2f(this.uRes, pw, ph);
    gl.uniform1f(this.uRadius, radius*dpr);
    gl.uniform2f(this.uRot, rotLon*Math.PI/180, rotLat*Math.PI/180);
    gl.uniform1f(this.uHasTex, this.hasTex ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  destroy() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}

/* ============================== 瓦片缓存（Esri 街道/卫星） ============================== */

const tileCache = new Map(); const MAX_TILES = 180;
function tileUrl(style, z, x, y) {
  if (style === 'sat') return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${x}`;
}
function cachedTile(style, z, x, y) {
  const maxIdx = 1 << z; const wx = ((x % maxIdx) + maxIdx) % maxIdx;
  if (y < 0 || y >= maxIdx) return null;
  const c = tileCache.get(`${style}/${z}/${wx}/${y}`);
  return c && c !== 'err' && c.complete && c.naturalWidth > 0 ? c : null;
}
function getTile(style, z, x, y, onLoad) {
  const maxIdx = 1 << z; const wx = ((x % maxIdx) + maxIdx) % maxIdx;
  if (y < 0 || y >= maxIdx) return null;
  const key = `${style}/${z}/${wx}/${y}`;
  const c = tileCache.get(key);
  if (c) { tileCache.delete(key); tileCache.set(key, c);
    if (c !== 'err' && !c.complete) c.onload = onLoad;
    return c !== 'err' && c.complete && c.naturalWidth > 0 ? c : null; }
  const img = new Image(); img.referrerPolicy = 'no-referrer'; img.decoding = 'async';
  img.onload = onLoad; img.onerror = () => { if (tileCache.get(key) === img) tileCache.set(key, 'err'); };
  tileCache.set(key, img);
  if (tileCache.size > MAX_TILES) tileCache.delete(tileCache.keys().next().value);
  img.src = tileUrl(style, z, wx, y);
  return null;
}

/* ============================== 控制器 ============================== */

export class FootprintMapController {
  constructor(wrap, onSelect, initialMode) {
    this.wrap = wrap; this.onSelect = onSelect;
    this.wrap.innerHTML = '';
    this.mode = initialMode || 'globe';
    this.clusters = [];
    this.rotation = [-105, -28, 0]; this.targetRot = null; this.velRot = [0, 0];
    this.zoom = 1.16;
    this.centerLngLat = [68, 36]; this.targetCenter = null; this.streetZoom = 4.2;
    this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    this.autoSpin = !this.reducedMotion.matches;
    this.pointers = new Map(); this.pointerId = null; this.dragMoved = false; this.lastPt = [0, 0];
    this.pinchDist = 0;
    this.spinAfter = 0; this.lastFrame = 0;
    this.hoveredKey = null; this.selectedKey = null;
    this.raf = 0; this.wakeTimer = 0; this.visible = false; this.destroyed = false;
    this.screenPins = []; this.baseDirty = true; this.uploadedRes = null;
    this.glGlobe = null;

    if (hasHardwareWebGL()) {
      try { this.glGlobe = new WebGLGlobe(); this.wrap.appendChild(this.glGlobe.canvas); }
      catch { this.glGlobe = null; }
    }
    this.mode = this.mode === 'globe' && !this.glGlobe ? 'street' : this.mode;

    this.baseCanvas = document.createElement('canvas'); this.baseCanvas.className = 'gm-canvas gm-base-canvas';
    this.baseCtx = this.baseCanvas.getContext('2d', { alpha: false });
    this.canvas = document.createElement('canvas'); this.canvas.className = 'gm-canvas gm-overlay-canvas';
    this.tooltip = document.createElement('div'); this.tooltip.className = 'gm-tooltip'; this.tooltip.hidden = true;
    this.hint = document.createElement('div'); this.hint.className = 'gm-hint';
    this.wrap.appendChild(this.baseCanvas); this.wrap.appendChild(this.canvas);
    this.wrap.appendChild(this.tooltip); this.wrap.appendChild(this.hint);
    this.ctx = this.canvas.getContext('2d', { alpha: true });
    this.syncVisibility(); this.bindEvents();

    this.visObs = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.refresh(); });
    this.visObs.observe(wrap);
    this.sizeObs = new ResizeObserver(() => { this.baseDirty = true; this.requestFrame(); });
    this.sizeObs.observe(wrap);
    document.addEventListener('visibilitychange', this.refresh);
    this.updateHint();
  }

  getMode() { return this.mode; }
  isHardware() { return this.glGlobe !== null; }

  syncVisibility() {
    const useGL = this.mode === 'globe' && this.glGlobe !== null;
    if (this.glGlobe) this.glGlobe.canvas.style.display = useGL ? 'block' : 'none';
    this.baseCanvas.style.display = useGL ? 'none' : 'block';
    this.baseDirty = true;
  }
  updateHint() {
    const m = this.mode;
    if (m === 'globe') this.hint.textContent = this.glGlobe ? 'GPU 硬件加速 · 拖动旋转 · 滚轮缩放 · 点击地点' : '拖动旋转 · 滚轮缩放 · 点击地点';
    else if (m === 'street') this.hint.textContent = '拖动平移 · 滚轮缩放 · 街道底图';
    else if (m === 'sat') this.hint.textContent = '拖动平移 · 滚轮缩放 · 卫星航拍';
    else this.hint.textContent = '拖动平移 · 滚轮缩放 · 点击地点';
  }

  setData(clusters) {
    const shouldCenter = this.clusters.length === 0;
    this.clusters = clusters;
    if (clusters.length && shouldCenter && !this.selectedKey) {
      /* 初始优先定位长沙，缺省取首个足迹城市 */
      const home = clusters.find(c => /长沙/.test(c.label)) || clusters[0];
      this.rotation = [-home.lng, -Math.max(-45, Math.min(45, home.lat * .72)), 0];
      this.centerLngLat = [home.lng, home.lat];
      this.streetZoom = this.mode === 'globe' ? 4.2 : 6.5;
    }
    this.requestFrame();
  }

  setMode(mode) {
    if (mode === this.mode) return;
    this.mode = mode; this.targetRot = null; this.targetCenter = null; this.velRot = [0, 0];
    this.setHover(null);
    if (mode === 'globe') this.zoom = 1.16;
    else if (mode === 'street' || mode === 'sat') {
      if (!this.selectedKey) { this.centerLngLat = [60, 36]; this.streetZoom = 3.2; }
      else this.streetZoom = Math.max(this.streetZoom, 12.5);
    } else if (mode === 'china') {
      const mercY = lat => Math.log(Math.tan(Math.PI/4 + lat*Math.PI/360));
      const fw = Math.max(240, this.wrap.clientWidth - 24);
      const fh = Math.max(200, this.wrap.clientHeight - 24);
      const zx = Math.log2((fw*360)/(256*(135.6-72.8)));
      const zy = Math.log2((fh*2*Math.PI)/(256*(mercY(54.2)-mercY(2.8))));
      const midY = (mercY(54.2)+mercY(2.8))/2;
      this.centerLngLat = [104.2, (Math.atan(Math.sinh(midY))*180)/Math.PI];
      this.streetZoom = Math.max(2.4, Math.min(5.2, Math.min(zx, zy)));
    } else { this.centerLngLat = [45, 30]; this.streetZoom = 2.0; }
    this.syncVisibility(); this.updateHint(); this.requestFrame();
  }

  adjustZoom(f) {
    if (this.mode === 'globe') this.zoom = Math.max(.82, Math.min(6.5, this.zoom*f));
    else this.streetZoom = Math.max(1.8, Math.min(16, this.streetZoom + (f > 1 ? 1.05 : -1.05)));
    this.baseDirty = true; this.pauseAfterInput(); this.requestFrame();
  }
  toggleSpin() { this.autoSpin = !this.autoSpin; this.spinAfter = 0; this.requestFrame(); return this.autoSpin; }
  isSpinning() { return this.autoSpin; }

  flyTo(c) {
    this.selectedKey = c.key; this.velRot = [0, 0];
    if (this.mode === 'globe') {
      const rot = [-c.lng, -Math.max(-78, Math.min(78, c.lat)), 0];
      if (this.reducedMotion.matches) this.rotation = rot; else this.targetRot = rot;
    } else if (this.mode === 'street' || this.mode === 'sat') { this.targetCenter = null; this.centerLngLat = [c.lng, c.lat]; this.streetZoom = 13; }
    else if (this.reducedMotion.matches) this.centerLngLat = [c.lng, c.lat];
    else this.targetCenter = [c.lng, c.lat];
    this.baseDirty = true; this.requestFrame();
  }

  destroy() {
    this.destroyed = true; this.stopFrames();
    this.visObs.disconnect(); this.sizeObs.disconnect();
    document.removeEventListener('visibilitychange', this.refresh);
    this.glGlobe?.destroy();
  }

  pauseAfterInput() { this.spinAfter = performance.now() + 2800; }

  hitPin(ev, tol) {
    const r = this.canvas.getBoundingClientRect();
    const x = ev.clientX - r.left, y = ev.clientY - r.top;
    return this.screenPins.find(p => (x-p.x)**2 + (y-p.y)**2 <= (p.r+tol)**2);
  }
  setHover(hit) {
    const key = hit?.cluster.key ?? null;
    if (key === this.hoveredKey) return;
    this.hoveredKey = key;
    this.tooltip.hidden = !hit;
    this.canvas.style.cursor = hit ? 'pointer' : '';
    if (hit) {
      const { cluster } = hit;
      const lbl = document.createElement('strong'); lbl.textContent = cluster.label;
      const cnt = document.createElement('span'); cnt.textContent = `${cluster.photos.length} 处足迹`;
      const cap = document.createElement('div'); cap.append(lbl, cnt);
      this.tooltip.replaceChildren(cap);
      const thumb = cluster.photos[0] && cluster.photos[0].thumb_url;
      if (thumb) { const t = new Image(); t.src = thumb; t.alt = ''; this.tooltip.prepend(t); }
      this.tooltip.style.left = `${Math.max(8, Math.min(this.wrap.clientWidth - this.tooltip.offsetWidth - 8, hit.x + 12))}px`;
      this.tooltip.style.top = `${Math.max(6, hit.y - 26)}px`;
    }
    this.requestFrame();
  }

  bindEvents() {
    const pdist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

    this.canvas.addEventListener('pointerdown', ev => {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      this.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      this.targetRot = null; this.targetCenter = null; this.velRot = [0, 0];
      this.pauseAfterInput(); this.setHover(null);
      try { this.canvas.setPointerCapture(ev.pointerId); } catch {}
      if (this.pointers.size === 2) {
        const pts = [...this.pointers.values()];
        this.pinchDist = pdist(pts[0], pts[1]);
        this.dragMoved = true;
      } else {
        this.pointerId = ev.pointerId; this.lastPt = [ev.clientX, ev.clientY]; this.dragMoved = false;
      }
    });

    this.canvas.addEventListener('pointermove', ev => {
      if (!this.pointers.has(ev.pointerId)) {
        if (ev.pointerType !== 'touch') this.setHover(this.hitPin(ev, 7) ?? null);
        return;
      }
      this.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      /* 双指捏合缩放 */
      if (this.pointers.size === 2) {
        const pts = [...this.pointers.values()];
        const d = pdist(pts[0], pts[1]);
        if (this.pinchDist > 0) {
          const f = d / this.pinchDist;
          if (Math.abs(f - 1) > .02) this.adjustZoom(f);
        }
        this.pinchDist = d;
        this.baseDirty = true; this.requestFrame();
        return;
      }

      /* 单指拖动 */
      if (this.pointerId !== ev.pointerId) return;
      const dx = ev.clientX - this.lastPt[0], dy = ev.clientY - this.lastPt[1];
      if (!this.dragMoved && Math.hypot(dx, dy) < 3) return;
      this.dragMoved = true;
      if (this.mode === 'globe') {
        const k = .28 / Math.max(.8, this.zoom);
        const dLon = dx*k, dLat = -dy*k;
        this.rotation[0] = ((this.rotation[0]+dLon+540)%360)-180;
        this.rotation[1] = Math.max(-78, Math.min(78, this.rotation[1]+dLat));
        this.velRot = [dLon*.72, dLat*.65];
      } else {
        const dpp = 360/(256*2**this.streetZoom);
        const latScale = Math.cos(this.centerLngLat[1]*Math.PI/180);
        this.centerLngLat[0] = Math.max(-180, Math.min(180, this.centerLngLat[0]-dx*dpp));
        this.centerLngLat[1] = Math.max(-80, Math.min(82, this.centerLngLat[1]+dy*dpp*latScale));
      }
      this.lastPt = [ev.clientX, ev.clientY]; this.baseDirty = true; this.requestFrame();
    });

    const release = ev => {
      this.pointers.delete(ev.pointerId);
      if (this.pointers.size < 2) this.pinchDist = 0;
      if (this.pointers.size === 1) {
        const entry = [...this.pointers.entries()][0];
        this.pointerId = entry[0]; this.lastPt = [entry[1].x, entry[1].y]; this.dragMoved = false;
      } else if (this.pointers.size === 0) {
        this.pointerId = null; this.pauseAfterInput();
        if (ev.type === 'pointerup' && !this.dragMoved) {
          this.velRot = [0, 0];
          const hit = this.hitPin(ev, 9);
          if (hit) { this.flyTo(hit.cluster); this.onSelect(hit.cluster); }
        }
      }
      this.requestFrame();
    };
    this.canvas.addEventListener('pointerup', release);
    this.canvas.addEventListener('pointercancel', release);
    this.canvas.addEventListener('lostpointercapture', release);
    this.canvas.addEventListener('pointerleave', () => this.setHover(null));
    this.canvas.addEventListener('wheel', ev => {
      ev.preventDefault(); this.setHover(null);
      this.adjustZoom(ev.deltaY < 0 ? 1.15 : .87);
    }, { passive: false });
  }

  zoomIn() { this.adjustZoom(1.25); }
  zoomOut() { this.adjustZoom(.8); }

  stopFrames() { cancelAnimationFrame(this.raf); clearTimeout(this.wakeTimer); this.raf = 0; this.wakeTimer = 0; this.lastFrame = 0; }

  refresh = () => {
    if (!this.visible || document.hidden) { this.stopFrames(); return; }
    this.requestFrame();
  };

  requestFrame = () => {
    if (this.raf || this.destroyed || !this.visible || document.hidden) return;
    this.raf = requestAnimationFrame(this.frame);
  };

  frame = now => {
    this.raf = 0;
    if (this.destroyed || !this.visible || document.hidden) return;
    const tiled = this.mode === 'street' || this.mode === 'sat';
    if (!tiled && !geoCache) return;
    const elapsed = this.lastFrame ? Math.min(40, now - this.lastFrame) : 16.7;
    this.lastFrame = now; clearTimeout(this.wakeTimer);

    const hasInertia = this.mode === 'globe' && this.pointerId === null && !this.targetRot &&
      (Math.abs(this.velRot[0]) > .015 || Math.abs(this.velRot[1]) > .015);
    const canSpin = this.mode === 'globe' && this.autoSpin && this.pointerId === null && !this.hoveredKey;
    const spinning = canSpin && now >= this.spinAfter && !this.targetRot && !hasInertia;

    if (this.targetRot) {
      const [tx, ty] = this.targetRot;
      const dx = ((tx-this.rotation[0]+540)%360)-180, dy = ty-this.rotation[1];
      const sp = 1 - .86**(elapsed/16.7);
      this.rotation[0] += dx*sp; this.rotation[1] += dy*sp;
      if (Math.abs(dx) < .16 && Math.abs(dy) < .16) { this.rotation = this.targetRot; this.targetRot = null; }
    } else if (hasInertia) {
      const decay = .91**(elapsed/16.7);
      this.rotation[0] = ((this.rotation[0]+this.velRot[0]+540)%360)-180;
      this.rotation[1] = Math.max(-78, Math.min(78, this.rotation[1]+this.velRot[1]));
      this.velRot[0] *= decay; this.velRot[1] *= decay;
      if (Math.abs(this.velRot[0]) <= .015 && Math.abs(this.velRot[1]) <= .015) this.velRot = [0, 0];
    } else if (spinning) {
      this.rotation[0] = ((this.rotation[0]+elapsed*.008+540)%360)-180;
    } else if (this.targetCenter) {
      const dx = this.targetCenter[0]-this.centerLngLat[0], dy = this.targetCenter[1]-this.centerLngLat[1];
      const sp = 1 - .84**(elapsed/16.7);
      this.centerLngLat[0] += dx*sp; this.centerLngLat[1] += dy*sp;
      if (Math.abs(dx) < .002 && Math.abs(dy) < .002) { this.centerLngLat = this.targetCenter; this.targetCenter = null; }
    }

    const moving = spinning || hasInertia || Boolean(this.targetRot || this.targetCenter) || this.pointerId !== null;
    if (moving) this.baseDirty = true;
    this.draw(moving, now);

    const animateRoute = !this.reducedMotion.matches && this.clusters.length > 1;
    if (spinning || hasInertia || this.targetRot || this.targetCenter || animateRoute) this.requestFrame();
    else if (canSpin) this.wakeTimer = setTimeout(this.requestFrame, Math.max(0, this.spinAfter - now));
  };

  draw(moving, now) {
    const w = this.wrap.clientWidth, h = this.wrap.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(w*dpr), ph = Math.round(h*dpr);
    if (this.canvas.width !== pw || this.canvas.height !== ph) { this.canvas.width = pw; this.canvas.height = ph; this.baseDirty = true; }

    let projection;
    const tiled = this.mode === 'street' || this.mode === 'sat';
    const useGL = this.mode === 'globe' && this.glGlobe !== null;

    if (this.mode === 'globe') {
      const r = Math.min(w, h)*.43*this.zoom;
      projection = geoOrthographic().scale(r).translate([w/2, h/2]).clipAngle(90)
        .precision(useGL ? 1.2 : moving ? 1.5 : .8).rotate(this.rotation);
      if (useGL) this.glGlobe.render(w, h, dpr, r, this.rotation[0], this.rotation[1]);
    } else {
      const baseScale = (256*2**this.streetZoom)/(2*Math.PI);
      projection = geoMercator().center(this.centerLngLat).scale(baseScale)
        .precision(moving ? 1.5 : .8).translate([w/2, h/2]);
    }

    /* 底层 2D 底图 */
    if (!useGL && this.baseDirty) {
      this.baseDirty = false;
      if (this.baseCanvas.width !== pw || this.baseCanvas.height !== ph) { this.baseCanvas.width = pw; this.baseCanvas.height = ph; }
      const bctx = this.baseCtx; bctx.save(); bctx.scale(dpr, dpr);
      bctx.fillStyle = GOLD.bg; bctx.fillRect(0, 0, w, h);

      if (this.mode === 'globe') {
        const r = Math.min(w, h)*.43*this.zoom;
        const g = bctx.createRadialGradient(w/2-r*.25, h/2-r*.25, r*.1, w/2, h/2, r);
        g.addColorStop(0, GOLD.oceanMid); g.addColorStop(1, GOLD.oceanDeep);
        bctx.fillStyle = g; bctx.beginPath(); bctx.arc(w/2, h/2, r, 0, Math.PI*2); bctx.fill();
      }

      const basePath = geoPath(projection, bctx);
      if (tiled) {
        const style = this.mode === 'sat' ? 'sat' : 'street';
        const zInt = Math.max(2, Math.min(16, Math.round(this.streetZoom)));
        const sf = Math.pow(2, this.streetZoom - zInt); const tilePx = 256*sf;
        const lonX = lon => ((lon+180)/360)*Math.pow(2, zInt);
        const latY = lat => { const rad = lat*Math.PI/180;
          return ((1 - Math.log(Math.tan(rad)+1/Math.cos(rad))/Math.PI)/2)*Math.pow(2, zInt); };
        const cTx = lonX(this.centerLngLat[0]), cTy = latY(this.centerLngLat[1]);
        const minTx = Math.floor(cTx - w/(2*tilePx)), maxTx = Math.floor(cTx + w/(2*tilePx));
        const minTy = Math.floor(cTy - h/(2*tilePx)), maxTy = Math.floor(cTy + h/(2*tilePx));
        const redraw = () => { if (this.mode === style) { this.baseDirty = true; this.requestFrame(); } };
        const maxIdx = 1 << zInt;
        bctx.save();
        if (style === 'street' && 'filter' in bctx) {
          bctx.filter = 'invert(.94) hue-rotate(180deg) brightness(.88) contrast(1.06) sepia(.24) saturate(.72)';
        }
        for (let tx = minTx; tx <= maxTx; tx++) for (let ty = minTy; ty <= maxTy; ty++) {
          if (ty < 0 || ty >= maxIdx) continue;
          const dx = w/2 + (tx-cTx)*tilePx, dy = h/2 + (ty-cTy)*tilePx;
          const img = getTile(style, zInt, tx, ty, redraw);
          if (img) { bctx.drawImage(img, dx, dy, tilePx+.65, tilePx+.65); continue; }
          let drewParent = false;
          for (let dz = 1; dz <= 2 && zInt-dz >= 2; dz++) {
            const pz = zInt-dz, factor = 1<<dz;
            const wx = ((tx % maxIdx)+maxIdx)%maxIdx;
            const pImg = cachedTile(style, pz, Math.floor(wx/factor), Math.floor(ty/factor));
            if (pImg) {
              const sw = pImg.naturalWidth/factor, sh = pImg.naturalHeight/factor;
              const sx = (wx%factor)*sw, sy = (ty%factor)*sh;
              bctx.drawImage(pImg, sx, sy, sw, sh, dx, dy, tilePx+.65, tilePx+.65);
              drewParent = true; break;
            }
          }
          if (!drewParent) { bctx.fillStyle = style === 'street' ? '#e7e2d8' : '#0e0e13'; bctx.fillRect(dx, dy, tilePx+.65, tilePx+.65); }
        }
        bctx.restore();
      } else if (geoCache) {
        bctx.beginPath(); basePath(graticule); bctx.strokeStyle = GOLD.grid; bctx.lineWidth = .7; bctx.stroke();
        bctx.beginPath(); basePath(geoCache.land); bctx.fillStyle = GOLD.land; bctx.fill();
        bctx.strokeStyle = GOLD.landStroke; bctx.lineWidth = .85; bctx.stroke();
        if (geoCache.china) {
          bctx.beginPath(); basePath(geoCache.china); bctx.fillStyle = GOLD.chinaFill; bctx.fill();
          bctx.strokeStyle = GOLD.chinaStroke; bctx.lineWidth = 1.25; bctx.stroke();
        }
        if (this.mode === 'globe') {
          const r = Math.min(w, h)*.43*this.zoom;
          bctx.beginPath(); bctx.arc(w/2, h/2, r, 0, Math.PI*2);
          bctx.strokeStyle = GOLD.rim; bctx.lineWidth = 1.5; bctx.stroke();
        }
      }
      bctx.restore();
    }

    /* 顶层透明 overlay：航线、彗星、点位 */
    const ctx = this.ctx; ctx.save(); ctx.scale(dpr, dpr); ctx.clearRect(0, 0, w, h);
    const pathGen = geoPath(projection, ctx);
    const centerGeo = [-this.rotation[0], -this.rotation[1]];

    /* 航线：按 clusters 顺序连成大圆弧 */
    if (this.clusters.length > 1) {
      const route = { type: 'LineString', coordinates: this.clusters.map(c => [c.lng, c.lat]) };
      ctx.save();
      ctx.beginPath(); pathGen(route); ctx.strokeStyle = GOLD.arcGlow; ctx.lineWidth = 4.6; ctx.stroke();
      ctx.beginPath(); pathGen(route); ctx.strokeStyle = GOLD.arc; ctx.lineWidth = 1.65;
      ctx.setLineDash([7, 6]);
      if (!this.reducedMotion.matches) ctx.lineDashOffset = -(now*.022);
      ctx.stroke(); ctx.restore();
    }

    /* 点位 + 防重叠标签 */
    this.screenPins = [];
    const placed = [];
    const visible = [];
    for (const c of this.clusters) {
      if (this.mode === 'globe' && geoDistance([c.lng, c.lat], centerGeo) > Math.PI/2 - .04) continue;
      const pt = projection([c.lng, c.lat]); if (!pt) continue;
      const [px, py] = pt;
      if (px < -10 || px > w+10 || py < -10 || py > h+10) continue;
      const active = this.selectedKey === c.key || this.hoveredKey === c.key;
      const rad = Math.min(13, 6.8 + c.photos.length*.95);
      this.screenPins.push({ x: px, y: py, r: rad, cluster: c });
      visible.push({ px, py, rad, cluster: c, active });
      placed.push({ x: px-rad-3, y: py-rad-3, w: (rad+3)*2, h: (rad+3)*2 });
    }

    for (const item of visible) {
      const { px, py, rad, cluster: c, active } = item;
      ctx.beginPath(); ctx.arc(px, py, rad + (active ? 6 : 3.5), 0, Math.PI*2);
      ctx.fillStyle = active ? 'rgba(248,224,158,.36)' : GOLD.pinHalo; ctx.fill();
      ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI*2);
      ctx.fillStyle = active ? GOLD.pinActive : GOLD.pinFill; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = GOLD.pinRim; ctx.stroke();
      ctx.fillStyle = GOLD.pinText; ctx.font = '700 10.5px Inter, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(c.photos.length), px, py+.5);

      ctx.font = '600 11.5px Inter, "PingFang SC", sans-serif';
      const tw = ctx.measureText(c.label).width + 14, th = 20;
      const cands = [[px,py-rad-16],[px,py+rad+16],[px+rad+tw/2+8,py],[px-rad-tw/2-8,py],[px+rad+tw/2+6,py-rad-12],[px-rad-tw/2-6,py+rad+12]];
      let chosen = null;
      for (const [cx, cy] of cands) {
        const bx = cx-tw/2, by = cy-th/2;
        if (bx < 4 || bx+tw > w-4 || by < 4 || by+th > h-4) continue;
        const overlap = placed.some(l => !(bx+tw < l.x || bx > l.x+l.w || by+th < l.y || by > l.y+l.h));
        if (!overlap) { chosen = [cx, cy]; placed.push({ x: bx, y: by, w: tw, h: th }); break; }
      }
      if (chosen || active) {
        const [lx, ly] = chosen || [px, py-rad-16];
        ctx.fillStyle = GOLD.pillBg;
        ctx.beginPath(); ctx.roundRect(lx-tw/2, ly-th/2, tw, th, 10); ctx.fill();
        ctx.strokeStyle = active ? '#f6dfaa' : GOLD.pillBorder; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = GOLD.text; ctx.fillText(c.label, lx, ly+.5);
      }
    }
    ctx.restore();
  }
}

/* ============================== 入口：对接 MYL_GLOBE ============================== */

(function () {
  const host = document.getElementById('globe');
  if (!host) return;
  const data = window.MYL_GLOBE || {};
  const points = data.points || [];
  const recs = data.recs || [];
  if (!points.length) { host.hidden = true; return; }

  const clusters = points.map(p => ({
    key: p.city, label: p.city, lat: p.lat, lng: p.lon,
    photos: recs.filter(r => r.city === p.city).map(r => ({
      key: r.key,
      thumb_url: window.MYLPhoto ? MYLPhoto.get(r.key) : (r.img || ''),
    })),
  }));

  let controller = null;
  let started = false;

  function buildController(mode) {
    if (controller) return;
    controller = new FootprintMapController(host, onSelect, mode);
    controller.setData(clusters);
    ensureGeo().then(geo => {
      geoCache = geo;
      if (controller && controller.glGlobe && controller.uploadedRes !== 110) {
        controller.glGlobe.uploadAtlas(bakeAtlas(geo, 110, controller.glGlobe.maxTex));
        controller.uploadedRes = 110;
      }
      controller.baseDirty = true; controller.requestFrame();
    }).catch(() => {});
  }

  function onSelect(cluster) {
    // 点地点：在票根墙中定位该城（复用现有详情条），此处先把选中信息挂到全局
    window.__albumMapFilterCity = cluster.label;
    if (typeof window.__albumSelectCity === 'function') window.__albumSelectCity(cluster.label);
  }

  function start(mode) {
    buildController(mode || 'globe');
    started = true;
  }
  function stop() {
    if (controller) { controller.destroy(); controller = null; }
    started = false;
  }

  window.MYL_GLOBE_HOOKS = {
    start, stop,
    setMode(m) { if (controller) controller.setMode(m); else start(m); },
    zoomIn() { if (controller) controller.zoomIn(); },
    zoomOut() { if (controller) controller.zoomOut(); },
    getController() { return controller; },
  };

  // 自动启动（硬件 WebGL 不可用时控制器内部回退街道模式）
  start('globe');
})();
