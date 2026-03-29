/**
 * 太阳系 3D 可视化系统 - 重构版
 * 按职责拆分，实现 UI 交互与 3D 逻辑解耦
 */

// ==================== 3D 引擎核心模块 ====================
const SolarSystemEngine = (function() {
  let scene, camera, renderer, controls;
  let isPaused = false;

  function init() {
    // 场景设置
    scene = new THREE.Scene();
    
    // 相机设置
    camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(50, 30, 100);
    camera.lookAt(0, 0, 0);

    // 渲染器设置
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    // 轨道控制器
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // 光照
    const light = new THREE.PointLight(0xffffff, 2, 300);
    light.position.set(0, 0, 0);
    scene.add(light);

    // 添加星空背景
    addStars();

    // 响应式处理
    window.addEventListener('resize', handleResize);
  }

  function addStars() {
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 1000;
    const starPositions = [];

    for (let i = 0; i < starCount; i++) {
      const x = (Math.random() - 0.5) * 2000;
      const y = (Math.random() - 0.5) * 2000;
      const z = (Math.random() - 0.5) * 2000;
      starPositions.push(x, y, z);
    }

    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 1 });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
  }

  function handleResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function getScene() { return scene; }
  function getCamera() { return camera; }
  function getRenderer() { return renderer; }
  function getControls() { return controls; }

  function togglePause() {
    isPaused = !isPaused;
    return isPaused;
  }

  function isAnimationPaused() {
    return isPaused;
  }

  function render() {
    renderer.render(scene, camera);
  }

  return {
    init,
    getScene,
    getCamera,
    getRenderer,
    getControls,
    togglePause,
    isAnimationPaused,
    render
  };
})();

// ==================== 行星数据模块 ====================
const PlanetData = [
  { name: "Mercury",  texture: "mercury.jpg",  size: 0.5, radius: 8,  speed: 0.02,  distance: 57.9 },
  { name: "Venus",    texture: "venus.jpg",    size: 0.9, radius: 11, speed: 0.015, distance: 108.2 },
  { name: "Earth",    texture: "earth.jpg",    size: 1.0, radius: 15, speed: 0.012, distance: 149.6 },
  { name: "Mars",     texture: "mars.jpg",     size: 0.8, radius: 18, speed: 0.010, distance: 227.9 },
  { name: "Jupiter",  texture: "jupiter.jpg",  size: 2.5, radius: 25, speed: 0.007, distance: 778.5 },
  { name: "Saturn",   texture: "saturn.jpg",   size: 2.0, radius: 32, speed: 0.005, distance: 1434 },
  { name: "Uranus",   texture: "uranus.jpg",   size: 1.5, radius: 38, speed: 0.004, distance: 2871 },
  { name: "Neptune",  texture: "neptune.jpg",  size: 1.5, radius: 44, speed: 0.003, distance: 4495 }
];

// ==================== 行星管理器 ====================
const PlanetManager = (function() {
  const planets = [];
  const textureLoader = new THREE.TextureLoader();

  function createSun() {
    const sunTexture = textureLoader.load("textures/sun.jpg");
    const sunGeometry = new THREE.SphereGeometry(5, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ map: sunTexture });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    SolarSystemEngine.getScene().add(sun);
    return sun;
  }

  function createPlanets() {
    PlanetData.forEach((data) => {
      const geometry = new THREE.SphereGeometry(data.size, 32, 32);
      const texture = textureLoader.load(`textures/${data.texture}`);
      const material = new THREE.MeshStandardMaterial({ map: texture });
      const mesh = new THREE.Mesh(geometry, material);
      
      SolarSystemEngine.getScene().add(mesh);

      planets.push({
        name: data.name,
        mesh: mesh,
        radius: data.radius,
        angle: Math.random() * Math.PI * 2,
        speed: data.speed,
        size: data.size,
        distance: data.distance,
        texture: data.texture
      });
    });
  }

  function getPlanets() {
    return planets;
  }

  function getPlanetByName(name) {
    return planets.find(p => p.name === name);
  }

  function getPlanetByMesh(mesh) {
    return planets.find(p => p.mesh === mesh);
  }

  function updatePlanets() {
    if (SolarSystemEngine.isAnimationPaused()) return;
    
    planets.forEach((planet) => {
      planet.angle += planet.speed;
      planet.mesh.position.x = planet.radius * Math.cos(planet.angle);
      planet.mesh.position.z = planet.radius * Math.sin(planet.angle);
    });
  }

  return {
    createSun,
    createPlanets,
    getPlanets,
    getPlanetByName,
    getPlanetByMesh,
    updatePlanets
  };
})();

// ==================== 镜头动画控制器 ====================
const CameraController = (function() {
  let targetPosition = null;
  let targetLookAt = null;
  let isAnimating = false;
  const animationSpeed = 0.03; // Lerp 动画速度

  function focusOnPlanet(planet) {
    const planetPos = planet.mesh.position;
    const camera = SolarSystemEngine.getCamera();
    
    // 计算目标位置（在行星前方适当距离）
    const direction = new THREE.Vector3().subVectors(planetPos, new THREE.Vector3(0, 0, 0)).normalize();
    const distance = planet.radius * 2 + 10;
    
    targetPosition = new THREE.Vector3(
      planetPos.x + direction.x * distance,
      planetPos.y + distance * 0.5,
      planetPos.z + direction.z * distance
    );
    
    targetLookAt = planetPos.clone();
    isAnimating = true;
    
    // 暂时禁用轨道控制器的自动旋转
    SolarSystemEngine.getControls().autoRotate = false;
  }

  function resetToDefault() {
    targetPosition = new THREE.Vector3(50, 30, 100);
    targetLookAt = new THREE.Vector3(0, 0, 0);
    isAnimating = true;
  }

  function updateCamera() {
    if (!isAnimating) return;
    
    const camera = SolarSystemEngine.getCamera();
    const controls = SolarSystemEngine.getControls();
    
    // 平滑 Lerp 移动相机位置
    camera.position.lerp(targetPosition, animationSpeed);
    
    // 平滑 Lerp 调整相机朝向
    const currentTarget = new THREE.Vector3();
    controls.target.lerp(targetLookAt, animationSpeed);
    
    // 检查是否接近目标
    const positionDiff = camera.position.distanceTo(targetPosition);
    const targetDiff = controls.target.distanceTo(targetLookAt);
    
    if (positionDiff < 0.1 && targetDiff < 0.1) {
      isAnimating = false;
    }
    
    controls.update();
  }

  function isCameraAnimating() {
    return isAnimating;
  }

  return {
    focusOnPlanet,
    resetToDefault,
    updateCamera,
    isCameraAnimating
  };
})();

// ==================== HUD 面板管理器 ====================
const HUDManager = (function() {
  let hudPanel, planetList, planetInfo;
  let activePlanet = null;

  function init() {
    hudPanel = document.getElementById('hud-panel');
    planetList = document.querySelector('.planet-list');
    planetInfo = document.getElementById('planet-info');

    createPlanetButtons();
    setupEventListeners();
  }

  function createPlanetButtons() {
    const planets = PlanetManager.getPlanets();
    
    planets.forEach((planet) => {
      const button = document.createElement('button');
      button.className = 'planet-btn';
      button.dataset.planetName = planet.name;
      
      button.innerHTML = `
        <span class="planet-icon">${planet.name.charAt(0)}</span>
        <span class="planet-name">${planet.name}</span>
      `;
      
      button.addEventListener('click', () => {
        selectPlanet(planet.name);
      });
      
      planetList.appendChild(button);
    });
  }

  function setupEventListeners() {
    // 暂停按钮
    const pauseBtn = document.getElementById('pauseBtn');
    pauseBtn.addEventListener('click', () => {
      const isPaused = SolarSystemEngine.togglePause();
      const btnIcon = pauseBtn.querySelector('.btn-icon');
      const btnText = pauseBtn.querySelector('.btn-text');
      
      if (isPaused) {
        btnIcon.textContent = '▶';
        btnText.textContent = 'RESUME';
      } else {
        btnIcon.textContent = '⏸';
        btnText.textContent = 'PAUSE';
      }
    });

    // 点击场景空白处取消选中
    document.addEventListener('click', (e) => {
      if (e.target.closest('#hud-panel')) return;
      if (e.target.tagName === 'CANVAS') {
        deselectPlanet();
      }
    });
  }

  function selectPlanet(planetName) {
    const planet = PlanetManager.getPlanetByName(planetName);
    if (!planet) return;

    // 更新按钮状态
    const buttons = document.querySelectorAll('.planet-btn');
    buttons.forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.planetName === planetName) {
        btn.classList.add('active');
      }
    });

    // 聚焦到行星
    CameraController.focusOnPlanet(planet);
    
    // 显示行星信息
    showPlanetInfo(planet);
    
    activePlanet = planet;
  }

  function deselectPlanet() {
    // 移除按钮激活状态
    const buttons = document.querySelectorAll('.planet-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    // 隐藏信息面板
    hidePlanetInfo();
    
    // 重置相机
    CameraController.resetToDefault();
    
    activePlanet = null;
  }

  function showPlanetInfo(planet) {
    const infoPanel = document.getElementById('planet-info');
    const infoPlanetName = document.getElementById('info-planet-name');
    const infoRadius = document.getElementById('info-radius');
    const infoSpeed = document.getElementById('info-speed');
    const infoSize = document.getElementById('info-size');
    const infoDistance = document.getElementById('info-distance');
    const infoPlanetIcon = document.getElementById('info-planet-icon');

    infoPlanetName.textContent = planet.name;
    infoRadius.textContent = `${planet.radius} AU`;
    infoSpeed.textContent = planet.speed.toFixed(3);
    infoSize.textContent = planet.size.toFixed(1);
    infoDistance.textContent = `${planet.distance} million km`;
    infoPlanetIcon.textContent = planet.name.charAt(0);

    infoPanel.classList.remove('hidden');
  }

  function hidePlanetInfo() {
    const infoPanel = document.getElementById('planet-info');
    infoPanel.classList.add('hidden');
  }

  function getActivePlanet() {
    return activePlanet;
  }

  return {
    init,
    selectPlanet,
    deselectPlanet,
    showPlanetInfo,
    hidePlanetInfo,
    getActivePlanet
  };
})();

// ==================== 交互管理器（行星点击检测） ====================
const InteractionManager = (function() {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  function init() {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('click', handleClick);
  }

  function handleMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  function handleClick(event) {
    // 只处理画布上的点击
    if (event.target.tagName !== 'CANVAS') return;

    const camera = SolarSystemEngine.getCamera();
    const scene = SolarSystemEngine.getScene();
    const planets = PlanetManager.getPlanets();

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(planets.map(p => p.mesh));

    if (intersects.length > 0) {
      const intersectedMesh = intersects[0].object;
      const planet = PlanetManager.getPlanetByMesh(intersectedMesh);
      
      if (planet) {
        HUDManager.selectPlanet(planet.name);
      }
    }
  }

  return {
    init
  };
})();

// ==================== 动画循环 ====================
function animate() {
  requestAnimationFrame(animate);

  // 更新行星位置
  PlanetManager.updatePlanets();

  // 更新相机动画
  CameraController.updateCamera();

  // 更新轨道控制器
  SolarSystemEngine.getControls().update();

  // 渲染场景
  SolarSystemEngine.render();
}

// ==================== 初始化系统 ====================
function initSolarSystem() {
  // 初始化 3D 引擎
  SolarSystemEngine.init();

  // 创建太阳和行星
  PlanetManager.createSun();
  PlanetManager.createPlanets();

  // 初始化 HUD 面板
  HUDManager.init();

  // 初始化交互系统
  InteractionManager.init();

  // 开始动画循环
  animate();
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', initSolarSystem);
