class HUDUI {
  constructor(solarSystem) {
    this.solarSystem = solarSystem;
    this.toggleBtn = document.getElementById('toggleBtn');
    this.resetBtn = document.getElementById('resetBtn');
    this.autoTourBtn = document.getElementById('autoTourBtn');
    this.statusDot = document.querySelector('.status-dot');
    this.statusText = document.querySelector('.status-text');
    this.planetInfo = document.querySelector('.planet-info');
    this.planetNameEl = document.getElementById('planetName');
    this.orbitRadiusEl = document.getElementById('orbitRadius');
    this.orbitSpeedEl = document.getElementById('orbitSpeed');
    this.positionEl = document.getElementById('position');
    this.statusEl = document.getElementById('status');
    this.btnIcon = this.toggleBtn.querySelector('.btn-icon');
    this.btnText = this.toggleBtn.querySelector('.btn-text');
    this.autoTourBtnIcon = this.autoTourBtn ? this.autoTourBtn.querySelector('.btn-icon') : null;
    this.autoTourBtnText = this.autoTourBtn ? this.autoTourBtn.querySelector('.btn-text') : null;
    
    this.currentDisplayValues = {
      x: 0,
      y: 0,
      z: 0
    };
    this.targetValues = {
      x: 0,
      y: 0,
      z: 0
    };
    this.lastUpdateTime = 0;
    this.numberJumpInterval = CONFIG.ANIMATION.numberJumpInterval;
  }

  init() {
    this.setupEventListeners();
    this.setupPlanetCallback();
  }

  setupEventListeners() {
    this.toggleBtn.addEventListener('click', () => {
      const isPaused = this.solarSystem.togglePause();
      this.updatePauseButton(isPaused);
      this.updateStatus(isPaused ? 'PAUSED' : 'ACTIVE');
    });

    this.resetBtn.addEventListener('click', () => {
      this.solarSystem.resetView();
    });

    if (this.autoTourBtn) {
      this.autoTourBtn.addEventListener('click', () => {
        const isAutoTourActive = this.solarSystem.toggleAutoTour();
        this.updateAutoTourButton(isAutoTourActive);
      });
    }
  }
  
  updateAutoTourButton(isActive) {
    if (!this.autoTourBtn || !this.autoTourBtnIcon || !this.autoTourBtnText) return;
    
    if (isActive) {
      this.autoTourBtn.classList.add('active');
      this.autoTourBtnIcon.textContent = '⏹';
      this.autoTourBtnText.textContent = 'STOP';
    } else {
      this.autoTourBtn.classList.remove('active');
      this.autoTourBtnIcon.textContent = '🚀';
      this.autoTourBtnText.textContent = 'AUTO-TOUR';
    }
  }

  setupPlanetCallback() {
    this.solarSystem.onPlanetClick = (planet) => {
      if (planet) {
        this.showPlanetInfo(planet);
      } else {
        this.hidePlanetInfo();
      }
    };
  }

  updatePauseButton(isPaused) {
    if (isPaused) {
      this.btnIcon.textContent = '▶';
      this.btnText.textContent = 'RESUME';
    } else {
      this.btnIcon.textContent = '⏸';
      this.btnText.textContent = 'PAUSE';
    }
  }

  updateStatus(status) {
    this.statusText.textContent = status;
    if (status === 'ACTIVE') {
      this.statusDot.style.background = '#00ff88';
      this.statusDot.style.boxShadow = '0 0 10px rgba(0, 255, 136, 0.8)';
      this.statusText.style.color = '#00ff88';
    } else {
      this.statusDot.style.background = '#ff6b6b';
      this.statusDot.style.boxShadow = '0 0 10px rgba(255, 107, 107, 0.8)';
      this.statusText.style.color = '#ff6b6b';
    }
  }

  showPlanetInfo(planet) {
    this.planetNameEl.textContent = planet.name.toUpperCase();
    this.orbitRadiusEl.textContent = `${planet.radius} AU`;
    this.orbitSpeedEl.textContent = `${planet.speed.toFixed(4)} rad/frame`;
    
    this.currentDisplayValues.x = planet.mesh.position.x;
    this.currentDisplayValues.y = planet.mesh.position.y;
    this.currentDisplayValues.z = planet.mesh.position.z;
    this.targetValues.x = planet.mesh.position.x;
    this.targetValues.y = planet.mesh.position.y;
    this.targetValues.z = planet.mesh.position.z;
    
    this.positionEl.textContent = `(${this.currentDisplayValues.x.toFixed(2)}, ${this.currentDisplayValues.y.toFixed(2)}, ${this.currentDisplayValues.z.toFixed(2)})`;
    this.statusEl.textContent = 'TRACKING';
    this.statusEl.style.color = '#00ff88';
    
    this.planetInfo.classList.remove('hidden');
  }

  hidePlanetInfo() {
    this.planetInfo.classList.add('hidden');
  }

  update() {
    const planet = this.solarSystem.getSelectedPlanet();
    if (planet) {
      this.targetValues.x = planet.mesh.position.x;
      this.targetValues.y = planet.mesh.position.y;
      this.targetValues.z = planet.mesh.position.z;
      
      const currentTime = Date.now();
      if (currentTime - this.lastUpdateTime > this.numberJumpInterval) {
        this.animateNumberJump();
        this.lastUpdateTime = currentTime;
      }
      
      this.positionEl.textContent = `(${this.currentDisplayValues.x.toFixed(2)}, ${this.currentDisplayValues.y.toFixed(2)}, ${this.currentDisplayValues.z.toFixed(2)})`;
    }
  }
  
  animateNumberJump() {
    const variance = CONFIG.ANIMATION.numberJumpVariance;
    
    ['x', 'y', 'z'].forEach(axis => {
      const diff = this.targetValues[axis] - this.currentDisplayValues[axis];
      const jumpAmount = diff * (1 - Math.random() * variance);
      this.currentDisplayValues[axis] += jumpAmount;
    });
  }
}
