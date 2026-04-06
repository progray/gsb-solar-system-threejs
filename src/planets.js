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
// Global variable
let planets = [];

// Create planets function
function createPlanets() {
  const controlsDiv = document.getElementById('controls');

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
}