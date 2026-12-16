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
  if (kind === "kr") {
    g.fillStyle = "#FDFBF7"; g.fillRect(0, 0, 128, 84);
    g.fillStyle = "#D62828"; g.beginPath(); g.arc(64, 42, 20, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1D4ED8"; g.beginPath(); g.arc(64, 42, 10, 0, Math.PI); g.arc(54, 42, 10, Math.PI, 0, true); g.fill();
    g.fillStyle = "#22261F";
    const bar = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); for (let i = -1; i <= 1; i++) g.fillRect(-9, i * 4 - 1.5, 18, 3); g.restore(); };
    bar(24, 20, -0.55); bar(104, 20, 0.55); bar(24, 64, 0.55); bar(104, 64, -0.55);
  } else {
    g.fillStyle = "#D62828"; g.fillRect(0, 0, 128, 84);
    g.fillStyle = "#FDFBF7"; g.fillRect(28, 0, 72, 84);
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
  const glass = glossy("#BFE3F2", { roughness: 0.1, metalness: 0.3 });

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
  dynamic: [], disposables: [], flags: [], fires: [], spins: [], jets: []
};

const BOUNDS = { garden: 7.2, village: 9.4, lake: 4.2 };

function clearDynamic() {
  state.dynamic.forEach((o) => { if (o.parent) o.parent.remove(o); });
  state.dynamic = [];
  state.flags = []; state.fires = []; state.spins = []; state.jets = [];
}

function themeOf(opts) {
  const C = window.Catalog;
  return (C && C.theme(opts.theme || "meadow")) || { grass: "#79B96B", grass2: "#63A257", path: "#E3D3B4", sky: "#CFE9F5" };
}

function addGround(opts) {
  const th = themeOf(opts);
  const radius = state.kind === "village" ? 11 : state.kind === "lake" ? 9.5 : 8.6;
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
  if (state.kind === "village") {
    ring.length = 0;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ring.push([["pine", "maple", "birch", "cherry"][i % 4], Math.cos(a) * 10.2, Math.sin(a) * 10.2, 0.85 + (i % 3) * 0.12]);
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
  const start = state.charPos[state.kind] || { x: 0, z: state.kind === "lake" ? 1.0 : 2.4 };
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

/* ---------- village ---------- */
function addVillage(opts) {
  const members = opts.members || [];
  const positions = [];
  const n = Math.max(members.length, 1);
  members.forEach((m, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = n <= 1 ? 6.2 : 6.0;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    positions.push({ x, z });
    const h = buildHouse(m.house || 1, opts.theme, { flag: m.flag || "kr" });
    h.position.set(x, 0, z);
    h.rotation.y = -a + Math.PI / 2;
    h.scale.setScalar(0.74);
    h.traverse((o) => { if (o.isMesh) o.userData.houseId = m.id; });
    state.scene.add(h);
    state.dynamic.push(h);
    const pad = mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.1, 20), mat(i % 2 ? "#DEE9D6" : "#E7E0CE"), x, 0.03, z);
    state.scene.add(pad);
    state.dynamic.push(pad);
    // 이름 표지판
    const sign = new THREE.Group();
    sign.position.set(x + Math.cos(a + 0.5) * 0.6, 0, z + Math.sin(a + 0.5) * 0.6);
    sign.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 6), mat("#8B6B45"), 0, 0.48, 0));
    state.scene.add(sign);
    state.dynamic.push(sign);
    const label = makeLabel(m.name || "", "name");
    label.position.set(0, 1.02, 0);
    label.scale.set(2.2, 0.55, 1);
    label.userData.houseId = m.id;
    sign.add(label);
    if (m.isMe) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.05, 6, 28), new THREE.MeshBasicMaterial({ color: "#F2C14E", transparent: true, opacity: 0.7 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(x, 0.12, z);
      state.scene.add(ring);
      state.dynamic.push(ring);
    }
  });

  // 중앙 스터디카페
  const cafe = new THREE.Group();
  cafe.add(mesh(new THREE.BoxGeometry(2.6, 1.7, 2.2), mat("#F6EEDD"), 0, 0.85, 0));
  cafe.add(mesh(new THREE.BoxGeometry(3.0, 0.16, 2.6), mat("#7A5230"), 0, 1.78, 0));
  const cup = mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.32, 14), mat("#FDFBF7"), 1.6, 2.05, 0.4);
  cafe.add(cup);
  const steam = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.5 }));
  steam.position.set(1.6, 2.4, 0.4);
  cafe.add(steam);
  cafe.add(mesh(new THREE.BoxGeometry(1.0, 0.9, 0.06), glossy("#BFE3F2"), 0, 0.9, 1.13));
  for (let i = 0; i < 6; i++) {
    cafe.add(mesh(new THREE.BoxGeometry(0.5, 0.09, 0.95), mat(i % 2 ? "#2D6A4F" : "#FDFBF7"), -1.25 + i * 0.5, 1.52, 1.42));
  }
  const signBoard = mesh(new THREE.BoxGeometry(1.5, 0.4, 0.08), mat("#FDFBF7"), 0, 1.95, 1.12);
  cafe.add(signBoard);
  const cupDecor = mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 10), mat("#2D6A4F"), 0, 1.95, 1.18);
  cafe.add(cupDecor);
  cafe.children.forEach((c) => { if (c.isMesh) c.userData.cafe = true; });
  cafe.traverse((o) => { if (o.isMesh) o.userData.cafe = true; });
  state.scene.add(cafe);
  state.dynamic.push(cafe);
  const cafeLabel = makeLabel("☕ 스터디카페", "#2D6A4F");
  cafeLabel.position.set(0, 2.55, 0);
  state.scene.add(cafeLabel);
  state.dynamic.push(cafeLabel);

  // 호수 (마을 안 미니 호수)
  const lakeGroup = new THREE.Group();
  lakeGroup.position.set(0, 0, 7.4);
  const lw = new THREE.Mesh(new THREE.CircleGeometry(2.4, 36), new THREE.MeshStandardMaterial({ color: "#4E9DBF", roughness: 0.42, metalness: 0.08 }));
  lw.rotation.x = -Math.PI / 2;
  lw.position.y = 0.04;
  lw.userData.lake = true;
  lakeGroup.add(lw);
  const lring = mesh(new THREE.RingGeometry(2.4, 2.8, 36), mat("#E7D8B8"), 0, 0.03, 0);
  lring.rotation.x = -Math.PI / 2;
  lakeGroup.add(lring);
  lakeGroup.add(mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.5, 4), mat("#F2A65A"), -1.9, 0.25, 1.6));
  lakeGroup.add(mesh(new THREE.ConeGeometry(0.3, 0.36, 4), mat("#D97E3A"), -1.9, 0.68, 1.6));
  const lakeLabel = makeLabel("🎣 힐링캠프 호수", "#1D6A8A");
  lakeLabel.position.set(0, 1.1, 0);
  lakeGroup.add(lakeLabel);
  lakeGroup.traverse((o) => { if (o.isMesh && o !== lring) o.userData.lake = true; });
  state.scene.add(lakeGroup);
  state.dynamic.push(lakeGroup);
  state.villageSpots = positions;
}

function makeLabel(text, color) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(253,251,247,.92)";
  const r = 18;
  g.beginPath();
  g.roundRect ? g.roundRect(4, 8, 248, 48, r) : g.rect(4, 8, 248, 48);
  g.fill();
  g.strokeStyle = "rgba(60,70,55,.18)"; g.lineWidth = 2; g.stroke();
  g.fillStyle = color === "name" ? "#2D3A30" : (color || "#2D6A4F");
  g.font = "bold 28px -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(String(text).slice(0, 14), 128, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(2.4, 0.6, 1);
  return sprite;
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
  } else {
    addFishing(opts);
  }
}

/* ---------- 카메라 ---------- */
function setupCamera(opts) {
  const cam = new THREE.PerspectiveCamera(46, 1, 0.1, 120);
  const mem = state.cameraMem[state.kind];
  const isVillage = state.kind === "village";
  const isLake = state.kind === "lake";
  const startPos = isVillage ? [0, 12.6, 17.2] : isLake ? [5.0, 6.2, 10.4] : [7.6, 8.0, 11.6];
  const startTarget = isVillage ? [0, 1.0, 2.0] : isLake ? [0, 0.3, -0.8] : [0, 0.9, 0.5];
  cam.position.set(...startPos);
  const controls = new OrbitControls(cam, state.renderer.domElement);
  controls.target.set(...startTarget);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = isVillage ? 8 : 5;
  controls.maxDistance = isVillage ? 30 : 24;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minPolarAngle = isVillage ? 0.35 : 0.4;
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
  } else if (state.kind === "village") {
    const hits = state.raycaster.intersectObjects(state.scene.children, true);
    for (const h of hits) {
      if (h.object.userData.cafe) { state.opts.onCafe && state.opts.onCafe(); return; }
      if (h.object.userData.houseId) { state.opts.onHouse && state.opts.onHouse(h.object.userData.houseId); return; }
      if (h.object.userData.lake) { state.opts.onLake && state.opts.onLake(); return; }
    }
    const p = groundPoint();
    if (p) {
      const d = Math.hypot(p.x, p.z - 7.4);
      if (d < 3.0 && state.opts.onLake) { state.opts.onLake(); return; }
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
  if (state.kind !== "garden" && state.kind !== "village") return;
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
  if (state.renderer && state.scene && state.camera) state.renderer.render(state.scene, state.camera);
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
  state.scene = null; state.camera = null; state.controls = null;
  state.character = null; state.pet = null; state.water = null; state.bobber = null;
  state.dynamic = [];
}

function keyDown(e) { onKey(e, true); }
function keyUp(e) { onKey(e, false); }

function signature(opts) {
  return JSON.stringify({
    kind: opts.kind,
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
    if (state.container === container && state.kind === opts.kind && state.sig === sig) return;
    const sameScene = state.container === container && state.kind === opts.kind && state.renderer;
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
