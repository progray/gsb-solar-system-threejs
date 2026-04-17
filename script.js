// === Scene Setup ===
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(50, 30, 100);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// === Orbit Controls ===
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// === Lighting ===
const light = new THREE.PointLight(0xffffff, 2, 300);
light.position.set(0, 0, 0);
scene.add(light);

// === Texture Loader ===
const textureLoader = new THREE.TextureLoader();

// === Add Stars ===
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
addStars();

// === Add Sun ===
const sunTexture = textureLoader.load("textures/sun.jpg");
const sunGeometry = new THREE.SphereGeometry(5, 32, 32);
const sunMaterial = new THREE.MeshBasicMaterial({ map: sunTexture });
const sun = new THREE.Mesh(sunGeometry, sunMaterial);
scene.add(sun);

// === Planet Data ===
const planetsData = [
  { name: "Mercury", texture: "mercury.jpg", size: 0.5, radius: 8, speed: 0.02, color: 0x8c7853 },
  { name: "Venus",   texture: "venus.jpg",   size: 0.9, radius: 11, speed: 0.015, color: 0xffc649 },
  { name: "Earth",   texture: "earth.jpg",   size: 1.0, radius: 15, speed: 0.012, color: 0x6b93d6 },
  { name: "Mars",    texture: "mars.jpg",    size: 0.8, radius: 18, speed: 0.010, color: 0xc1440e },
  { name: "Jupiter", texture: "jupiter.jpg", size: 2.5, radius: 25, speed: 0.007, color: 0xd8ca9d },
  { name: "Saturn",  texture: "saturn.jpg",  size: 2.0, radius: 32, speed: 0.005, color: 0xfad5a5 },
  { name: "Uranus",  texture: "uranus.jpg",  size: 1.5, radius: 38, speed: 0.004, color: 0x4fd0e7 },
  { name: "Neptune", texture: "neptune.jpg", size: 1.5, radius: 44, speed: 0.003, color: 0x4b70dd }
];

// === Create Planets + UI ===
const controlsDiv = document.getElementById('controls');
const planets = [];
const TRAIL_LENGTH = 100;

planetsData.forEach((data) => {
  const geometry = new THREE.SphereGeometry(data.size, 32, 32);
  const texture = textureLoader.load(`textures/${data.texture}`);
  const material = new THREE.MeshStandardMaterial({ map: texture });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  // Create trail
  const trailGeometry = new THREE.BufferGeometry();
  const trailPositions = new Float32Array(TRAIL_LENGTH * 3);
  const trailColors = new Float32Array(TRAIL_LENGTH * 3);
  
  const baseColor = new THREE.Color(data.color);
  
  for (let i = 0; i < TRAIL_LENGTH; i++) {
    trailPositions[i * 3] = 0;
    trailPositions[i * 3 + 1] = 0;
    trailPositions[i * 3 + 2] = 0;
    
    const alpha = 1 - (i / TRAIL_LENGTH);
    trailColors[i * 3] = baseColor.r * alpha;
    trailColors[i * 3 + 1] = baseColor.g * alpha;
    trailColors[i * 3 + 2] = baseColor.b * alpha;
  }
  
  trailGeometry.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
  trailGeometry.setAttribute('color', new THREE.BufferAttribute(trailColors, 3));
  
  const trailMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.8
  });
  
  const trail = new THREE.Line(trailGeometry, trailMaterial);
  scene.add(trail);

  // UI slider
  const label = document.createElement('label');
  label.innerText = `${data.name} Speed:`;

  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0.001';
  slider.max = '0.05';
  slider.step = '0.001';
  slider.value = data.speed;

  controlsDiv.appendChild(label);
  controlsDiv.appendChild(slider);

  planets.push({
    name: data.name,
    mesh: mesh,
    trail: trail,
    trailPositions: [],
    baseColor: baseColor,
    radius: data.radius,
    angle: Math.random() * Math.PI * 2,
    getSpeed: () => parseFloat(slider.value)
  });
});

// === Pause Button ===
let isPaused = false;
const toggleBtn = document.getElementById('toggleBtn');
toggleBtn.addEventListener('click', () => {
  isPaused = !isPaused;
  toggleBtn.textContent = isPaused ? "Resume" : "Pause";
});

// === Theme Toggle ===
const themeToggleBtn = document.getElementById('themeToggleBtn');
const controlsContainer = document.getElementById('controls');
let isDarkMode = false;
themeToggleBtn.addEventListener('click', () => {
  isDarkMode = !isDarkMode;
  tooltip.classList.toggle("dark", isDarkMode);
  tooltip.classList.toggle("light", !isDarkMode);

  if (isDarkMode) {
    controlsContainer.classList.remove('light');
    controlsContainer.classList.add('dark');
    document.body.style.backgroundColor = '#000';
  } else {
    controlsContainer.classList.remove('dark');
    controlsContainer.classList.add('light');
    document.body.style.backgroundColor = '#fff';
  }
});
window.onload = () => {
  controlsContainer.classList.add('dark');
  tooltip.classList.add('dark');
};


const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const tooltip = document.getElementById("tooltip");
const planetNameEl = document.getElementById("planetName");
const planetDetailsEl = document.getElementById("planetDetails");

window.addEventListener("mousemove", (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

// === Animate ===
function animate() {
  requestAnimationFrame(animate);

  if (!isPaused) {
    planets.forEach((planet) => {
      planet.angle += planet.getSpeed();
      planet.mesh.position.x = planet.radius * Math.cos(planet.angle);
      planet.mesh.position.z = planet.radius * Math.sin(planet.angle);
      
      // Update trail
      const currentPos = planet.mesh.position.clone();
      planet.trailPositions.unshift(currentPos);
      
      if (planet.trailPositions.length > TRAIL_LENGTH) {
        planet.trailPositions.pop();
      }
      
      const positions = planet.trail.geometry.attributes.position.array;
      const colors = planet.trail.geometry.attributes.color.array;
      
      for (let i = 0; i < planet.trailPositions.length; i++) {
        positions[i * 3] = planet.trailPositions[i].x;
        positions[i * 3 + 1] = planet.trailPositions[i].y;
        positions[i * 3 + 2] = planet.trailPositions[i].z;
        
        // Dynamic fade: newest (i=0) is brightest, oldest is dimmest
        const alpha = 1 - (i / planet.trailPositions.length);
        colors[i * 3] = planet.baseColor.r * alpha;
        colors[i * 3 + 1] = planet.baseColor.g * alpha;
        colors[i * 3 + 2] = planet.baseColor.b * alpha;
      }
      
      // Fill remaining positions with last position and transparent color
      for (let i = planet.trailPositions.length; i < TRAIL_LENGTH; i++) {
        if (planet.trailPositions.length > 0) {
          const lastPos = planet.trailPositions[planet.trailPositions.length - 1];
          positions[i * 3] = lastPos.x;
          positions[i * 3 + 1] = lastPos.y;
          positions[i * 3 + 2] = lastPos.z;
        }
        colors[i * 3] = 0;
        colors[i * 3 + 1] = 0;
        colors[i * 3 + 2] = 0;
      }
      
      planet.trail.geometry.attributes.position.needsUpdate = true;
      planet.trail.geometry.attributes.color.needsUpdate = true;
    });
  }

  controls.update();

  raycaster.setFromCamera(mouse, camera);
const intersects = raycaster.intersectObjects(planets.map(p => p.mesh));

if (intersects.length > 0) {
  const intersected = intersects[0].object;
  const planet = planets.find(p => p.mesh === intersected);

  if (planet) {
    // Update tooltip
    planetNameEl.textContent = planet.name;
    planetDetailsEl.innerHTML = `
      Radius: ${planet.radius} AU<br>
      Speed: ${planet.getSpeed().toFixed(3)}
    `;

    // Convert 3D position to 2D screen position
    const vector = planet.mesh.position.clone().project(camera);
    const screenX = (vector.x + 1) / 2 * window.innerWidth;
    const screenY = (-vector.y + 1) / 2 * window.innerHeight;

    tooltip.style.left = `${screenX - 50}px`; // shift left slightly for center alignment
    tooltip.style.top = `${screenY - 70}px`;  // move above the planet
    tooltip.classList.remove("hidden");
  }
} else {
  tooltip.classList.add("hidden");
}

  renderer.render(scene, camera);
}

animate();

// === Responsive ===
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
