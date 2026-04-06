// === Main Entry Point ===

// Load modules sequentially
function loadScript(src, callback) {
  const script = document.createElement('script');
  script.src = src;
  script.onload = callback;
  document.head.appendChild(script);
}

// Initialize the application
function init() {
  // Initialize scene
  initScene();
  
  // Create planets
  createPlanets();
  
  // Initialize animation
  initAnimation();
}

// Load scripts and initialize
loadScript('src/scene.js', () => {
  loadScript('src/planets.js', () => {
    loadScript('src/animation.js', init);
  });
});