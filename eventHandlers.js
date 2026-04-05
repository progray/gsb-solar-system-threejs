let raycasterRef = null;
let mouseRef = null;
let tooltipRef = null;
let planetNameElRef = null;
let planetDetailsElRef = null;
let planetsRef = null;
let cameraRef = null;
let focusChangeCallback = null;

function initEventHandlers(config) {
  raycasterRef = config.raycaster;
  mouseRef = config.mouse;
  tooltipRef = config.tooltip;
  planetNameElRef = config.planetNameEl;
  planetDetailsElRef = config.planetDetailsEl;
  planetsRef = config.planets;
  cameraRef = config.camera;
  focusChangeCallback = config.focusChangeCallback;
  
  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('click', handleClick);
}

function handleMouseMove(event) {
  mouseRef.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouseRef.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function handleClick(event) {
  mouseRef.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouseRef.y = -(event.clientY / window.innerHeight) * 2 + 1;
  
  raycasterRef.setFromCamera(mouseRef, cameraRef);
  const intersects = raycasterRef.intersectObjects(planetsRef.map(p => p.mesh));
  
  if (intersects.length > 0) {
    const intersected = intersects[0].object;
    const planet = planetsRef.find(p => p.mesh === intersected);
    
    if (planet && focusChangeCallback) {
      focusChangeCallback(planet);
    }
  }
}

function updateTooltip() {
  raycasterRef.setFromCamera(mouseRef, cameraRef);
  const intersects = raycasterRef.intersectObjects(planetsRef.map(p => p.mesh));
  
  if (intersects.length > 0) {
    const intersected = intersects[0].object;
    const planet = planetsRef.find(p => p.mesh === intersected);
    
    if (planet) {
      planetNameElRef.textContent = planet.name;
      planetDetailsElRef.innerHTML = `
        Radius: ${planet.radius} AU<br>
        Speed: ${planet.getSpeed().toFixed(3)}
      `;
      
      const vector = planet.mesh.position.clone().project(cameraRef);
      const screenX = (vector.x + 1) / 2 * window.innerWidth;
      const screenY = (-vector.y + 1) / 2 * window.innerHeight;
      
      tooltipRef.style.left = `${screenX - 50}px`;
      tooltipRef.style.top = `${screenY - 70}px`;
      tooltipRef.classList.remove('hidden');
    }
  } else {
    tooltipRef.classList.add('hidden');
  }
}

function hideTooltip() {
  tooltipRef.classList.add('hidden');
}
