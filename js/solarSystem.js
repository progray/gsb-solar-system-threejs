class SolarSystem {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.planets = [];
    this.sun = null;
    this.isPaused = false;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.selectedPlanet = null;
    this.hoveredPlanet = null;
    this.reticle = null;

    this.targetCameraPosition = new THREE.Vector3();
    this.targetLookAt = new THREE.Vector3();
    this.isAnimatingCamera = false;
    this.cameraLerpFactor = CONFIG.CAMERA.lerpFactor;

    this.onPlanetClick = null;
    this.onPlanetHover = null;

    this.sharedSphereGeometry = null;
    this.sharedSunGeometry = null;

    this.isAutoTourActive = false;
    this.autoTourIndex = 0;
    this.autoTourTimer = null;
  }

  init() {
    this.setupScene();
    this.setupCamera();
    this.setupRenderer();
    this.setupControls();
    this.setupLighting();
    this.createSharedGeometries();
    this.addStars();
    this.addSun();
    this.addPlanets();
    this.createReticle();
    this.setupEventListeners();
  }

  setupScene() {
    this.scene = new THREE.Scene();
  }

  setupCamera() {
    this.camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(
      CONFIG.CAMERA.defaultPosition.x,
      CONFIG.CAMERA.defaultPosition.y,
      CONFIG.CAMERA.defaultPosition.z
    );
    this.camera.lookAt(
      CONFIG.CAMERA.defaultLookAt.x,
      CONFIG.CAMERA.defaultLookAt.y,
      CONFIG.CAMERA.defaultLookAt.z
    );
    this.targetCameraPosition.copy(this.camera.position);
    this.targetLookAt.set(
      CONFIG.CAMERA.defaultLookAt.x,
      CONFIG.CAMERA.defaultLookAt.y,
      CONFIG.CAMERA.defaultLookAt.z
    );
  }

  setupRenderer() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(this.renderer.domElement);
  }

  setupControls() {
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
  }

  setupLighting() {
    const pointLight = new THREE.PointLight(0xffffff, CONFIG.LIGHTING.pointLightIntensity, CONFIG.LIGHTING.pointLightDistance);
    pointLight.position.set(0, 0, 0);
    pointLight.castShadow = true;
    this.scene.add(pointLight);

    const hemisphereLight = new THREE.HemisphereLight(
      CONFIG.LIGHTING.hemisphereSkyColor,
      CONFIG.LIGHTING.hemisphereGroundColor,
      CONFIG.LIGHTING.hemisphereLightIntensity
    );
    this.scene.add(hemisphereLight);
  }

  createSharedGeometries() {
    this.sharedSphereGeometry = new THREE.SphereGeometry(1, 32, 32);
    this.sharedSunGeometry = new THREE.SphereGeometry(CONFIG.SUN.size, 32, 32);
  }

  addStars() {
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 1000;
    const starPositions = [];

    for (let i = 0; i < starCount; i++) {
      const x = (Math.random() - 0.5) * 2000;
      const y = (Math.random() - 0.5) * 2000;
      const z = (Math.random() - 0.5) * 2000;
      starPositions.push(x, y, z);
    }

    starGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(starPositions, 3)
    );

    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1
    });

    const stars = new THREE.Points(starGeometry, starMaterial);
    this.scene.add(stars);
  }

  addSun() {
    const textureLoader = new THREE.TextureLoader();
    const sunTexture = textureLoader.load(`textures/${CONFIG.SUN.texture}`);
    const sunMaterial = new THREE.MeshBasicMaterial({ map: sunTexture });
    this.sun = new THREE.Mesh(this.sharedSunGeometry, sunMaterial);
    this.scene.add(this.sun);
  }

  addPlanets() {
    const textureLoader = new THREE.TextureLoader();

    CONFIG.PLANETS.forEach((data) => {
      const texture = textureLoader.load(`textures/${data.texture}`);
      const material = new THREE.MeshStandardMaterial({ map: texture });
      const mesh = new THREE.Mesh(this.sharedSphereGeometry, material);
      mesh.scale.set(data.size, data.size, data.size);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      this.planets.push({
        name: data.name,
        mesh: mesh,
        radius: data.radius,
        size: data.size,
        angle: Math.random() * Math.PI * 2,
        speed: data.speed,
        description: data.description,
        color: data.color
      });
    });
  }

  createReticle() {
    const reticleGroup = new THREE.Group();
    const size = CONFIG.RETICLE.size;
    const halfSize = size / 2;

    const corners = [
      { x: -halfSize, y: halfSize, z: halfSize },
      { x: halfSize, y: halfSize, z: halfSize },
      { x: halfSize, y: -halfSize, z: halfSize },
      { x: -halfSize, y: -halfSize, z: halfSize },
      { x: -halfSize, y: halfSize, z: -halfSize },
      { x: halfSize, y: halfSize, z: -halfSize },
      { x: halfSize, y: -halfSize, z: -halfSize },
      { x: -halfSize, y: -halfSize, z: -halfSize }
    ];

    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7]
    ];

    const edgeMaterial = new THREE.LineBasicMaterial({
      color: CONFIG.RETICLE.color,
      linewidth: CONFIG.RETICLE.lineWidth
    });

    edges.forEach(([start, end]) => {
      const points = [];
      points.push(new THREE.Vector3(corners[start].x, corners[start].y, corners[start].z));
      points.push(new THREE.Vector3(corners[end].x, corners[end].y, corners[end].z));
      const edgeGeometry = new THREE.BufferGeometry().setFromPoints(points);
      const edge = new THREE.Line(edgeGeometry, edgeMaterial);
      reticleGroup.add(edge);
    });

    this.reticle = reticleGroup;
    this.reticle.visible = false;
    this.scene.add(this.reticle);
  }

  setupEventListeners() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    window.addEventListener('mousemove', (event) => {
      this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
      this.handleHover();
    });

    window.addEventListener('click', (event) => {
      this.handleClick(event);
    });
  }

  handleHover() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.planets.map(p => p.mesh));

    if (intersects.length > 0) {
      const intersected = intersects[0].object;
      const planet = this.planets.find(p => p.mesh === intersected);

      if (planet && planet !== this.hoveredPlanet) {
        this.hoveredPlanet = planet;
        this.updateReticle(planet);
        if (this.onPlanetHover) {
          this.onPlanetHover(planet);
        }
      }
    } else {
      this.hoveredPlanet = null;
      this.reticle.visible = false;
      if (this.onPlanetHover) {
        this.onPlanetHover(null);
      }
    }
  }

  updateReticle(planet) {
    this.reticle.position.copy(planet.mesh.position);
    this.reticle.scale.set(planet.size * CONFIG.RETICLE.size, planet.size * CONFIG.RETICLE.size, planet.size * CONFIG.RETICLE.size);
    this.reticle.visible = true;
  }

  handleClick(event) {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.planets.map(p => p.mesh));

    if (intersects.length > 0) {
      const intersected = intersects[0].object;
      const planet = this.planets.find(p => p.mesh === intersected);

      if (planet) {
        this.focusOnPlanet(planet);
      }
    }
  }

  focusOnPlanet(planet) {
    this.stopAutoTour();
    this.selectedPlanet = planet;

    const planetPosition = planet.mesh.position.clone();
    const offset = new THREE.Vector3(0, planet.size * 3, planet.size * 5);
    this.targetCameraPosition.copy(planetPosition).add(offset);
    this.targetLookAt.copy(planetPosition);

    this.isAnimatingCamera = true;
    this.controls.enabled = false;

    if (this.onPlanetClick) {
      this.onPlanetClick(planet);
    }
  }

  resetView() {
    this.stopAutoTour();
    this.targetCameraPosition.set(
      CONFIG.CAMERA.defaultPosition.x,
      CONFIG.CAMERA.defaultPosition.y,
      CONFIG.CAMERA.defaultPosition.z
    );
    this.targetLookAt.set(
      CONFIG.CAMERA.defaultLookAt.x,
      CONFIG.CAMERA.defaultLookAt.y,
      CONFIG.CAMERA.defaultLookAt.z
    );
    this.isAnimatingCamera = true;
    this.controls.enabled = false;
    this.selectedPlanet = null;

    if (this.onPlanetClick) {
      this.onPlanetClick(null);
    }
  }

  togglePause() {
    this.isPaused = !this.isPaused;
    return this.isPaused;
  }

  startAutoTour() {
    if (this.isAutoTourActive) return;

    this.isAutoTourActive = true;
    this.autoTourIndex = 0;
    this.visitNextPlanet();
  }

  stopAutoTour() {
    if (!this.isAutoTourActive) return;

    this.isAutoTourActive = false;
    if (this.autoTourTimer) {
      clearTimeout(this.autoTourTimer);
      this.autoTourTimer = null;
    }
    this.controls.enabled = true;
    this.isAnimatingCamera = false;
  }

  visitNextPlanet() {
    if (!this.isAutoTourActive) return;

    const planet = this.planets[this.autoTourIndex];
    this.selectedPlanet = planet;

    const planetPosition = planet.mesh.position.clone();
    const offset = new THREE.Vector3(0, planet.size * 3, planet.size * 5);
    this.targetCameraPosition.copy(planetPosition).add(offset);
    this.targetLookAt.copy(planetPosition);

    this.isAnimatingCamera = true;
    this.controls.enabled = false;

    if (this.onPlanetClick) {
      this.onPlanetClick(planet);
    }

    this.autoTourTimer = setTimeout(() => {
      if (!this.isAutoTourActive) return;
      this.autoTourIndex = (this.autoTourIndex + 1) % this.planets.length;
      this.visitNextPlanet();
    }, CONFIG.CAMERA.autoTourPauseTime + CONFIG.CAMERA.autoTourTransitionTime);
  }

  update() {
    if (!this.isPaused) {
      this.planets.forEach((planet) => {
        planet.angle += planet.speed;
        planet.mesh.position.x = planet.radius * Math.cos(planet.angle);
        planet.mesh.position.z = planet.radius * Math.sin(planet.angle);

        if (this.selectedPlanet === planet && (this.isAnimatingCamera || this.isAutoTourActive)) {
          this.targetLookAt.copy(planet.mesh.position);
          const offset = new THREE.Vector3(0, planet.size * 3, planet.size * 5);
          this.targetCameraPosition.copy(planet.mesh.position).add(offset);
        }
      });
    }

    if (this.isAnimatingCamera || this.isAutoTourActive) {
      const lerpFactor = this.isAutoTourActive ? CONFIG.CAMERA.autoTourLerpFactor : this.cameraLerpFactor;
      this.camera.position.lerp(this.targetCameraPosition, lerpFactor);
      this.controls.target.lerp(this.targetLookAt, lerpFactor);

      const distance = this.camera.position.distanceTo(this.targetCameraPosition);
      if (distance < 0.1 && !this.isAutoTourActive) {
        this.isAnimatingCamera = false;
        this.controls.enabled = true;
      }
    }

    if (this.hoveredPlanet) {
      this.updateReticle(this.hoveredPlanet);
    }

    this.controls.update();
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  getSelectedPlanet() {
    return this.selectedPlanet;
  }

  getHoveredPlanet() {
    return this.hoveredPlanet;
  }

  toggleAutoTour() {
    if (this.isAutoTourActive) {
      this.stopAutoTour();
    } else {
      this.startAutoTour();
    }
    return this.isAutoTourActive;
  }
}
