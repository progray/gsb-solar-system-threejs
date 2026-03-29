const solarSystem = new SolarSystem();
const hudUI = new HUDUI(solarSystem);

function init() {
  solarSystem.init();
  hudUI.init();
  animate();
}

function animate() {
  requestAnimationFrame(animate);
  solarSystem.update();
  hudUI.update();
  solarSystem.render();
}

window.addEventListener('DOMContentLoaded', init);
