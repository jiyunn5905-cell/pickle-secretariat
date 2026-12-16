/* ===========================================================
   OSS 숲마을 v3 · world3d.js  (Three.js)
   3D 입체 숲마을 · 동물 캐릭터 · 소품 배치 · 호수 낚시
   =========================================================== */
import * as THREE from "three";
import { OrbitControls } from "../vendor/OrbitControls.js";

const SCALE = 40;        // 저장 좌표 1m = 40px (기존 placedItems 스키마 호환)
const CX = 330, CY = 330;

const toWorld = (x, y) => ({ x: (x - CX) / SCALE, z: (y - CY) / SCALE });
const toStore = (X, Z) => ({ x: Math.round(CX + X * SCALE), y: Math.round(CY + Z * SCALE) });

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- 재질 헬퍼 ---------- */
const mat = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.72, metalness: 0.04 }, o));
const glossy = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.28, metalness: 0.12 }, o));

function mesh(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* ---------- 캔버스 텍스처 ---------- */
function flagTexture(kind) {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 84;
  const g = c.getContext("2d");
  const W = 128, H = 84;
  if (kind === "kr") {
    g.fillStyle = "#FDFBF7"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#D62828"; g.beginPath(); g.arc(64, 42, 20, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1D4ED8"; g.beginPath(); g.arc(64, 42, 10, 0, Math.PI); g.arc(54, 42, 10, Math.PI, 0, true); g.fill();
    g.fillStyle = "#22261F";
    const bar = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); for (let i = -1; i <= 1; i++) g.fillRect(-9, i * 4 - 1.5, 18, 3); g.restore(); };
    bar(24, 20, -0.55); bar(104, 20, 0.55); bar(24, 64, 0.55); bar(104, 64, -0.55);
  } else if (kind === "us") {
    g.fillStyle = "#FDFBF7"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#D62828";
    for (let i = 0; i < 7; i++) g.fillRect(0, i * (H / 6.5), W, H / 13);
    g.fillStyle = "#1D4ED8"; g.fillRect(0, 0, W * 0.44, H * 0.54);
    g.fillStyle = "#FDFBF7";
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) {
      g.beginPath(); g.arc(7 + k * 9, 6 + r * 10, 1.5, 0, 7); g.fill();
    }
  } else if (kind === "mx") {
    g.fillStyle = "#0F7A3D"; g.fillRect(0, 0, W / 3, H);
    g.fillStyle = "#FDFBF7"; g.fillRect(W / 3, 0, W / 3, H);
    g.fillStyle = "#D62828"; g.fillRect(W * 2 / 3, 0, W / 3, H);
    g.fillStyle = "#8B6B45"; g.beginPath(); g.ellipse(64, 46, 9, 5, 0, 0, 7); g.fill();
    g.fillStyle = "#4E6B3E"; g.beginPath(); g.arc(64, 38, 4, 0, 7); g.fill();
  } else if (kind === "gb") {
    g.fillStyle = "#1D3F8F"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#FDFBF7"; g.lineWidth = 14;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke();
    g.strokeStyle = "#D62828"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke();
    g.fillStyle = "#FDFBF7"; g.fillRect(W / 2 - 12, 0, 24, H); g.fillRect(0, H / 2 - 12, W, 24);
    g.fillStyle = "#D62828"; g.fillRect(W / 2 - 7, 0, 14, H); g.fillRect(0, H / 2 - 7, W, 14);
  } else if (kind === "fr") {
    g.fillStyle = "#1D4ED8"; g.fillRect(0, 0, W / 3, H);
    g.fillStyle = "#FDFBF7"; g.fillRect(W / 3, 0, W / 3, H);
    g.fillStyle = "#D62828"; g.fillRect(W * 2 / 3, 0, W / 3, H);
  } else if (kind === "it") {
    g.fillStyle = "#0F7A3D"; g.fillRect(0, 0, W / 3, H);
    g.fillStyle = "#FDFBF7"; g.fillRect(W / 3, 0, W / 3, H);
    g.fillStyle = "#D62828"; g.fillRect(W * 2 / 3, 0, W / 3, H);
  } else if (kind === "eg") {
    g.fillStyle = "#D62828"; g.fillRect(0, 0, W, H / 3);
    g.fillStyle = "#FDFBF7"; g.fillRect(0, H / 3, W, H / 3);
    g.fillStyle = "#22261F"; g.fillRect(0, H * 2 / 3, W, H / 3);
    g.fillStyle = "#C9A227"; g.beginPath(); g.arc(64, 42, 7, 0, 7); g.fill();
  } else {
    g.fillStyle = "#D62828"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#FDFBF7"; g.fillRect(28, 0, 72, H);
    g.fillStyle = "#D62828";
    g.beginPath();
    const cx = 64, cy = 44, R = 22;
    const pts = [[0, 1], [0.5, 0.45], [1, 0.55], [0.62, 0], [1, -0.55], [0.5, -0.45], [0, -1], [-0.5, -0.45], [-1, -0.55], [-0.62, 0], [-1, 0.55], [-0.5, 0.45]];
    pts.forEach(([x, y], i) => { const px = cx + x * R, py = cy + y * R; i ? g.lineTo(px, py) : g.moveTo(px, py); });
    g.closePath(); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- 동물 캐릭터 ---------- */
function buildAnimal(speciesId, colors) {
  const C = window.Catalog;
  const sp = (C && C.species(speciesId)) || { id: "rabbit", fur: "#EADBC8", ear: "#F2C7BF", belly: "#FFF7EE" };
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const furMat = mat(sp.fur, { roughness: 0.9 });
  const bellyMat = mat(sp.belly, { roughness: 0.95 });
  const clothMat = mat(colors || "#2D6A4F", { roughness: 0.85 });

  // 몸통
  const torso = mesh(new THREE.SphereGeometry(0.42, 20, 16), furMat, 0, 0.62, 0);
  torso.scale.set(1, 1.05, 0.86);
  body.add(torso);
  // 옷(원색 몸통)
  const shirt = mesh(new THREE.SphereGeometry(0.425, 20, 14, 0, Math.PI * 2, Math.PI * 0.36, Math.PI * 0.42), clothMat, 0, 0.64, 0);
  shirt.scale.set(1.02, 1.04, 0.88);
  body.add(shirt);
  const belly = mesh(new THREE.SphereGeometry(0.24, 16, 12), bellyMat, 0, 0.6, 0.26);
  belly.scale.set(1, 1.1, 0.55);
  body.add(belly);

  // 머리
  const head = new THREE.Group();
  head.position.set(0, 1.12, 0.02);
  body.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.36, 22, 18), furMat, 0, 0, 0);
  skull.scale.set(1, 0.96, 0.94);
  head.add(skull);
  // 귀
  const earMat = mat(sp.ear, { roughness: 0.9 });
  const ears = [];
  const addEar = (s) => {
    let e;
    if (sp.id === "rabbit") {
      e = mesh(new THREE.CapsuleGeometry(0.07, 0.42, 6, 10), earMat, s * 0.14, 0.42, -0.02);
      e.rotation.z = s * 0.16;
      const inner = mesh(new THREE.CapsuleGeometry(0.035, 0.34, 6, 8), mat("#F0AFA8", { roughness: 0.9 }), 0, 0, 0.05);
      e.add(inner);
    } else if (sp.id === "bear") {
      e = mesh(new THREE.SphereGeometry(0.13, 12, 10), furMat, s * 0.24, 0.26, 0);
      e.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), earMat, 0, 0, 0.08));
    } else if (sp.id === "fox" || sp.id === "cat") {
      e = mesh(new THREE.ConeGeometry(0.12, 0.28, 4), furMat, s * 0.19, 0.3, 0);
      e.rotation.z = s * 0.2;
    } else if (sp.id === "squirrel") {
      e = mesh(new THREE.ConeGeometry(0.09, 0.18, 5), furMat, s * 0.19, 0.3, 0);
      e.rotation.z = s * 0.25;
    } else if (sp.id === "owl") {
      e = mesh(new THREE.ConeGeometry(0.1, 0.2, 4), furMat, s * 0.22, 0.3, 0);
      e.rotation.z = s * 0.3;
    } else if (sp.id === "dog") {
      e = mesh(new THREE.CapsuleGeometry(0.09, 0.2, 5, 8), earMat, s * 0.28, 0.12, 0);
      e.rotation.z = s * 0.18;
    } else {
      e = mesh(new THREE.SphereGeometry(0.09, 10, 8), earMat, s * 0.24, 0.26, 0);
    }
    e.userData.baseRot = e.rotation.z;
    head.add(e);
    ears.push(e);
  };
  addEar(-1); addEar(1);

  // 얼굴
  const dark = mat("#2A2A2A", { roughness: 0.5 });
  [-1, 1].forEach((s) => {
    const eye = mesh(new THREE.SphereGeometry(0.055, 12, 10), dark, s * 0.13, 0.03, 0.3);
    head.add(eye);
    const shine = mesh(new THREE.SphereGeometry(0.022, 8, 6), mat("#FFFFFF", { roughness: 0.3 }), s * 0.115, 0.055, 0.336);
    head.add(shine);
  });
  const nose = mesh(new THREE.SphereGeometry(0.045, 10, 8), mat("#B0576A", { roughness: 0.5 }), 0, -0.06, 0.34);
  head.add(nose);
  if (sp.id === "fox" || sp.id === "cat" || sp.id === "dog") {
    const muzzle = mesh(new THREE.SphereGeometry(0.13, 12, 10), bellyMat, 0, -0.09, 0.26);
    muzzle.scale.set(1.2, 0.8, 0.7);
    head.add(muzzle);
  }
  if (sp.id === "owl") {
    [-1, 1].forEach((s) => {
      const disc = mesh(new THREE.CircleGeometry(0.13, 16), mat("#EFE6D6", { roughness: 0.95 }), s * 0.13, 0.03, 0.3);
      head.add(disc);
    });
  }

  // 팔
  const arms = [];
  [-1, 1].forEach((s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.4, 0.78, 0);
    body.add(pivot);
    const arm = mesh(new THREE.CapsuleGeometry(0.085, 0.26, 6, 8), clothMat, 0, -0.16, 0);
    pivot.add(arm);
    const paw = mesh(new THREE.SphereGeometry(0.095, 10, 8), furMat, 0, -0.34, 0);
    pivot.add(paw);
    pivot.rotation.z = s * 0.18;
    pivot.userData.base = pivot.rotation.z;
    arms.push(pivot);
  });

  // 다리
  const legs = [];
  [-1, 1].forEach((s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.17, 0.3, 0);
    body.add(pivot);
    const leg = mesh(new THREE.CapsuleGeometry(0.1, 0.16, 6, 8), furMat, 0, -0.14, 0);
    pivot.add(leg);
    const foot = mesh(new THREE.SphereGeometry(0.12, 10, 8), furMat, 0, -0.28, 0.05);
    foot.scale.set(1, 0.7, 1.35);
    pivot.add(foot);
    legs.push(pivot);
  });

  // 꼬리
  let tail;
  if (sp.id === "beaver") {
    tail = mesh(new THREE.BoxGeometry(0.28, 0.08, 0.42), mat("#6B4A32", { roughness: 0.85 }), 0, 0.35, -0.4);
    tail.rotation.x = 0.4;
  } else if (sp.id === "fox" || sp.id === "squirrel") {
    tail = mesh(new THREE.CapsuleGeometry(0.13, 0.4, 6, 10), furMat, 0, 0.62, -0.42);
    tail.rotation.x = -0.7;
    if (sp.id === "squirrel") tail.scale.set(1, 1, 1.3);
  } else if (sp.id === "rabbit") {
    tail = mesh(new THREE.SphereGeometry(0.11, 10, 8), bellyMat, 0, 0.42, -0.36);
  } else if (sp.id === "owl") {
    tail = mesh(new THREE.ConeGeometry(0.12, 0.3, 6), furMat, 0, 0.3, -0.34);
    tail.rotation.x = 2.6;
  } else {
    tail = mesh(new THREE.CapsuleGeometry(0.06, 0.26, 6, 8), furMat, 0, 0.5, -0.4);
    tail.rotation.x = -0.6;
  }
  body.add(tail);

  const gear = new THREE.Group();
  body.add(gear);

  const rig = { root, body, head, arms, legs, ears, tail, gear, sp };
  return rig;
}

/* ---------- 의상·모자·액세서리 ---------- */
function dressUp(rig, av) {
  const g = rig.gear;
  while (g.children.length) { const c = g.children.pop(); c.geometry && c.geometry.dispose(); }
  const worn = (id) => !!(av && av.owned && av.owned[id]);
  const id = av || {};
  const costume = id.costume, hat = id.hat, acc = id.accessory;
  const head = rig.head;

  const addTo = (parent, m) => { parent.add(m); return m; };

  if (costume === "cs_cape") {
    const cape = mesh(new THREE.ConeGeometry(0.5, 0.9, 10, 1, true), mat("#D62828", { side: THREE.DoubleSide }), 0, 0.62, -0.32);
    cape.rotation.x = Math.PI * 0.06;
    addTo(g, cape);
    addTo(g, mesh(new THREE.TorusGeometry(0.19, 0.04, 8, 16), glossy("#F2C14E"), 0, 1.0, 0));
  } else if (costume === "cs_robe") {
    const robe = mesh(new THREE.ConeGeometry(0.52, 1.05, 12), mat("#5B3F8C", { roughness: 0.8 }), 0, 0.6, 0);
    addTo(g, robe);
    addTo(g, mesh(new THREE.CircleGeometry(0.04, 8), glossy("#F2C14E"), 0.12, 0.75, 0.42));
    addTo(g, mesh(new THREE.CircleGeometry(0.03, 8), glossy("#F2C14E"), -0.16, 0.55, 0.44));
  } else if (costume === "cs_hanbok") {
    const skirt = mesh(new THREE.ConeGeometry(0.5, 0.66, 14), mat("#E765A8", { roughness: 0.85 }), 0, 0.35, 0);
    addTo(g, skirt);
    const jeogori = mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.3, 16), mat("#F7B6CF"), 0, 0.76, 0);
    addTo(g, jeogori);
    addTo(g, mesh(new THREE.BoxGeometry(0.07, 0.34, 0.02), mat("#B93E7F"), 0, 0.52, 0.36));
  } else if (costume === "cs_princess") {
    const skirt = mesh(new THREE.ConeGeometry(0.56, 0.72, 16), mat("#F2A6C4", { roughness: 0.8 }), 0, 0.34, 0);
    addTo(g, skirt);
    addTo(g, mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.3, 14), mat("#FDE3EC"), 0, 0.76, 0));
    addTo(g, mesh(new THREE.TorusGeometry(0.3, 0.03, 6, 18), glossy("#F2C14E"), 0, 0.9, 0)).rotation.x = Math.PI / 2;
  } else if (costume === "cs_space") {
    const suit = mesh(new THREE.CylinderGeometry(0.4, 0.36, 0.8, 14), mat("#E8EDF2", { roughness: 0.5 }), 0, 0.6, 0);
    addTo(g, suit);
    addTo(g, mesh(new THREE.TorusGeometry(0.25, 0.05, 8, 18), glossy("#B9C4CE"), 0, 1.02, 0)).rotation.x = Math.PI / 2;
    addTo(g, mesh(new THREE.BoxGeometry(0.16, 0.1, 0.03), glossy("#3B6AA8"), 0, 0.72, 0.39));
  } else if (costume === "cs_hoodie") {
    const torso = mesh(new THREE.SphereGeometry(0.44, 18, 14, 0, Math.PI * 2, Math.PI * 0.32, Math.PI * 0.5), mat("#D62828", { roughness: 0.85 }), 0, 0.62, 0);
    torso.scale.set(1.02, 1.06, 0.9);
    addTo(g, torso);
    const hood = mesh(new THREE.SphereGeometry(0.31, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), mat("#D62828", { side: THREE.DoubleSide }), 0, 1.0, -0.12);
    hood.rotation.x = -0.5;
    addTo(g, hood);
    addTo(g, mesh(new THREE.BoxGeometry(0.26, 0.18, 0.05), mat("#A81E1E"), 0, 0.62, 0.4));
    addTo(g, mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), mat("#FDFBF7"), -0.06, 0.86, 0.35));
    addTo(g, mesh(new THREE.BoxGeometry(0.04, 0.16, 0.04), mat("#FDFBF7"), 0.06, 0.86, 0.35));
  } else if (costume === "cs_explorer") {
    const vest = mesh(new THREE.CylinderGeometry(0.42, 0.39, 0.6, 16), mat("#C8A96A", { roughness: 0.9 }), 0, 0.66, 0);
    addTo(g, vest);
    addTo(g, mesh(new THREE.BoxGeometry(0.22, 0.24, 0.06), mat("#9A7B3E"), 0.21, 0.6, 0.34));
  }

  if (hat === "hat_ca") {
    const beanie = mesh(new THREE.SphereGeometry(0.37, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mat("#D62828"), 0, 0.12, 0);
    addTo(head, beanie);
    addTo(head, mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.1, 20), mat("#A81E1E"), 0, 0.1, 0));
    addTo(head, mesh(new THREE.SphereGeometry(0.06, 10, 8), mat("#FDFBF7"), 0, 0.42, 0));
  } else if (hat === "hat_kr") {
    addTo(head, mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.035, 24), mat("#2F2F2F"), 0, 0.16, 0));
    addTo(head, mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.34, 16), mat("#2F2F2F"), 0, 0.34, 0));
    addTo(head, mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 16), mat("#D62828"), 0, 0.34, 0));
  } else if (hat === "hat_wizard") {
    const cone = mesh(new THREE.ConeGeometry(0.44, 0.85, 16), mat("#5B3F8C"), 0, 0.42, 0);
    addTo(head, cone);
    addTo(head, mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.05, 24), mat("#452F73"), 0, 0.05, 0));
    addTo(head, mesh(new THREE.CircleGeometry(0.05, 6), glossy("#F2C14E"), 0.12, 0.6, 0.2));
  } else if (hat === "hat_straw") {
    addTo(head, mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.04, 24), mat("#EAD9AC"), 0, 0.16, 0));
    addTo(head, mesh(new THREE.SphereGeometry(0.35, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), mat("#F2DCB4"), 0, 0.12, 0));
    addTo(head, mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.07, 20), mat("#D62828"), 0, 0.19, 0));
  } else if (hat === "hat_cap") {
    addTo(head, mesh(new THREE.SphereGeometry(0.37, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), mat("#5B8C3E"), 0, 0.11, 0));
    const brim = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 20, 1, false, 0, Math.PI), mat("#3F6B2C"), 0, 0.11, 0.24);
    brim.rotation.y = 0;
    addTo(head, brim);
  } else if (hat === "hat_flower") {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const f = mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(i % 2 ? "#F7B6CF" : "#FFF0F5"), Math.cos(a) * 0.34, 0.2 + Math.sin(a * 2) * 0.02, Math.sin(a) * 0.34);
      addTo(head, f);
    }
  } else if (hat === "hat_crown") {
    addTo(head, mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 16), glossy("#F2C14E", { metalness: 0.6 }), 0, 0.32, 0));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      addTo(head, mesh(new THREE.ConeGeometry(0.06, 0.16, 4), glossy("#F2C14E", { metalness: 0.6 }), Math.cos(a) * 0.28, 0.45, Math.sin(a) * 0.28));
    }
  }

  if (acc === "ac_glasses") {
    [-1, 1].forEach((s) => {
      const ring = mesh(new THREE.TorusGeometry(0.1, 0.018, 6, 16), glossy("#3A3A3A"), s * 0.13, 0.03, 0.32);
      addTo(head, ring);
    });
    addTo(head, mesh(new THREE.BoxGeometry(0.08, 0.018, 0.018), glossy("#3A3A3A"), 0, 0.03, 0.33));
  } else if (acc === "ac_scarf") {
    addTo(g, mesh(new THREE.TorusGeometry(0.3, 0.07, 8, 18), mat("#D62828"), 0, 0.98, 0)).rotation.x = Math.PI / 2;
    addTo(g, mesh(new THREE.BoxGeometry(0.12, 0.34, 0.06), mat("#D62828"), 0.16, 0.8, 0.26));
  } else if (acc === "ac_backpack") {
    addTo(g, mesh(new THREE.BoxGeometry(0.42, 0.44, 0.22), mat("#5B8C3E"), 0, 0.7, -0.34));
    addTo(g, mesh(new THREE.BoxGeometry(0.28, 0.18, 0.06), mat("#3F6B2C"), 0, 0.62, -0.46));
  } else if (acc === "ac_wings") {
    [-1, 1].forEach((s) => {
      const w = mesh(new THREE.CircleGeometry(0.44, 14, 0, Math.PI), mat("#FDFBF7", { side: THREE.DoubleSide, roughness: 0.45 }), s * 0.34, 0.9, -0.34);
      w.rotation.y = s * 0.9;
      w.rotation.z = s * 0.45;
      addTo(g, w);
      const inner = mesh(new THREE.CircleGeometry(0.26, 12, 0, Math.PI), mat("#DCEBF4", { side: THREE.DoubleSide, roughness: 0.45 }), s * 0.36, 0.88, -0.36);
      inner.rotation.y = s * 0.9;
      inner.rotation.z = s * 0.45;
      addTo(g, inner);
    });
  } else if (acc === "ac_pin") {
    addTo(g, mesh(new THREE.CircleGeometry(0.06, 8), glossy("#E4572E"), 0.18, 0.78, 0.38));
  } else if (acc === "ac_goggles") {
    addTo(head, mesh(new THREE.TorusGeometry(0.34, 0.04, 6, 20), mat("#8B6B45"), 0, 0.16, 0)).rotation.x = Math.PI / 2;
    [-1, 1].forEach((s) => addTo(head, mesh(new THREE.CircleGeometry(0.08, 12), glossy("#8FD0E8"), s * 0.12, 0.2, 0.3)));
  }
}

/* ---------- 집 ---------- */
function buildHouse(level, theme, opts = {}) {
  const g = new THREE.Group();
  const lv = clamp(level || 1, 1, 10);
  const wallCols = ["#F6EEDD", "#F3E4CC", "#F7E8E3", "#EFE6D8", "#E8F0E4", "#F6EBD5", "#F0E7F3", "#EFE3D2", "#FDE9E4", "#F7EEDC"];
  const roofCols = ["#8C5A3C", "#A0522D", "#C0504D", "#8C5A3C", "#A0522D", "#7A4B2E", "#C0504D", "#8C5A3C", "#C0392B", "#D62828"];
  const wall = mat(wallCols[lv - 1], { roughness: 0.9 });
  const roof = mat(roofCols[lv - 1], { roughness: 0.8 });
  const wood = mat("#A97B3C", { roughness: 0.85 });
  const glass = glossy("#79B3D8", { roughness: 0.35, metalness: 0.12 });

  const baseW = 2.3 + (lv >= 5 ? 0.3 : 0);
  const baseH = 2.15 + (lv >= 5 ? 0.45 : 0);
  const baseD = 2.0;

  // 기단
  g.add(mesh(new THREE.BoxGeometry(baseW + 0.5, 0.26, baseD + 0.5), mat("#DED3BE"), 0, 0.13, 0));
  // 벽
  g.add(mesh(new THREE.BoxGeometry(baseW, baseH, baseD), wall, 0, baseH / 2 + 0.26, 0));
  // 지붕
  const roofH = 0.78 + (lv >= 8 ? 0.32 : 0);
  const roofMesh = mesh(new THREE.ConeGeometry(Math.max(baseW, baseD) * 0.62, roofH, 4), roof, 0, baseH + 0.26 + roofH / 2, 0);
  roofMesh.rotation.y = Math.PI / 4;
  g.add(roofMesh);
  // 문
  g.add(mesh(new THREE.BoxGeometry(0.6, 1.0, 0.08), wood, 0, 0.77, baseD / 2 + 0.01));
  g.add(mesh(new THREE.SphereGeometry(0.045, 8, 6), glossy("#F2C14E"), 0.2, 0.72, baseD / 2 + 0.06));
  // 창문
  const winY = 1.58;
  [-1, 1].forEach((s) => {
    g.add(mesh(new THREE.BoxGeometry(0.42, 0.42, 0.06), glass, s * baseW * 0.28, winY, baseD / 2 + 0.01));
    g.add(mesh(new THREE.BoxGeometry(0.46, 0.05, 0.08), wood, s * baseW * 0.28, winY, baseD / 2 + 0.02));
  });

  if (lv >= 2) {
    const chimney = mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.62, 10), mat("#B0654A"), baseW * 0.3, baseH + 0.7, -0.5);
    g.add(chimney);
    g.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 10), mat("#8B4A34"), baseW * 0.3, baseH + 1.0, -0.5));
  }
  if (lv >= 3) {
    [-1, 1].forEach((s) => {
      g.add(mesh(new THREE.BoxGeometry(0.5, 0.14, 0.24), mat("#C46A7E"), s * baseW * 0.3, winY - 0.32, baseD / 2 + 0.1));
      for (let i = 0; i < 3; i++) g.add(mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(i % 2 ? "#F26D8E" : "#F2C14E"), s * baseW * 0.3 - 0.15 + i * 0.15, winY - 0.2, baseD / 2 + 0.14));
    });
  }
  if (lv >= 4) {
    g.add(mesh(new THREE.BoxGeometry(1.5, 0.12, 0.6), wood, 0, 0.3, baseD / 2 + 0.34));
    [-1, 1].forEach((s) => g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 8), wood, s * 0.65, 0.65, baseD / 2 + 0.58)));
    g.add(mesh(new THREE.BoxGeometry(1.7, 0.1, 0.78), roof, 0, 1.02, baseD / 2 + 0.36));
  }
  if (lv >= 5) {
    g.add(mesh(new THREE.BoxGeometry(baseW - 0.5, 1.25, baseD - 0.5), wall, 0, baseH + 0.9, -0.1));
    g.add(mesh(new THREE.BoxGeometry(0.4, 0.36, 0.06), glass, 0, baseH + 1.1, baseD / 2 - 0.3));
    const roof2 = mesh(new THREE.ConeGeometry(baseW * 0.68, 0.8, 4), roof, 0, baseH + 1.95, -0.1);
    roof2.rotation.y = Math.PI / 4;
    g.add(roof2);
  }
  if (lv >= 6) {
    g.add(mesh(new THREE.BoxGeometry(baseW - 0.4, 0.1, 0.7), wood, 0, baseH + 0.9, baseD / 2 + 0.1));
    for (let i = 0; i < 5; i++) g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.38, 6), wood, -0.9 + i * 0.45, baseH + 1.1, baseD / 2 + 0.4));
    g.add(mesh(new THREE.BoxGeometry(baseW - 0.4, 0.06, 0.08), wood, 0, baseH + 1.28, baseD / 2 + 0.4));
  }
  if (lv >= 7) {
    const arch = new THREE.Group();
    arch.position.set(0, 0, baseD / 2 + 1.15);
    [-1, 1].forEach((s) => arch.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 8), mat("#6B8F3C"), s * 0.7, 0.75, 0)));
    const top = mesh(new THREE.TorusGeometry(0.7, 0.06, 6, 18, Math.PI), mat("#6B8F3C"), 0, 1.5, 0);
    arch.add(top);
    [0.2, 0.75, 1.3, 1.85, 2.4].forEach((a, i) => {
      const f = mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(i % 2 ? "#F26D8E" : "#FFF0F5"), Math.cos(a) * 0.7, 1.5 + Math.sin(a) * 0.7, 0);
      arch.add(f);
    });
    g.add(arch);
  }
  if (lv >= 8) {
    const tower = new THREE.Group();
    tower.position.set(baseW / 2 + 0.55, 0, -0.2);
    tower.add(mesh(new THREE.CylinderGeometry(0.5, 0.56, baseH + 1.3, 14), wall, 0, (baseH + 1.3) / 2 + 0.26, 0));
    const tc = mesh(new THREE.ConeGeometry(0.66, 0.95, 14), roof, 0, baseH + 1.9, 0);
    tower.add(tc);
    tower.add(mesh(new THREE.BoxGeometry(0.26, 0.6, 0.06), glass, 0, baseH + 0.3, 0.5));
    g.add(tower);
  }
  if (lv >= 9) {
    const tree = new THREE.Group();
    tree.position.set(-baseW / 2 - 0.9, 0, -0.4);
    tree.add(mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.3, 8), mat("#8B6B45"), 0, 0.65, 0));
    tree.add(mesh(new THREE.SphereGeometry(0.8, 14, 10), mat("#D95F2B"), 0, 1.7, 0));
    tree.add(mesh(new THREE.SphereGeometry(0.5, 12, 8), mat("#E8834B"), 0.35, 1.4, 0.3));
    g.add(tree);
  }
  if (lv >= 10) {
    const crenel = new THREE.Group();
    crenel.position.set(0, baseH + 0.26, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      crenel.add(mesh(new THREE.BoxGeometry(0.4, 0.3, 0.18), mat("#E8DCCB"), Math.cos(a) * (baseW / 2), 0.2, Math.sin(a) * (baseD / 2)));
    }
    g.add(crenel);
    const pole = mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.4, 6), glossy("#CFCFCF"), 0, baseH + 1.9, 0);
    g.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), new THREE.MeshStandardMaterial({ map: flagTexture(opts.flag || "kr"), side: THREE.DoubleSide, roughness: 0.9 }));
    flag.position.set(0.46, baseH + 2.3, 0);
    g.add(flag);
  }
  g.scale.setScalar(0.95 + lv * 0.012);
  return g;
}

/* ---------- 나무 ---------- */
let treeSeed = 1;
function rnd() { treeSeed = (treeSeed * 16807) % 2147483647; return treeSeed / 2147483647; }

function buildTree(kind, size = 1) {
  const g = new THREE.Group();
  const trunk = mesh(new THREE.CylinderGeometry(0.11 * size, 0.17 * size, 0.9 * size, 8), mat("#8B6B45"), 0, 0.45 * size, 0);
  g.add(trunk);
  if (kind === "pine") {
    for (let i = 0; i < 3; i++) {
      const c = mesh(new THREE.ConeGeometry((0.62 - i * 0.13) * size, 0.8 * size, 9), mat(i % 2 ? "#2F6B4F" : "#357A59"), 0, (0.95 + i * 0.42) * size, 0);
      g.add(c);
    }
  } else if (kind === "maple") {
    const cols = ["#D95F2B", "#E8834B", "#C94A22"];
    for (let i = 0; i < 3; i++) {
      const s = mesh(new THREE.SphereGeometry((0.55 - i * 0.1) * size, 12, 9), mat(cols[i % 3]), (rnd() - 0.5) * 0.5 * size, (1.15 + i * 0.22) * size, (rnd() - 0.5) * 0.5 * size);
      g.add(s);
    }
  } else if (kind === "cherry") {
    for (let i = 0; i < 3; i++) {
      const s = mesh(new THREE.SphereGeometry((0.5 - i * 0.08) * size, 12, 9), mat(i % 2 ? "#F7B6CF" : "#FBD3E1"), (rnd() - 0.5) * 0.6 * size, (1.1 + i * 0.24) * size, (rnd() - 0.5) * 0.6 * size);
      g.add(s);
    }
  } else if (kind === "birch") {
    g.add(mesh(new THREE.SphereGeometry(0.6 * size, 12, 10), mat("#7CBF6A"), 0, 1.4 * size, 0));
    g.add(mesh(new THREE.SphereGeometry(0.42 * size, 10, 8), mat("#96D07F"), 0.34, 1.05 * size, 0.2));
    g.add(mesh(new THREE.SphereGeometry(0.3 * size, 10, 8), mat("#6BAF5B"), -0.3, 1.9 * size, -0.1));
  } else {
    g.add(mesh(new THREE.SphereGeometry(0.55 * size, 12, 10), mat("#5FA85C"), 0, 1.2 * size, 0));
    g.add(mesh(new THREE.SphereGeometry(0.4 * size, 10, 8), mat("#6FBB69"), 0.3, 1.6 * size, 0.1));
  }
  return g;
}

/* ---------- 작물 ---------- */
function buildCrop(seedId, stage) {
  const C = window.Catalog;
  const sd = C && C.item(seedId);
  const art = (sd && sd.art) || { c: ["#79B96B", "#4E9E4A", "#C8A96A"] };
  const g = new THREE.Group();
  const stemH = [0.05, 0.18, 0.36, 0.55, 0.62][stage] || 0.3;
  if (stage > 0) {
    g.add(mesh(new THREE.CylinderGeometry(0.02, 0.03, stemH, 6), mat("#4E9E4A"), 0, stemH / 2, 0));
    const leaves = stage >= 2 ? 3 : 1;
    for (let i = 0; i < leaves; i++) {
      const a = (i / leaves) * Math.PI * 2;
      const leaf = mesh(new THREE.SphereGeometry(0.11, 8, 6), mat("#5FA85C"), Math.cos(a) * 0.14, stemH * 0.6 + i * 0.03, Math.sin(a) * 0.14);
      leaf.scale.set(1.5, 0.35, 0.8);
      leaf.rotation.y = a;
      g.add(leaf);
    }
  }
  if (stage >= 3) {
    const fruit = mesh(new THREE.SphereGeometry(0.13 + (stage - 3) * 0.05, 12, 9), mat(art.c[0]), 0, stemH + 0.06, 0);
    g.add(fruit);
    if (stage >= 4) {
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: art.c[0], transparent: true, opacity: 0.16 }));
      glow.position.set(0, stemH + 0.06, 0);
      g.add(glow);
    }
  }
  if (stage === 0) {
    g.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), mat("#6B4A32"), 0, 0.04, 0));
  }
  return g;
}

/* ---------- 소품 ---------- */
function buildProp(id) {
  const g = new THREE.Group();
  const wood = mat("#A97B3C", { roughness: 0.9 });
  const dark = mat("#7A5230");
  const white = mat("#FDFBF7");
  switch (id) {
    case "lamp": case "lantern": {
      g.add(mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.25, 8), dark, 0, 0.62, 0));
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshStandardMaterial({ color: "#FFE9A8", emissive: "#FFC93C", emissiveIntensity: 1.1, roughness: 0.3 }));
      globe.position.set(0, 1.34, 0);
      g.add(globe);
      if (id === "lamp") g.add(mesh(new THREE.ConeGeometry(0.22, 0.16, 10), dark, 0, 1.5, 0));
      const l = new THREE.PointLight("#FFD98E", 0.5, 4);
      l.position.set(0, 1.3, 0);
      g.add(l);
      break;
    }
    case "rstand": {
      g.add(mesh(new THREE.BoxGeometry(0.5, 0.7, 0.5), wood, 0, 0.35, 0));
      const b1 = mesh(new THREE.BoxGeometry(0.36, 0.04, 0.44), white, -0.16, 0.74, 0); b1.rotation.z = 0.28; g.add(b1);
      const b2 = mesh(new THREE.BoxGeometry(0.36, 0.04, 0.44), white, 0.16, 0.74, 0); b2.rotation.z = -0.28; g.add(b2);
      break;
    }
    case "rug": {
      const r = mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.03, 30), mat("#D98CA2", { roughness: 0.98 }), 0, 0.06, 0);
      g.add(r);
      g.add(mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.035, 26), mat("#F6E3E8", { roughness: 0.98 }), 0, 0.075, 0));
      break;
    }
    case "bookcase": case "shelf": {
      g.add(mesh(new THREE.BoxGeometry(1.1, 1.1, 0.35), wood, 0, 0.55, 0));
      for (let i = 0; i < 3; i++) {
        g.add(mesh(new THREE.BoxGeometry(0.95, 0.24, 0.3), mat("#F6EBD5"), 0, 0.28 + i * 0.32, 0.06));
        for (let j = 0; j < 4; j++) g.add(mesh(new THREE.BoxGeometry(0.08, 0.18, 0.24), mat(["#D62828", "#3B6AA8", "#52B788", "#F2C14E"][(i + j) % 4]), -0.36 + j * 0.22, 0.28 + i * 0.32, 0.16));
      }
      break;
    }
    case "rchair": case "campchair": {
      const seat = mesh(new THREE.BoxGeometry(0.6, 0.08, 0.5), mat("#6FB1A0"), 0, 0.42, 0);
      g.add(seat);
      const back = mesh(new THREE.BoxGeometry(0.6, 0.6, 0.07), mat("#6FB1A0"), 0, 0.72, -0.22);
      g.add(back);
      [[-0.24, -0.18], [0.24, -0.18], [-0.24, 0.18], [0.24, 0.18]].forEach(([x, z]) => g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 6), dark, x, 0.21, z)));
      break;
    }
    case "globe": {
      g.add(mesh(new THREE.CylinderGeometry(0.05, 0.14, 0.3, 10), dark, 0, 0.15, 0));
      const s = mesh(new THREE.SphereGeometry(0.36, 20, 14), glossy("#5B8FD8"), 0, 0.72, 0);
      g.add(s);
      const land = mesh(new THREE.SphereGeometry(0.2, 12, 8), mat("#8FD07A"), 0.14, 0.82, 0.2);
      land.scale.set(1, 0.7, 0.6);
      g.add(land);
      const ring = mesh(new THREE.TorusGeometry(0.44, 0.02, 6, 20), glossy("#C99A1E"), 0, 0.72, 0);
      ring.rotation.x = Math.PI / 3;
      g.add(ring);
      break;
    }
    case "mailbox": {
      g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8), dark, 0, 0.4, 0));
      g.add(mesh(new THREE.BoxGeometry(0.42, 0.3, 0.3), mat("#E4572E"), 0, 0.92, 0));
      const roofM = mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.3, 12, 1, false, 0, Math.PI), mat("#E4572E"), 0, 1.07, 0);
      roofM.rotation.z = Math.PI / 2;
      g.add(roofM);
      g.add(mesh(new THREE.BoxGeometry(0.02, 0.2, 0.14), mat("#F2C14E"), 0.24, 1.0, 0));
      break;
    }
    case "birdhouse": {
      g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), dark, 0, 0.55, 0));
      g.add(mesh(new THREE.BoxGeometry(0.38, 0.34, 0.34), mat("#F2C14E"), 0, 1.24, 0));
      g.add(mesh(new THREE.ConeGeometry(0.32, 0.26, 4), mat("#C99A1E"), 0, 1.54, 0)).rotation.y = Math.PI / 4;
      g.add(mesh(new THREE.CircleGeometry(0.07, 10), mat("#4A3728"), 0, 1.24, 0.175));
      break;
    }
    case "flag_ca": case "flag_kr": {
      g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.0, 8), glossy("#D8DEE3"), 0, 1.0, 0));
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshStandardMaterial({ map: flagTexture(id === "flag_ca" ? "ca" : "kr"), side: THREE.DoubleSide, roughness: 0.9 }));
      f.position.set(0.47, 1.65, 0);
      f.castShadow = true;
      g.add(f);
      g.userData.wave = f;
      break;
    }
    case "bench": {
      g.add(mesh(new THREE.BoxGeometry(1.3, 0.1, 0.42), wood, 0, 0.45, 0));
      g.add(mesh(new THREE.BoxGeometry(1.3, 0.34, 0.08), mat("#C8A96A"), 0, 0.66, -0.18));
      [[-0.5, 0], [0.5, 0]].forEach(([x]) => {
        g.add(mesh(new THREE.BoxGeometry(0.09, 0.45, 0.36), dark, x, 0.22, 0));
      });
      break;
    }
    case "table": {
      g.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.07, 20), white, 0, 0.7, 0));
      g.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.7, 10), dark, 0, 0.35, 0));
      g.add(mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.04, 16), dark, 0, 0.03, 0));
      g.add(mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.14, 12), white, 0.2, 0.8, 0.1));
      break;
    }
    case "flowerbed": {
      const soil = mesh(new THREE.CylinderGeometry(0.85, 0.9, 0.16, 18), mat("#8B6B45"), 0, 0.08, 0);
      g.add(soil);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const r = 0.2 + (i % 3) * 0.24;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        g.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.26, 5), mat("#4E9E4A"), x, 0.28, z));
        g.add(mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(["#F26D8E", "#F2C14E", "#9C6ADE", "#FDFBF7"][i % 4]), x, 0.42, z));
      }
      break;
    }
    case "swing": {
      [-0.9, 0.9].forEach((x) => {
        const p1 = mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.8, 8), wood, x, 0.9, 0);
        p1.rotation.z = x > 0 ? -0.12 : 0.12;
        g.add(p1);
      });
      const bar = mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.0, 8), wood, 0, 1.75, 0);
      bar.rotation.z = Math.PI / 2;
      g.add(bar);
      [-0.28, 0.28].forEach((x) => g.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.1, 5), glossy("#D8DEE3"), x, 1.2, 0)));
      g.add(mesh(new THREE.BoxGeometry(0.75, 0.07, 0.3), mat("#6FB1D8"), 0, 0.64, 0));
      break;
    }
    case "balloon": {
      const cols = ["#F26D8E", "#F2C14E", "#6FB1D8", "#9C6ADE"];
      for (let i = 0; i < 9; i++) {
        const a = (i / 8) * Math.PI;
        const x = Math.cos(Math.PI - a) * 1.1, y = 0.7 + Math.sin(a) * 1.1;
        g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 5), mat(cols[i % 4]), x, Math.max(0.2, y - 0.2), 0));
        const b = mesh(new THREE.SphereGeometry(0.17, 12, 10), glossy(cols[i % 4]), x, Math.max(0.4, y + 0.1), 0);
        b.scale.set(1, 1.2, 1);
        g.add(b);
      }
      break;
    }
    case "hammock": {
      [-1, 1].forEach((x) => g.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.7, 8), wood, x, 0.85, 0)));
      const cloth = mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 16, 1, true, 0, Math.PI), mat("#6FB1A0", { side: THREE.DoubleSide }), 0, 0.85, 0);
      cloth.rotation.z = 0;
      cloth.rotation.x = Math.PI;
      cloth.scale.set(1, 1, 0.55);
      g.add(cloth);
      break;
    }
    case "seesaw": {
      g.add(mesh(new THREE.ConeGeometry(0.32, 0.5, 4), mat("#6FB1D8"), 0, 0.25, 0)).rotation.y = Math.PI / 4;
      const plank = mesh(new THREE.BoxGeometry(2.0, 0.1, 0.24), mat("#F2C14E"), 0, 0.52, 0);
      plank.rotation.z = 0.12;
      g.add(plank);
      break;
    }
    case "trampoline": {
      const ring = mesh(new THREE.TorusGeometry(0.85, 0.07, 8, 24), mat("#5B8FD8"), 0, 0.55, 0);
      ring.rotation.x = Math.PI / 2;
      g.add(ring);
      g.add(mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.04, 24), mat("#3B6AA8"), 0, 0.55, 0));
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 6), mat("#C8A96A"), Math.cos(a) * 0.75, 0.27, Math.sin(a) * 0.75));
      }
      break;
    }
    case "fountain": {
      g.add(mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.28, 22), mat("#DED3BE"), 0, 0.14, 0));
      const water = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 22), new THREE.MeshStandardMaterial({ color: "#8FD0E8", transparent: true, opacity: 0.85, roughness: 0.15, metalness: 0.2 }));
      water.position.y = 0.26;
      g.add(water);
      g.add(mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.8, 12), mat("#DED3BE"), 0, 0.6, 0));
      g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 18), mat("#DED3BE"), 0, 1.0, 0));
      const jet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshStandardMaterial({ color: "#BEE6F5", transparent: true, opacity: 0.7 }));
      jet.position.set(0, 1.15, 0);
      g.add(jet);
      g.userData.jet = jet;
      break;
    }
    case "pinwheel": {
      g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), dark, 0, 0.6, 0));
      const wheel = new THREE.Group();
      wheel.position.set(0, 1.25, 0.05);
      const cols = ["#6FB1D8", "#F2C14E", "#F26D8E", "#9C6ADE"];
      for (let i = 0; i < 4; i++) {
        const b = mesh(new THREE.ConeGeometry(0.18, 0.36, 3), mat(cols[i]), 0, 0, 0);
        b.rotation.z = (i / 4) * Math.PI * 2;
        b.position.set(Math.cos((i / 4) * Math.PI * 2) * 0.18, Math.sin((i / 4) * Math.PI * 2) * 0.18, 0);
        wheel.add(b);
      }
      g.add(wheel);
      g.userData.spin = wheel;
      break;
    }
    case "campfire": {
      [[0.4, 0.1], [-0.4, -0.1], [0.1, -0.4], [-0.1, 0.4]].forEach(([x, z], i) => {
        const log = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.85, 8), dark, x * 0.5, 0.14, z * 0.5);
        log.rotation.z = Math.PI / 2;
        log.rotation.y = i * 0.8;
        g.add(log);
      });
      const flames = new THREE.Group();
      const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.6, 8), new THREE.MeshStandardMaterial({ color: "#F08A24", emissive: "#F08A24", emissiveIntensity: 1.2, roughness: 0.6 }));
      f1.position.y = 0.42;
      flames.add(f1);
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.4, 7), new THREE.MeshStandardMaterial({ color: "#FFD34D", emissive: "#FFC93C", emissiveIntensity: 1.4, roughness: 0.6 }));
      f2.position.y = 0.44;
      flames.add(f2);
      g.add(flames);
      g.userData.flame = flames;
      const l = new THREE.PointLight("#FFB347", 0.9, 5.5);
      l.position.set(0, 0.7, 0);
      g.add(l);
      g.userData.fireLight = l;
      break;
    }
    case "cooler": {
      g.add(mesh(new THREE.BoxGeometry(0.7, 0.45, 0.45), glossy("#6FB1D8"), 0, 0.23, 0));
      g.add(mesh(new THREE.BoxGeometry(0.74, 0.1, 0.49), white, 0, 0.48, 0));
      g.add(mesh(new THREE.BoxGeometry(0.3, 0.06, 0.1), mat("#3B6AA8"), 0, 0.56, 0));
      break;
    }
    case "tent": {
      const t = mesh(new THREE.ConeGeometry(1.1, 1.3, 4), mat("#F2A65A"), 0, 0.65, 0);
      t.rotation.y = Math.PI / 4;
      g.add(t);
      g.add(mesh(new THREE.ConeGeometry(0.55, 0.8, 3), mat("#5B4429"), 0, 0.4, 0.5));
      g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 5), dark, 0, 0.75, 0));
      break;
    }
    case "rod_bamboo": case "rod_gold": {
      const rod = mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.6, 8), mat(id === "rod_gold" ? "#F2C14E" : "#8FBF6A"), 0, 0.8, 0);
      rod.rotation.z = 0.28;
      g.add(rod);
      const reel = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 12), mat(id === "rod_gold" ? "#C99A1E" : "#5B8C3E"), 0.2, 0.35, 0);
      reel.rotation.z = Math.PI / 2;
      g.add(reel);
      break;
    }
    default: {
      // 알 수 없는 소품 — 나무 상자 + 이름표
      g.add(mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), wood, 0, 0.3, 0));
      g.add(mesh(new THREE.SphereGeometry(0.1, 8, 6), mat("#F2C14E"), 0, 0.65, 0));
    }
  }
  return g;
}

/* ===========================================================
   월드 인스턴스
   =========================================================== */
const state = {
  renderer: null, scene: null, camera: null, controls: null,
  container: null, kind: "", raf: 0, clock: null,
  opts: null, sig: "",
  character: null, pet: null, cameraMem: {}, charPos: {}, petPos: {},
  keys: {}, stick: { x: 0, y: 0 }, target: null, emote: null, emoteT: 0,
  time: 0, placeMode: false, selected: "", dragging: null,
  raycaster: null, pointer: null, downAt: null, downPos: null,
  water: null, bobber: null, bobberState: "idle", bite: false, splash: null,
  dynamic: [], disposables: [], flags: [], fires: [], spins: [], jets: [],
  country: "", labels: [], labelRoot: null, hotspots: [], bobbers: [], spotNear: null
};

const BOUNDS = { garden: 7.2, village: 12.8, lake: 4.2, travel: 10.4 };

function clearDynamic() {
  state.dynamic.forEach((o) => { if (o.parent) o.parent.remove(o); });
  state.dynamic = [];
  state.flags = []; state.fires = []; state.spins = []; state.jets = [];
  state.hotspots = []; state.bobbers = []; state.spotNear = null;
}

function themeOf(opts) {
  const C = window.Catalog;
  if (opts.kind === "travel") return COUNTRY_THEME[opts.country] || COUNTRY_THEME.canada;
  return (C && C.theme(opts.theme || "meadow")) || { grass: "#79B96B", grass2: "#63A257", path: "#E3D3B4", sky: "#CFE9F5" };
}

function addGround(opts) {
  if (state.kind === "travel") { addCountryGround(opts); return; }
  const th = themeOf(opts);
  const radius = state.kind === "village" ? 15 : state.kind === "lake" ? 9.5 : 8.6;
  const island = mesh(new THREE.CylinderGeometry(radius, radius * 0.97, 1.1, 48), mat(th.grass2, { roughness: 0.95 }), 0, -0.55, 0);
  island.receiveShadow = true;
  state.scene.add(island);
  const top = mesh(new THREE.CircleGeometry(radius * 0.995, 48), mat(th.grass, { roughness: 0.98 }), 0, 0.005, 0);
  top.rotation.x = -Math.PI / 2;
  top.receiveShadow = true;
  state.scene.add(top);

  if (state.kind === "garden") {
    const path = mesh(new THREE.CircleGeometry(1.5, 30), mat(th.path, { roughness: 0.95 }), 0, 0.012, 2.2);
    path.rotation.x = -Math.PI / 2;
    path.scale.set(1, 1.5, 1);
    state.scene.add(path);
  }
  if (state.kind === "village") {
    const ring = mesh(new THREE.RingGeometry(3.4, 4.1, 48), mat(th.path, { roughness: 0.95 }), 0, 0.012, 0);
    ring.rotation.x = -Math.PI / 2;
    state.scene.add(ring);
    const cross = mesh(new THREE.PlaneGeometry(1.4, 12), mat(th.path, { roughness: 0.95 }), 0, 0.011, 2.5);
    cross.rotation.x = -Math.PI / 2;
    state.scene.add(cross);
  }
  // 물가
  if (state.kind === "lake") {
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(7.4, 56),
      new THREE.MeshStandardMaterial({ color: "#4E9DBF", roughness: 0.42, metalness: 0.08, transparent: true, opacity: 0.94 })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.03, -1.4);
    water.receiveShadow = true;
    state.scene.add(water);
    state.water = water;
    // 둘레 모래
    const sand = mesh(new THREE.RingGeometry(7.4, 8.4, 56), mat("#E7D8B8", { roughness: 0.95 }), 0, 0.02, -1.4);
    sand.rotation.x = -Math.PI / 2;
    state.scene.add(sand);
    // 부두
    const dock = new THREE.Group();
    dock.position.set(0, 0, 2.1);
    for (let i = 0; i < 7; i++) dock.add(mesh(new THREE.BoxGeometry(1.3, 0.1, 0.52), mat("#B58A56"), 0, 0.16, -i * 0.5));
    [[-0.6, 0.2], [0.6, 0.2], [-0.6, -1.5], [0.6, -1.5], [-0.6, -3], [0.6, -3]].forEach(([x, z]) => dock.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 8), mat("#8B6B45"), x, -0.3, z)));
    state.scene.add(dock);
    // 연잎
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pad = mesh(new THREE.CircleGeometry(0.4, 12), mat("#4E9E4A", { roughness: 0.9 }), Math.cos(a) * 4.4, 0.07, Math.sin(a) * 4.4 - 1.4);
      pad.rotation.x = -Math.PI / 2;
      state.scene.add(pad);
      if (i % 3 === 0) state.scene.add(mesh(new THREE.SphereGeometry(0.1, 8, 6), mat("#F7B6CF"), Math.cos(a) * 4.4, 0.16, Math.sin(a) * 4.4 - 1.4));
    }
  }
}

function addTrees() {
  const sc = state.scene;
  const ring = [
    ["maple", -6.4, -3.2, 1.1], ["pine", 6.6, -3.6, 1.05], ["birch", 7.0, 1.6, 0.95],
    ["cherry", -7.0, 1.2, 0.9], ["maple", 4.9, -6.4, 1.0], ["pine", -5.2, -6.0, 0.95],
    ["birch", 6.2, 5.6, 0.9], ["maple", -6.2, 5.4, 0.9]
  ];
  if (state.kind === "travel") { ring.length = 0; }
  if (state.kind === "village") {
    ring.length = 0;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + 0.15;
      ring.push([["pine", "maple", "birch", "cherry"][i % 4], Math.cos(a) * 14.0, Math.sin(a) * 14.0, 0.9 + (i % 3) * 0.14]);
    }
  }
  if (state.kind === "lake") {
    ring.length = 0;
    [[-8.2, 0.6], [8.0, 0.2], [-7.6, 5.6], [7.4, 5.2], [-6.4, -6.2], [6.6, -6.0], [0.4, -8.4]].forEach(([x, z], i) => {
      ring.push([["pine", "birch", "maple"][i % 3], x, z, 0.95]);
    });
  }
  ring.forEach(([kind, x, z, s]) => {
    const t = buildTree(kind, s);
    t.position.set(x, 0, z);
    sc.add(t);
  });
}

function addHouse(opts) {
  const h = buildHouse(opts.house || 1, opts.theme, { flag: opts.flag || "kr" });
  h.position.set(0, 0, -4.4);
  h.rotation.y = 0;
  h.userData.kind = "house";
  h.traverse((o) => { if (o.isMesh) o.userData.house = true; });
  state.scene.add(h);
  state.houseGroup = h;
  state.houseLv = opts.house || 1;
}

function addPlots(opts) {
  const group = new THREE.Group();
  const count = Math.max(4, (opts.plots || []).length);
  const positions = [[-5.0, 0.9], [-3.4, 0.9], [-5.0, 2.4], [-3.4, 2.4], [-5.0, 3.9], [-3.4, 3.9]];
  (opts.plots || []).forEach((p, i) => {
    const pos = positions[i] || positions[0];
    const bed = mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.16, 14), mat("#8B6B45"), pos[0], 0.08, pos[1]);
    group.add(bed);
    if (!p || p.empty) {
      [[-0.2, 0], [0.2, 0]].forEach(([dx]) => group.add(mesh(new THREE.SphereGeometry(0.05, 6, 5), mat("#6B4A32"), pos[0] + dx, 0.18, pos[1])));
      return;
    }
    const crop = buildCrop(p.seedId, p.stage);
    crop.position.set(pos[0], 0.16, pos[1]);
    group.add(crop);
    if (p.ready) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 6, 20), new THREE.MeshBasicMaterial({ color: "#F2C14E", transparent: true, opacity: 0.85 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(pos[0], 0.24, pos[1]);
      group.add(ring);
      state.spins.push({ obj: ring, speed: 0.8, y: 0.24, base: pos });
    }
  });
  state.scene.add(group);
  state.plotsGroup = group;
}

function addProps(opts) {
  const items = opts.items || [];
  items.forEach((it) => {
    const p = buildProp(it.id);
    const w = toWorld(it.x, it.y);
    p.position.set(w.x, 0, w.z);
    p.userData.itemId = it.id;
    p.traverse((o) => { if (o.isMesh) { o.userData.itemId = it.id; } });
    state.scene.add(p);
    state.dynamic.push(p);
    if (p.userData.wave) state.flags.push(p.userData.wave);
    if (p.userData.flame) state.fires.push(p.userData.flame);
    if (p.userData.fireLight) state.fires.push(p.userData.fireLight);
    if (p.userData.spin) state.spins.push({ obj: p.userData.spin, speed: 2.2 });
    if (p.userData.jet) state.jets.push(p.userData.jet);
  });
}

function addCharacter(opts) {
  const av = opts.avatar || {};
  const rig = buildAnimal(av.species || "rabbit", av.color || "#2D6A4F");
  dressUp(rig, av);
  const start = state.charPos[state.kind] || { x: state.kind === "travel" ? 2.1 : 0, z: state.kind === "lake" ? 1.0 : state.kind === "travel" ? 5.9 : 2.4 };
  rig.root.position.set(start.x, 0, start.z);
  rig.root.rotation.y = 0;
  rig.root.scale.setScalar(1.24);
  state.scene.add(rig.root);
  state.character = rig;

  // 펫
  if (opts.pet) {
    const petId = opts.pet === "jindo" ? "dog" : opts.pet === "moose" ? "bear" : opts.pet;
    const petRig = buildAnimal(petId, "#8A9187");
    petRig.root.scale.setScalar(0.62);
    const pp = state.petPos[state.kind] || { x: start.x + 0.9, z: start.z + 0.6 };
    petRig.root.position.set(pp.x, 0, pp.z);
    state.scene.add(petRig.root);
    state.pet = petRig;
  }
}

/* ---------- village (모두의 마을) ---------- */
function addVillage(opts) {
  const C = window.Catalog;
  const members = opts.members || [];
  const n = Math.max(members.length, 1);
  const vw = (state.container && state.container.clientWidth) || 1;
  const vh = (state.container && state.container.clientHeight) || 1;
  const narrow = vw < 520 || (vw / vh) < 0.95;
  const R = narrow
    ? (n <= 2 ? 6.2 : n <= 4 ? 7.4 : 8.7)
    : (n <= 2 ? 8.2 : n <= 4 ? 9.6 : n <= 6 ? 10.6 : 11.4);
  const labels = [];

  const yardFrame = (a) => {
    const theta = Math.atan2(-Math.cos(a), -Math.sin(a)); // local +z → 마을 중앙
    return (lx, lz) => ({
      x: Math.cos(a) * R + lx * Math.cos(theta) + lz * Math.sin(theta),
      z: Math.sin(a) * R - lx * Math.sin(theta) + lz * Math.cos(theta)
    });
  };

  members.forEach((m, i) => {
    const a = (i / n) * Math.PI * 2 + Math.PI / 4;
    const cx = Math.cos(a) * R, cz = Math.sin(a) * R;
    const th = (C && C.theme(m.theme || "meadow")) || { grass: "#79B96B", grass2: "#63A257" };
    const place = yardFrame(a);

    // 마당 바닥 (멤버가 고른 테마)
    const yard = mesh(new THREE.CylinderGeometry(3.4, 3.48, 0.12, 30), mat(th.grass, { roughness: 0.96 }), cx, 0.04, cz);
    yard.receiveShadow = true;
    state.scene.add(yard);
    state.dynamic.push(yard);
    const trim = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.06, 6, 34), mat(th.grass2, { roughness: 0.9 }));
    trim.rotation.x = Math.PI / 2;
    trim.position.set(cx, 0.1, cz);
    state.scene.add(trim);
    state.dynamic.push(trim);

    // 집 (멤버가 키운 레벨)
    const h = buildHouse(m.house || 1, m.theme || "meadow", { flag: m.flag || "kr" });
    h.position.set(cx, 0.1, cz);
    h.rotation.y = -a + Math.PI / 2;
    h.scale.setScalar(0.72);
    h.traverse((o) => { if (o.isMesh) o.userData.houseId = m.id; });
    state.scene.add(h);
    state.dynamic.push(h);
    if (m.isMe) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.045, 6, 26), new THREE.MeshBasicMaterial({ color: "#F2C14E", transparent: true, opacity: 0.8 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(cx, 0.14, cz);
      state.scene.add(ring);
      state.dynamic.push(ring);
    }

    // 작물 밭 6칸 (심어 둔 작물 그대로)
    const plots = m.plots || [];
    const slots = [[-1.3, 1.25], [-0.45, 1.25], [0.4, 1.25], [-1.3, 2.25], [-0.45, 2.25], [0.4, 2.25]];
    plots.slice(0, 6).forEach((p, k) => {
      if (!p) return;
      const pa = place(slots[k][0], slots[k][1]);
      const bed = mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.12, 14), mat("#8B6B45"), pa.x, 0.14, pa.z);
      state.scene.add(bed);
      state.dynamic.push(bed);
      if (p.seedId) {
        const crop = buildCrop(p.seedId, p.stage == null ? 3 : p.stage);
        crop.position.set(pa.x, 0.2, pa.z);
        crop.scale.setScalar(0.72);
        state.scene.add(crop);
        state.dynamic.push(crop);
      }
      if (p.ready) {
        const ready = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 6, 18), new THREE.MeshBasicMaterial({ color: "#F2C14E", transparent: true, opacity: 0.85 }));
        ready.rotation.x = Math.PI / 2;
        ready.position.set(pa.x, 0.24, pa.z);
        state.scene.add(ready);
        state.dynamic.push(ready);
        state.spins.push({ obj: ready, speed: 0.8 });
      }
    });

    // 배치한 소품 (내 마당 좌표를 축소해 그대로)
    (m.items || []).slice(0, 9).forEach((it) => {
      const g = buildProp(it.id);
      let lx = ((it.x - 330) / 40) * 0.34;
      let lz = ((it.y - 330) / 40) * 0.34;
      const d = Math.hypot(lx, lz);
      if (d > 2.75) { lx = lx / d * 2.75; lz = lz / d * 2.75; }
      if (lz < 0.7) lz = 0.7 + (d % 0.6); // 집 안쪽으로 파고들지 않게
      const pa = place(lx, lz);
      g.position.set(pa.x, 0.1, pa.z);
      g.scale.setScalar(0.72);
      g.userData.itemId = it.id;
      g.traverse((o) => { if (o.isMesh) o.userData.itemId = it.id; });
      state.scene.add(g);
      state.dynamic.push(g);
      if (g.userData.wave) state.flags.push(g.userData.wave);
      if (g.userData.flame) state.fires.push(g.userData.flame);
      if (g.userData.fireLight) state.fires.push(g.userData.fireLight);
      if (g.userData.spin) state.spins.push({ obj: g.userData.spin, speed: 2.2 });
      if (g.userData.jet) state.jets.push(g.userData.jet);
    });

    // 펫
    if (m.pet) {
      const petRig = buildAnimal(m.pet, "#8A9187");
      const pp = place(1.55, 1.75);
      petRig.root.position.set(pp.x, 0.1, pp.z);
      petRig.root.scale.setScalar(0.42);
      petRig.root.rotation.y = -a;
      state.scene.add(petRig.root);
      state.dynamic.push(petRig.root);
    }

    labels.push({
      id: m.id,
      html: m.isMe ? "🏡 내 집" : "🏡 " + (m.name || "친구") + "네",
      x: cx, y: 3.15, z: cz,
      cls: "house" + (m.isMe ? " me" : ""),
      action: "house"
    });
  });

  // 중앙 스터디카페
  const cafe = new THREE.Group();
  cafe.add(mesh(new THREE.BoxGeometry(2.6, 1.7, 2.2), mat("#F6EEDD"), 0, 0.85, 0));
  cafe.add(mesh(new THREE.BoxGeometry(3.0, 0.16, 2.6), mat("#7A5230"), 0, 1.78, 0));
  cafe.add(mesh(new THREE.BoxGeometry(1.0, 0.9, 0.06), glossy("#BFE3F2"), 0, 0.9, 1.13));
  for (let i = 0; i < 6; i++) {
    cafe.add(mesh(new THREE.BoxGeometry(0.5, 0.09, 0.95), mat(i % 2 ? "#2D6A4F" : "#FDFBF7"), -1.25 + i * 0.5, 1.52, 1.42));
  }
  cafe.add(mesh(new THREE.BoxGeometry(1.5, 0.4, 0.08), mat("#FDFBF7"), 0, 1.95, 1.12));
  cafe.add(mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 10), mat("#2D6A4F"), 0, 1.95, 1.18));
  cafe.traverse((o) => { if (o.isMesh) o.userData.cafe = true; });
  state.scene.add(cafe);
  state.dynamic.push(cafe);

  // 호수
  const lakeGroup = new THREE.Group();
  const lakeR = narrow ? R + 1.2 : R + 2.6;
  const lakePos = { x: Math.cos(Math.PI * 0.25) * lakeR, z: Math.sin(Math.PI * 0.25) * lakeR };
  lakeGroup.position.set(lakePos.x, 0, lakePos.z);
  const lw = new THREE.Mesh(new THREE.CircleGeometry(2.3, 34), new THREE.MeshStandardMaterial({ color: "#4E9DBF", roughness: 0.42, metalness: 0.08 }));
  lw.rotation.x = -Math.PI / 2;
  lw.position.y = 0.04;
  lakeGroup.add(lw);
  const lring = mesh(new THREE.RingGeometry(2.3, 2.7, 34), mat("#E7D8B8"), 0, 0.03, 0);
  lring.rotation.x = -Math.PI / 2;
  lakeGroup.add(lring);
  lakeGroup.add(mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.5, 4), mat("#F2A65A"), -1.8, 0.25, 1.5));
  lakeGroup.add(mesh(new THREE.ConeGeometry(0.3, 0.36, 4), mat("#D97E3A"), -1.8, 0.68, 1.5));
  lakeGroup.traverse((o) => { if (o.isMesh && o !== lring) o.userData.lake = true; });
  state.scene.add(lakeGroup);
  state.dynamic.push(lakeGroup);

  labels.push({ id: "cafe", text: "☕ 스터디카페", x: 0, y: 2.7, z: 0, cls: "spot", action: "cafe" });
  labels.push({ id: "lake", text: "🎣 힐링캠프 호수", x: lakePos.x, y: 1.8, z: lakePos.z, cls: "spot", action: "lake" });

  state.villageSpots = members.map((m, i) => {
    const a = (i / n) * Math.PI * 2 + Math.PI / 4;
    return { id: m.id, x: Math.cos(a) * R, z: Math.sin(a) * R };
  });
  setupLabels(labels, (action, id) => {
    if (!state.opts) return;
    if (action === "house" && state.opts.onHouse) state.opts.onHouse(id);
    else if (action === "cafe" && state.opts.onCafe) state.opts.onCafe();
    else if (action === "lake" && state.opts.onLake) state.opts.onLake();
  });
}

/* ---------- 낚시 ---------- */
function addFishing(opts) {
  addCharacter(Object.assign({}, opts, { avatar: opts.avatar }));
  const av = state.character;
  if (av) {
    av.root.position.set(0, 0.2, 1.4);
    av.root.rotation.y = Math.PI;
  }
  // 낚싯대
  const rod = new THREE.Group();
  const stick = mesh(new THREE.CylinderGeometry(0.02, 0.035, 1.7, 6), mat(opts.rod === "rod_gold" ? "#F2C14E" : "#8FBF6A"), 0.3, 1.15, 0.1);
  stick.rotation.z = -0.9;
  rod.add(stick);
  rod.position.set(0, 0.2, 1.4);
  state.scene.add(rod);
  state.rodGroup = rod;

  const bobber = new THREE.Group();
  bobber.add(mesh(new THREE.SphereGeometry(0.09, 10, 8), mat("#D62828"), 0, 0, 0));
  bobber.add(mesh(new THREE.SphereGeometry(0.09, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat("#FDFBF7"), 0, 0.005, 0));
  bobber.position.set(0, 0.16, -0.8);
  state.scene.add(bobber);
  state.bobber = bobber;
  state.bobberHome = { x: 0.9, y: 0.16, z: -1.4 };
  bobber.visible = false;
}

/* ---------- 씬 구성 ---------- */
function buildScene(opts) {
  const sc = new THREE.Scene();
  const th = themeOf(opts);
  sc.background = new THREE.Color(th.sky);
  sc.fog = new THREE.Fog(new THREE.Color(th.sky), 26, 52);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x6E8B5E, 1.0);
  sc.add(hemi);
  const sun = new THREE.DirectionalLight(0xFFF2D8, 1.5);
  sun.position.set(7, 13, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -14; sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -14;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 40;
  sun.shadow.bias = -0.0008;
  sc.add(sun);
  const fill = new THREE.DirectionalLight(0xCFE0FF, 0.35);
  fill.position.set(-6, 6, -7);
  sc.add(fill);

  state.scene = sc;
  addGround(opts);
  addTrees(opts);

  if (state.kind === "garden") {
    addHouse(opts);
    addPlots(opts);
    addProps(opts);
    addCharacter(opts);
    // 마당 장식 화단
    [[6.4, 2.6], [-6.8, -1.2]].forEach(([x, z]) => {
      const f = buildProp("flowerbed");
      f.position.set(x, 0, z);
      f.scale.setScalar(0.85);
      sc.add(f);
    });
  } else if (state.kind === "village") {
    addVillage(opts);
    addCharacter(opts);
  } else if (state.kind === "travel") {
    addCountryScene(opts);
  } else {
    addFishing(opts);
  }
}

/* ---------- 카메라 ---------- */
function setupCamera(opts) {
  const cw = (state.container && state.container.clientWidth) || 1;
  const ch = (state.container && state.container.clientHeight) || 1;
  const narrow = cw < 520 || (cw / ch) < 0.95;
  const cam = new THREE.PerspectiveCamera(narrow ? 58 : 46, 1, 0.1, 160);
  const mem = state.cameraMem[state.kind];
  const isVillage = state.kind === "village";
  const isLake = state.kind === "lake";
  const isTravel = state.kind === "travel";
  const startPos = isVillage ? (narrow ? [0, 24, 16] : [0, 17.5, 22.5])
    : isLake ? [5.0, 6.2, 10.4]
    : isTravel ? (narrow ? [0, 13.6, 17.6] : [0, 8.4, 12.4])
    : [7.6, 8.0, 11.6];
  const startTarget = isVillage ? [0, 1.0, 0] : isLake ? [0, 0.3, -0.8] : isTravel ? [0, 1.3, -0.2] : [0, 0.9, 0.5];
  cam.position.set(...startPos);
  const controls = new OrbitControls(cam, state.renderer.domElement);
  controls.target.set(...startTarget);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = isVillage ? 8 : isTravel ? 6 : 5;
  controls.maxDistance = isVillage ? 38 : isTravel ? 26 : 24;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minPolarAngle = isVillage || isTravel ? 0.32 : 0.4;
  controls.enablePan = false;
  controls.zoomSpeed = 0.8;
  controls.rotateSpeed = isVillage ? 0.55 : 0.7;
  controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };
  if (mem) {
    cam.position.set(mem.pos[0], mem.pos[1], mem.pos[2]);
    controls.target.set(mem.target[0], mem.target[1], mem.target[2]);
  }
  controls.update();
  state.camera = cam;
  state.controls = controls;
}

/* ---------- 포인터 ---------- */
function setRay(ev) {
  const rect = state.renderer.domElement.getBoundingClientRect();
  state.pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  state.pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  state.raycaster.setFromCamera(state.pointer, state.camera);
}

function groundPoint() {
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const p = new THREE.Vector3();
  return state.raycaster.ray.intersectPlane(plane, p) ? p : null;
}

function pickProp() {
  const hits = state.raycaster.intersectObjects(state.dynamic, true);
  for (const h of hits) {
    const id = h.object.userData.itemId;
    if (id) return { id, point: h.point, object: h.object };
  }
  return null;
}

function onPointerDown(ev) {
  if (ev.button !== undefined && ev.button !== 0) return;
  state.downAt = Date.now();
  state.downPos = { x: ev.clientX, y: ev.clientY };
  setRay(ev);
  if (!state.opts) return;
  if (state.kind === "garden" && state.placeMode) {
    const hit = pickProp();
    if (hit) {
      state.dragging = { id: hit.id, object: null };
      let o = hit.object;
      while (o && !(o.userData && o.userData.itemId && o.parent === state.scene)) o = o.parent;
      state.dragging.object = o;
      if (state.controls) state.controls.enabled = false;
      if (state.opts.onSelectItem) state.opts.onSelectItem(hit.id);
      return;
    }
  }
}

function onPointerMove(ev) {
  if (!state.dragging || !state.dragging.object) return;
  setRay(ev);
  const p = groundPoint();
  if (!p) return;
  const r = BOUNDS.garden;
  const x = clamp(p.x, -r, r), z = clamp(p.z, -r + 1, r);
  state.dragging.object.position.set(x, 0, z);
}

function onPointerUp(ev) {
  if (state.dragging) {
    const obj = state.dragging.object;
    const id = state.dragging.id;
    state.dragging = null;
    if (state.controls) state.controls.enabled = true;
    if (obj && state.opts && state.opts.onItemMove) {
      const s = toStore(obj.position.x, obj.position.z);
      state.opts.onItemMove(id, s.x, s.y);
    }
    return;
  }
  if (!state.downAt) return;
  const dt = Date.now() - state.downAt;
  const dx = ev.clientX - state.downPos.x, dy = ev.clientY - state.downPos.y;
  state.downAt = null;
  if (dt > 600 || Math.hypot(dx, dy) > 9) return; // 회전/줌
  if (!state.opts) return;
  setRay(ev);
  const prop = pickProp();
  if (state.kind === "garden") {
    if (state.placeMode) {
      const p = groundPoint();
      if (p && state.opts.onFloor) {
        const s = toStore(p.x, p.z);
        state.opts.onFloor(s.x, s.y);
      }
      return;
    }
    if (prop && state.opts.onSelectItem) { state.opts.onSelectItem(prop.id); return; }
    const p = groundPoint();
    if (p && state.opts.onWalk) state.opts.onWalk(p.x, p.z);
  } else if (state.kind === "travel") {
    const thits = state.raycaster.intersectObjects(state.scene.children, true);
    for (const th2 of thits) {
      if (th2.object.userData.spot) { if (state.opts.onSpot) state.opts.onSpot(th2.object.userData.spot); return; }
    }
    const tp = groundPoint();
    if (tp && state.opts.onWalk) state.opts.onWalk(tp.x, tp.z);
  } else if (state.kind === "village") {
    const hits = state.raycaster.intersectObjects(state.scene.children, true);
    for (const h of hits) {
      if (h.object.userData.cafe) { state.opts.onCafe && state.opts.onCafe(); return; }
      if (h.object.userData.houseId) { state.opts.onHouse && state.opts.onHouse(h.object.userData.houseId); return; }
      if (h.object.userData.lake) { state.opts.onLake && state.opts.onLake(); return; }
    }
    const p = groundPoint();
    if (p) {
      const d = Math.hypot(p.x - 6.4, p.z - 6.6);
      if (d < 2.8 && state.opts.onLake) { state.opts.onLake(); return; }
      if (Math.hypot(p.x, p.z) < 2.2 && state.opts.onCafe) { state.opts.onCafe(); return; }
      if (state.opts.onWalk) state.opts.onWalk(p.x, p.z);
    }
  } else {
    const p = groundPoint();
    if (p && state.opts.onCastTap) state.opts.onCastTap(p.x, p.z);
  }
}

/* ---------- 키보드 ---------- */
function onKey(e, down) {
  const k = e.key.toLowerCase();
  const map = { arrowup: "up", w: "up", arrowdown: "down", s: "down", arrowleft: "left", a: "left", arrowright: "right", d: "right" };
  if (!map[k]) return;
  if (state.kind !== "garden" && state.kind !== "village" && state.kind !== "travel") return;
  const tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea") return;
  state.keys[map[k]] = down;
  if (down) e.preventDefault();
}

/* ---------- 애니메이션 ---------- */
function updateCharacter(dt, now) {
  const rig = state.character;
  if (!rig) return;
  const speed = 3.4;
  let vx = 0, vz = 0;
  if (state.keys.up) vz -= 1;
  if (state.keys.down) vz += 1;
  if (state.keys.left) vx -= 1;
  if (state.keys.right) vx += 1;
  if (state.stick.x || state.stick.y) { vx += state.stick.x; vz += state.stick.y; }
  let moving = false;
  if (vx || vz) {
    const camDir = new THREE.Vector3();
    state.camera.getWorldDirection(camDir);
    camDir.y = 0; camDir.normalize();
    const right = new THREE.Vector3().crossVectors(camDir, new THREE.Vector3(0, 1, 0)).normalize();
    const dir = new THREE.Vector3().addScaledVector(camDir, -vz).addScaledVector(right, vx);
    if (dir.lengthSq() > 0.0001) {
      dir.normalize();
      const nx = rig.root.position.x + dir.x * speed * dt;
      const nz = rig.root.position.z + dir.z * speed * dt;
      const R = BOUNDS[state.kind] || 7;
      const len = Math.hypot(nx, nz);
      if (len < R) { rig.root.position.x = nx; rig.root.position.z = nz; }
      rig.root.rotation.y = Math.atan2(dir.x, dir.z);
      state.target = null;
      moving = true;
    }
  } else if (state.target) {
    const dx = state.target.x - rig.root.position.x;
    const dz = state.target.z - rig.root.position.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.12) {
      const nx = rig.root.position.x + (dx / d) * speed * dt;
      const nz = rig.root.position.z + (dz / d) * speed * dt;
      rig.root.position.x = nx; rig.root.position.z = nz;
      rig.root.rotation.y = Math.atan2(dx, dz);
      moving = true;
    } else state.target = null;
  }
  state.charPos[state.kind] = { x: rig.root.position.x, z: rig.root.position.z };

  // 걷기 애니메이션
  const t = now * (moving ? 9 : 2.2);
  const amp = moving ? 0.55 : 0.06;
  rig.legs.forEach((l, i) => { l.rotation.x = Math.sin(t + i * Math.PI) * amp; });
  rig.arms.forEach((a, i) => {
    if (state.emote === "wave" && i === 1) return;
    a.rotation.x = Math.sin(t + i * Math.PI + Math.PI) * amp * 0.8;
  });
  rig.body.position.y = Math.abs(Math.sin(t)) * (moving ? 0.06 : 0.02);
  rig.head.rotation.z = Math.sin(t * 0.7) * 0.04;
  rig.tail.rotation.z = Math.sin(t * 0.9) * 0.16;

  // 이모트
  if (state.emote) {
    state.emoteT += dt;
    const e = state.emote, et = state.emoteT;
    if (e === "em_jump") {
      rig.root.position.y = Math.abs(Math.sin(et * 6)) * 0.55;
      rig.arms.forEach((a) => { a.rotation.z = a.userData.base * 3; a.rotation.x = -2.2; });
    } else if (e === "em_spin") {
      rig.root.rotation.y += dt * 9;
    } else if (e === "em_heart") {
      rig.root.position.y = Math.abs(Math.sin(et * 4)) * 0.18;
      rig.arms.forEach((a) => { a.rotation.z = a.userData.base * 2.4; a.rotation.x = -1.2; });
      if (Math.random() < dt * 8) spawnHeart(rig.root.position);
    } else if (e === "em_read") {
      rig.root.position.y = 0;
      rig.arms.forEach((a) => { a.rotation.x = -1.1; a.rotation.z = a.userData.base * 0.4; });
    } else if (e === "em_wave") {
      const arm = rig.arms[1];
      arm.rotation.z = 1.6 + Math.sin(et * 10) * 0.35;
      arm.rotation.x = -0.2;
    }
    if (et > 2.6) {
      state.emote = null;
      rig.root.position.y = 0;
      rig.arms.forEach((a) => { a.rotation.z = a.userData.base; });
    }
  } else {
    rig.root.position.y = 0;
  }

  // 펫 따라오기
  if (state.pet) {
    const p = state.pet.root;
    const dx = rig.root.position.x - p.position.x;
    const dz = rig.root.position.z - p.position.z;
    const d = Math.hypot(dx, dz);
    if (d > 1.25) {
      const sp = Math.min(3.0, (d - 1.2) * 2.4) * dt;
      p.position.x += (dx / d) * sp;
      p.position.z += (dz / d) * sp;
      p.rotation.y = Math.atan2(dx, dz);
      const pt = now * 9;
      state.pet.legs.forEach((l, i) => { l.rotation.x = Math.sin(pt + i * Math.PI) * 0.5; });
      state.pet.body.position.y = Math.abs(Math.sin(pt)) * 0.05;
    } else {
      state.pet.body.position.y = Math.sin(now * 2) * 0.015;
    }
  }

  // 체험 스팟 근접 알림
  if (state.kind === "travel" && state.opts) {
    let near = null;
    for (const h of state.hotspots) {
      if (Math.hypot(rig.root.position.x - h.x, rig.root.position.z - h.z) < h.r) { near = h.id; break; }
    }
    if (near !== state.spotNear) {
      state.spotNear = near;
      if (state.opts.onHotspot) state.opts.onHotspot(near);
    }
  }
}

let heartPool = [];
function spawnHeart(pos) {
  const s = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), new THREE.MeshBasicMaterial({ color: "#F26D8E" }));
  s.position.set(pos.x + (Math.random() - 0.5) * 0.4, 1.5, pos.z + (Math.random() - 0.5) * 0.4);
  s.userData.life = 1.2;
  state.scene.add(s);
  heartPool.push(s);
}
function updateHearts(dt) {
  heartPool = heartPool.filter((h) => {
    h.userData.life -= dt;
    h.position.y += dt * 1.1;
    h.scale.setScalar(Math.max(0.01, h.userData.life));
    if (h.userData.life <= 0) { if (h.parent) h.parent.remove(h); h.geometry.dispose(); return false; }
    return true;
  });
}

function updateScenery(dt, now) {
  state.flags.forEach((f) => { f.rotation.y = Math.sin(now * 2 + f.position.x) * 0.28; });
  state.fires.forEach((f) => {
    if (f.isLight) { f.intensity = 0.75 + Math.sin(now * 9) * 0.18; }
    else { f.scale.y = 1 + Math.sin(now * 7) * 0.12; f.rotation.y += dt * 0.8; }
  });
  state.spins.forEach((s) => { s.obj.rotation.z += dt * s.speed; });
  state.bobbers.forEach((b) => { b.obj.position.y = b.base + Math.sin(now * 1.8 + b.phase) * 0.16; b.obj.rotation.y += dt * 0.7; });
  state.jets.forEach((j) => { j.scale.setScalar(1 + Math.sin(now * 5) * 0.18); });
  if (state.water) {
    state.water.material.opacity = 0.9 + Math.sin(now * 1.4) * 0.04;
  }
  if (state.bobber && state.bobber.visible) {
    const b = state.bobber;
    b.position.y = state.bite ? 0.02 : 0.16 + Math.sin(now * 2.4) * 0.03;
    b.rotation.z = Math.sin(now * 3) * 0.2;
  }
  if (state.splash) {
    const s = state.splash;
    s.userData.life -= dt;
    s.scale.setScalar(1 + (1 - s.userData.life) * 8);
    s.material.opacity = Math.max(0, s.userData.life * 0.6);
    if (s.userData.life <= 0) { if (s.parent) s.parent.remove(s); state.splash = null; }
  }
}

function loop() {
  state.raf = requestAnimationFrame(loop);
  const dt = Math.min(0.05, state.clock.getDelta());
  state.time += dt;
  if (state.controls) state.controls.update();
  if (state.character) updateCharacter(dt, state.time);
  updateHearts(dt);
  updateScenery(dt, state.time);
  updateLabels();
  if (state.renderer && state.scene && state.camera) state.renderer.render(state.scene, state.camera);
}

/* ---------- ✈️ 나라별 3D 여행 맵 ---------- */
const COUNTRY_THEME = {
  canada: { grass: "#C9A96B", grass2: "#B08F52", path: "#E8D6B4", sky: "#F7DCC4", water: "#4E9DBF" },
  usa: { grass: "#86BD72", grass2: "#6FA35C", path: "#DFE6EC", sky: "#D6E8F7", water: "#4E9DBF" },
  mexico: { grass: "#E2C583", grass2: "#CBA862", path: "#F0E0BC", sky: "#FFE7C4", water: "#3FA7A0" },
  uk: { grass: "#7FA968", grass2: "#668F52", path: "#D9DDE2", sky: "#DCE5EE", water: "#5C8AA8" },
  france: { grass: "#8FBE7A", grass2: "#75A461", path: "#EADFCF", sky: "#DCEBF7", water: "#5C9DC0" },
  italy: { grass: "#A8C27A", grass2: "#8DA862", path: "#EFE1CB", sky: "#FFEAD4", water: "#4BA3B8" },
  egypt: { grass: "#E6C182", grass2: "#D2A75F", path: "#F3E3BE", sky: "#FFE2B0", water: "#3E93B5" },
  korea: { grass: "#8FBF82", grass2: "#74A268", path: "#EAD9BE", sky: "#D9EAF6", water: "#4E9DBF" }
};

const HOTSPOTS = [
  { id: "comic", text: "📖 만화 극장", color: "#3B82C4", x: -4.6, z: 2.4 },
  { id: "video", text: "🎬 세계사 영상관", color: "#7B4FA0", x: 4.6, z: 2.4 },
  { id: "quiz", text: "🏆 퀴즈 & 여권 도장", color: "#E8A33D", x: 0, z: 3.8 }
];

/* HTML 말풍선 라벨 (3D 좌표 → 화면 좌표) */
function clearLabels() {
  if (state.labelRoot && state.labelRoot.parentNode) state.labelRoot.parentNode.removeChild(state.labelRoot);
  state.labelRoot = null;
  state.labels = [];
}

function setupLabels(list, onClick) {
  clearLabels();
  if (!state.container) return;
  const root = document.createElement("div");
  root.className = "world-labels";
  state.container.appendChild(root);
  state.labelRoot = root;
  list.forEach((l) => {
    const el = document.createElement("div");
    el.className = "world-label" + (l.cls ? " " + l.cls : "");
    el.innerHTML = l.html || l.text || "";
    if (l.action) {
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (onClick) onClick(l.action, l.id);
      });
      el.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          ev.stopPropagation();
          if (onClick) onClick(l.action, l.id);
        }
      });
    }
    root.appendChild(el);
    state.labels.push({ el, x: l.x, y: l.y, z: l.z });
  });
}

function updateLabels() {
  if (!state.labels.length || !state.camera || !state.container) return;
  const w = state.container.clientWidth || 1, h = state.container.clientHeight || 1;
  const v = new THREE.Vector3();
  state.labels.forEach((l) => {
    v.set(l.x, l.y, l.z).project(state.camera);
    if (v.z < -1 || v.z > 1) { l.el.style.display = "none"; return; }
    const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
    if (sx < -120 || sx > w + 120 || sy < -60 || sy > h + 60) { l.el.style.display = "none"; return; }
    l.el.style.display = "";
    l.el.style.transform = "translate(-50%,-100%) translate(" + sx.toFixed(1) + "px," + sy.toFixed(1) + "px)";
  });
}

/* ---------- 나라별 지형 ---------- */
function addCountryGround(opts) {
  const th = COUNTRY_THEME[opts.country] || COUNTRY_THEME.canada;
  const radius = 12.5;
  const island = mesh(new THREE.CylinderGeometry(radius, radius * 0.97, 1.2, 56), mat(th.grass2, { roughness: 0.95 }), 0, -0.6, 0);
  island.receiveShadow = true;
  state.scene.add(island);
  const top = mesh(new THREE.CircleGeometry(radius * 0.995, 56), mat(th.grass, { roughness: 0.98 }), 0, 0.005, 0);
  top.rotation.x = -Math.PI / 2;
  top.receiveShadow = true;
  state.scene.add(top);

  // 산책로
  const road = mesh(new THREE.PlaneGeometry(3.4, 11), mat(th.path, { roughness: 0.95 }), 0, 0.012, 2.6);
  road.rotation.x = -Math.PI / 2;
  state.scene.add(road);
  const circle = mesh(new THREE.RingGeometry(5.2, 6.0, 48), mat(th.path, { roughness: 0.95 }), 0, 0.011, 0);
  circle.rotation.x = -Math.PI / 2;
  state.scene.add(circle);

  const cid = opts.country;
  // 물 (호수 · 강)
  const waterAt = (x, z, r) => {
    const w = new THREE.Mesh(
      new THREE.CircleGeometry(r, 44),
      new THREE.MeshStandardMaterial({ color: th.water, roughness: 0.4, metalness: 0.08, transparent: true, opacity: 0.95 })
    );
    w.rotation.x = -Math.PI / 2;
    w.position.set(x, 0.035, z);
    state.scene.add(w);
    return w;
  };
  if (cid === "canada") {
    state.water = waterAt(-5.4, -0.4, 2.8);
    const sand = mesh(new THREE.RingGeometry(2.8, 3.4, 40), mat("#E7D8B8", { roughness: 0.95 }), -5.4, 0.02, -0.4);
    sand.rotation.x = -Math.PI / 2;
    state.scene.add(sand);
    // 바위 절벽 + 폭포
    const cliff = new THREE.Group();
    cliff.add(mesh(new THREE.BoxGeometry(2.0, 1.5, 1.7), mat("#8E9A90", { roughness: 0.98 }), 0, 0.75, -0.3));
    cliff.add(mesh(new THREE.BoxGeometry(1.4, 0.9, 1.3), mat("#7E8A80", { roughness: 0.98 }), 0.15, 1.55, -0.35));
    cliff.add(mesh(new THREE.BoxGeometry(0.9, 1.7, 0.1), new THREE.MeshStandardMaterial({ color: "#DCF0F8", roughness: 0.25, transparent: true, opacity: 0.85 }), -0.1, 0.9, 0.58));
    const foam = mesh(new THREE.CylinderGeometry(0.55, 0.7, 0.12, 18), new THREE.MeshStandardMaterial({ color: "#EAF7FF", roughness: 0.35, transparent: true, opacity: 0.9 }), -0.1, 0.09, 1.15);
    cliff.add(foam);
    cliff.position.set(-8.0, 0, -0.8);
    cliff.rotation.y = 0.35;
    state.scene.add(cliff);
  } else if (cid === "uk") {
    const river = waterAt(-6.2, 4.6, 3.2);
    river.scale.set(1.3, 1, 0.62);
  } else if (cid === "france") {
    const river = waterAt(6.4, 5.2, 2.6);
    river.scale.set(1.4, 1, 0.6);
  } else if (cid === "italy") {
    const canal = waterAt(4.6, 0.4, 1.5);
    canal.scale.set(2.0, 1, 0.62);
  } else if (cid === "egypt") {
    const nile = waterAt(-8.6, 3.0, 3.0);
    nile.scale.set(0.65, 1, 1.5);
  } else if (cid === "korea") {
    const stream = waterAt(6.6, 4.6, 2.4);
    stream.scale.set(1.5, 1, 0.55);
  } else if (cid === "usa") {
    const bay = waterAt(-7.6, 4.4, 3.0);
    bay.scale.set(1.2, 1, 0.7);
  } else if (cid === "mexico") {
    const cenote = waterAt(7.0, 4.2, 1.7);
    cenote.scale.set(1.2, 1, 0.9);
  }
}

/* ---------- 나라별 랜드마크 ---------- */
function flagPlaneTexture(kind) {
  if (kind === "us") {
    const c = document.createElement("canvas");
    c.width = 152; c.height = 80;
    const g = c.getContext("2d");
    g.fillStyle = "#FDFBF7"; g.fillRect(0, 0, 152, 80);
    g.fillStyle = "#D62828";
    for (let i = 0; i < 7; i++) g.fillRect(0, i * 11.4, 152, 5.7);
    g.fillStyle = "#1D4ED8"; g.fillRect(0, 0, 64, 43);
    g.fillStyle = "#FDFBF7";
    for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(7 + k * 12, 6 + r * 10, 1.7, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  return flagTexture(kind || "ca");
}

function addCountryLandmarks(cid, opts) {
  const sc = state.scene;
  const add = (o) => { sc.add(o); return o; };
  const flagPole = (kind, x, z, h) => {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, h, 8), glossy("#D8D8D8"), 0, h / 2, 0));
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), new THREE.MeshStandardMaterial({ map: flagPlaneTexture(kind), side: THREE.DoubleSide, roughness: 0.9 }));
    flag.position.set(0.78, h - 0.55, 0);
    g.add(flag);
    g.position.set(x, 0, z);
    g.userData.wave = flag;
    state.flags.push(flag);
    return add(g);
  };

  if (cid === "canada") {
    [[-7.4, -4.2, 1.15], [-2.2, -5.0, 1.25], [1.8, -5.2, 1.1], [6.6, -4.4, 1.2], [-8.6, 1.6, 0.95], [8.4, 0.4, 1.0]].forEach(([x, z, s]) => {
      const t = buildTree("maple", s); t.position.set(x, 0, z); add(t);
    });
    // 통나무 오두막
    const cabin = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const log = mesh(new THREE.CylinderGeometry(0.19, 0.19, 3.0, 8), mat(i % 2 ? "#8B6B45" : "#A97B3C"), 0, 0.22 + i * 0.36, 0);
      log.rotation.z = Math.PI / 2;
      cabin.add(log);
    }
    const roof = mesh(new THREE.ConeGeometry(2.1, 1.1, 4), mat("#A9503C"), 0, 2.4, 0);
    roof.rotation.y = Math.PI / 4;
    cabin.add(roof);
    cabin.add(mesh(new THREE.BoxGeometry(0.7, 1.1, 0.12), mat("#5B3A22"), 0, 0.7, 1.5));
    cabin.add(mesh(new THREE.BoxGeometry(0.55, 0.5, 0.1), glossy("#FFE08A"), -1.0, 1.5, 1.5));
    cabin.add(mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.9, 8), mat("#B0654A"), 0.8, 3.0, -0.4));
    cabin.position.set(4.6, 0, -3.0);
    cabin.rotation.y = -0.5;
    add(cabin);
    flagPole("ca", -0.2, -6.2, 3.4);
    // 비버 댐
    const dam = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const stick = mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.5, 6), mat("#8B6B45"), -0.6 + i * 0.32, 0.22, 0);
      stick.rotation.z = 0.25 + (i % 2) * 0.2;
      dam.add(stick);
    }
    dam.position.set(-5.4, 0, 2.0);
    add(dam);

  } else if (cid === "usa") {
    // 자유의 여신상
    const lib = new THREE.Group();
    lib.add(mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.6, 8), mat("#C9C2A8"), 0, 0.3, 0));
    lib.add(mesh(new THREE.BoxGeometry(1.1, 1.5, 1.1), mat("#D8D2BE"), 0, 1.35, 0));
    const teal = mat("#6FB8A2", { roughness: 0.55 });
    const body = mesh(new THREE.CylinderGeometry(0.32, 0.62, 1.9, 12), teal, 0, 3.0, 0);
    lib.add(body);
    lib.add(mesh(new THREE.SphereGeometry(0.34, 16, 12), teal, 0, 4.15, 0));
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const spike = mesh(new THREE.ConeGeometry(0.07, 0.3, 5), teal, Math.cos(a) * 0.3, 4.42, Math.sin(a) * 0.3);
      spike.rotation.z = -Math.cos(a) * 0.5;
      spike.rotation.x = Math.sin(a) * 0.5;
      lib.add(spike);
    }
    const arm = mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.1, 8), teal, 0.42, 4.5, 0);
    arm.rotation.z = -0.25;
    lib.add(arm);
    const torch = mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.3, 10), mat("#F2C14E"), 0.56, 5.1, 0);
    lib.add(torch);
    const flame = mesh(new THREE.ConeGeometry(0.2, 0.42, 10), new THREE.MeshBasicMaterial({ color: "#FFB347" }), 0.56, 5.44, 0);
    lib.add(flame);
    lib.add(mesh(new THREE.BoxGeometry(0.34, 0.46, 0.08), mat("#8CCBB6"), -0.44, 3.2, 0.2));
    lib.position.set(-4.8, 0, -3.6);
    lib.rotation.y = 0.4;
    add(lib);
    // 붉은 벽돌 독립기념관
    const hall = new THREE.Group();
    hall.add(mesh(new THREE.BoxGeometry(3.4, 1.9, 2.0), mat("#B0553F"), 0, 0.95, 0));
    for (let i = 0; i < 6; i++) hall.add(mesh(new THREE.BoxGeometry(0.16, 1.2, 0.16), mat("#F6EEDD"), -1.45 + i * 0.58, 1.2, 1.05));
    hall.add(mesh(new THREE.BoxGeometry(3.6, 0.16, 2.2), mat("#F6EEDD"), 0, 1.98, 0));
    hall.add(mesh(new THREE.BoxGeometry(1.0, 2.4, 1.0), mat("#F6EEDD"), 0, 3.0, -0.4));
    hall.add(mesh(new THREE.ConeGeometry(0.78, 1.0, 4), mat("#FDFBF7"), 0, 4.7, -0.4));
    const clock = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16), glossy("#FDFBF7"), 0, 3.2, 0.06);
    clock.rotation.x = Math.PI / 2;
    hall.add(clock);
    hall.position.set(4.4, 0, -3.4);
    hall.rotation.y = -0.35;
    add(hall);
    flagPole("us", 7.6, 0.0, 3.2);
    [[-8.4, -1.4, 0.9], [8.2, -3.4, 1.0], [-1.0, -5.6, 0.85]].forEach(([x, z, s]) => {
      const t = buildTree("pine", s); t.position.set(x, 0, z); add(t);
    });

  } else if (cid === "mexico") {
    // 계단식 마야 피라미드
    const pyr = new THREE.Group();
    const cols = ["#D8B173", "#CDA768", "#C39C5E", "#B99155", "#AE874C"];
    for (let i = 0; i < 5; i++) {
      const w = 4.6 - i * 0.82;
      pyr.add(mesh(new THREE.BoxGeometry(w, 0.62, w), mat(cols[i]), 0, 0.31 + i * 0.62, 0));
    }
    pyr.add(mesh(new THREE.BoxGeometry(1.3, 1.0, 1.2), mat("#B08A50"), 0, 3.6, -0.2));
    pyr.add(mesh(new THREE.BoxGeometry(1.6, 0.16, 1.5), mat("#CBA768"), 0, 4.2, -0.2));
    for (let i = 0; i < 9; i++) {
      pyr.add(mesh(new THREE.BoxGeometry(0.8, 0.14, 0.26), mat("#EDD9AE"), 0, 0.18 + i * 0.34, 2.28 - i * 0.09));
    }
    pyr.add(mesh(new THREE.SphereGeometry(0.2, 10, 8), mat("#4E6B3E"), -0.5, 0.6, 2.3));
    pyr.add(mesh(new THREE.SphereGeometry(0.2, 10, 8), mat("#4E6B3E"), 0.5, 0.6, 2.3));
    pyr.position.set(0, 0, -4.0);
    add(pyr);
    // 선인장
    const cactus = (x, z, s) => {
      const g = new THREE.Group();
      const body = mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.6, 8), mat("#5E8B4E"), 0, 0.8, 0);
      g.add(body);
      const armL = mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.6, 7), mat("#5E8B4E"), -0.32, 1.0, 0);
      armL.rotation.z = 1.1; g.add(armL);
      const armL2 = mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.5, 7), mat("#5E8B4E"), -0.5, 1.3, 0);
      g.add(armL2);
      const armR = mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.5, 7), mat("#5E8B4E"), 0.3, 1.15, 0);
      armR.rotation.z = -1.1; g.add(armR);
      g.position.set(x, 0, z); g.scale.setScalar(s);
      add(g);
    };
    cactus(-7.6, -1.4, 1.1); cactus(-6.4, 1.8, 0.85); cactus(7.4, -2.0, 1.0); cactus(8.2, 1.2, 0.8);
    // 모래 언덕
    [[-3.0, 2.6], [3.6, 3.4], [-8.2, 3.6]].forEach(([x, z]) => {
      const d = mesh(new THREE.SphereGeometry(1.5, 16, 10), mat("#E9CB90", { roughness: 0.98 }), x, -0.5, z);
      d.scale.set(1.6, 0.55, 1.1);
      add(d);
    });
    flagPole("mx", -7.4, 4.6, 3.0);

  } else if (cid === "uk") {
    // 빅벤
    const ben = new THREE.Group();
    ben.add(mesh(new THREE.BoxGeometry(1.5, 0.5, 1.5), mat("#B9A77B"), 0, 0.25, 0));
    ben.add(mesh(new THREE.BoxGeometry(1.2, 3.6, 1.2), mat("#C9B88C"), 0, 2.3, 0));
    ben.add(mesh(new THREE.BoxGeometry(1.4, 0.2, 1.4), mat("#B9A77B"), 0, 1.6, 0));
    ben.add(mesh(new THREE.BoxGeometry(1.4, 0.2, 1.4), mat("#B9A77B"), 0, 3.0, 0));
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((a) => {
      const face = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 18), glossy("#FDFBF7"), Math.sin(a) * 0.62, 4.0, Math.cos(a) * 0.62);
      face.rotation.x = Math.PI / 2; face.rotation.z = a;
      ben.add(face);
      const hand = mesh(new THREE.BoxGeometry(0.04, 0.26, 0.02), mat("#3A3A3A"), Math.sin(a) * 0.66, 4.0, Math.cos(a) * 0.66);
      ben.add(hand);
    });
    ben.add(mesh(new THREE.BoxGeometry(1.3, 0.3, 1.3), mat("#B9A77B"), 0, 4.35, 0));
    ben.add(mesh(new THREE.ConeGeometry(0.78, 1.3, 4), mat("#7C8C6B"), 0, 5.15, 0));
    ben.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), glossy("#E8A33D"), 0, 5.95, 0));
    ben.position.set(-4.4, 0, -3.6);
    ben.rotation.y = 0.3;
    add(ben);
    // 빨간 2층 버스
    const bus = new THREE.Group();
    bus.add(mesh(new THREE.BoxGeometry(3.2, 0.9, 1.4), mat("#D62828"), 0, 0.85, 0));
    bus.add(mesh(new THREE.BoxGeometry(3.2, 0.85, 1.4), mat("#C21F1F"), 0, 1.7, 0));
    for (let i = 0; i < 4; i++) {
      bus.add(mesh(new THREE.BoxGeometry(0.5, 0.34, 0.04), glossy("#BFE3F2"), -1.2 + i * 0.75, 1.85, 0.72));
      bus.add(mesh(new THREE.BoxGeometry(0.5, 0.32, 0.04), glossy("#BFE3F2"), -1.2 + i * 0.75, 0.95, 0.72));
    }
    bus.add(mesh(new THREE.BoxGeometry(0.7, 0.5, 0.04), glossy("#BFE3F2"), 1.2, 1.85, 0.72));
    [-1.0, 1.0].forEach((x) => {
      const wheel = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 14), mat("#2A2A2A"), x, 0.3, 0.66);
      wheel.rotation.x = Math.PI / 2;
      bus.add(wheel);
    });
    bus.position.set(4.4, 0, 0.6);
    bus.rotation.y = -0.25;
    add(bus);
    // 빨간 공중전화부스
    const booth = new THREE.Group();
    booth.add(mesh(new THREE.BoxGeometry(0.7, 1.5, 0.7), mat("#D62828"), 0, 0.75, 0));
    booth.add(mesh(new THREE.BoxGeometry(0.5, 0.8, 0.05), glossy("#CFEAF5"), 0, 0.95, 0.35));
    booth.add(mesh(new THREE.ConeGeometry(0.55, 0.3, 4), mat("#B01E1E"), 0, 1.62, 0));
    booth.position.set(7.6, 0, 3.0);
    add(booth);
    flagPole("gb", -8.6, -3.2, 3.4);
    // 템즈강 다리
    const bridge = new THREE.Group();
    bridge.add(mesh(new THREE.BoxGeometry(3.6, 0.16, 0.9), mat("#B7C2CC"), 0, 0.9, 0));
    [-1.5, 0, 1.5].forEach((x) => bridge.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.0, 8), mat("#9AA8A0"), x, 0.45, 0)));
    [-1.1, 1.1].forEach((x) => {
      const tw = mesh(new THREE.BoxGeometry(0.3, 1.6, 0.6), mat("#A8B4BE"), x, 0.8, 0);
      bridge.add(tw);
      bridge.add(mesh(new THREE.ConeGeometry(0.3, 0.35, 4), mat("#8C9AA8"), x, 1.75, 0));
    });
    bridge.position.set(-6.4, 0, 4.6);
    bridge.rotation.y = 0.5;
    add(bridge);
    [[-8.6, -2.6, 0.9], [8.4, -4.6, 0.85]].forEach(([x, z, s]) => {
      const t = buildTree("birch", s); t.position.set(x, 0, z); add(t);
    });

  } else if (cid === "france") {
    // 에펠탑
    const eiffel = new THREE.Group();
    const iron = mat("#8C8170", { roughness: 0.5, metalness: 0.32 });
    const strut = (ax, ay, az, bx, by, bz, r) => {
      const a = new THREE.Vector3(ax, ay, az), b = new THREE.Vector3(bx, by, bz);
      const dir = new THREE.Vector3().subVectors(b, a);
      const m = mesh(new THREE.CylinderGeometry(r, r * 1.15, dir.length(), 6), iron);
      m.position.copy(a).addScaledVector(dir, 0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      return m;
    };
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
      eiffel.add(strut(x * 1.35, 0, z * 1.35, x * 0.5, 2.6, z * 0.5, 0.1));
      eiffel.add(strut(x * 0.5, 2.6, z * 0.5, x * 0.2, 4.3, z * 0.2, 0.07));
      eiffel.add(strut(x * 0.2, 4.3, z * 0.2, x * 0.05, 5.7, z * 0.05, 0.045));
      eiffel.add(strut(x * 0.9, 1.4, z * 0.9, x * 0.42, 2.5, z * 0.42, 0.035));
    });
    const plat1 = mesh(new THREE.BoxGeometry(1.5, 0.16, 1.5), iron, 0, 2.62, 0);
    eiffel.add(plat1);
    eiffel.add(mesh(new THREE.BoxGeometry(0.72, 0.13, 0.72), iron, 0, 4.32, 0));
    eiffel.add(mesh(new THREE.BoxGeometry(0.3, 0.1, 0.3), iron, 0, 5.7, 0));
    eiffel.add(mesh(new THREE.ConeGeometry(0.11, 1.15, 8), iron, 0, 6.32, 0));
    for (let i = 0; i < 3; i++) {
      const rr = 0.82 - i * 0.28;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.03, 5, 20), new THREE.MeshStandardMaterial({ color: "#7C7261", roughness: 0.55 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 2.62 + i * 1.35;
      eiffel.add(ring);
    }
    eiffel.position.set(-4.8, 0, -4.0);
    eiffel.scale.setScalar(1.02);
    add(eiffel);
    // 루브르 유리 피라미드
    const louvre = new THREE.Group();
    louvre.add(mesh(new THREE.BoxGeometry(5.0, 1.5, 1.7), mat("#D9D0BC"), 0, 0.75, -2.0));
    louvre.add(mesh(new THREE.BoxGeometry(5.2, 0.2, 1.9), mat("#B9A77B"), 0, 1.55, -2.0));
    for (let i = 0; i < 9; i++) louvre.add(mesh(new THREE.BoxGeometry(0.16, 1.3, 0.16), mat("#F6EEDD"), -2.0 + i * 0.5, 0.8, -1.12));
    louvre.add(mesh(new THREE.BoxGeometry(1.3, 0.9, 1.2), mat("#CFC5AE"), -2.4, 1.9, -2.2));
    louvre.add(mesh(new THREE.BoxGeometry(1.3, 0.9, 1.2), mat("#CFC5AE"), 2.4, 1.9, -2.2));
    const glass = mesh(new THREE.ConeGeometry(1.35, 1.45, 4), new THREE.MeshStandardMaterial({ color: "#BFE3F2", transparent: true, opacity: 0.66, roughness: 0.12, metalness: 0.35 }), 0, 0.74, 0.2);
    glass.rotation.y = Math.PI / 4;
    louvre.add(glass);
    const glass2 = mesh(new THREE.ConeGeometry(0.55, 0.6, 4), new THREE.MeshStandardMaterial({ color: "#BFE3F2", transparent: true, opacity: 0.66, roughness: 0.12, metalness: 0.35 }), 1.6, 0.32, 0.2);
    glass2.rotation.y = Math.PI / 4;
    louvre.add(glass2);
    const pool = mesh(new THREE.CircleGeometry(1.1, 24), new THREE.MeshStandardMaterial({ color: "#8FC7DE", roughness: 0.3, transparent: true, opacity: 0.7 }), 0, 0.02, 0.2);
    pool.rotation.x = -Math.PI / 2;
    louvre.add(pool);
    louvre.position.set(4.2, 0, -3.2);
    louvre.rotation.y = -0.35;
    add(louvre);
    // 노천 카페
    const cafe = new THREE.Group();
    [[0, 0], [1.5, 0.6]].forEach(([x, z]) => {
      cafe.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 14), mat("#FDFBF7"), x, 0.72, z));
      cafe.add(mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.7, 8), mat("#8B6B45"), x, 0.36, z));
      [[-0.6, 0], [0.6, 0]].forEach(([dx]) => {
        cafe.add(mesh(new THREE.BoxGeometry(0.34, 0.06, 0.34), mat("#C8A96A"), x + dx, 0.44, z));
        cafe.add(mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), mat("#A97B3C"), x + dx, 0.22, z));
      });
      const umb = mesh(new THREE.ConeGeometry(0.72, 0.34, 12), mat("#E4572E"), x, 1.78, z);
      cafe.add(umb);
      cafe.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6), mat("#B9B3A6"), x, 1.12, z));
    });
    cafe.position.set(3.4, 0, 2.2);
    add(cafe);
    flagPole("fr", 7.4, -1.0, 3.2);
    [[-8.4, 0.6, 0.9], [8.6, -4.4, 0.85]].forEach(([x, z, s]) => {
      const t = buildTree("cherry", s); t.position.set(x, 0, z); add(t);
    });

  } else if (cid === "italy") {
    // 콜로세움
    const col = new THREE.Group();
    const stone = mat("#D8C08E", { roughness: 0.9 });
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.0, 2.4, 26, 1, true, 0, Math.PI * 1.55), stone);
    outer.position.y = 1.2;
    outer.castShadow = true; outer.receiveShadow = true;
    col.add(outer);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.5, 2.2, 22, 1, true), mat("#C9AF7D", { side: THREE.DoubleSide }));
    inner.position.y = 1.1;
    col.add(inner);
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * Math.PI * 1.55;
      const arch = mesh(new THREE.BoxGeometry(0.34, 0.7, 0.12), mat("#B08F5E"), Math.cos(a) * 2.95, 0.75, Math.sin(a) * 2.95);
      arch.rotation.y = -a;
      col.add(arch);
      const arch2 = mesh(new THREE.BoxGeometry(0.34, 0.7, 0.12), mat("#B08F5E"), Math.cos(a) * 2.78, 1.85, Math.sin(a) * 2.78);
      arch2.rotation.y = -a;
      col.add(arch2);
    }
    col.add(mesh(new THREE.BoxGeometry(1.6, 0.24, 1.6), mat("#EDD9AE"), 0, 2.45, 0));
    col.position.set(-4.8, 0, -3.8);
    col.rotation.y = 0.5;
    add(col);
    // 피사의 사탑
    const pisa = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const r = 0.78 - i * 0.06;
      pisa.add(mesh(new THREE.CylinderGeometry(r, r + 0.05, 0.62, 14), mat(i % 2 ? "#F2E6C8" : "#E9DBB8"), 0, 0.31 + i * 0.66, 0));
      pisa.add(mesh(new THREE.CylinderGeometry(r + 0.09, r + 0.09, 0.07, 14), mat("#D8C9A4"), 0, 0.66 + i * 0.66, 0));
    }
    pisa.add(mesh(new THREE.CylinderGeometry(0.34, 0.5, 0.5, 12), mat("#F6EEDD"), 0, 4.3, 0));
    pisa.rotation.z = -0.2;
    pisa.position.set(3.8, 0, -4.4);
    add(pisa);
    // 곤돌라
    const gond = new THREE.Group();
    const hull = mesh(new THREE.BoxGeometry(2.2, 0.26, 0.52), mat("#2A2A2A"), 0, 0.16, 0);
    gond.add(hull);
    const prow = mesh(new THREE.ConeGeometry(0.26, 0.9, 4), mat("#2A2A2A"), 1.25, 0.34, 0);
    prow.rotation.z = -1.2;
    gond.add(prow);
    gond.add(mesh(new THREE.BoxGeometry(0.5, 0.3, 0.4), mat("#B4813F"), -0.3, 0.38, 0));
    gond.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), mat("#8B6B45"), 0.8, 0.7, 0));
    gond.position.set(4.6, 0.05, 0.4);
    gond.rotation.y = -0.4;
    add(gond);
    [[-8.6, -1.4, 1.0], [8.4, -1.2, 0.9]].forEach(([x, z, s]) => {
      const t = buildTree("pine", s); t.position.set(x, 0, z); add(t);
    });
    flagPole("it", -8.4, 4.2, 3.0);

  } else if (cid === "egypt") {
    // 대피라미드 3기
    const pyr = (x, z, s, c) => {
      const p = mesh(new THREE.ConeGeometry(2.2 * s, 2.9 * s, 4), mat(c || "#D9B87A", { roughness: 0.95 }), x, 1.45 * s, z);
      p.rotation.y = Math.PI / 4;
      add(p);
      return p;
    };
    pyr(-5.2, -4.4, 1.15, "#E2C28A");
    pyr(0.2, -5.2, 1.35, "#D9B87A");
    pyr(5.0, -4.2, 1.0, "#CBA768");
    // 스핑크스
    const sphinx = new THREE.Group();
    sphinx.add(mesh(new THREE.BoxGeometry(2.6, 0.9, 1.0), mat("#C9A46A"), 0, 0.55, 0));
    sphinx.add(mesh(new THREE.BoxGeometry(0.5, 0.4, 0.6), mat("#C9A46A"), 1.0, 0.3, 0.5));
    sphinx.add(mesh(new THREE.BoxGeometry(0.5, 0.4, 0.6), mat("#C9A46A"), 1.0, 0.3, -0.5));
    sphinx.add(mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), mat("#B48F58"), -1.35, 1.1, 0));
    sphinx.add(mesh(new THREE.BoxGeometry(1.0, 0.5, 1.0), mat("#D9B87A"), -1.35, 1.5, 0));
    sphinx.position.set(-6.6, 0, 5.0);
    sphinx.rotation.y = 0.9;
    sphinx.scale.setScalar(1.35);
    add(sphinx);
    // 나일강 오아시스 야자수
    [[-9.2, 1.0], [-8.0, 3.0], [-9.4, 4.6]].forEach(([x, z]) => {
      const g = new THREE.Group();
      g.add(mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.8, 7), mat("#8A6A3A"), 0, 0.9, 0));
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const leaf = mesh(new THREE.ConeGeometry(0.16, 1.0, 4), mat("#3E8E5A"), Math.cos(a) * 0.35, 1.9, Math.sin(a) * 0.35);
        leaf.rotation.z = Math.cos(a) * 0.9;
        leaf.rotation.x = -Math.sin(a) * 0.9;
        g.add(leaf);
      }
      g.position.set(x, 0, z);
      add(g);
    });
    flagPole("eg", 8.4, 2.6, 3.0);
    [[-3.2, 3.4], [3.6, 4.4]].forEach(([x, z]) => {
      const d = mesh(new THREE.SphereGeometry(1.4, 14, 9), mat("#E9CB90", { roughness: 0.98 }), x, -0.5, z);
      d.scale.set(1.8, 0.5, 1.2);
      add(d);
    });

  } else if (cid === "korea") {
    // 경복궁
    const palace = new THREE.Group();
    palace.add(mesh(new THREE.BoxGeometry(4.2, 0.5, 2.6), mat("#D9CFB8"), 0, 0.25, 0));
    for (let i = 0; i < 6; i++) palace.add(mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.5, 10), mat("#B0553F"), -1.6 + i * 0.64, 1.25, 1.0));
    palace.add(mesh(new THREE.BoxGeometry(3.9, 1.2, 1.6), mat("#F6EEDD"), 0, 1.1, -0.2));
    for (let i = 0; i < 5; i++) palace.add(mesh(new THREE.BoxGeometry(0.5, 0.8, 0.06), mat("#C0504D"), -1.4 + i * 0.7, 1.15, 0.62));
    const roof = mesh(new THREE.ConeGeometry(2.9, 0.9, 4), mat("#3F5A6B"), 0, 2.35, -0.2);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.35, 1, 0.75);
    palace.add(roof);
    const roof2 = mesh(new THREE.ConeGeometry(2.2, 0.55, 4), mat("#4E6B7B"), 0, 2.9, -0.2);
    roof2.rotation.y = Math.PI / 4;
    roof2.scale.set(1.3, 1, 0.7);
    palace.add(roof2);
    palace.add(mesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), mat("#E8A33D"), 0, 3.25, -0.2));
    palace.position.set(-4.2, 0, -4.2);
    palace.rotation.y = 0.22;
    add(palace);
    // 남산타워
    const namsan = new THREE.Group();
    const hill = mesh(new THREE.SphereGeometry(2.2, 18, 12), mat("#6B8F5E", { roughness: 0.98 }), 0, -0.9, 0);
    hill.scale.set(1.6, 0.7, 1.2);
    namsan.add(hill);
    namsan.add(mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.8, 10), mat("#C9D3DC"), 0, 0.9, 0));
    namsan.add(mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.28, 12), mat("#E9E2D2"), 0, 1.4, 0));
    namsan.add(mesh(new THREE.SphereGeometry(0.36, 14, 10), mat("#DCE3E8"), 0, 2.0, 0));
    namsan.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), mat("#9AA8A0"), 0, 2.5, 0));
    namsan.position.set(4.6, 0.4, -4.0);
    namsan.scale.setScalar(0.95);
    add(namsan);
    flagPole("kr", 0.0, -6.4, 3.6);
    // 무궁화 나무
    [[-8.2, -1.2, 1.0], [8.4, -0.6, 0.9], [-1.0, 3.6, 0.8]].forEach(([x, z, s]) => {
      const t = buildTree("cherry", s); t.position.set(x, 0, z); add(t);
    });
    // 장승
    [[-6.8, 3.2], [7.0, 3.4]].forEach(([x, z]) => {
      const j = new THREE.Group();
      j.add(mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.2, 8), mat("#A97B3C"), 0, 0.6, 0));
      j.add(mesh(new THREE.SphereGeometry(0.26, 10, 8), mat("#C8A96A"), 0, 1.35, 0));
      j.position.set(x, 0, z);
      add(j);
    });
  }
}

/* ---------- 체험 스팟 ---------- */
function hotspotMarker(def) {
  const g = new THREE.Group();
  const color = new THREE.Color(def.color);
  const base = mesh(new THREE.CylinderGeometry(0.95, 1.02, 0.14, 26), mat(def.color, { emissive: color, emissiveIntensity: 0.32, roughness: 0.5 }), 0, 0.07, 0);
  g.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.06, 8, 34), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.16;
  g.add(ring);
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.5, 1.7, 16, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  beam.position.y = 1.0;
  g.add(beam);

  const icon = new THREE.Group();
  if (def.id === "comic") {
    const b1 = mesh(new THREE.BoxGeometry(0.66, 0.09, 0.48), mat("#FDFBF7"), -0.32, 0, 0);
    b1.rotation.z = 0.3;
    const b2 = mesh(new THREE.BoxGeometry(0.66, 0.09, 0.48), mat("#FDFBF7"), 0.32, 0, 0);
    b2.rotation.z = -0.3;
    icon.add(b1, b2);
    icon.add(mesh(new THREE.BoxGeometry(0.1, 0.1, 0.5), mat("#B0553F"), 0, -0.04, 0));
  } else if (def.id === "video") {
    icon.add(mesh(new THREE.BoxGeometry(0.95, 0.66, 0.08), mat("#2A2F3A"), 0, 0, 0));
    icon.add(mesh(new THREE.BoxGeometry(0.82, 0.54, 0.02), glossy("#BFE3F2"), 0, 0, 0.06));
    const play = mesh(new THREE.ConeGeometry(0.14, 0.26, 3), mat("#D62828"), 0, 0, 0.12);
    play.rotation.x = Math.PI / 2;
    icon.add(play);
  } else {
    icon.add(mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.36, 16), mat("#F2C14E", { metalness: 0.55, roughness: 0.28 }), 0, 0.1, 0));
    const h1 = mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 18, Math.PI), mat("#F2C14E"), -0.32, 0.12, 0);
    h1.rotation.z = Math.PI / 2;
    icon.add(h1);
    const h2 = mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 18, Math.PI), mat("#F2C14E"), 0.32, 0.12, 0);
    h2.rotation.z = -Math.PI / 2;
    icon.add(h2);
    icon.add(mesh(new THREE.CylinderGeometry(0.07, 0.28, 0.16, 14), mat("#C99A1E"), 0, -0.16, 0));
    icon.add(mesh(new THREE.BoxGeometry(0.44, 0.08, 0.3), mat("#8B6B45"), 0, -0.26, 0));
  }
  icon.position.y = 1.6;
  g.add(icon);
  g.traverse((o) => { if (o.isMesh) o.userData.spot = def.id; });
  g.userData.icon = icon;
  return g;
}

function addHotspots() {
  HOTSPOTS.forEach((def) => {
    const m = hotspotMarker(def);
    m.position.set(def.x, 0, def.z);
    state.scene.add(m);
    state.dynamic.push(m);
    state.bobbers.push({ obj: m.userData.icon, base: 1.6, phase: Math.random() * 6 });
    state.hotspots.push({ id: def.id, x: def.x, z: def.z, r: 2.5 });
  });
}

function addCountryScene(opts) {
  addCountryGround(opts);
  addCountryLandmarks(opts.country, opts);
  addHotspots();
  addCharacter(opts);
  setupLabels(HOTSPOTS.map((h) => ({ id: h.id, text: h.text, x: h.x, y: 2.95, z: h.z, cls: "spot", action: h.id })),
    (action) => { if (state.opts && state.opts.onSpot) state.opts.onSpot(action); });
}

/* ---------- 공개 API ---------- */
function dispose() {
  if (state.raf) cancelAnimationFrame(state.raf);
  state.raf = 0;
  window.removeEventListener("keydown", keyDown);
  window.removeEventListener("keyup", keyUp);
  if (state.controls) state.controls.dispose();
  if (state.scene) {
    state.scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
      }
    });
  }
  heartPool = [];
  clearLabels();
  state.scene = null; state.camera = null; state.controls = null;
  state.character = null; state.pet = null; state.water = null; state.bobber = null;
  state.dynamic = [];
}

function keyDown(e) { onKey(e, true); }
function keyUp(e) { onKey(e, false); }

function signature(opts) {
  return JSON.stringify({
    kind: opts.kind,
    country: opts.country || "",
    key: opts.key || "",
    theme: opts.theme,
    house: opts.house,
    plots: (opts.plots || []).map((p) => p ? (p.empty ? "e" : p.seedId + ":" + p.stage + (p.ready ? "!" : "")) : "e"),
    items: (opts.items || []).map((i) => i.id + ":" + i.x + ":" + i.y),
    pet: opts.pet,
    avatar: opts.avatar,
    members: (opts.members || []).map((m) => m.id + ":" + m.house + ":" + m.color),
    place: !!opts.placeMode,
    sel: opts.selected || ""
  });
}

function apply(opts) {
  // 가벼운 갱신: 캐릭터 꾸미기 · 소품 · 집
  if (state.kind === "garden") {
    if (state.houseGroup && (state.houseLv !== opts.house)) {
      state.scene.remove(state.houseGroup);
      state.houseLv = opts.house;
      addHouse(opts);
    }
    clearDynamic();
    if (state.plotsGroup) { state.scene.remove(state.plotsGroup); state.plotsGroup = null; }
    addPlots(opts);
    addProps(opts);
    if (state.character) {
      const av = opts.avatar || {};
      state.scene.remove(state.character.root);
      dressUp(state.character, av);
      state.scene.add(state.character.root);
      // 동물 종이 바뀌면 새로 만들기
      if (state.character.sp.id !== (av.species || "rabbit")) {
        const pos = state.character.root.position.clone();
        state.scene.remove(state.character.root);
        const rig = buildAnimal(av.species || "rabbit", av.color);
        dressUp(rig, av);
        rig.root.position.copy(pos);
        state.scene.add(rig.root);
        state.character = rig;
      }
    }
  } else if (state.kind === "travel") {
    if (state.character) {
      const av = opts.avatar || {};
      const pos = state.character.root.position.clone();
      const yaw = state.character.root.rotation.y;
      state.scene.remove(state.character.root);
      const rig = buildAnimal(av.species || "rabbit", av.color);
      dressUp(rig, av);
      rig.root.position.copy(pos);
      rig.root.rotation.y = yaw;
      rig.root.scale.setScalar(1.24);
      state.scene.add(rig.root);
      state.character = rig;
    }
  } else if (state.kind === "village") {
    // 마을은 구성원 변동이 적어 그대로 둠
  }
  state.opts = opts;
  state.placeMode = !!opts.placeMode;
  state.selected = opts.selected || "";
}

const World3D = {
  ready: false,
  toWorld, toStore,
  mount(container, opts) {
    if (!container) return;
    const sig = signature(opts) + "|" + (container.id || "");
    const sameCountry = (state.country || "") === (opts.country || "");
    if (state.container === container && state.kind === opts.kind && sameCountry && state.sig === sig) return;
    const sameScene = state.container === container && state.kind === opts.kind && sameCountry && state.renderer;
    if (sameScene) {
      if (state.sig !== sig) { apply(opts); state.sig = sig; }
      return;
    }
    // 카메라 기억
    if (state.camera && state.kind) {
      state.cameraMem[state.kind] = {
        pos: [state.camera.position.x, state.camera.position.y, state.camera.position.z],
        target: [state.controls.target.x, state.controls.target.y, state.controls.target.z]
      };
    }
    if (state.character && state.kind) state.charPos[state.kind] = { x: state.character.root.position.x, z: state.character.root.position.z };
    if (state.pet && state.kind) state.petPos[state.kind] = { x: state.pet.root.position.x, z: state.pet.root.position.z };
    dispose();
    state.kind = opts.kind;
    state.country = opts.country || "";
    state.opts = opts;
    state.container = container;
    state.sig = sig;
    state.placeMode = !!opts.placeMode;
    state.selected = opts.selected || "";

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = "world-canvas";
    container.appendChild(renderer.domElement);
    state.renderer = renderer;
    state.pointer = new THREE.Vector2();
    state.raycaster = new THREE.Raycaster();
    state.clock = new THREE.Clock();

    buildScene(opts);
    setupCamera(opts);
    resize();
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    state.resizeHandler = resize;
    window.addEventListener("resize", state.resizeHandler);
    if (typeof ResizeObserver !== "undefined") {
      state.ro = new ResizeObserver(resize);
      state.ro.observe(container);
    }
    state.time = 0;
    loop();
  },
  unmount() {
    if (state.renderer && state.renderer.domElement && state.renderer.domElement.parentNode) {
      state.renderer.domElement.parentNode.removeChild(state.renderer.domElement);
    }
    if (state.ro) { state.ro.disconnect(); state.ro = null; }
    window.removeEventListener("resize", state.resizeHandler);
    dispose();
    if (state.renderer) state.renderer.dispose();
    state.renderer = null;
    state.container = null;
    state.kind = "";
    state.country = "";
    state.sig = "";
  },
  setStick(x, z) { state.stick.x = x; state.stick.y = z; },
  setKeys(k) { state.keys = k; },
  emote(id) { state.emote = id; state.emoteT = 0; },
  walkTo(x, z) { state.target = { x, z }; },
  setPlaceMode(on, selected) {
    state.placeMode = !!on;
    state.selected = selected || "";
    if (state.controls) state.controls.enabled = !on;
  },
  /* 낚시 */
  prepareCast() {
    if (!state.bobber) return;
    state.bobber.visible = true;
    state.bobber.position.set(0.4, 2.2, 1.6);
    state.bobberAim = { x: state.bobberHome.x, y: state.bobberHome.y, z: state.bobberHome.z };
    state.castT = 0;
    state.casting = true;
    state.bite = false;
  },
  setBite(on) {
    state.bite = !!on;
    if (on && state.bobber) {
      const s = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.34, 20), new THREE.MeshBasicMaterial({ color: "#EAF7FF", transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
      s.rotation.x = -Math.PI / 2;
      s.position.set(state.bobber.position.x, 0.06, state.bobber.position.z);
      s.userData.life = 1;
      state.scene.add(s);
      state.splash = s;
    }
  },
  catchEffect() {
    if (!state.bobber) return;
    const p = state.bobber.position.clone();
    for (let i = 0; i < 10; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshBasicMaterial({ color: i % 2 ? "#8FD0E8" : "#FFFFFF" }));
      s.position.copy(p);
      s.userData.v = new THREE.Vector3((Math.random() - 0.5) * 2.4, 2 + Math.random() * 1.6, (Math.random() - 0.5) * 2.4);
      s.userData.life = 0.9;
      state.scene.add(s);
      heartPool.push(s);
    }
    state.bobber.visible = false;
    state.bite = false;
  },
  resetBobber() { if (state.bobber) { state.bobber.visible = false; state.bite = false; } },
  resetView() {
    delete state.cameraMem[state.kind];
    delete state.charPos[state.kind];
    delete state.petPos[state.kind];
    this.unmount();
  },
  refresh(opts) {
    if (!opts) opts = state.opts;
    if (!opts || !state.scene) return;
    apply(opts);
    state.sig = signature(opts) + "|" + (state.container && state.container.id || "");
  }
};

function resize() {
  if (!state.renderer || !state.container) return;
  const w = state.container.clientWidth || 1;
  const h = state.container.clientHeight || 1;
  state.renderer.setSize(w, h, false);
  state.camera.aspect = w / h;
  state.camera.updateProjectionMatrix();
}

// bobber 비행
(function bobberLoop() {
  setInterval(() => {
    if (state.casting && state.bobber && state.bobberAim) {
      state.castT += 0.06;
      const t = Math.min(1, state.castT);
      const from = { x: 0.4, y: 1.8, z: 1.6 };
      state.bobber.position.x = from.x + (state.bobberAim.x - from.x) * t;
      state.bobber.position.z = from.z + (state.bobberAim.z - from.z) * t;
      state.bobber.position.y = from.y + (state.bobberAim.y - from.y) * t + Math.sin(t * Math.PI) * 1.6;
      if (t >= 1) state.casting = false;
    }
  }, 40);
})();

window.World3D = World3D;
World3D.ready = true;
window.dispatchEvent(new Event("world3d:ready"));
