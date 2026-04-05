const infoPanel = document.getElementById('infoPanel');
const infoPanelName = document.getElementById('infoPanelName');
const infoPanelRadius = document.getElementById('infoPanelRadius');
const infoPanelSpeed = document.getElementById('infoPanelSpeed');
const resetViewBtn = document.getElementById('resetViewBtn');

function showPlanetInfo(planet) {
  if (!planet) return;
  
  infoPanelName.textContent = planet.name;
  infoPanelRadius.textContent = `${planet.radius} AU`;
  infoPanelSpeed.textContent = `${planet.getSpeed().toFixed(3)}`;
  
  infoPanel.classList.remove('hidden');
  resetViewBtn.classList.remove('hidden');
}

function hidePlanetInfo() {
  infoPanel.classList.add('hidden');
  resetViewBtn.classList.add('hidden');
}

function initInfoPanel(resetCallback) {
  resetViewBtn.addEventListener('click', resetCallback);
}
