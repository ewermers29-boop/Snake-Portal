const canvas = document.querySelector('#portal-canvas');
const distanceSlider = document.querySelector('#distance-slider');
const distanceValue = document.querySelector('#distance-value');
const stateName = document.querySelector('#state-name');
const introCopy = document.querySelector('.intro-copy');

const threeUrl = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

try {
  const THREE = await import(threeUrl);
  startExperience(THREE);
} catch (error) {
  console.error('Snake-Portal could not start its 3D scene.', error);
  stateName.textContent = 'SCENE UNAVAILABLE';
  introCopy.textContent = 'The 3D scene could not load. Check your connection and WebGL support.';
}

function startExperience(THREE) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#080c12');
  scene.fog = new THREE.Fog('#080c12', 11, 25);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.set(0, 0.2, 9.5);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  scene.add(new THREE.HemisphereLight('#a9c5d4', '#11151b', 1.15));

  const keyLight = new THREE.PointLight('#55d9e8', 26, 10, 2);
  keyLight.position.set(2.7, 2.3, 3.5);
  scene.add(keyLight);

  const warmLight = new THREE.PointLight('#df9b58', 14, 8, 2);
  warmLight.position.set(-2.8, 0.7, 2);
  scene.add(warmLight);

  const portalLight = new THREE.PointLight('#39c9ed', 3, 5, 2);
  portalLight.position.set(0.7, 0.1, 0.8);
  scene.add(portalLight);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({
      color: '#10151b',
      roughness: 0.82,
      metalness: 0.12
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.35;
  scene.add(floor);

  const grid = new THREE.GridHelper(40, 40, '#34515a', '#26353d');
  grid.position.y = -2.33;
  for (const material of Array.isArray(grid.material) ? grid.material : [grid.material]) {
    material.transparent = true;
    material.opacity = 0.2;
    material.depthWrite = false;
  }
  scene.add(grid);

  const portal = new THREE.Group();
  scene.add(portal);

  const portalField = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 2.5),
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uEnergy: { value: 0.18 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uEnergy;
        varying vec2 vUv;

        void main() {
          vec2 centered = vUv * 2.0 - 1.0;
          float radius = length(centered);
          if (radius > 1.0) discard;

          float angle = atan(centered.y, centered.x);
          float spiral = sin(radius * 29.0 - angle * 5.0 - uTime * (0.35 + uEnergy * 1.6));
          float current = smoothstep(-0.55, 0.85, spiral);
          float bands = 0.5 + 0.5 * sin(radius * 48.0 - angle * 3.0 - uTime * 0.9);
          vec3 deep = vec3(0.025, 0.09, 0.15);
          vec3 blue = vec3(0.08, 0.42, 0.62);
          vec3 violet = vec3(0.29, 0.22, 0.58);
          vec3 color = mix(deep, blue, current);
          color = mix(color, violet, bands * 0.24);

          float edge = smoothstep(1.0, 0.53, radius);
          float glow = (0.34 + current * 0.36 + bands * 0.13) * edge;
          float alpha = (0.24 + 0.52 * uEnergy) * edge;
          gl_FragColor = vec4(color * glow * (0.7 + uEnergy), alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    })
  );
  portalField.position.z = -0.2;
  portal.add(portalField);

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: '#7d6040',
    metalness: 0.74,
    roughness: 0.3,
    emissive: '#173a43',
    emissiveIntensity: 0.42
  });
  const bodyHighlight = new THREE.MeshStandardMaterial({
    color: '#b88d55',
    metalness: 0.8,
    roughness: 0.24,
    emissive: '#164b53',
    emissiveIntensity: 0.3
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: '#18252b',
    metalness: 0.8,
    roughness: 0.28
  });

  const serpent = new THREE.Group();
  portal.add(serpent);

  const body = new THREE.Mesh(
    new THREE.TorusGeometry(1.32, 0.205, 24, 180),
    bodyMaterial
  );
  serpent.add(body);

  const innerRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.075, 0.027, 10, 180),
    new THREE.MeshStandardMaterial({
      color: '#86dce0',
      metalness: 0.45,
      roughness: 0.28,
      emissive: '#1b9ca8',
      emissiveIntensity: 0.65
    })
  );
  innerRim.position.z = 0.015;
  serpent.add(innerRim);

  const outerRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.57, 0.018, 8, 180),
    new THREE.MeshStandardMaterial({
      color: '#c48b51',
      metalness: 0.72,
      roughness: 0.32,
      emissive: '#5c321a',
      emissiveIntensity: 0.35
    })
  );
  outerRim.position.z = -0.025;
  serpent.add(outerRim);

  const scaleGeometry = new THREE.SphereGeometry(0.055, 10, 8);
  const scaleCount = 34;
  for (let index = 0; index < scaleCount; index += 1) {
    const angle = (index / scaleCount) * Math.PI * 2;
    const scale = new THREE.Mesh(scaleGeometry, index % 4 === 0 ? bodyHighlight : darkMetal);
    scale.position.set(Math.cos(angle) * 1.32, Math.sin(angle) * 1.32, 0.19);
    scale.scale.set(1.15, 0.72, 0.38);
    scale.rotation.z = angle + Math.PI / 2;
    serpent.add(scale);
  }

  const head = new THREE.Group();
  head.position.set(0.34, 1.18, 0.05);
  serpent.add(head);

  const headShape = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), bodyHighlight);
  headShape.scale.set(0.39, 0.285, 0.275);
  head.add(headShape);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), bodyMaterial);
  snout.position.set(-0.265, -0.035, 0.015);
  snout.scale.set(0.29, 0.16, 0.215);
  head.add(snout);

  const eyeWhite = new THREE.MeshStandardMaterial({
    color: '#f0d7a1',
    emissive: '#8b5a2c',
    emissiveIntensity: 0.32
  });
  const pupilMaterial = new THREE.MeshStandardMaterial({
    color: '#071013',
    metalness: 0.15,
    roughness: 0.3
  });

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), eyeWhite);
    eye.position.set(-0.15, 0.115, side * 0.22);
    eye.scale.set(1, 1.1, 0.58);
    head.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.034, 12, 10), pupilMaterial);
    pupil.position.set(-0.178, 0.112, side * 0.259);
    head.add(pupil);
  }

  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(0.19, 0.74, 20, 1),
    bodyMaterial
  );
  tail.position.set(-0.37, 1.16, 0);
  tail.rotation.z = -Math.PI / 2;
  serpent.add(tail);

  const tailBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.025, 8, 20),
    bodyHighlight
  );
  tailBand.position.set(-0.68, 1.16, 0);
  tailBand.rotation.y = Math.PI / 2;
  serpent.add(tailBand);

  const base = new THREE.Group();
  scene.add(base);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.7, 0.2, 48),
    darkMetal
  );
  pedestal.position.y = -2.23;
  base.add(pedestal);

  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.31, 1.08, 32),
    new THREE.MeshStandardMaterial({
      color: '#202e34',
      metalness: 0.72,
      roughness: 0.32,
      emissive: '#0e2730',
      emissiveIntensity: 0.35
    })
  );
  column.position.y = -1.62;
  base.add(column);

  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.48, 0.025, 8, 48),
    bodyHighlight
  );
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = -2.12;
  base.add(baseRing);

  const particlePositions = new Float32Array(84 * 3);
  for (let index = 0; index < 84; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 0.72 + Math.random() * 1.45;
    particlePositions[index * 3] = Math.cos(angle) * radius;
    particlePositions[index * 3 + 1] = Math.sin(angle) * radius;
    particlePositions[index * 3 + 2] = (Math.random() - 0.5) * 0.28;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      color: '#87deea',
      size: 0.032,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  portal.add(particles);

  const stateForDistance = (distance) => {
    if (distance > 100) {
      return { label: 'IDLE', energy: 0.18, spin: 0.08 };
    }
    if (distance > 50) {
      return { label: 'APPROACH', energy: 0.58, spin: 0.55 };
    }
    return { label: 'ARRIVAL', energy: 1, spin: 1.45 };
  };

  let distance = Number(distanceSlider.value);
  let targetState = stateForDistance(distance);
  let currentEnergy = targetState.energy;
  let currentSpin = targetState.spin;

  function updateDistance() {
    distance = Number(distanceSlider.value);
    targetState = stateForDistance(distance);
    distanceValue.textContent = String(distance);
    stateName.textContent = targetState.label;
    distanceSlider.setAttribute('aria-valuetext', `${distance} centimeters, ${targetState.label.toLowerCase()}`);
  }

  distanceSlider.addEventListener('input', updateDistance);
  updateDistance();

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.x = width < 720 ? 0 : -0.35;
    camera.updateProjectionMatrix();
    portal.position.set(width < 720 ? 0 : 0.68, -0.02, 0);
    base.position.x = portal.position.x;
  }

  window.addEventListener('resize', resize);
  resize();

  const clock = new THREE.Clock();
  function animate() {
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    currentEnergy += (targetState.energy - currentEnergy) * Math.min(delta * 2.4, 1);
    currentSpin += (targetState.spin - currentSpin) * Math.min(delta * 2, 1);
    serpent.rotation.z += currentSpin * delta;
    portalParticlesUpdate(particles, elapsed, targetState.spin);
    portalField.material.uniforms.uTime.value = elapsed;
    portalField.material.uniforms.uEnergy.value = currentEnergy;
    bodyMaterial.emissiveIntensity = 0.2 + currentEnergy * 0.55;
    innerRim.material.emissiveIntensity = 0.3 + currentEnergy * 1.25;
    portalLight.intensity = 2 + currentEnergy * 15;
    warmLight.intensity = 8 + currentEnergy * 7;
    particles.material.opacity = 0.15 + currentEnergy * 0.62;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

function portalParticlesUpdate(particles, elapsed, spin) {
  particles.rotation.z = Math.sin(elapsed * 0.16) * 0.08;
  particles.rotation.y = Math.sin(elapsed * (0.08 + spin * 0.05)) * 0.06;
}
