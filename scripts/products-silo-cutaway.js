/* Silos category page: animated 3D cutaway of a cement silo being filled.
   Inlined at the end of the page by build-product-pages.js. three.js (self-hosted) and the mesh of our 6010
   CAD model (export-silo-mesh.py) load only when the figure is about to scroll into view.
   Strings, the mesh path and the silo geometry (mm) come from #silo3d-data. */
(function () {
  'use strict';
  var fig = document.getElementById('silo3d');
  var dataEl = document.getElementById('silo3d-data');
  if (!fig || !dataEl) return;
  var D = JSON.parse(dataEl.textContent);
  var stage = fig.querySelector('.gbx-stage');
  fig.hidden = false;

  var started = false;
  function noGl() { stage.classList.add('nogl'); }
  function load(src, ok) {
    var s = document.createElement('script');
    s.src = src; s.async = true; s.onload = ok; s.onerror = noGl;
    document.head.appendChild(s);
  }
  function start() {
    if (started) return;
    started = true;
    var mesh = function () { load(D.mesh, build); };
    if (window.THREE) mesh(); else load('/assets/vendor/three/three.min.js', mesh);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); start(); }
    }, { rootMargin: '300px' });
    io.observe(stage);
  } else {
    start();
  }

  function build() {
    var T = window.THREE, M = window.Q2M_SILO_MESH;
    if (!T || !M) return noGl();
    var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    var canvas = stage.querySelector('canvas'), renderer;
    try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }); } catch (e) { return noGl(); }
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.localClippingEnabled = true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    /* ---------- dimensions, metres ---------- */
    var G = D.g.geo;
    var R = D.g.ID / 2000, yOut = G.outlet / 1000, yBot = G.barrel_bot / 1000, yTop = G.barrel_top / 1000;
    var yMax = G.top / 1000, rOut = 0.15;
    var HALF = Math.PI * 0.27;                      // half angle of the wall sector cut away, facing the camera
    var TURN = -Math.PI / 4;                        // the legs sit on the CAD axes: view between two of them
    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(30, 1.4, 0.5, 200);
    var target = new T.Vector3(0, yMax * 0.53, 0);
    camera.position.set(0, yMax * 0.93, 23.5);
    camera.lookAt(target);
    var model = new T.Group(); model.rotation.y = TURN; scene.add(model);   // CAD parts and the fill line flow

    scene.add(new T.HemisphereLight(0xffffff, 0x8b97a5, 0.9));
    var key = new T.DirectionalLight(0xffffff, 0.8); key.position.set(10, 20, 14); scene.add(key);
    var back = new T.DirectionalLight(0xffffff, 0.3); back.position.set(-14, 6, -10); scene.add(back);
    var grid = new T.GridHelper(24, 24, 0x8a96a3, 0x8a96a3);
    grid.material.transparent = true; grid.material.opacity = 0.22; scene.add(grid);

    /* ---------- helpers ---------- */
    function mat(color, o) { return new T.MeshStandardMaterial(Object.assign({ color: color, metalness: 0.2, roughness: 0.6 }, o || {})); }
    function V(x, y, z) { return new T.Vector3(x, y, z); }
    function add(mesh, x, y, z) { mesh.position.set(x || 0, y || 0, z || 0); scene.add(mesh); return mesh; }
    function bar(a, b, r, m) {                      // round bar from point a to point b
      var dir = b.clone().sub(a), len = dir.length();
      var mesh = new T.Mesh(new T.CylinderGeometry(r, r, len, 10), m);
      mesh.position.copy(a).addScaledVector(dir, 0.5);
      mesh.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
      scene.add(mesh); return mesh;
    }
    function onCircle(r, theta, y) { return V(r * Math.sin(theta), y, r * Math.cos(theta)); }   // theta 0 faces +z
    function anchor(x, y, z) { var o = new T.Object3D(); return add(o, x, y, z); }
    function turned(x, y, z) { return V(x, y, z).applyAxisAngle(V(0, 1, 0), TURN); }

    /* ---------- the 6010 CAD model ---------- */
    var cut = [new T.Plane(V(Math.cos(HALF), 0, -Math.sin(HALF)), 0), new T.Plane(V(-Math.cos(HALF), 0, -Math.sin(HALF)), 0)];
    var paint = {
      shell: { color: 0xd9bf88, side: T.DoubleSide, clippingPlanes: cut, clipIntersection: true },
      roof: { color: 0xd9bf88, side: T.DoubleSide },
      frame: { color: 0xcfb57e }, fill: { color: 0x8a6f3c },
      safety: { color: 0xf2c200 },
      filter: { color: 0x2a55b0 }, valve: { color: 0x2a55b0 }, relief: { color: 0x2a55b0 }
    };
    function bytes(b64) {
      var raw = atob(b64), out = new Uint8Array(raw.length);
      for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
      return out.buffer;
    }
    M.groups.forEach(function (grp) {
      var mm = new Int16Array(bytes(grp.p)), pos = new Float32Array(mm.length);
      for (var i = 0; i < mm.length; i += 3) {      // CAD (Z up, mm) to scene (Y up, m, ground at 0)
        pos[i] = mm[i] / 1000;
        pos[i + 1] = (mm[i + 2] + G.barrel_bot) / 1000;
        pos[i + 2] = -mm[i + 1] / 1000;
      }
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      geo.setIndex(new T.BufferAttribute(new Uint32Array(bytes(grp.i)), 1));
      var m = mat(paint[grp.g].color, paint[grp.g]);
      m.flatShading = true;
      model.add(new T.Mesh(geo, m));
    });
    var edge = mat(0xfff1cf);
    [-HALF, HALF].forEach(function (th) {           // highlight the cut edges
      bar(onCircle(R, th, yBot), onCircle(R, th, yTop), 0.03, edge);
      bar(onCircle(rOut, th, yOut), onCircle(R, th, yBot), 0.03, edge);
    });

    /* ---------- level sensors and aeration pads (bought-in items, not in the CAD model) ---------- */
    function radiusAt(h) { return h >= yBot ? R : rOut + (R - rOut) * Math.max(0, h - yOut) / (yBot - yOut); }
    var sensorTh = -HALF;                          // on the left cut edge
    function sensor(h) {
      var m = mat(0xd9534f, { emissive: 0x401010 });
      var q = onCircle(radiusAt(h), sensorTh, h);
      add(new T.Mesh(new T.SphereGeometry(0.12, 16, 12), m), q.x, q.y, q.z);
      return { y: h, m: m, at: q };
    }
    var yHigh = yTop - 1.6;                      // full level; leaves headroom for the heap under the roof
    var hi = sensor(yHigh - 0.05), lo = sensor(yBot + 0.2);
    var padY = yOut + (yBot - yOut) * 0.45, pads = [-0.28, 0.28].map(function (k) { return onCircle(radiusAt(padY) + 0.03, k * Math.PI, padY); });
    pads.forEach(function (q) { add(new T.Mesh(new T.SphereGeometry(0.09, 12, 10), mat(0x2a55b0)), q.x, q.y, q.z); });

    // Centre line of the CAD fill line: camlock at the ground, up the side, into the roof.
    var fillPath = [V(1.77, 1.0, 1.09), V(1.55, 1.0, 0.55), V(1.41, 1.45, 0.11), V(1.41, 9.55, 0.11), V(1.24, 9.95, 0.09), V(0.76, 9.99, 0.06)];
    var filterTop = V(-0.49, yMax, 0);

    /* ---------- stored cement, clipped at the current level ---------- */
    var clip = new T.Plane(V(0, -1, 0), yBot);
    var cement = mat(0x8f8b81, { metalness: 0.02, roughness: 0.95, side: T.DoubleSide, clippingPlanes: [clip] });
    var k = 0.895;                               // leaves the internal fill line, near the wall, in view
    add(new T.Mesh(new T.CylinderGeometry(R * k, R * k, yTop - yBot - 0.1, 48, 1, true), cement), 0, (yTop + yBot) / 2 - 0.05, 0);
    add(new T.Mesh(new T.CylinderGeometry(R * k, rOut * k, yBot - yOut, 48, 1, true), cement), 0, (yBot + yOut) / 2, 0);
    // Top of the cement: a heap under the fill inlet (one apex, a ring on the wall).
    var SEG = 48, REPOSE = Math.tan(30 * Math.PI / 180), peak = turned(0.31, 0, 0.06);
    var heap = new T.BufferGeometry(), faces = [];
    heap.setAttribute('position', new T.Float32BufferAttribute(new Float32Array((SEG + 1) * 3), 3));
    for (var n = 0; n < SEG; n++) faces.push(SEG, (n + 1) % SEG, n);
    heap.setIndex(faces);
    var surface = new T.Mesh(heap, mat(0xa8a49a, { metalness: 0, roughness: 1, flatShading: true, side: T.DoubleSide }));
    surface.frustumCulled = false; scene.add(surface);
    function heapHeight(h) { return radiusAt(h) * k * REPOSE; }

    var yLow = yBot - 0.35;
    function setLevel(h) {
      clip.constant = h;
      var r = radiusAt(h) * k, at = heap.attributes.position, off = r / (R * k);
      for (var i = 0; i < SEG; i++) {
        var a = i / SEG * Math.PI * 2;
        at.setXYZ(i, Math.cos(a) * r, h, Math.sin(a) * r);
      }
      at.setXYZ(SEG, peak.x * off, h + heapHeight(h), peak.z * off);
      at.needsUpdate = true;
      [hi, lo].forEach(function (sn) {
        var covered = h >= sn.y;
        sn.m.color.setHex(covered ? 0x46c46a : 0xd9534f);
        sn.m.emissive.setHex(covered ? 0x0f3a1c : 0x401010);
      });
    }

    /* ---------- moving particles ---------- */
    function cloud(n, color, size) {
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
      var pts = new T.Points(g, new T.PointsMaterial({ color: color, size: size, depthTest: false, transparent: true, opacity: 0.95 }));
      pts.frustumCulled = false; model.add(pts);
      return { n: n, pts: pts, at: g.attributes.position };
    }
    var inPipe = cloud(40, 0xf2dfae, 0.2), falling = cloud(110, 0xf2dfae, 0.15), air = cloud(28, 0x9fd4ff, 0.2);
    var lengths = fillPath.slice(1).map(function (q, i) { return fillPath[i].distanceTo(q); });
    var total = lengths.reduce(function (a, b) { return a + b; }, 0), tmp = V(0, 0, 0);
    function alongPipe(u) {
      var d = u * total, i = 0;
      while (i < lengths.length - 1 && d > lengths[i]) { d -= lengths[i]; i++; }
      return tmp.copy(fillPath[i]).lerp(fillPath[i + 1], d / lengths[i]);
    }
    function frac(v) { return v - Math.floor(v); }
    function rand(i) { return frac(Math.sin(i * 127.1) * 43758.5453); }
    function each(c, fn) {
      for (var i = 0; i < c.n; i++) { var q = fn(i); c.at.setXYZ(i, q.x, q.y, q.z); }
      c.at.needsUpdate = true;
    }
    function particles(t, level) {
      var end = fillPath[fillPath.length - 1];
      each(inPipe, function (i) { return alongPipe(frac(i / inPipe.n + t * 0.35)); });
      each(falling, function (i) {
        var u = frac(rand(i) + t * 0.7), spread = u * 0.45;
        return tmp.set(end.x - u * 0.45 + (rand(i + 7) - 0.5) * spread, end.y - u * (end.y - level - heapHeight(level)), end.z + (rand(i + 13) - 0.5) * spread);
      });
      each(air, function (i) {
        var u = frac(rand(i) + t * 0.4), wide = 0.8 + u * 0.9;
        return tmp.set(filterTop.x + (rand(i + 3) - 0.5) * wide, filterTop.y + u * 1.0, filterTop.z + (rand(i + 5) - 0.5) * wide);
      });
    }

    /* ---------- labels ---------- */
    var labels = [];
    function addLabel(text, obj, cls) {
      var el = document.createElement('span'); el.className = 'gbx-lbl ' + cls; el.textContent = text; stage.appendChild(el);
      labels.push({ el: el, obj: obj, v: V(0, 0, 0) });
    }
    var S = D.s;
    function label(text, v, cls) { addLabel(text, anchor(v.x, v.y, v.z), cls || ''); }
    var fillAt = turned(1.41, yBot + 2.4, 0.11), filterAt = turned(-0.49, yMax - 0.5, 0), reliefAt = turned(-0.25, 10.4, 0.95);
    label(S.lFill, V(fillAt.x - 0.85, fillAt.y, fillAt.z));
    label(S.lFilter, V(filterAt.x - 1.7, filterAt.y + 0.2, filterAt.z));
    label(S.lRelief, V(reliefAt.x - 1.5, reliefAt.y - 0.35, reliefAt.z), 'silo3d-extra');
    label(S.lHi, V(-R - 1.1, hi.at.y - 0.4, 0));
    label(S.lLo, V(-R - 1.1, lo.at.y + 0.2, 0));
    label(S.lAer, V(-R - 0.8, padY - 0.1, 0.6), 'silo3d-extra');
    label(S.lValve, V(-1.5, yOut - 0.3, 0.4));
    var status = document.createElement('span'); status.className = 'silo3d-status'; status.textContent = S.filling; stage.appendChild(status);

    /* ---------- size, loop ---------- */
    var size = { w: 1, h: 1 }, dirty = true;
    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      // vertical field of view fits the silo; widen it on narrow stages so the sides stay in view
      camera.fov = camera.aspect < 0.8 ? 2 * Math.atan(Math.tan(15 * Math.PI / 180) * 0.8 / camera.aspect) * 180 / Math.PI : 30;
      camera.updateProjectionMatrix(); size.w = w; size.h = h; dirty = true;
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);
    resize();

    var visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(stage);

    // Filling cycle: the level rises, holds at the high-level sensor, then starts again.
    var FILL = 11, HOLD = 2;
    function pose(t) {
      var level = yLow + (yHigh - yLow) * Math.min(1, (t % (FILL + HOLD)) / FILL);
      setLevel(level);
      particles(t, level);
    }
    var time = FILL * 0.6;   // opens part full; reduced motion keeps this still frame
    pose(time);

    var clock = new T.Clock();
    function frame() {
      requestAnimationFrame(frame);
      var dt = Math.min(clock.getDelta(), 0.05);
      if (!visible || document.hidden || (reduceMotion && !dirty)) return;
      if (!reduceMotion) { time += dt; pose(time); }
      dirty = false;
      scene.updateMatrixWorld();
      camera.updateMatrixWorld();
      for (var j = 0; j < labels.length; j++) {
        var L = labels[j]; L.obj.getWorldPosition(L.v); L.v.project(camera);
        var x = (L.v.x * 0.5 + 0.5) * size.w, yy = (-L.v.y * 0.5 + 0.5) * size.h;
        var half = L.el.offsetWidth / 2;
        x = Math.max(half + 4, Math.min(size.w - half - 4, x));     // keep labels inside the stage
        L.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + yy.toFixed(1) + 'px) translate(-50%,-50%)';
        L.el.classList.add('on');
      }
      renderer.render(scene, camera);
    }
    frame();
  }
})();
