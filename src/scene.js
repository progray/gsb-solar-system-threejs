// === Scene Setup ===
// Global variables
let scene, camera, renderer, controls, light, textureLoader;

// Initialize scene
function initScene() {
  // === Scene ===
  scene = new THREE.Scene();
  
  // === Camera ===
  camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(50, 30, 100);
  camera.lookAt(0, 0, 0);

  // === Renderer ===
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  // === Orbit Controls ===
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;

  // === Lighting ===
  light = new THREE.PointLight(0xffffff, 2, 300);
  light.position.set(0, 0, 0);
  scene.add(light);

  // === Texture Loader ===
  textureLoader = new THREE.TextureLoader();

  // === Add Stars ===
  addStars();
  
  // === Add Sun ===
  addSun();

  // === Responsive ===
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

function addStars() {
  const starGeometry = new THREE.BufferGeometry();
  const starCount = 1000;
  const starPositions = [];

  for (let i = 0; i < starCount; i++) {
    const x = (Math.random() - 0.5) * 2000;
    const y = (Math.random() - 0.5) * 2000;
    const z = (Math.random() - 0.5) * 2000;
    starPositions.push(x, y, z);
  }

  starGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(starPositions, 3)
  );

  const starMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1
  });

  const stars = new THREE.Points(starGeometry, starMaterial);
  scene.add(stars);
}

function addSun() {
  const sunTexture = textureLoader.load("textures/sun.jpg");
  const sunGeometry = new THREE.SphereGeometry(5, 32, 32);
  const sunMaterial = new THREE.MeshBasicMaterial({ map: sunTexture });
  const sun = new THREE.Mesh(sunGeometry, sunMaterial);
  scene.add(sun);
}