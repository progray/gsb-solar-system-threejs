// === Info Panel Module ===
let infoPanel, backButton;

// Initialize info panel
export function initInfoPanel() {
  infoPanel = document.getElementById('info-panel');
  backButton = document.getElementById('back-to-overview');
  
  if (backButton) {
    backButton.addEventListener('click', () => {
      // Trigger return to overview
      window.dispatchEvent(new CustomEvent('returnToOverview'));
    });
  }
}

// Show info panel with planet details
export function showInfoPanel(planet) {
  if (!infoPanel || !planet) return;
  
  const planetNameEl = infoPanel.querySelector('#planet-name');
  const planetRadiusEl = infoPanel.querySelector('#planet-radius');
  const planetSpeedEl = infoPanel.querySelector('#planet-speed');
  const backButton = document.getElementById('back-to-overview');
  
  if (planetNameEl) planetNameEl.textContent = planet.name;
  if (planetRadiusEl) planetRadiusEl.textContent = `轨道半径: ${planet.radius} AU`;
  if (planetSpeedEl) planetSpeedEl.textContent = `运行速度: ${planet.getSpeed().toFixed(3)}`;
  
  infoPanel.classList.remove('hidden');
  if (backButton) backButton.classList.remove('hidden');
}

// Hide info panel
export function hideInfoPanel() {
  if (!infoPanel) return;
  infoPanel.classList.add('hidden');
  
  const backButton = document.getElementById('back-to-overview');
  if (backButton) backButton.classList.add('hidden');
}

// Update info panel with current planet speed
export function updateInfoPanel(planet) {
  if (!infoPanel || !planet) return;
  
  const planetSpeedEl = infoPanel.querySelector('#planet-speed');
  if (planetSpeedEl) {
    planetSpeedEl.textContent = `运行速度: ${planet.getSpeed().toFixed(3)}`;
  }
}