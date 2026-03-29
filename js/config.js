const CONFIG = {
  PLANETS: [
    {
      name: "Mercury",
      texture: "mercury.jpg",
      size: 0.5,
      radius: 8,
      speed: 0.02,
      description: "Smallest planet",
      color: 0xb5b5b5
    },
    {
      name: "Venus",
      texture: "venus.jpg",
      size: 0.9,
      radius: 11,
      speed: 0.015,
      description: "Evening star",
      color: 0xe6c87a
    },
    {
      name: "Earth",
      texture: "earth.jpg",
      size: 1.0,
      radius: 15,
      speed: 0.012,
      description: "Our home",
      color: 0x6b93d6
    },
    {
      name: "Mars",
      texture: "mars.jpg",
      size: 0.8,
      radius: 18,
      speed: 0.010,
      description: "Red planet",
      color: 0xc1440e
    },
    {
      name: "Jupiter",
      texture: "jupiter.jpg",
      size: 2.5,
      radius: 25,
      speed: 0.007,
      description: "Gas giant",
      color: 0xd8ca9d
    },
    {
      name: "Saturn",
      texture: "saturn.jpg",
      size: 2.0,
      radius: 32,
      speed: 0.005,
      description: "Ringed planet",
      color: 0xead6b8
    },
    {
      name: "Uranus",
      texture: "uranus.jpg",
      size: 1.5,
      radius: 38,
      speed: 0.004,
      description: "Ice giant",
      color: 0xd1e7e7
    },
    {
      name: "Neptune",
      texture: "neptune.jpg",
      size: 1.5,
      radius: 44,
      speed: 0.003,
      description: "Windiest planet",
      color: 0x5b5ddf
    }
  ],

  SUN: {
    size: 5,
    texture: "sun.jpg",
    color: 0xffff00
  },

  CAMERA: {
    defaultPosition: { x: 50, y: 30, z: 100 },
    defaultLookAt: { x: 0, y: 0, z: 0 },
    lerpFactor: 0.05,
    autoTourLerpFactor: 0.02,
    autoTourPauseTime: 3000,
    autoTourTransitionTime: 2000
  },

  LIGHTING: {
    pointLightIntensity: 2,
    pointLightDistance: 300,
    hemisphereLightIntensity: 0.3,
    hemisphereSkyColor: 0x87ceeb,
    hemisphereGroundColor: 0x362d1f
  },

  RETICLE: {
    segments: 4,
    color: 0x00ff88,
    lineWidth: 2,
    size: 1.2
  },

  ANIMATION: {
    numberJumpInterval: 100,
    numberJumpVariance: 0.05
  }
};
