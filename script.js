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
  { name: "Mercury", texture: "mercury.jpg", size: 0.5, radius: 8, speed: 0.02 },
  { name: "Venus",   texture: "venus.jpg",   size: 0.9, radius: 11, speed: 0.015 },
  { name: "Earth",   texture: "earth.jpg",   size: 1.0, radius: 15, speed: 0.012 },
  { name: "Mars",    texture: "mars.jpg",    size: 0.8, radius: 18, speed: 0.010 },
  { name: "Jupiter", texture: "jupiter.jpg", size: 2.5, radius: 25, speed: 0.007 },
  { name: "Saturn",  texture: "saturn.jpg",  size: 2.0, radius: 32, speed: 0.005 },
  { name: "Uranus",  texture: "uranus.jpg",  size: 1.5, radius: 38, speed: 0.004 },
  { name: "Neptune", texture: "neptune.jpg", size: 1.5, radius: 44, speed: 0.003 }
];

// === Create Planets + UI ===
const controlsDiv = document.getElementById('controls');
const planets = [];

planetsData.forEach((data) => {
  const geometry = new THREE.SphereGeometry(data.size, 32, 32);
  const texture = textureLoader.load(`textures/${data.texture}`);
  const material = new THREE.MeshStandardMaterial({ map: texture });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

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

// === Asteroid Belt ===
let asteroids = [];
let asteroidGroup = new THREE.Group();
let asteroidBeltEnabled = true;
let asteroidCount = 50;
const asteroidMinRadius = 20;
const asteroidMaxRadius = 23;

function createAsteroid() {
  const size = Math.random() * 0.3 + 0.1;
  const geometry = new THREE.SphereGeometry(size, 8, 8);
  const color = new THREE.Color().setHSL(0.1, 0.2, 0.3 + Math.random() * 0.2);
  const material = new THREE.MeshStandardMaterial({
    color: color,
    roughness: 0.8,
    metalness: 0.2
  });
  const asteroid = new THREE.Mesh(geometry, material);
  
  const radius = asteroidMinRadius + Math.random() * (asteroidMaxRadius - asteroidMinRadius);
  const angle = Math.random() * Math.PI * 2;
  const inclination = (Math.random() - 0.5) * 0.5;
  
  asteroid.position.x = radius * Math.cos(angle);
  asteroid.position.y = inclination * radius;
  asteroid.position.z = radius * Math.sin(angle);
  
  asteroid.userData = {
    originalColor: color.clone(),
    originalPosition: asteroid.position.clone(),
    radius: radius,
    angle: angle,
    inclination: inclination,
    speed: 0.005 + Math.random() * 0.005,
    isHovered: false,
    hoverOffset: new THREE.Vector3()
  };
  
  return asteroid;
}

function createAsteroidBelt() {
  asteroidGroup.clear();
  asteroids = [];
  
  for (let i = 0; i < asteroidCount; i++) {
    const asteroid = createAsteroid();
    asteroidGroup.add(asteroid);
    asteroids.push(asteroid);
  }
  
  if (asteroidBeltEnabled) {
    scene.add(asteroidGroup);
  }
}

function updateAsteroidBelt() {
  if (!asteroidBeltEnabled) return;
  
  asteroids.forEach(asteroid => {
    const userData = asteroid.userData;
    
    if (!isPaused) {
      userData.angle += userData.speed;
      userData.originalPosition.x = userData.radius * Math.cos(userData.angle);
      userData.originalPosition.y = userData.inclination * userData.radius;
      userData.originalPosition.z = userData.radius * Math.sin(userData.angle);
    }
    
    if (userData.isHovered) {
      asteroid.position.copy(userData.originalPosition).add(userData.hoverOffset);
    } else {
      asteroid.position.lerp(userData.originalPosition, 0.1);
    }
  });
}

function toggleAsteroidBelt(enabled) {
  asteroidBeltEnabled = enabled;
  if (enabled) {
    scene.add(asteroidGroup);
  } else {
    scene.remove(asteroidGroup);
  }
}

function updateAsteroidCount(count) {
  asteroidCount = count;
  createAsteroidBelt();
}

// === Asteroid Belt UI ===
function createAsteroidControls() {
  const controlsDiv = document.getElementById('controls');
  
  const separator = document.createElement('hr');
  separator.style.margin = '10px 0';
  separator.style.border = 'none';
  separator.style.borderTop = '1px solid rgba(255,255,255,0.3)';
  controlsDiv.appendChild(separator);
  
  const asteroidLabel = document.createElement('label');
  asteroidLabel.innerText = 'Asteroid Belt:';
  asteroidLabel.style.fontWeight = 'bold';
  controlsDiv.appendChild(asteroidLabel);
  
  const toggleContainer = document.createElement('div');
  toggleContainer.style.display = 'flex';
  toggleContainer.style.alignItems = 'center';
  toggleContainer.style.margin = '5px 0';
  
  const toggleCheckbox = document.createElement('input');
  toggleCheckbox.type = 'checkbox';
  toggleCheckbox.id = 'asteroidToggle';
  toggleCheckbox.checked = asteroidBeltEnabled;
  toggleCheckbox.style.marginRight = '8px';
  
  const toggleLabel = document.createElement('label');
  toggleLabel.htmlFor = 'asteroidToggle';
  toggleLabel.innerText = 'Show Asteroid Belt';
  
  toggleContainer.appendChild(toggleCheckbox);
  toggleContainer.appendChild(toggleLabel);
  controlsDiv.appendChild(toggleContainer);
  
  const countLabel = document.createElement('label');
  countLabel.innerText = `Asteroid Count: ${asteroidCount}`;
  countLabel.id = 'asteroidCountLabel';
  controlsDiv.appendChild(countLabel);
  
  const countSlider = document.createElement('input');
  countSlider.type = 'range';
  countSlider.id = 'asteroidCountSlider';
  countSlider.min = '10';
  countSlider.max = '200';
  countSlider.step = '10';
  countSlider.value = asteroidCount;
  controlsDiv.appendChild(countSlider);
  
  toggleCheckbox.addEventListener('change', (e) => {
    toggleAsteroidBelt(e.target.checked);
  });
  
  countSlider.addEventListener('input', (e) => {
    const count = parseInt(e.target.value);
    document.getElementById('asteroidCountLabel').innerText = `Asteroid Count: ${count}`;
  });
  
  countSlider.addEventListener('change', (e) => {
    updateAsteroidCount(parseInt(e.target.value));
  });
}

// === Asteroid Hover Detection ===
function checkAsteroidHover() {
  if (!asteroidBeltEnabled) return;
  
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(asteroids);
  
  asteroids.forEach(asteroid => {
    asteroid.userData.isHovered = false;
    asteroid.material.color.lerp(asteroid.userData.originalColor, 0.1);
  });
  
  if (intersects.length > 0) {
    const intersected = intersects[0].object;
    intersected.userData.isHovered = true;
    
    const hoverColor = new THREE.Color(0xffff00);
    intersected.material.color.lerp(hoverColor, 0.8);
    
    const direction = new THREE.Vector3()
      .subVectors(intersected.position, camera.position)
      .normalize();
    intersected.userData.hoverOffset.copy(direction).multiplyScalar(0.5);
  }
}

// === Initialize Asteroid Belt ===
createAsteroidBelt();
createAsteroidControls();

// === Animate ===
function animate() {
  requestAnimationFrame(animate);

  if (!isPaused) {
    planets.forEach((planet) => {
      planet.angle += planet.getSpeed();
      planet.mesh.position.x = planet.radius * Math.cos(planet.angle);
      planet.mesh.position.z = planet.radius * Math.sin(planet.angle);
    });
  }

  updateAsteroidBelt();
  checkAsteroidHover();

  controls.update();

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(planets.map(p => p.mesh));

  if (intersects.length > 0) {
    const intersected = intersects[0].object;
    const planet = planets.find(p => p.mesh === intersected);

    if (planet) {
      planetNameEl.textContent = planet.name;
      planetDetailsEl.innerHTML = `
        Radius: ${planet.radius} AU<br>
        Speed: ${planet.getSpeed().toFixed(3)}
      `;

      const vector = planet.mesh.position.clone().project(camera);
      const screenX = (vector.x + 1) / 2 * window.innerWidth;
      const screenY = (-vector.y + 1) / 2 * window.innerHeight;

      tooltip.style.left = `${screenX - 50}px`;
      tooltip.style.top = `${screenY - 70}px`;
      tooltip.classList.remove("hidden");
    }
  } else {
    tooltip.classList.add("hidden");
  }

  renderer.render(scene, camera);
}

// === Responsive ===
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// === Start Animation ===
animate();
