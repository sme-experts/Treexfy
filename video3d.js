import * as THREE from './three.module.min.js';

const CHAPTERS = [
  {
    id: 0,
    tag: 'SCENE 01 • ARCHITECTURAL DRONE APPROACH',
    start: 0,
    end: 7,
    headline: 'Curated Commercial Real Estate Campus',
    caption: 'A golden-hour aerial fly-through of modern pre-leased glass towers and landscaped plazas.',
    metric: 'Phase 1: UP Corridor',
  },
  {
    id: 1,
    tag: 'SCENE 02 • STRUCTURED FRACTIONAL FLOORPLATES',
    start: 7,
    end: 14,
    headline: '1 Sq. Ft. Concept — Starting at ₹1,000',
    caption: 'Prime commercial floorplates structured for accessible digital participation without ₹50L+ barriers.',
    metric: 'Target Entry: ₹1,000',
  },
  {
    id: 2,
    tag: 'SCENE 03 • PRE-LEASED COMMERCIAL PODIUM',
    start: 14,
    end: 21,
    headline: 'Tenant-Occupied Retail & Corporate Bays',
    caption: 'Double-height retail fronts, landscaped courtyards, and recurring rental cash-flow potential.',
    metric: '8%–11% Target Yield*',
  },
  {
    id: 3,
    tag: 'SCENE 04 • INSTITUTIONAL SCALE & GOVERNANCE',
    start: 21,
    end: 28,
    headline: 'Diligence-Backed Growth Across India',
    caption: 'Independent title verification, SPV evaluation, and regulated escrow controls by Priya Novatech Pvt. Ltd.',
    metric: '12%–18% Growth Target*',
  },
];

const TOTAL_DURATION = 28;

function createGlassFacadeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#103B47');
  grad.addColorStop(0.5, '#0D2F3A');
  grad.addColorStop(1, '#08222B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 8;
  const cellW = 512 / cols;
  const cellH = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const seed = Math.sin(r * 19.31 + c * 7.13) * 43758.5453;
      const frac = seed - Math.floor(seed);
      const x = c * cellW + 4;
      const y = r * cellH + 6;
      const w = cellW - 8;
      const h = cellH - 14;

      if (frac > 0.56) {
        const wGrad = ctx.createLinearGradient(x, y, x, y + h);
        wGrad.addColorStop(0, 'rgba(254, 240, 199, 0.72)');
        wGrad.addColorStop(1, 'rgba(245, 158, 11, 0.35)');
        ctx.fillStyle = wGrad;
        ctx.fillRect(x, y, w, h);
      } else if (frac > 0.25) {
        const rGrad = ctx.createLinearGradient(x, y, x + w, y + h);
        rGrad.addColorStop(0, 'rgba(110, 231, 183, 0.22)');
        rGrad.addColorStop(1, 'rgba(56, 189, 248, 0.14)');
        ctx.fillStyle = rGrad;
        ctx.fillRect(x, y, w, h);
      } else {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
        ctx.fillRect(x, y, w, h);
      }
    }
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(0, r * cellH, 512, 6);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, r * cellH + 6, 512, 2);
  }

  ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
  for (let c = 0; c <= cols; c++) {
    ctx.fillRect(c * cellW - 1.5, 0, 3, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlazaTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#D6D3CD';
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 8;
  const step = 512 / tiles;
  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      const shade = 205 + (((r * 7 + c * 13) % 5) - 2) * 5;
      ctx.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 9})`;
      ctx.fillRect(c * step + 2, r * step + 2, step - 4, step - 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#0B2E3C');
  grad.addColorStop(0.32, '#1B5E6B');
  grad.addColorStop(0.55, '#6BA39E');
  grad.addColorStop(0.72, '#F6C270');
  grad.addColorStop(0.86, '#F59E0B');
  grad.addColorStop(1.0, '#133126');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function init3DStage() {
  const container = document.getElementById('webgl-stage');
  if (!container) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  } catch {
    container.innerHTML =
      '<div style="display:flex;height:100%;align-items:center;justify-content:center;color:#d1fae5;padding:2rem;text-align:center;">3D WebGL preview is unavailable in this browser context.</div>';
    return;
  }

  const width = container.clientWidth || 960;
  const height = container.clientHeight || 540;
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const canvas = renderer.domElement;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#88A89E', 0.0065);

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 240);
  camera.position.set(28, 13, 30);

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(120, 32, 24),
    new THREE.MeshBasicMaterial({ map: createSkyTexture(), side: THREE.BackSide, fog: false })
  );
  scene.add(skyDome);

  scene.add(new THREE.HemisphereLight('#BCE3EE', '#204532', 0.85));

  const sunLight = new THREE.DirectionalLight('#FFE4B5', 2.4);
  sunLight.position.set(34, 38, 22);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 110;
  const d = 32;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const atriumGlow = new THREE.PointLight('#FBBF24', 4.5, 22);
  atriumGlow.position.set(0, 2.4, 7.5);
  scene.add(atriumGlow);

  const facadeTex = createGlassFacadeTexture();
  const plazaTex = createPlazaTexture();

  const glassMatMain = new THREE.MeshPhysicalMaterial({
    map: facadeTex,
    roughness: 0.16,
    metalness: 0.65,
    reflectivity: 0.9,
    clearcoat: 0.8,
  });
  const limestoneMat = new THREE.MeshStandardMaterial({ color: '#E7E1D6', roughness: 0.72, metalness: 0.08 });
  const darkBronzeMat = new THREE.MeshStandardMaterial({ color: '#2A2F33', roughness: 0.35, metalness: 0.78 });
  const lawnMat = new THREE.MeshStandardMaterial({ color: '#1D5C3A', roughness: 0.9 });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: '#0D5C63',
    roughness: 0.05,
    metalness: 0.25,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88,
  });

  const terrain = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), lawnMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.receiveShadow = true;
  scene.add(terrain);

  const plazaBase = new THREE.Mesh(
    new THREE.BoxGeometry(34, 0.35, 30),
    new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.68 })
  );
  plazaBase.position.set(0, 0.175, 1.5);
  plazaBase.receiveShadow = true;
  scene.add(plazaBase);

  const roadMesh = new THREE.Mesh(
    new THREE.BoxGeometry(90, 0.12, 8.5),
    new THREE.MeshStandardMaterial({ color: '#262B30', roughness: 0.82 })
  );
  roadMesh.position.set(0, 0.06, 20.5);
  roadMesh.receiveShadow = true;
  scene.add(roadMesh);

  const dashMat = new THREE.MeshBasicMaterial({ color: '#FDE68A' });
  for (let x = -38; x <= 38; x += 5) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.03, 0.22), dashMat);
    dash.position.set(x, 0.13, 20.5);
    scene.add(dash);
  }

  const poolFrame = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.35, 5.8), limestoneMat);
  poolFrame.position.set(0, 0.42, 11.8);
  poolFrame.receiveShadow = true;
  scene.add(poolFrame);

  const waterSurface = new THREE.Mesh(new THREE.PlaneGeometry(14.8, 5.0), waterMat);
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.set(0, 0.61, 11.8);
  scene.add(waterSurface);

  const podium = new THREE.Mesh(new THREE.BoxGeometry(22, 3.2, 14), limestoneMat);
  podium.position.set(0, 1.95, 0);
  podium.castShadow = true;
  podium.receiveShadow = true;
  scene.add(podium);

  const retailGlass = new THREE.Mesh(
    new THREE.BoxGeometry(20.6, 2.3, 14.15),
    new THREE.MeshPhysicalMaterial({
      color: '#FDE68A',
      emissive: '#D97706',
      emissiveIntensity: 0.35,
      roughness: 0.15,
      metalness: 0.4,
      transparent: true,
      opacity: 0.78,
    })
  );
  retailGlass.position.set(0, 1.85, 0);
  scene.add(retailGlass);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.32, 3.8), darkBronzeMat);
  canopy.position.set(0, 3.1, 8.2);
  canopy.castShadow = true;
  scene.add(canopy);

  const towerA = new THREE.Mesh(new THREE.BoxGeometry(8.2, 16.5, 7.6), glassMatMain);
  towerA.position.set(-4.6, 11.8, -0.6);
  towerA.castShadow = true;
  scene.add(towerA);

  [-8.75, -4.6, -0.45].forEach((fx) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 17.1, 7.9), limestoneMat);
    fin.position.set(fx, 12.0, -0.6);
    fin.castShadow = true;
    scene.add(fin);
  });

  const crownA = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.7, 8.0), darkBronzeMat);
  crownA.position.set(-4.6, 20.3, -0.6);
  scene.add(crownA);

  const solarPanelMat = new THREE.MeshStandardMaterial({ color: '#0F2942', metalness: 0.85, roughness: 0.2 });
  for (let s = -1; s <= 1; s++) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 4.8), solarPanelMat);
    panel.position.set(-4.6 + s * 2.4, 21.0, -0.6);
    panel.rotation.x = 0.22;
    scene.add(panel);
  }

  const towerB = new THREE.Mesh(new THREE.BoxGeometry(7.6, 12.8, 7.2), glassMatMain);
  towerB.position.set(4.8, 9.9, 0.2);
  towerB.castShadow = true;
  scene.add(towerB);

  [1.0, 4.8, 8.6].forEach((fx) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.38, 13.3, 7.5), limestoneMat);
    fin.position.set(fx, 10.1, 0.2);
    fin.castShadow = true;
    scene.add(fin);
  });

  const skyGarden = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.5, 7.4), lawnMat);
  skyGarden.position.set(4.8, 16.5, 0.2);
  scene.add(skyGarden);

  const skyBridge = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 4.0), glassMatMain);
  skyBridge.position.set(0.2, 11.4, -0.2);
  skyBridge.castShadow = true;
  scene.add(skyBridge);

  const floorHighlightMat = new THREE.MeshBasicMaterial({ color: '#FBBF24', transparent: true, opacity: 0 });
  const floorHighlightA = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.28, 8.3), floorHighlightMat);
  floorHighlightA.position.set(-4.6, 13.4, -0.6);
  scene.add(floorHighlightA);

  const floorHighlightB = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.28, 7.9), floorHighlightMat);
  floorHighlightB.position.set(4.8, 11.4, 0.2);
  scene.add(floorHighlightB);

  const trunkMat = new THREE.MeshStandardMaterial({ color: '#4A3728', roughness: 0.9 });
  const leafMat1 = new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.78 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.75 });

  const createTree = (x, y, z, s = 1) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 1.5 * s, 8), trunkMat);
    trunk.position.y = 0.75 * s;
    trunk.castShadow = true;
    g.add(trunk);
    const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05 * s, 1), leafMat1);
    c1.position.set(0, 2.1 * s, 0);
    c1.castShadow = true;
    g.add(c1);
    const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75 * s, 1), leafMat2);
    c2.position.set(0.45 * s, 1.85 * s, 0.35 * s);
    c2.castShadow = true;
    g.add(c2);
    g.position.set(x, y, z);
    scene.add(g);
  };

  [
    [-13.5, 0.35, 11.5, 1.15],
    [-14.2, 0.35, 5.5, 1.25],
    [-13.2, 0.35, -3.5, 1.1],
    [13.5, 0.35, 11.5, 1.15],
    [14.2, 0.35, 5.0, 1.3],
    [13.4, 0.35, -4.0, 1.05],
    [-10.5, 0.35, 14.2, 0.95],
    [10.5, 0.35, 14.2, 0.95],
    [3.0, 16.75, -1.5, 0.65],
    [6.4, 16.75, 1.6, 0.65],
  ].forEach(([x, y, z, s]) => createTree(x, y, z, s));

  const bollardBulbMat = new THREE.MeshBasicMaterial({ color: '#FDE68A' });
  [-8.5, -5.5, 5.5, 8.5].forEach((bx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.75, 8), darkBronzeMat);
    post.position.set(bx, 0.72, 15.2);
    scene.add(post);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), bollardBulbMat);
    bulb.position.set(bx, 1.12, 15.2);
    scene.add(bulb);
  });

  const skylineMat = new THREE.MeshStandardMaterial({ color: '#1A3B3D', roughness: 0.7, metalness: 0.3 });
  [
    [-38, -28, 7, 15, 7],
    [-26, -34, 8, 21, 7],
    [-12, -38, 9, 17, 8],
    [16, -36, 8, 22, 8],
    [30, -30, 7, 16, 7],
    [42, -22, 6, 13, 6],
  ].forEach(([x, z, w, h, d]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), skylineMat);
    b.position.set(x, h / 2, z);
    scene.add(b);
  });

  const cars = [];
  const carColors = ['#E2E8F0', '#F59E0B', '#10B981', '#94A3B8'];
  for (let i = 0; i < 4; i++) {
    const car = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.65, 1.05),
      new THREE.MeshStandardMaterial({ color: carColors[i], metalness: 0.6, roughness: 0.25 })
    );
    body.position.y = 0.45;
    body.castShadow = true;
    car.add(body);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.45, 0.92),
      new THREE.MeshStandardMaterial({ color: '#0F172A', metalness: 0.8, roughness: 0.15 })
    );
    cabin.position.y = 0.92;
    car.add(cabin);
    const dir = i % 2 === 0 ? 1 : -1;
    const laneZ = dir === 1 ? 22.3 : 18.7;
    car.position.set(-30 + i * 18, 0.08, laneZ);
    scene.add(car);
    cars.push({ mesh: car, speed: 5.5 + i * 0.9, dir });
  }

  let isPlaying = true;
  let currentTime = 0;
  const orbitOffset = { theta: 0, phi: 0 };
  let isDragging = false;
  let lastPointer = { x: 0, y: 0 };

  const playToggleBtn = document.getElementById('video-play-btn');
  const scrubber = document.getElementById('video-scrubber');
  const timeLabel = document.getElementById('video-time-label');
  const hudTag = document.getElementById('hud-tag');
  const hudHeadline = document.getElementById('hud-headline');
  const hudCaption = document.getElementById('hud-caption');
  const hudMetric = document.getElementById('hud-metric');
  const resetBtn = document.getElementById('video-reset-btn');
  const exportBtn = document.getElementById('video-export-btn');
  const chapterBtns = Array.from(document.querySelectorAll('.chapter-btn[data-start]'));

  const smoothstep = (e0, e1, x) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };

  const getCameraShot = (t) => {
    const pos = new THREE.Vector3();
    const look = new THREE.Vector3(0, 8, 0);
    if (t < 7) {
      const u = smoothstep(0, 7, t);
      pos.set(THREE.MathUtils.lerp(29, 17, u), THREE.MathUtils.lerp(18, 11.5, u), THREE.MathUtils.lerp(33, 23, u));
      look.set(0, THREE.MathUtils.lerp(7, 9.5, u), 0);
    } else if (t < 14) {
      const u = smoothstep(7, 14, t);
      pos.set(THREE.MathUtils.lerp(17, -14, u), THREE.MathUtils.lerp(11.5, 14.5, u), THREE.MathUtils.lerp(23, 19, u));
      look.set(THREE.MathUtils.lerp(1, -2, u), 12.2, 0);
    } else if (t < 21) {
      const u = smoothstep(14, 21, t);
      pos.set(THREE.MathUtils.lerp(-14, 12, u), THREE.MathUtils.lerp(4.8, 5.4, u), THREE.MathUtils.lerp(19, 21, u));
      look.set(0, 5.5, 2);
    } else {
      const u = smoothstep(21, 28, t);
      const angle = THREE.MathUtils.lerp(0.55, -0.45, u);
      const r = THREE.MathUtils.lerp(25, 36, u);
      pos.set(Math.sin(angle) * r, THREE.MathUtils.lerp(8, 18.5, u), Math.cos(angle) * r);
      look.set(0, 8.5, -2);
    }
    return { pos, look };
  };

  const syncHUD = (t) => {
    const chap = CHAPTERS.find((c) => t >= c.start && t < c.end) || CHAPTERS[0];
    if (hudTag) hudTag.textContent = chap.tag;
    if (hudHeadline) hudHeadline.textContent = chap.headline;
    if (hudCaption) hudCaption.textContent = chap.caption;
    if (hudMetric) hudMetric.textContent = chap.metric;
    if (scrubber) scrubber.value = String(t);
    const whole = Math.floor(t);
    if (timeLabel) timeLabel.textContent = `0:${whole < 10 ? '0' : ''}${whole}`;
    chapterBtns.forEach((b, idx) => b.classList.toggle('active', idx === chap.id));
  };

  playToggleBtn?.addEventListener('click', () => {
    isPlaying = !isPlaying;
    playToggleBtn.textContent = isPlaying ? '❚❚' : '▶';
  });

  scrubber?.addEventListener('input', (e) => {
    currentTime = parseFloat(e.target.value);
    syncHUD(currentTime);
  });

  chapterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTime = parseFloat(btn.getAttribute('data-start')) + 0.1;
      syncHUD(currentTime);
    });
  });

  resetBtn?.addEventListener('click', () => {
    orbitOffset.theta = 0;
    orbitOffset.phi = 0;
  });

  container.addEventListener('pointerdown', (e) => {
    isDragging = true;
    lastPointer = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointer.x;
    const dy = e.clientY - lastPointer.y;
    lastPointer = { x: e.clientX, y: e.clientY };
    orbitOffset.theta -= dx * 0.006;
    orbitOffset.phi = Math.max(-0.55, Math.min(0.65, orbitOffset.phi - dy * 0.005));
  });
  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  exportBtn?.addEventListener('click', () => {
    if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      alert('Your browser does not support WebM canvas recording. Try Chrome or Edge.');
      return;
    }
    exportBtn.disabled = true;
    exportBtn.textContent = 'Recording 3D Video...';
    currentTime = 0;
    isPlaying = true;
    if (playToggleBtn) playToggleBtn.textContent = '❚❚';

    const stream = canvas.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 5_000_000 });
    const chunks = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'treexfy-3d-realview-walkthrough.webm';
      a.click();
      URL.revokeObjectURL(url);
      exportBtn.disabled = false;
      exportBtn.textContent = '⬇ Export 3D Video (.webm)';
    };
    recorder.start();
    setTimeout(() => {
      if (recorder.state !== 'inactive') recorder.stop();
    }, 10000);
  });

  let lastClock = performance.now();
  let frameCounter = 0;

  const animate = (now) => {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastClock) / 1000);
    lastClock = now;

    if (isPlaying) {
      currentTime = (currentTime + dt) % TOTAL_DURATION;
    }

    frameCounter++;
    if (frameCounter % 5 === 0) syncHUD(currentTime);

    cars.forEach((c) => {
      c.mesh.position.x += c.dir * c.speed * dt;
      if (c.dir === 1 && c.mesh.position.x > 42) c.mesh.position.x = -42;
      if (c.dir === -1 && c.mesh.position.x < -42) c.mesh.position.x = 42;
    });

    const hw = smoothstep(6.8, 8.2, currentTime) * (1 - smoothstep(13.0, 14.4, currentTime));
    floorHighlightMat.opacity = hw * (0.55 + 0.25 * Math.sin(currentTime * 4));
    floorHighlightA.position.y = 10.5 + Math.sin(currentTime * 1.1) * 3.0;
    floorHighlightB.position.y = 9.0 + Math.cos(currentTime * 1.1) * 2.2;
    waterSurface.position.y = 0.61 + Math.sin(currentTime * 2.5) * 0.008;

    const { pos, look } = getCameraShot(currentTime);
    if (orbitOffset.theta !== 0 || orbitOffset.phi !== 0) {
      const offsetVec = pos.clone().sub(look);
      const spherical = new THREE.Spherical().setFromVector3(offsetVec);
      spherical.theta += orbitOffset.theta;
      spherical.phi = Math.max(0.25, Math.min(1.42, spherical.phi + orbitOffset.phi));
      offsetVec.setFromSpherical(spherical);
      pos.copy(look).add(offsetVec);
    }

    camera.position.copy(pos);
    camera.lookAt(look);
    renderer.render(scene, camera);
  };

  requestAnimationFrame(animate);

  window.addEventListener('resize', () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

document.addEventListener('DOMContentLoaded', init3DStage);
