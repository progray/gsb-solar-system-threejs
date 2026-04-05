// === Camera Controls Module ===
import { showInfoPanel, hideInfoPanel } from './info-panel.js';

let camera, controls;
let isFocusing = false;
let focusTarget = null;
let defaultCameraPosition = new THREE.Vector3(50, 30, 100);
let defaultCameraTarget = new THREE.Vector3(0, 0, 0);

// Initialize camera controls
export function initCameraControls(cam, ctrl) {
  camera = cam;
  controls = ctrl;
}

// Smoothly focus on a planet
export function focusOnPlanet(planet) {
  if (!planet || isFocusing) return;
  
  isFocusing = true;
  focusTarget = planet;
  
  // Show info panel immediately
  showInfoPanel(planet);
  
  const targetPosition = new THREE.Vector3(
    planet.mesh.position.x * 2,
    planet.mesh.position.y * 2,
    planet.mesh.position.z * 2
  );
  
  const targetLookAt = planet.mesh.position.clone();
  
  // Animate camera to target position
  const duration = 1500; // ms
  const startTime = Date.now();
  const startPosition = camera.position.clone();
  const startLookAt = controls.target.clone();
  
  function animateCamera() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease in-out animation
    const easeProgress = progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;
    
    camera.position.lerpVectors(startPosition, targetPosition, easeProgress);
    controls.target.lerpVectors(startLookAt, targetLookAt, easeProgress);
    
    if (progress < 1) {
      requestAnimationFrame(animateCamera);
    } else {
      isFocusing = false;
    }
  }
  
  animateCamera();
}

// Return to overview view
export function returnToOverview() {
  if (isFocusing) return;
  
  isFocusing = true;
  focusTarget = null;
  
  // Hide info panel immediately
  hideInfoPanel();
  
  const duration = 1500; // ms
  const startTime = Date.now();
  const startPosition = camera.position.clone();
  const startLookAt = controls.target.clone();
  
  function animateCamera() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease in-out animation
    const easeProgress = progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;
    
    camera.position.lerpVectors(startPosition, defaultCameraPosition, easeProgress);
    controls.target.lerpVectors(startLookAt, defaultCameraTarget, easeProgress);
    
    if (progress < 1) {
      requestAnimationFrame(animateCamera);
    } else {
      isFocusing = false;
    }
  }
  
  animateCamera();
}

// Get current focus target
export function getFocusTarget() {
  return focusTarget;
}

// Check if camera is currently focusing
export function getIsFocusing() {
  return isFocusing;
}