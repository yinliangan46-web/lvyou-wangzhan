/* 3D 足迹地球仪（ES Module，three.js）—— 由 album.js 通过 window.MYL_GLOBE 注入点位与记录 */
import * as THREE from './lib/three.module.js';

(function () {
  var data = window.MYL_GLOBE;
  var host = document.getElementById('globe');
  if (!data || !host || !data.points || !data.points.length) return;

  var points = data.points, recs = data.recs || [];
  var renderer, scene, camera, group, ready = false, running = false, raf = 0;
  var raycaster, pointer = new THREE.Vector2();
  var dragging = false, px = 0, py = 0, rotX = 0.25, rotY = 0;
  var pickables = [];
  var failed = false;

  function $(id) { return document.getElementById(id); }

  /* WebGL 不可用（老浏览器 / 隐私模式 / 无头沙箱）时：隐藏 3D 容器，回退平面地图，不抛未捕获错误 */
  function fallback() {
    failed = true;
    try { host.hidden = true; } catch (e) {}
    var mapHost = $('skyMap');
    if (mapHost) { mapHost.hidden = false; }
    var fb = $('sky'); if (fb) fb.hidden = false;
    if (window.__albumMap && window.L) {
      window.__albumMap.invalidateSize();
    }
    window.MYL_GLOBE_HOOKS = { start: function () {}, stop: function () {} };
  }

  function llToVec(lon, lat, R) {
    var phi = (90 - lat) * Math.PI / 180;
    var theta = (lon + 180) * Math.PI / 180;
    return new THREE.Vector3(
      -R * Math.sin(phi) * Math.cos(theta),
       R * Math.cos(phi),
       R * Math.sin(phi) * Math.sin(theta)
    );
  }

  function buildPopup() {
    var pop = document.createElement('div');
    pop.className = 'globe-pop';
    pop.id = 'globePop';
    pop.hidden = true;
    pop.innerHTML =
      '<button type="button" class="gp-x" id="gpX" aria-label="关闭">×</button>' +
      '<div class="gp-img"><img id="gpImg" alt="" /></div>' +
      '<div class="gp-body"><b id="gpCity"></b><span id="gpMeta"></span><p id="gpSpot"></p></div>';
    host.appendChild(pop);
    $('gpX').addEventListener('click', function () { pop.hidden = true; });
  }

  function init() {
    var w = host.clientWidth, h = host.clientHeight || 420;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, w / h, 1, 1000);
    camera.position.set(0, 0, 230);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.touchAction = 'pan-y';
    host.appendChild(renderer.domElement);

    group = new THREE.Group();
    scene.add(group);

    var globe = new THREE.Mesh(
      new THREE.SphereGeometry(100, 48, 48),
      new THREE.MeshBasicMaterial({ color: 0x161b22, transparent: true, opacity: .96 })
    );
    group.add(globe);
    var wire = new THREE.Mesh(
      new THREE.SphereGeometry(100.6, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0x2a3340, wireframe: true, transparent: true, opacity: .3 })
    );
    group.add(wire);

    var mat = new THREE.MeshBasicMaterial({ color: 0xc8ff3d });
    var glowMat = new THREE.MeshBasicMaterial({ color: 0xc8ff3d, transparent: true, opacity: .16 });
    points.forEach(function (p) {
      var v = llToVec(p.lon, p.lat, 100);
      var m = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 12), mat);
      m.position.copy(v);
      m.userData = p;
      group.add(m);
      var g = new THREE.Mesh(new THREE.SphereGeometry(7, 12, 12), glowMat);
      g.position.copy(v);
      group.add(g);
      pickables.push(m);
    });

    raycaster = new THREE.Raycaster();
    bindPointer();
    buildPopup();
    ready = true;
  }

  function setPointer(e) {
    var r = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  }
  function pick(e) {
    setPointer(e);
    raycaster.setFromCamera(pointer, camera);
    var hit = raycaster.intersectObjects(pickables);
    return hit.length ? hit[0].object.userData : null;
  }

  function openCity(p) {
    var recsHere = recs.filter(function (r) { return r.city === p.city; });
    $('gpCity').textContent = p.city;
    $('gpMeta').textContent = p.n + ' 处足迹 · ' + (p.prov || '');
    var spots = recsHere.map(function (r) { return r.spot; }).filter(Boolean);
    $('gpSpot').textContent = spots.slice(0, 3).join(' · ');
    var img = $('gpImg');
    img.removeAttribute('src');
    var key = recsHere[0] && recsHere[0].key;
    /* MYLPhoto.get 同步返回照片 src（无照片为空串），不要当 Promise */
    if (window.MYLPhoto && key) {
      var src = window.MYLPhoto.get(key);
      if (src) img.src = src;
    }
    $('globePop').hidden = false;
  }

  function bindPointer() {
    var el = renderer.domElement;
    el.addEventListener('pointerdown', function (e) {
      dragging = true; px = e.clientX; py = e.clientY;
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
    });
    el.addEventListener('pointermove', function (e) {
      if (dragging) {
        rotY += (e.clientX - px) * 0.005;
        rotX += (e.clientY - py) * 0.005;
        rotX = Math.max(-0.9, Math.min(0.9, rotX));
        px = e.clientX; py = e.clientY;
      } else {
        el.style.cursor = pick(e) ? 'pointer' : 'grab';
      }
    });
    el.addEventListener('pointerup', function (e) {
      if (dragging) { var p = pick(e); if (p) openCity(p); }
      dragging = false;
    });
  }

  function loop() {
    if (!running) return;
    if (!dragging) rotY += 0.0016;
    group.rotation.y = rotY;
    group.rotation.x = rotX;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (failed) return;
    if (!ready) {
      try { init(); } catch (err) { fallback(); return; }
    }
    if (!ready) { fallback(); return; }
    running = true; loop();
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  window.MYL_GLOBE_HOOKS = { start: start, stop: stop };

  window.addEventListener('resize', function () {
    if (ready && !host.hidden && renderer) {
      var w = host.clientWidth, h = host.clientHeight || 420;
      camera.aspect = w / h; camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
  });

  start();
})();
