// === Event Handlers Module ===
import { focusOnPlanet, returnToOverview } from './camera-controls.js';

let raycaster, mouse, camera, planets = [];

// Initialize event handlers
export function initEventHandlers(rc, m, cam, planetList) {
  raycaster = rc;
  mouse = m;
  camera = cam;
  planets = planetList;
  
  // Add click event listener
  window.addEventListener('click', handleClick);
  
  // Add return to overview event listener
  window.addEventListener('returnToOverview', handleReturnToOverview);
}

// Handle mouse click events
function handleClick(event) {
  // Calculate mouse position in normalized device coordinates
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  
  // Update the ray with the camera and mouse position
  raycaster.setFromCamera(mouse, camera);
  
  // Calculate objects intersecting the ray
  const intersects = raycaster.intersectObjects(planets.map(p => p.mesh));
  
  if (intersects.length > 0) {
    const intersected = intersects[0].object;
    const planet = planets.find(p => p.mesh === intersected);
    
    if (planet) {
      // Focus on the clicked planet
      focusOnPlanet(planet);
    }
  }
}

// Handle return to overview event
function handleReturnToOverview() {
  // Return to overview view
  returnToOverview();
}

// Update planet list (in case planets are added/removed)
export function updatePlanets(planetList) {
  planets = planetList;
}