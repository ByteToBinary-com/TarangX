import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { cocktails } from "./cocktails.js";

const TAU = Math.PI * 2;
const CAMERA_RADIUS = 8.42;
const CAMERA_ELEVATION = 0.167;
const PITCH_MIN = -0.23;
const PITCH_MAX = 0.95;
const LIQUID_BASE = { y: 0.93, radius: 0.095 };
const LIQUID_TOP = { y: 1.73, radius: 0.79 };
const BUBBLE_COUNT = 42;

export function mountScene(container) {
  if (!container) return () => {};

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return () => {};
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.transmissionResolutionScale = 0.75;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 30);
  const focus = new THREE.Vector3(0, 0.2, 0);

  const drinks = Object.fromEntries(cocktails.map((drink) => [drink.id, {
    liquid: new THREE.Color(drink.color),
    meniscus: new THREE.Color(drink.color).lerp(new THREE.Color(0xffffff), 0.36),
    rim: new THREE.Color(drink.rim),
    light: new THREE.Color(drink.light),
    intensity: drink.intensity,
    garnish: drink.garnish,
  }]));
  let target = drinks[window.__tarangxCocktail] || drinks[cocktails[0].id];

  const gold = new THREE.MeshStandardMaterial({ color: 0xe6ad57, metalness: 0.86, roughness: 0.22 });
  const crystal = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.02, metalness: 0, transmission: 1, thickness: 0.09, ior: 1.5,
    clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false,
  });
  const liquid = new THREE.MeshPhysicalMaterial({
    color: target.liquid, emissive: target.liquid, emissiveIntensity: 0.16, roughness: 0.14,
    clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.74, depthWrite: false,
  });
  const meniscus = new THREE.MeshBasicMaterial({ color: target.meniscus, transparent: true, opacity: 0.8 });
  const rim = new THREE.MeshPhysicalMaterial({
    color: target.rim, metalness: 1, roughness: 0.14, clearcoat: 1, envMapIntensity: 2.2,
  });
  const ice = new THREE.MeshPhysicalMaterial({
    color: 0xeefaf6, emissive: 0xb8d6cc, emissiveIntensity: 0.1, roughness: 0.08, ior: 1.31, clearcoat: 1,
    envMapIntensity: 2.6, transparent: true, opacity: 0.32, depthWrite: false,
  });
  const fizz = new THREE.MeshBasicMaterial({ color: 0xfff1d7, transparent: true, opacity: 0.66, depthWrite: false });
  const oliveMaterial = new THREE.MeshStandardMaterial({ color: 0x738039, roughness: 0.35 });
  const citrusMaterial = new THREE.MeshPhysicalMaterial({ color: 0xe88438, roughness: 0.32, clearcoat: 0.6 });
  const saffronMaterial = new THREE.MeshStandardMaterial({ color: 0xe8bd52, metalness: 0.22, roughness: 0.34 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x1c382b, metalness: 0.34, roughness: 0.33 });

  function mesh(parent, geometry, material, x, y, z) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }

  function lathe(profile) {
    return new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 80);
  }

  const cocktail = new THREE.Group();
  cocktail.position.y = -0.8;
  cocktail.rotation.z = 0.09;
  scene.add(cocktail);

  mesh(cocktail, lathe([[0.045, 0.9], [0.18, 1], [0.46, 1.3], [0.86, 1.76], [1.02, 1.98]]), crystal, 0, 0, 0);
  mesh(cocktail, lathe([
    [0, LIQUID_BASE.y], [LIQUID_BASE.radius, LIQUID_BASE.y + 0.01], [LIQUID_TOP.radius - 0.02, LIQUID_TOP.y - 0.01],
    [LIQUID_TOP.radius - 0.04, LIQUID_TOP.y + 0.015], [0, LIQUID_TOP.y + 0.015],
  ]), liquid, 0, 0, 0).renderOrder = 1;
  const surface = mesh(cocktail, new THREE.TorusGeometry(0.76, 0.011, 8, 88), meniscus, 0, 1.748, 0);
  surface.rotation.x = Math.PI / 2;
  surface.renderOrder = 3;
  mesh(cocktail, new THREE.TorusGeometry(1.02, 0.02, 12, 120), rim, 0, 1.98, 0).rotation.x = Math.PI / 2;
  mesh(cocktail, new THREE.CylinderGeometry(0.034, 0.055, 0.86, 32), gold, 0, 0.47, 0);
  mesh(cocktail, new THREE.CylinderGeometry(0.49, 0.52, 0.055, 64), gold, 0, 0.04, 0);
  mesh(cocktail, new THREE.CylinderGeometry(0.013, 0.019, 1.29, 16), gold, 0.56, 1.96, 0).rotation.z = -0.77;

  const iceGeometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.14);
  const cubes = [
    { position: [-0.27, 1.6, 0.14], size: 0.34, tilt: [0.34, 0.5, 0.2] },
    { position: [0.2, 1.56, -0.25], size: 0.31, tilt: [-0.22, 1.1, 0.36] },
    { position: [0.08, 1.45, 0.24], size: 0.24, tilt: [0.5, -0.4, -0.3] },
  ].map(({ position, size, tilt }) => {
    const cube = mesh(cocktail, iceGeometry, ice, ...position);
    cube.scale.setScalar(size);
    cube.rotation.set(...tilt);
    cube.renderOrder = 2;
    cube.userData = { y: position[1], tilt };
    return cube;
  });

  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), fizz, BUBBLE_COUNT);
  bubbles.renderOrder = 4;
  bubbles.frustumCulled = false;
  cocktail.add(bubbles);
  const bubble = new THREE.Object3D();
  const liquidHeight = LIQUID_TOP.y - LIQUID_BASE.y;

  const scatter = (seed) => {
    const value = Math.sin(seed * 12.9898) * 43758.5453;
    return value - Math.floor(value);
  };

  function placeBubbles(time) {
    for (let index = 0; index < BUBBLE_COUNT; index += 1) {
      const rise = (scatter(index + 1) + time * (0.13 + (index % 5) * 0.026)) % 1;
      const height = 0.1 + rise * 0.89;
      const reach = (LIQUID_BASE.radius + height * (LIQUID_TOP.radius - LIQUID_BASE.radius)) * Math.sqrt(scatter(index + 51)) * 0.82;
      const angle = scatter(index + 101) * TAU + Math.sin(time * 1.7 + index) * 0.12;
      bubble.position.set(Math.cos(angle) * reach, LIQUID_BASE.y + height * liquidHeight, Math.sin(angle) * reach);
      bubble.scale.setScalar((0.008 + (index % 4) * 0.003) * Math.min(1, (1 - rise) * 6));
      bubble.updateMatrix();
      bubbles.setMatrixAt(index, bubble.matrix);
    }
    bubbles.instanceMatrix.needsUpdate = true;
  }

  const olive = mesh(cocktail, new THREE.SphereGeometry(0.13, 24, 16), oliveMaterial, 0.41, 1.81, 0);
  olive.scale.set(1.25, 0.78, 0.85);
  const citrus = mesh(cocktail, new THREE.TorusGeometry(0.13, 0.035, 12, 32), citrusMaterial, 0.43, 1.83, 0);
  citrus.rotation.y = 0.32;
  const saffron = new THREE.Group();
  [[0.37, 1.83, -0.1], [0.43, 1.86, 0.04], [0.49, 1.82, 0.1]].forEach(([x, y, rotation]) => {
    mesh(saffron, new THREE.CylinderGeometry(0.008, 0.012, 0.21, 8), saffronMaterial, x, y, 0.04).rotation.z = rotation;
  });
  cocktail.add(saffron);

  const garnishes = Object.entries({ citrus, saffron, olive }).map(([name, object]) => ({
    name, object, scale: object.scale.clone(), factor: name === target.garnish ? 1 : 0,
  }));

  function sizeGarnish({ object, scale, factor }) {
    object.visible = factor > 0.01;
    object.scale.copy(scale).multiplyScalar(factor);
  }

  mesh(scene, new THREE.CylinderGeometry(1.42, 1.5, 0.23, 80), stone, 0, -1.05, 0);
  mesh(scene, new THREE.TorusGeometry(1.43, 0.015, 8, 96), gold, 0, -0.97, 0).rotation.x = Math.PI / 2;

  const backdrop = mesh(scene, new THREE.SphereGeometry(14, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      floor: { value: new THREE.Color(0x10261b) },
      wall: { value: new THREE.Color(0x35593f) },
      ember: { value: new THREE.Color(0x8a6a34) },
    },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 floor;
      uniform vec3 wall;
      uniform vec3 ember;
      varying vec3 direction;
      void main() {
        vec3 color = mix(floor, wall, smoothstep(-0.25, 0.2, direction.y));
        float band = 1.0 - smoothstep(0.0, 0.07, abs(direction.y + 0.03));
        float column = pow(max(0.0, cos(atan(direction.x, direction.z) * 14.0)), 24.0);
        gl_FragColor = vec4(mix(color, ember, max(band * 0.55, column * 0.12)), 1.0);
      }
    `,
  }), 0, 0, 0);
  backdrop.renderOrder = -1;
  backdrop.onBeforeRender = (activeRenderer) => {
    backdrop.material.colorWrite = activeRenderer.getRenderTarget() !== null;
  };

  function createEnvironment() {
    const studio = new THREE.Scene();
    studio.background = new THREE.Color(0x0b1c13);
    const panel = new THREE.PlaneGeometry(1, 1);
    const materials = [
      [0xffd08a, 7, [-5, 2, 3], 1.2, 6],
      [0xfff1d7, 4, [4, 3, 4], 3, 1.4],
      [0xe1ad61, 5, [5, 0, -3], 0.7, 5],
      [0x6ee0ac, 1.6, [-3, 1, -5], 3, 4],
      [0xffe2ad, 2.4, [0, 6, 0], 5, 5],
    ].map(([color, strength, position, width, height]) => {
      const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide });
      const light = mesh(studio, panel, material, ...position);
      light.scale.set(width, height, 1);
      light.lookAt(0, 0, 0);
      return material;
    });
    const generator = new THREE.PMREMGenerator(renderer);
    const environment = generator.fromScene(studio, 0.02);
    generator.dispose();
    panel.dispose();
    materials.forEach((material) => material.dispose());
    return environment;
  }

  let environment = createEnvironment();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.75;
  scene.add(new THREE.HemisphereLight(0xffe7b1, 0x405b49, 1.2));
  const glow = new THREE.PointLight(target.light, target.intensity, 8, 2);
  glow.position.set(-2.3, 2.3, 2.4);
  scene.add(glow);
  const key = new THREE.DirectionalLight(0xffcf88, 2.4);
  key.position.set(3, 4, 5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x6ee0ac, 1.8);
  fill.position.set(-4, 1, -2);
  scene.add(fill);

  const canvas = renderer.domElement;
  container.append(canvas);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const orbit = { yaw: 0, pitch: 0, yawSpeed: 0, pitchSpeed: 0, float: 1, idle: 0 };
  let drag = null;
  let elapsed = 0;
  let previousTime = 0;
  let visible = false;
  let animating = false;
  let disposed = false;
  let contextLost = false;

  const sway = () => Math.sin(elapsed * 0.35) * 0.24 * orbit.float;
  const clampPitch = (value) => THREE.MathUtils.clamp(value, PITCH_MIN, PITCH_MAX);

  function draw() {
    if (disposed || contextLost) return;
    const azimuth = orbit.yaw + sway();
    const elevation = CAMERA_ELEVATION + orbit.pitch;
    camera.position.set(
      Math.sin(azimuth) * Math.cos(elevation) * CAMERA_RADIUS,
      focus.y + Math.sin(elevation) * CAMERA_RADIUS,
      Math.cos(azimuth) * Math.cos(elevation) * CAMERA_RADIUS,
    );
    camera.lookAt(focus);
    renderer.render(scene, camera);
  }

  function blendDrink(amount, garnishAmount) {
    liquid.color.lerp(target.liquid, amount);
    liquid.emissive.lerp(target.liquid, amount);
    meniscus.color.lerp(target.meniscus, amount);
    rim.color.lerp(target.rim, amount);
    glow.color.lerp(target.light, amount);
    glow.intensity = THREE.MathUtils.lerp(glow.intensity, target.intensity, amount);
    garnishes.forEach((garnish) => {
      garnish.factor = THREE.MathUtils.lerp(garnish.factor, garnish.name === target.garnish ? 1 : 0, garnishAmount);
      sizeGarnish(garnish);
    });
  }

  function float() {
    cocktail.position.y = -0.8 + Math.sin(elapsed * 0.8) * 0.035;
    cubes.forEach((cube, index) => {
      cube.position.y = cube.userData.y + Math.sin(elapsed * 1.25 + index * 2.1) * 0.024;
      cube.rotation.x = cube.userData.tilt[0] + Math.sin(elapsed * 0.7 + index) * 0.09;
      cube.rotation.y = cube.userData.tilt[1] + Math.sin(elapsed * 0.4 + index * 1.7) * 0.2;
    });
    placeBubbles(elapsed);
  }

  function drift(delta) {
    if (drag) return;
    orbit.yaw += orbit.yawSpeed * delta;
    orbit.pitch = clampPitch(orbit.pitch + orbit.pitchSpeed * delta);
    const decay = Math.exp(-3 * delta);
    orbit.yawSpeed *= decay;
    orbit.pitchSpeed *= decay;
    orbit.idle += delta;
    if (orbit.idle < 2.5) return;
    const ease = 1 - Math.exp(-0.9 * delta);
    orbit.yaw = THREE.MathUtils.lerp(orbit.yaw, Math.round(orbit.yaw / TAU) * TAU, ease);
    orbit.pitch = THREE.MathUtils.lerp(orbit.pitch, 0, ease);
    orbit.float = THREE.MathUtils.lerp(orbit.float, 1, ease);
  }

  function frame(time) {
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
    previousTime = time;
    elapsed += delta;
    drift(delta);
    float();
    blendDrink(1 - Math.exp(-3.2 * delta), 1 - Math.exp(-7.5 * delta));
    draw();
  }

  function updateAnimation() {
    if (disposed || contextLost) return;
    animating = visible && !reducedMotion.matches && !document.hidden;
    previousTime = 0;
    renderer.setAnimationLoop(animating ? frame : null);
    if (animating) return;
    orbit.yawSpeed = 0;
    orbit.pitchSpeed = 0;
    if (reducedMotion.matches) blendDrink(1, 1);
    draw();
  }

  function onCocktailChange(event) {
    const drink = drinks[event.detail];
    if (!drink) return;
    target = drink;
    if (reducedMotion.matches) {
      blendDrink(1, 1);
      draw();
    }
  }

  function onPointerDown(event) {
    if (!event.isPrimary || event.button !== 0) return;
    orbit.yaw += sway();
    orbit.float = 0;
    orbit.yawSpeed = 0;
    orbit.pitchSpeed = 0;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
    canvas.setPointerCapture(event.pointerId);
    container.dataset.dragging = "true";
  }

  function onPointerMove(event) {
    if (event.pointerId !== drag?.id) return;
    const turn = (Math.PI * 1.6) / canvas.clientWidth;
    const yawStep = (drag.x - event.clientX) * turn;
    const pitchStep = (event.clientY - drag.y) * turn * 0.6;
    const seconds = Math.max(event.timeStamp - drag.time, 8) / 1000;
    orbit.yaw += yawStep;
    orbit.pitch = clampPitch(orbit.pitch + pitchStep);
    orbit.yawSpeed = THREE.MathUtils.clamp(yawStep / seconds, -6, 6);
    orbit.pitchSpeed = THREE.MathUtils.clamp(pitchStep / seconds, -3, 3);
    Object.assign(drag, { x: event.clientX, y: event.clientY, time: event.timeStamp });
    if (!animating) draw();
  }

  function onPointerEnd(event) {
    if (event.pointerId !== drag?.id) return;
    if (reducedMotion.matches || event.timeStamp - drag.time > 90) {
      orbit.yawSpeed = 0;
      orbit.pitchSpeed = 0;
    }
    drag = null;
    orbit.idle = 0;
    delete container.dataset.dragging;
  }

  function resize() {
    if (disposed || contextLost) return;
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
    container.dataset.webgl = "true";
  }

  function onContextLost(event) {
    event.preventDefault();
    contextLost = true;
    delete container.dataset.webgl;
    renderer.setAnimationLoop(null);
    environment.dispose();
  }

  function start() {
    if (disposed) return;
    resizeObserver.observe(container);
    intersectionObserver.observe(container);
  }

  function onContextRestored() {
    contextLost = false;
    environment = createEnvironment();
    scene.environment = environment.texture;
    start();
    resize();
    updateAnimation();
  }

  const canvasListeners = {
    pointerdown: onPointerDown,
    pointermove: onPointerMove,
    pointerup: onPointerEnd,
    pointercancel: onPointerEnd,
    lostpointercapture: onPointerEnd,
    webglcontextlost: onContextLost,
    webglcontextrestored: onContextRestored,
  };
  Object.entries(canvasListeners).forEach(([type, listener]) => canvas.addEventListener(type, listener));
  window.addEventListener("cocktail:change", onCocktailChange);
  window.addEventListener("resize", resize, { passive: true });
  reducedMotion.addEventListener("change", updateAnimation);
  document.addEventListener("visibilitychange", updateAnimation);
  const resizeObserver = new ResizeObserver(resize);
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateAnimation();
  });
  garnishes.forEach(sizeGarnish);
  float();
  const offscreen = new THREE.WebGLRenderTarget(1, 1);
  const screenShaders = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(offscreen);
  const transmissionShaders = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  const warmUp = Promise.all([screenShaders, transmissionShaders]).then(() => {
    offscreen.dispose();
    start();
  });

  return function cleanup() {
    if (disposed) return;
    disposed = true;
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    Object.entries(canvasListeners).forEach(([type, listener]) => canvas.removeEventListener(type, listener));
    window.removeEventListener("cocktail:change", onCocktailChange);
    window.removeEventListener("resize", resize);
    reducedMotion.removeEventListener("change", updateAnimation);
    document.removeEventListener("visibilitychange", updateAnimation);
    canvas.remove();
    delete container.dataset.webgl;
    delete container.dataset.dragging;
    warmUp.finally(() => {
      scene.traverse((object) => {
        object.geometry?.dispose();
        object.material?.dispose();
      });
      bubbles.dispose();
      environment.dispose();
      renderer.dispose();
    });
  };
}
