import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Layers, RotateCcw, ShoppingBag } from 'lucide-react';
import { IMAGES } from '../data/seedMenu';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../lib/formatters';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

const PIZZA_FLAVOR_IDS = [
  'pizza_chicken_tikka',
  'pizza_chicken_fajita',
  'pizza_chicken_supreme',
  'pizza_chicken_smoked',
  'pizza_chicken_kabab',
  'pizza_veggie_lover',
  'pizza_chicken_mughlai',
  'pizza_chicken_arabian',
  'pizza_cheesi_creamy',
  'pizza_hfc_special',
];

const FLAVOR_PALETTES: Record<
  string,
  { chickenHex: number; sauceHex: string; cheeseHex: string; showChicken: boolean; showJalapeno: boolean; showCream: boolean }
> = {
  pizza_chicken_tikka: { chickenHex: 0xb83a1d, sauceHex: '#9d2115', cheeseHex: '#f6d479', showChicken: true, showJalapeno: false, showCream: false },
  pizza_chicken_fajita: { chickenHex: 0x9c4820, sauceHex: '#a32618', cheeseHex: '#f5d276', showChicken: true, showJalapeno: true, showCream: false },
  pizza_chicken_supreme: { chickenHex: 0x8f3d1d, sauceHex: '#9c2015', cheeseHex: '#f4cf72', showChicken: true, showJalapeno: false, showCream: false },
  pizza_chicken_smoked: { chickenHex: 0x73311b, sauceHex: '#941e14', cheeseHex: '#f3cc70', showChicken: true, showJalapeno: true, showCream: false },
  pizza_chicken_kabab: { chickenHex: 0x7c4322, sauceHex: '#9c2216', cheeseHex: '#f5d074', showChicken: true, showJalapeno: false, showCream: false },
  pizza_veggie_lover: { chickenHex: 0x4e7c33, sauceHex: '#a82918', cheeseHex: '#f7d881', showChicken: false, showJalapeno: true, showCream: false },
  pizza_chicken_mughlai: { chickenHex: 0xa45622, sauceHex: '#a22918', cheeseHex: '#f8dc8d', showChicken: true, showJalapeno: true, showCream: true },
  pizza_chicken_arabian: { chickenHex: 0x9d4b21, sauceHex: '#a32818', cheeseHex: '#f7d887', showChicken: true, showJalapeno: false, showCream: true },
  pizza_cheesi_creamy: { chickenHex: 0xb45c26, sauceHex: '#aa3622', cheeseHex: '#fae5a2', showChicken: true, showJalapeno: false, showCream: true },
  pizza_hfc_special: { chickenHex: 0xa6351c, sauceHex: '#9b1f14', cheeseHex: '#f5cf70', showChicken: true, showJalapeno: true, showCream: false },
};

function createCrustTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#cf8f48';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 5;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(242, 198, 128, 0.25)' : 'rgba(138, 72, 24, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Artisan stone-baked char blisters
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 4 + Math.random() * 10;
    ctx.fillStyle = 'rgba(62, 26, 10, 0.42)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createSauceTexture(baseHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = Math.random() > 0.4 ? 'rgba(120, 15, 10, 0.35)' : 'rgba(220, 62, 32, 0.28)';
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Oregano & herb flecks
  for (let i = 0; i < 350; i++) {
    ctx.fillStyle = 'rgba(34, 58, 22, 0.65)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2.5, 2.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createCheeseTexture(baseHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 245, 204, 0.45)' : 'rgba(232, 178, 72, 0.35)';
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 14, 0, Math.PI * 2);
    ctx.fill();
  }
  // Golden toasted mozzarella bubbles
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = 'rgba(176, 98, 22, 0.45)';
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, 4 + Math.random() * 9, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createWoodBoardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#5b3720';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(42, 22, 10, 0.28)' : 'rgba(122, 78, 46, 0.16)';
    ctx.fillRect(0, y, 512, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 126);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.65, 'rgba(0, 0, 0, 0.22)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

export const PizzaExperience3D: React.FC = () => {
  const { products, addToCart } = useStore();

  const pizzaProducts = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return PIZZA_FLAVOR_IDS.map((id) => byId.get(id)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [products]);

  const [selectedPizzaId, setSelectedPizzaId] = useState<string>('pizza_chicken_tikka');
  const [selectedSize, setSelectedSize] = useState<'Small' | 'Medium' | 'Large'>('Medium');
  const [extraCheese, setExtraCheese] = useState(false);
  const [extraCream, setExtraCream] = useState(false);

  const [manualExplode, setManualExplode] = useState<number | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  // Mutable animation refs (no React re-render tears down WebGL)
  const targetMouseRef = useRef({ x: 0, y: 0 });
  const scrollExplodeRef = useRef(0);
  const manualExplodeRef = useRef<number | null>(null);
  const scrollSpinRef = useRef(0);
  const selectedFlavorRef = useRef(selectedPizzaId);

  manualExplodeRef.current = manualExplode;
  selectedFlavorRef.current = selectedPizzaId;

  const activePizza = useMemo(
    () => pizzaProducts.find((p) => p.id === selectedPizzaId) || pizzaProducts[0],
    [pizzaProducts, selectedPizzaId],
  );

  const computedPrice = useMemo(() => {
    if (!activePizza) return 0;
    const sizeObj = activePizza.sizes?.find((s) => s.name === selectedSize) || activePizza.sizes?.[0];
    let price = sizeObj ? sizeObj.price : activePizza.basePrice;
    const extraPriceMap: Record<string, number> = { Small: 100, Medium: 150, Large: 200 };
    if (extraCheese) price += extraPriceMap[selectedSize];
    if (extraCream) price += extraPriceMap[selectedSize];
    return price;
  }, [activePizza, selectedSize, extraCheese, extraCream]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Setup Three.js + GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion || webglUnavailable) return;
    const container = mountRef.current;
    const section = sectionRef.current;
    if (!container || !section) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 4.1, 5.2);
    camera.lookAt(0, 0.25, 0);

    // 3-Point Warm Studio Rig
    const hemiLight = new THREE.HemisphereLight(0xfff4e0, 0x2d1a14, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff2dc, 2.1);
    keyLight.position.set(4.2, 6.5, 4.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffb470, 1.15);
    rimLight.position.set(-4.5, 3.2, -3.5);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Procedural PBR Textures
    const woodTex = createWoodBoardTexture(maxAniso);
    const crustTex = createCrustTexture(maxAniso);
    const sauceTex = createSauceTexture('#9d2115', maxAniso);
    const cheeseTex = createCheeseTexture('#f6d479', maxAniso);
    const shadowTex = createContactShadowTexture();

    // Root Pizza Assembly Group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Layer 0: Contact Shadow + Wooden Peel
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 5.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.55 }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -0.18;
    rootGroup.add(contactShadow);

    const boardGroup = new THREE.Group();
    const boardMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.72,
      metalness: 0.05,
    });
    const boardDisc = new THREE.Mesh(new THREE.CylinderGeometry(2.38, 2.34, 0.12, 64), boardMat);
    boardDisc.position.y = -0.08;
    boardDisc.receiveShadow = true;
    boardGroup.add(boardDisc);

    const handleGeo = new THREE.BoxGeometry(0.48, 0.1, 1.1);
    const handleMesh = new THREE.Mesh(handleGeo, boardMat);
    handleMesh.position.set(0, -0.08, 2.65);
    handleMesh.receiveShadow = true;
    boardGroup.add(handleMesh);
    rootGroup.add(boardGroup);

    // Layer 1: Golden Crust
    const crustGroup = new THREE.Group();
    const crustMat = new THREE.MeshStandardMaterial({
      map: crustTex,
      roughness: 0.78,
      metalness: 0.02,
    });
    const crustBase = new THREE.Mesh(new THREE.CylinderGeometry(2.02, 2.08, 0.11, 64), crustMat);
    crustBase.position.y = 0.04;
    crustBase.castShadow = true;
    crustBase.receiveShadow = true;
    crustGroup.add(crustBase);

    const crustRim = new THREE.Mesh(new THREE.TorusGeometry(1.96, 0.17, 24, 72), crustMat);
    crustRim.rotation.x = Math.PI / 2;
    crustRim.position.y = 0.12;
    crustRim.castShadow = true;
    crustRim.receiveShadow = true;
    crustGroup.add(crustRim);
    rootGroup.add(crustGroup);

    // Layer 2: Spiced Tomato Sauce
    const sauceGroup = new THREE.Group();
    const sauceMat = new THREE.MeshStandardMaterial({
      map: sauceTex,
      roughness: 0.42,
      metalness: 0.05,
    });
    const sauceDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.83, 1.83, 0.04, 64), sauceMat);
    sauceDisc.position.y = 0.115;
    sauceDisc.receiveShadow = true;
    sauceGroup.add(sauceDisc);
    rootGroup.add(sauceGroup);

    // Layer 3: Melted Mozzarella Cheese
    const cheeseGroup = new THREE.Group();
    const cheeseMat = new THREE.MeshPhysicalMaterial({
      map: cheeseTex,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.35,
      clearcoatRoughness: 0.4,
    });
    const cheeseDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.8, 0.055, 64), cheeseMat);
    cheeseDisc.position.y = 0.155;
    cheeseDisc.castShadow = true;
    cheeseDisc.receiveShadow = true;
    cheeseGroup.add(cheeseDisc);
    rootGroup.add(cheeseGroup);

    // Layer 4: Chicken Tikka / Fajita Chunks
    const chickenGroup = new THREE.Group();
    const chickenMat = new THREE.MeshStandardMaterial({
      color: 0xb83a1d,
      roughness: 0.62,
      metalness: 0.04,
    });
    const chickenGeo = new THREE.DodecahedronGeometry(0.145, 1);
    const chickenCoords = [
      [-0.85, -0.55], [0.75, -0.68], [-0.25, -1.05], [1.1, 0.18],
      [-1.12, 0.25], [0.22, 0.98], [-0.55, 0.65], [0.65, 0.52],
      [0.08, -0.25], [-0.52, -0.05], [0.42, 0.05], [-0.08, 0.42],
      [1.25, -0.35], [-1.25, -0.38], [0.85, 0.92], [-0.88, 0.92],
    ];
    chickenCoords.forEach(([x, z], idx) => {
      const m = new THREE.Mesh(chickenGeo, chickenMat);
      m.position.set(x, 0.24, z);
      m.scale.set(1.15, 0.68, 0.92);
      m.rotation.set(idx * 0.4, idx * 0.9, idx * 0.2);
      m.castShadow = true;
      chickenGroup.add(m);
    });
    rootGroup.add(chickenGroup);

    // Layer 5: Olives, Bell Peppers & Onions
    const veggiesGroup = new THREE.Group();
    const oliveMat = new THREE.MeshStandardMaterial({ color: 0x1a191b, roughness: 0.35, metalness: 0.05 });
    const oliveGeo = new THREE.TorusGeometry(0.085, 0.032, 12, 24);
    const oliveCoords = [
      [-0.45, -0.78], [0.45, -0.82], [-1.05, 0.62], [1.02, -0.08],
      [0.12, 0.62], [-0.72, 0.28], [0.58, 0.85], [-0.15, -0.45],
      [0.85, -0.55], [-1.32, -0.05],
    ];
    oliveCoords.forEach(([x, z]) => {
      const olive = new THREE.Mesh(oliveGeo, oliveMat);
      olive.rotation.x = Math.PI / 2;
      olive.position.set(x, 0.225, z);
      olive.castShadow = true;
      veggiesGroup.add(olive);
    });

    const greenPepperMat = new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.45 });
    const redPepperMat = new THREE.MeshStandardMaterial({ color: 0xc62828, roughness: 0.45 });
    const pepperGeo = new THREE.BoxGeometry(0.28, 0.045, 0.075);
    const pepperCoords = [
      [-0.75, -0.22, 0.5, true], [0.68, -0.35, -0.4, false],
      [-0.18, 0.85, 1.1, true], [0.35, 0.32, 0.8, false],
      [-0.95, 0.45, -0.7, false], [0.95, 0.48, 0.3, true],
      [0.05, -0.88, 0.2, false], [-0.42, 0.45, -1.2, true],
    ] as const;
    pepperCoords.forEach(([x, z, rot, isGreen]) => {
      const p = new THREE.Mesh(pepperGeo, isGreen ? greenPepperMat : redPepperMat);
      p.position.set(x, 0.23, z);
      p.rotation.y = rot;
      p.castShadow = true;
      veggiesGroup.add(p);
    });

    const jalapenoGroup = new THREE.Group();
    const jalapenoMat = new THREE.MeshStandardMaterial({ color: 0x4b8f29, roughness: 0.4 });
    const jalGeo = new THREE.TorusGeometry(0.07, 0.025, 10, 18);
    [[-0.35, -0.22], [0.32, -0.55], [-0.62, 0.68], [0.72, 0.18], [0.05, 1.12]].forEach(([x, z]) => {
      const j = new THREE.Mesh(jalGeo, jalapenoMat);
      j.rotation.x = Math.PI / 2;
      j.position.set(x, 0.24, z);
      jalapenoGroup.add(j);
    });
    veggiesGroup.add(jalapenoGroup);

    const creamSwirlMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff8e6,
      roughness: 0.25,
      clearcoat: 0.5,
    });
    const creamSwirl = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.032, 10, 64), creamSwirlMat);
    creamSwirl.rotation.x = Math.PI / 2;
    creamSwirl.position.y = 0.235;
    veggiesGroup.add(creamSwirl);

    rootGroup.add(veggiesGroup);

    // Track last applied flavor so we only tint on change
    let appliedFlavorId = '';

    // ScrollTrigger choreography
    const scrollObj = { explode: 0, spin: 0 };
    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top 75%',
      end: 'bottom 25%',
      scrub: 0.8,
      onUpdate: (self) => {
        // Bell curve: rises to exploded view in the middle of the section, settles back
        const p = self.progress;
        const bell = Math.sin(p * Math.PI);
        scrollExplodeRef.current = bell;
        scrollSpinRef.current = p * Math.PI * 1.15;
      },
    });
    void scrollObj;

    // Animation State
    let curMouseX = 0;
    let curMouseY = 0;
    let curExplode = 0;
    let curSpin = 0;
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function applyFlavorAppearance(flavorId: string) {
      if (flavorId === appliedFlavorId) return;
      appliedFlavorId = flavorId;
      const palette = FLAVOR_PALETTES[flavorId] || FLAVOR_PALETTES.pizza_chicken_tikka;
      chickenMat.color.setHex(palette.chickenHex);
      chickenGroup.visible = palette.showChicken;
      jalapenoGroup.visible = palette.showJalapeno;
      creamSwirl.visible = palette.showCream;
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      applyFlavorAppearance(selectedFlavorRef.current);

      const targetExplode =
        manualExplodeRef.current !== null ? manualExplodeRef.current : scrollExplodeRef.current;

      curExplode = THREE.MathUtils.damp(curExplode, targetExplode, 5.5, delta);
      curMouseX = THREE.MathUtils.damp(curMouseX, targetMouseRef.current.x, 6.0, delta);
      curMouseY = THREE.MathUtils.damp(curMouseY, targetMouseRef.current.y, 6.0, delta);
      curSpin = THREE.MathUtils.damp(curSpin, scrollSpinRef.current, 4.5, delta);

      // Gentle ambient rotation + scroll rotation + mouse tilt
      rootGroup.rotation.y = curSpin + elapsed * 0.14 + curMouseX * 0.35;
      rootGroup.rotation.x = curMouseY * 0.22;
      rootGroup.rotation.z = -curMouseX * 0.08;

      // Exploded view layer separation
      boardGroup.position.y = -curExplode * 0.22;
      crustGroup.position.y = curExplode * 0.08;
      sauceGroup.position.y = curExplode * 0.36;
      cheeseGroup.position.y = curExplode * 0.66;
      chickenGroup.position.y = curExplode * 1.02;
      veggiesGroup.position.y = curExplode * 1.32;

      // Subtle camera perspective shift with explosion
      camera.position.y = 4.05 + curExplode * 0.65;
      camera.position.z = 5.2 + curExplode * 0.85;
      camera.lookAt(0, 0.25 + curExplode * 0.4, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      st.kill();
      resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      woodTex.dispose();
      crustTex.dispose();
      sauceTex.dispose();
      cheeseTex.dispose();
      shadowTex.dispose();
      envTexture.dispose();
      renderer.dispose();
    };
  }, [reducedMotion, webglUnavailable]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetMouseRef.current = { x: nx, y: ny };
  };

  const handlePointerLeave = () => {
    targetMouseRef.current = { x: 0, y: 0 };
  };

  const handleAddConfiguredPizza = () => {
    if (!activePizza) return;
    const addons: string[] = [];
    if (extraCheese) addons.push('Extra Cheese');
    if (extraCream) addons.push('Extra Cream');
    addToCart({
      productId: activePizza.id,
      name: activePizza.name,
      category: 'Pizza',
      imageUrl: activePizza.imageUrl || IMAGES.chickenPizza,
      selectedSize,
      selectedAddons: addons,
      unitPrice: computedPrice,
      quantity: 1,
    });
  };

  return (
    <section
      ref={sectionRef}
      id="pizza-experience-3d"
      className="relative bg-[#151515] text-[#FFF8ED] py-20 lg:py-24 overflow-hidden border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D6A64A] mb-2">
            Interactive 3D Pizza Craft
          </p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight uppercase text-white text-balance">
            MADE FRESH. <span className="text-[#D7192D]">LOADED WITH FLAVOR.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#FFF8ED]/75 mt-3">
            Move your cursor to inspect our stone-baked crust, spiced tomato sauce, melted mozzarella, and signature halal toppings. Scroll or use the layer slider to explore every layer.
          </p>
        </div>

        {/* 3D Interactive Stage */}
        <div
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative w-full h-[360px] sm:h-[440px] lg:h-[500px] rounded-2xl bg-gradient-to-b from-[#211A18] via-[#181414] to-[#121010] border border-white/10 overflow-hidden mb-10"
        >
          {reducedMotion || webglUnavailable ? (
            <div className="w-full h-full relative flex items-center justify-center p-6">
              <ResilientImage
                src={activePizza?.imageUrl || IMAGES.chickenPizza}
                alt={activePizza?.name || 'HFC Stone-Baked Chicken Pizza'}
                className="w-full max-w-md h-full object-cover rounded-xl shadow-2xl"
              />
            </div>
          ) : (
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          )}

          {/* Top-Left Selected Flavor Readout (Minimal, Non-Obstructing) */}
          {activePizza && (
            <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-6 z-10 flex items-start gap-3">
              <div className="hidden sm:block w-14 h-14 rounded-xl overflow-hidden border border-white/20 shadow-lg shrink-0 bg-[#151515]">
                <ResilientImage
                  src={activePizza.imageUrl || IMAGES.chickenPizza}
                  alt={activePizza.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#D6A64A] font-semibold">
                  Now Previewing
                </p>
                <p className="font-display text-xl sm:text-2xl font-bold text-white uppercase leading-tight">
                  {activePizza.name.replace(' Pizza', '')}
                </p>
                <p className="text-xs text-[#FFF8ED]/70 max-w-xs hidden sm:block mt-0.5">
                  {activePizza.description}
                </p>
              </div>
            </div>
          )}

          {/* Unified Bottom Control Dock (Zero Viewport Occlusion) */}
          {!reducedMotion && !webglUnavailable && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-[#151515]/90 border border-white/15 rounded-xl px-4 py-2.5 flex items-center gap-4 max-w-[92vw]">
              <button
                type="button"
                onClick={() => setManualExplode((prev) => (prev !== null && prev > 0.4 ? 0 : 0.95))}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFF8ED] hover:text-[#D6A64A] whitespace-nowrap cursor-pointer"
              >
                <Layers className="w-4 h-4 text-[#D6A64A]" />
                <span>{manualExplode && manualExplode > 0.4 ? 'Assemble' : 'Explode Layers'}</span>
              </button>

              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                aria-label="Pizza layer separation"
                value={manualExplode ?? 0}
                onChange={(e) => setManualExplode(parseFloat(e.target.value))}
                className="w-24 sm:w-36 accent-[#D7192D] cursor-pointer"
              />

              <button
                type="button"
                onClick={() => setManualExplode(null)}
                aria-label="Sync with scroll"
                className="inline-flex items-center gap-1 text-xs text-[#FFF8ED]/70 hover:text-white whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Scroll Sync</span>
              </button>
            </div>
          )}
        </div>

        {/* Pizza Flavor, Size & Add-on Configurator */}
        <div className="bg-[#1E1B1A] border border-white/10 rounded-2xl p-5 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* 10 Pizza Flavors */}
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-widest text-[#D6A64A] mb-3">
                1. Choose Your Flavor (10 Signature Varieties)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                {pizzaProducts.map((pizza) => {
                  const isSelected = pizza.id === selectedPizzaId;
                  const shortName = pizza.name.replace(' Pizza', '');
                  return (
                    <button
                      key={pizza.id}
                      type="button"
                      onClick={() => setSelectedPizzaId(pizza.id)}
                      className={`p-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        isSelected
                          ? 'bg-[#D7192D] border-[#D7192D] text-white shadow-md'
                          : 'bg-[#151515] border-white/10 text-[#FFF8ED]/85 hover:border-[#D6A64A]'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-black/40 border border-white/10">
                        <ResilientImage
                          src={pizza.imageUrl || IMAGES.chickenPizza}
                          alt={pizza.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block text-xs font-bold leading-tight truncate">
                          {shortName}
                        </span>
                        <span className="block text-[11px] opacity-80 tabular-nums mt-0.5">
                          From {formatPKR(pizza.sizes?.[0]?.price || pizza.basePrice)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size, Extra Toppings & Add to Cart */}
            <div className="lg:col-span-5 space-y-5 lg:border-l lg:border-white/10 lg:pl-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#D6A64A] mb-2.5">
                  2. Select Size
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['Small', 'Medium', 'Large'] as const).map((size) => {
                    const price =
                      activePizza?.sizes?.find((s) => s.name === size)?.price || activePizza?.basePrice || 0;
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-[#151515] border-white'
                            : 'bg-[#151515] text-white border-white/15 hover:border-[#D6A64A]'
                        }`}
                      >
                        <span className="block text-xs font-semibold">{size}</span>
                        <span className="block text-sm font-bold tabular-nums mt-0.5">
                          {formatPKR(price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#D6A64A] mb-2.5">
                  3. Extra Toppings (Optional)
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setExtraCheese((v) => !v)}
                    className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      extraCheese
                        ? 'bg-[#D6A64A] text-[#151515] border-[#D6A64A]'
                        : 'bg-[#151515] text-[#FFF8ED] border-white/15 hover:border-white/40'
                    }`}
                  >
                    <span>Extra Cheese</span>
                    <span className="tabular-nums">
                      +{formatPKR(selectedSize === 'Small' ? 100 : selectedSize === 'Medium' ? 150 : 200)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExtraCream((v) => !v)}
                    className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      extraCream
                        ? 'bg-[#D6A64A] text-[#151515] border-[#D6A64A]'
                        : 'bg-[#151515] text-[#FFF8ED] border-white/15 hover:border-white/40'
                    }`}
                  >
                    <span>Extra Cream</span>
                    <span className="tabular-nums">
                      +{formatPKR(selectedSize === 'Small' ? 100 : selectedSize === 'Medium' ? 150 : 200)}
                    </span>
                  </button>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between gap-4">
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#FFF8ED]/60">
                    Total Price
                  </span>
                  <span className="font-display text-3xl font-bold tabular-nums text-white">
                    {formatPKR(computedPrice)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddConfiguredPizza}
                  className="px-6 py-3.5 rounded-xl bg-[#D7192D] hover:bg-[#850F19] text-white text-sm font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add Pizza to Cart</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
