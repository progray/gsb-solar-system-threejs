let isAnimatingCamera = false;
let focusTarget = null;
let defaultCameraPosition = { x: 50, y: 30, z: 100 };
let defaultCameraLookAt = { x: 0, y: 0, z: 0 };
let defaultControlsTarget = { x: 0, y: 0, z: 0 };

function saveDefaultCameraState(cam, ctrl) {
  defaultCameraPosition = { x: cam.position.x, y: cam.position.y, z: cam.position.z };
  defaultCameraLookAt = { x: 0, y: 0, z: 0 };
  defaultControlsTarget = { x: ctrl.target.x, y: ctrl.target.y, z: ctrl.target.z };
}

function focusOnPlanet(planet, cam, ctrl, updateInfoCallback) {
  if (isAnimatingCamera) return;
  
  focusTarget = planet;
  isAnimatingCamera = true;
  ctrl.enabled = false;
  
  const targetPosition = {
    x: planet.mesh.position.x + 10,
    y: planet.mesh.position.y + 5,
    z: planet.mesh.position.z + 10
  };
  
  animateCamera(cam, ctrl, targetPosition, planet.mesh.position, () => {
    isAnimatingCamera = false;
    ctrl.enabled = true;
    if (updateInfoCallback) {
      updateInfoCallback(planet);
    }
  });
}

function resetCamera(cam, ctrl, clearInfoCallback) {
  if (isAnimatingCamera) return;
  
  focusTarget = null;
  isAnimatingCamera = true;
  ctrl.enabled = false;
  
  animateCamera(cam, ctrl, defaultCameraPosition, defaultCameraLookAt, () => {
    isAnimatingCamera = false;
    ctrl.enabled = true;
    if (clearInfoCallback) {
      clearInfoCallback();
    }
  });
}

function animateCamera(cam, ctrl, targetPos, targetLookAt, onComplete) {
  const startPos = {
    x: cam.position.x,
    y: cam.position.y,
    z: cam.position.z
  };
  
  const startLookAt = {
    x: ctrl.target.x,
    y: ctrl.target.y,
    z: ctrl.target.z
  };
  
  const duration = 1000;
  const startTime = Date.now();
  
  function update() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeInOutCubic(progress);
    
    cam.position.x = startPos.x + (targetPos.x - startPos.x) * eased;
    cam.position.y = startPos.y + (targetPos.y - startPos.y) * eased;
    cam.position.z = startPos.z + (targetPos.z - startPos.z) * eased;
    
    ctrl.target.x = startLookAt.x + (targetLookAt.x - startLookAt.x) * eased;
    ctrl.target.y = startLookAt.y + (targetLookAt.y - startLookAt.y) * eased;
    ctrl.target.z = startLookAt.z + (targetLookAt.z - startLookAt.z) * eased;
    
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      if (onComplete) onComplete();
    }
  }
  
  update();
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function getFocusTarget() {
  return focusTarget;
}
