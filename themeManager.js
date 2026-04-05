let isDarkMode = true;
let themeToggleCallback = null;

const elementsToTheme = {
  controls: document.getElementById('controls'),
  tooltip: document.getElementById('tooltip'),
  infoPanel: document.getElementById('infoPanel'),
  resetViewBtn: document.getElementById('resetViewBtn')
};

function initThemeManager(callback) {
  themeToggleCallback = callback;
  applyTheme();
}

function toggleTheme() {
  isDarkMode = !isDarkMode;
  applyTheme();
  if (themeToggleCallback) {
    themeToggleCallback(isDarkMode);
  }
}

function applyTheme() {
  if (!elementsToTheme) return;
  
  const { controls, tooltip, infoPanel, resetViewBtn } = elementsToTheme;
  
  tooltip.classList.toggle('dark', isDarkMode);
  tooltip.classList.toggle('light', !isDarkMode);
  
  infoPanel.classList.toggle('dark', isDarkMode);
  infoPanel.classList.toggle('light', !isDarkMode);
  
  resetViewBtn.classList.toggle('dark', isDarkMode);
  resetViewBtn.classList.toggle('light', !isDarkMode);
  
  if (isDarkMode) {
    controls.classList.remove('light');
    controls.classList.add('dark');
    document.body.style.backgroundColor = '#000';
  } else {
    controls.classList.remove('dark');
    controls.classList.add('light');
    document.body.style.backgroundColor = '#fff';
  }
}

function isDarkModeActive() {
  return isDarkMode;
}
