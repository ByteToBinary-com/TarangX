import * as THREE from "three";

export function mountScene(container) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 30);
  camera.position.set(0, 1.6, 8.3);
  camera.lookAt(0, 0.2, 0);

  const cocktail = new THREE.Group();
  cocktail.position.y = -0.8;
  cocktail.rotation.z = 0.13;
  scene.add(cocktail);

  const gold = new THREE.MeshStandardMaterial({ color: 0xe6ad57, metalness: 0.64, roughness: 0.23 });
  const crystal = new THREE.MeshPhysicalMaterial({
    color: 0xf5cca0, transparent: true, opacity: 0.33, roughness: 0.12,
    metalness: 0.34, side: THREE.DoubleSide, depthWrite: false,
  });
  const amber = new THREE.MeshPhysicalMaterial({
    color: 0xb45e20, roughness: 0.24, clearcoat: 1, metalness: 0.15,
  });
  const stone = new THREE.MeshStandardMaterial({ color: 0x1c382b, metalness: 0.34, roughness: 0.33 });

  function mesh(parent, geometry, material, x, y, z) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }

  const bowlProfile = [[0.045, 0.9], [0.18, 1], [0.46, 1.3], [0.86, 1.76], [1.02, 1.98]];
  mesh(cocktail, new THREE.LatheGeometry(bowlProfile.map(([x, y]) => new THREE.Vector2(x, y)), 80), crystal, 0, 0, 0);
  mesh(cocktail, new THREE.CylinderGeometry(0.79, 0.095, 0.8, 72), amber, 0, 1.33, 0);
  mesh(cocktail, new THREE.TorusGeometry(1.02, 0.017, 10, 88), gold, 0, 1.98, 0).rotation.x = Math.PI / 2;
  mesh(cocktail, new THREE.CylinderGeometry(0.034, 0.055, 0.86, 32), gold, 0, 0.47, 0);
  mesh(cocktail, new THREE.CylinderGeometry(0.49, 0.52, 0.055, 64), gold, 0, 0.04, 0);
  mesh(cocktail, new THREE.CylinderGeometry(0.013, 0.019, 1.29, 16), gold, 0.56, 1.96, 0).rotation.z = -0.77;
  const olive = mesh(cocktail, new THREE.SphereGeometry(0.13, 24, 16),
    new THREE.MeshStandardMaterial({ color: 0x738039, roughness: 0.35 }), 0.41, 1.81, 0);
  olive.scale.set(1.25, 0.78, 0.85);

  mesh(scene, new THREE.CylinderGeometry(1.42, 1.5, 0.23, 80), stone, 0, -1.05, 0);
  mesh(scene, new THREE.TorusGeometry(1.43, 0.015, 8, 96), gold, 0, -0.97, 0).rotation.x = Math.PI / 2;
  scene.add(new THREE.HemisphereLight(0xffe7b1, 0x405b49, 2.3));
  const key = new THREE.DirectionalLight(0xffcf88, 3.5);
  key.position.set(3, 4, 5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x6ee0ac, 2.7);
  fill.position.set(-4, 1, -2);
  scene.add(fill);

  container.append(renderer.domElement);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const hero = container.closest(".hero");
  const pointer = new THREE.Vector2();
  let visible = false;

  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    container.dataset.webgl = "";
  }

  function frame() {
    cocktail.rotation.y = THREE.MathUtils.lerp(cocktail.rotation.y, pointer.x * 0.44, 0.065);
    cocktail.rotation.x = THREE.MathUtils.lerp(cocktail.rotation.x, -pointer.y * 0.24, 0.065);
    renderer.render(scene, camera);
  }

  function updateAnimation() {
    const animate = visible && !reducedMotion.matches && !document.hidden;
    renderer.setAnimationLoop(animate ? frame : null);
    if (!animate) {
      cocktail.rotation.x = 0;
      cocktail.rotation.y = 0;
      renderer.render(scene, camera);
    }
  }

  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || reducedMotion.matches) return;
    const bounds = hero.getBoundingClientRect();
    pointer.set((event.clientX - bounds.left) / bounds.width - 0.5,
      (event.clientY - bounds.top) / bounds.height - 0.5);
  });
  hero.addEventListener("pointerleave", () => pointer.set(0, 0));
  reducedMotion.addEventListener("change", updateAnimation);
  document.addEventListener("visibilitychange", updateAnimation);
  new ResizeObserver(resize).observe(container);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateAnimation();
  }).observe(container);
  renderer.domElement.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    delete container.dataset.webgl;
    renderer.setAnimationLoop(null);
  });
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    resize();
    updateAnimation();
  });
  resize();
}
