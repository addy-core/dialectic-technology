import {
  CanvasTexture, ExtrudeGeometry, Group, MathUtils, Mesh, MeshBasicMaterial, NoToneMapping, PerspectiveCamera, PlaneGeometry, Scene, Shape,
  ShapeGeometry, SRGBColorSpace, TextureLoader, WebGLRenderer, type Texture,
} from "three";

function rounded(w: number, h: number, r: number) {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y).lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r).lineTo(x + w, y + h - r).quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    .lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r).lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** A thin sheet with a real screen on its face. */
function sheet(map: Texture, w: number, h: number, r: number, thick: number) {
  const face = new ShapeGeometry(rounded(w, h, r), 12);
  const p = face.getAttribute("position"), uv = face.getAttribute("uv");
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const front = new Mesh(face, new MeshBasicMaterial({ map }));
  front.position.z = 0.002;
  const body = new Mesh(
    new ExtrudeGeometry(rounded(w, h, r), { depth: thick, bevelEnabled: false, curveSegments: 12 }),
    [new MeshBasicMaterial({ color: "#c9d5df" }), new MeshBasicMaterial({ color: "#8fa3b5" })],
  );
  body.position.z = -thick;
  const g = new Group();
  g.add(body, front);
  return g;
}

/** Soft shadow drawn once on a small canvas. Cheaper and smoother than a live shadow. */
function shadow(w: number, h: number, blur: number, strength: number) {
  const px = 64, pad = blur * 2.2, c = document.createElement("canvas");
  c.width = Math.round((w + pad * 2) * px); c.height = Math.round((h + pad * 2) * px);
  const x = c.getContext("2d")!;
  x.shadowColor = `rgba(5,16,28,${strength})`;
  x.shadowBlur = blur * px * 1.3;
  x.shadowOffsetX = c.width * 2;
  x.fillRect(pad * px - c.width * 2, pad * px, w * px, h * px);
  return new Mesh(new PlaneGeometry(w + pad * 2, h + pad * 2), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false }));
}

/** The product as three layers: the workspace, and two panels lifted off it. */
export async function start(box: HTMLElement, onReady: () => void, onLost: () => void) {
  const loader = new TextureLoader();
  const [app, bill, value] = await Promise.all((["app", "bill", "value"] as const).map((k) => loader.loadAsync(box.dataset[k]!)));
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = NoToneMapping;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  for (const t of [app!, bill!, value!]) { t.colorSpace = SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); }

  const scene = new Scene();
  const all = new Group();
  scene.add(all);

  const W = 7.6, H = W * 0.625, unit = W / 1440;
  const ground = shadow(W, H, 0.9, 0.75);
  ground.position.set(0.25, -0.55, -0.9);
  all.add(ground, sheet(app!, W, H, 0.09, 0.07));

  const layer = (map: Texture, scale: number, ratio: number, x: number, y: number, z: number) => {
    const w = 419 * unit * scale, h = w * ratio;
    const g = new Group();
    const s = shadow(w, h, 0.34, 0.5);
    const panel = sheet(map, w, h, 0.07, 0.045);
    g.add(s, panel);
    g.position.set(x, y, 0);
    all.add(g);
    return { panel, s, z };
  };
  const layers = [
    layer(bill!, 1.12, 1086 / 838, 1.35, -0.28, 0.75),
    layer(value!, 1.0, 1046 / 838, -1.75, -1.32, 1.5),
  ];

  const camera = new PerspectiveCamera(26, 1, 0.5, 60);
  const fit = () => {
    const { clientWidth: cw, clientHeight: ch } = box;
    if (!cw || !ch) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    camera.position.set(0, 0, 14.6 * Math.max(1, 1.24 / camera.aspect));
    camera.updateProjectionMatrix();
  };

  const pointer = { x: 0, y: 0 };
  const rest = { x: 0.2, y: -0.5, z: 0.055 };
  all.rotation.set(rest.x, rest.y, rest.z);
  all.position.set(0.12, 0.2, 0);
  let lift = 0;
  const draw = (dt: number) => {
    lift = MathUtils.damp(lift, 1, 1.9, dt);
    all.rotation.y = MathUtils.damp(all.rotation.y, rest.y + pointer.x * 0.07, 3, dt);
    all.rotation.x = MathUtils.damp(all.rotation.x, rest.x + pointer.y * 0.04, 3, dt);
    for (const l of layers) {
      const z = l.z * (0.12 + 0.88 * lift);
      l.panel.position.z = z;
      // The shadow stays on the sheet below, sliding away from the light as the panel rises.
      l.s.position.set(z * 0.1, -z * 0.24, 0.02 + (l.z > 1 ? 0.002 : 0));
    }
    renderer.render(scene, camera);
  };

  fit();
  new ResizeObserver(() => { fit(); renderer.render(scene, camera); }).observe(box);
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  canvas.addEventListener("webglcontextlost", () => { renderer.setAnimationLoop(null); canvas.remove(); onLost(); }, { once: true });
  box.append(canvas);

  // `?step` stops the loop so tests and the still picture can draw chosen frames.
  if (new URLSearchParams(location.search).has("step")) {
    window.__draw = (n) => { for (let i = 0; i < n; i++) draw(0.05); return canvas.toDataURL("image/webp", 0.92); };
    draw(0);
    onReady();
    return;
  }
  let last = 0;
  const loop = (now: number) => { draw(Math.min((now - last) / 1000, 0.05)); last = now; };
  new IntersectionObserver(([e]) => renderer.setAnimationLoop(e?.isIntersecting ? loop : null)).observe(box);
  draw(0);
  onReady();
}
