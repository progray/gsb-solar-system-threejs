// === Clock Setup ===
const clock = new THREE.Clock();
let lastElapsedTime = 0;

// === Pause Button ===
let isPaused = false;

// === Theme Toggle ===
let isDarkMode = false;

// === Mouse and Tooltip ===
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let tooltip, planetNameEl, planetDetailsEl;

function initAnimation() {
  // === Pause Button ===
  const toggleBtn = document.getElementById('toggleBtn');
  toggleBtn.addEventListener('click', () => {
    isPaused = !isPaused;
    toggleBtn.textContent = isPaused ? "Resume" : "Pause";
    if (!isPaused) {
      // Reset clock when resuming to avoid time jump
      clock.start();
      lastElapsedTime = clock.getElapsedTime();
    }
  });

  // === Mouse and Tooltip Setup ===
  tooltip = document.getElementById("tooltip");
  planetNameEl = document.getElementById("planetName");
  planetDetailsEl = document.getElementById("planetDetails");

  // === Theme Toggle ===
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const controlsContainer = document.getElementById('controls');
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

  window.addEventListener("mousemove", (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  });

  // === Animate ===
  function animate() {
    requestAnimationFrame(animate);

    if (!isPaused) {
      const currentTime = clock.getElapsedTime();
      const deltaTime = currentTime - lastElapsedTime;
      lastElapsedTime = currentTime;

      planets.forEach((planet) => {
        planet.angle += planet.getSpeed() * deltaTime * 60; // Multiply by 60 to maintain similar speed to original
        planet.mesh.position.x = planet.radius * Math.cos(planet.angle);
        planet.mesh.position.z = planet.radius * Math.sin(planet.angle);
      });
    }

    controls.update();

    // Raycasting for tooltip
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
}