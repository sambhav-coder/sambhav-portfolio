import * as T from 'three';
import planets from '@src/constants/planets';

// One renderer owns its meshes, textures and frame scheduling. No global animation loop.
export default async function createSystem(canvas, select, signal) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: window.innerWidth > 700, powerPreference: 'low-power' });
  if (!context) return null;
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true });
  const mobile = canvas.clientWidth < 600;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-13, 13, 10, -10, 0.1, 100);
  const view = new T.Vector3(0, 23, 25);
  camera.position.copy(view);
  camera.lookAt(0, 0, 0);
  const resources = new Set();
  const own = (x) => {
    resources.add(x);
    return x;
  };
  const loader = new T.TextureLoader();
  const load = async (name, color = true) => {
    const tex = await loader.loadAsync(`/textures/${name}`);
    if (signal.aborted) {
      tex.dispose();
      throw new Error('Scene closed');
    }
    if (color) tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = mobile ? 1 : 4;
    return own(tex);
  };
  const dispose = () => {
    resources.forEach((x) => x.dispose());
    renderer.dispose();
  };
  let maps;
  try {
    maps = await Promise.all([load('2k_sun.jpg'), ...planets.map((p) => load(`2k_${p.map}.jpg`)), load('2k_earth_clouds.jpg', false), load('saturn_ring.webp')]);
  } catch (error) {
    dispose();
    if (signal.aborted) return null;
    throw error;
  }
  if (signal.aborted) {
    dispose();
    return null;
  }
  const sphere = own(new T.SphereGeometry(1, mobile ? 36 : 72, mobile ? 24 : 48));
  function globe(parent, r, material) {
    const mesh = new T.Mesh(sphere, own(material));
    mesh.scale.setScalar(r);
    parent.add(mesh);
    return mesh;
  }
  const sun = globe(scene, 1.24, new T.MeshBasicMaterial({ map: maps[0], color: new T.Color(1.65, 1.02, 0.7) }));
  const light = new T.PointLight(0xfff1d9, 3.5, 0, 0);
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  light.castShadow = !mobile;
  light.shadow.mapSize.set(512, 512);
  light.shadow.camera.far = 16;
  light.shadow.bias = -0.001;
  light.shadow.normalBias = 0.012;
  own(light.shadow);
  scene.add(light, new T.HemisphereLight(0xe5efff, 0x647199, 1.13));
  // A transparent corona and a view-dependent atmospheric rim leave the surface maps visible.
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 256;
  glowCanvas.height = 256;
  const ctx = glowCanvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  [
    [0, '#ffe594'],
    [0.29, '#ffbf5288'],
    [0.35, '#ff942e59'],
    [0.53, '#ff702019'],
    [1, '#ff692000'],
  ].forEach(([at, color]) => grad.addColorStop(at, color));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const glow = new T.Sprite(own(new T.SpriteMaterial({ map: own(new T.CanvasTexture(glowCanvas)), transparent: true, blending: T.AdditiveBlending, depthWrite: false })));
  glow.scale.setScalar(8);
  scene.add(glow);
  function atmosphere(parent, r, color) {
    globe(
      parent,
      r,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { tint: { value: new T.Color(color) } },
        vertexShader:
          'varying float edge;void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=pow(1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz))),3.);gl_Position=projectionMatrix*p;}',
        fragmentShader: 'uniform vec3 tint;varying float edge;void main(){gl_FragColor=vec4(tint,edge*.68);}',
      }),
    );
  }
  const pathMaterial = own(new T.LineBasicMaterial({ color: 0x9eb3da, transparent: true, opacity: 0.28, depthWrite: false }));
  const picks = [];
  const bodies = planets.map((p, i) => {
    const path = Array.from({ length: 160 }, (_, j) => {
      const a = (j * Math.PI) / 80;
      return new T.Vector3(Math.cos(a) * p.orbit, 0, Math.sin(a) * p.orbit);
    });
    scene.add(new T.LineLoop(own(new T.BufferGeometry().setFromPoints(path)), pathMaterial));
    const group = new T.Group();
    scene.add(group);
    group.rotation.z = T.MathUtils.degToRad(p.tilt);
    const surface = globe(group, p.radius, new T.MeshStandardMaterial({ map: maps[i + 1], roughness: 1 }));
    surface.userData.index = i;
    // Turn Jupiter toward the viewer so the southern cloud bands are visible.
    if (i === 4) group.rotation.x = -0.77;
    surface.castShadow = i === 5;
    surface.receiveShadow = i === 5;
    picks.push(surface);
    if (i === 2) {
      globe(group, p.radius * 1.009, new T.MeshLambertMaterial({ alphaMap: maps[9], transparent: true, opacity: 0.86, depthWrite: false }));
      atmosphere(group, p.radius * 1.025, 0x52baff);
    }
    if (i === 1 || i === 6 || i === 7) atmosphere(group, p.radius * 1.014, i === 1 ? 0xffc572 : 0x80ccff);
    if (i === 5 || i === 6) {
      const inner = p.radius * (i === 5 ? 1.18 : 1.62);
      const outer = p.radius * (i === 5 ? 2.24 : 1.78);
      const geo = own(new T.RingGeometry(inner, outer, 128, 1));
      const pos = geo.attributes.position;
      for (let j = 0; j < pos.count; j += 1) geo.attributes.uv.setXY(j, (Math.hypot(pos.getX(j), pos.getY(j)) - inner) / (outer - inner), 0.5);
      const ring = new T.Mesh(geo, own(new T.MeshStandardMaterial({ map: maps[10], side: T.DoubleSide, transparent: true, opacity: i === 5 ? 0.98 : 0.24, depthWrite: false, alphaTest: 0.025 })));
      ring.rotation.x = -Math.PI / 2;
      ring.userData.index = i;
      ring.castShadow = i === 5;
      ring.receiveShadow = i === 5;
      group.add(ring);
      picks.push(ring);
    }
    return { group, surface };
  });
  const ray = new T.Raycaster();
  function hit(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    ray.setFromCamera(new T.Vector2((2 * x) / rect.width - 1, 1 - (2 * y) / rect.height), camera);
    const [direct] = ray.intersectObjects(picks, false);
    if (direct) return direct.object.userData.index;
    let closest = -1;
    let dist = 22;
    bodies.forEach(({ group }, i) => {
      const v = group.position.clone().project(camera);
      const d = Math.hypot(((v.x + 1) * rect.width) / 2 - x, ((1 - v.y) * rect.height) / 2 - y);
      if (d < dist) {
        closest = i;
        dist = d;
      }
    });
    return closest;
  }
  const click = (e) => {
    const i = hit(e);
    if (i >= 0) select(i);
  };
  const hover = (e) => {
    const i = hit(e);
    canvas.style.cursor = i < 0 ? 'default' : 'pointer';
    canvas.title = planets[i]?.name || '';
  };
  canvas.addEventListener('click', click);
  canvas.addEventListener('pointermove', hover);
  let frame = 0;
  let last = 0;
  let time = 0;
  let options = { active: false, still: true, paused: true, focus: -1 };
  const center = new T.Vector3();
  const target = new T.Vector3();
  let renderFrame;
  const schedule = () => {
    if (!frame && options.active) frame = requestAnimationFrame(renderFrame);
  };
  renderFrame = (now) => {
    frame = 0;
    if (!options.active) return;
    const dt = last ? Math.min(0.06, (now - last) / 1000) : 0.035;
    last = now;
    const running = !options.paused && !options.still;
    if (running) time += dt;
    sun.rotation.y = time * 0.022;
    glow.material.opacity = 0.9 + 0.08 * Math.sin(time * 0.7);
    bodies.forEach(({ group, surface }, i) => {
      const p = planets[i];
      const angle = p.phase + (time * 0.052) / (1 + i * 0.39);
      group.position.set(p.orbit * Math.cos(angle), 0, p.orbit * Math.sin(angle));
      surface.rotation.y = (p.longitude || 0) + time * (0.06 + i * 0.006);
      if (i === 2) group.children[1].rotation.y = surface.rotation.y + time * 0.013;
    });
    const i = options.focus;
    if (i >= 0) target.copy(bodies[i].group.position);
    else target.set(0, 0, 0);
    const zoom = i < 0 ? 1 : Math.min(9, 2.7 / planets[i].radius);
    const ease = options.still ? 1 : 1 - Math.exp(-dt * 6);
    center.lerp(target, ease);
    camera.zoom += (zoom - camera.zoom) * ease;
    camera.position.copy(view).add(center);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    if (running || center.distanceTo(target) > 0.002 || Math.abs(camera.zoom - zoom) > 0.002) schedule();
  };
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.75));
    renderer.setSize(w, h, false);
    const half = Math.max(12.4, (8.7 * w) / h);
    camera.left = -half;
    camera.right = half;
    camera.top = (half * h) / w;
    camera.bottom = -camera.top;
    schedule();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return {
    update(next) {
      options = next;
      if (!next.active) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      } else schedule();
    },
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('click', click);
      canvas.removeEventListener('pointermove', hover);
      dispose();
    },
  };
}
