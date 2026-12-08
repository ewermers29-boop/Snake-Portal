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
  scene.background = new THREE.Color('#17232c');
  scene.fog = new THREE.Fog('#17232c', 11, 25);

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
      color: '#1d2931',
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
    material.opacity = 0.24;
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
          float radius = length(vec2(centered.x, centered.y * 1.18));
          if (radius > 1.0) discard;

          float angle = atan(centered.y, centered.x);
          float flow = sin(angle * 5.0 + radius * 13.0 - uTime * (0.55 + uEnergy));
          flow += 0.45 * sin(angle * 11.0 - radius * 7.0 - uTime * 0.6);
          float filaments = pow(max(0.0, sin(angle * 8.0 + radius * 22.0 - uTime)), 11.0);
          float edge = 1.0 - smoothstep(0.93, 1.0, radius);
          float rim = exp(-pow((radius - 0.91) * 75.0, 2.0));
          float currents = smoothstep(0.28, 1.0, flow) * smoothstep(0.12, 0.82, radius);
          vec3 color = mix(vec3(0.004, 0.009, 0.018), vec3(0.018, 0.055, 0.12), radius);
          color += vec3(0.018, 0.16, 0.38) * currents;
          color += vec3(0.025, 0.25, 0.48) * filaments * smoothstep(0.18, 0.9, radius);
          color += vec3(0.3, 0.78, 1.0) * rim * (0.34 + uEnergy * 0.5);
          gl_FragColor = vec4(color, edge);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending
    })
  );
  portalField.position.z = -0.2;
  portalField.scale.y = 1.18;
  portal.add(portalField);

  const scaleCanvas = document.createElement('canvas');
  scaleCanvas.width = 512;
  scaleCanvas.height = 256;
  const scaleContext = scaleCanvas.getContext('2d');
  if (!scaleContext) {
    throw new Error('Could not create the serpent scale texture.');
  }
  scaleContext.fillStyle = '#647052';
  scaleContext.fillRect(0, 0, scaleCanvas.width, scaleCanvas.height);
  for (let row = 0; row < 12; row += 1) {
    const offset = row % 2 === 0 ? 0 : 16;
    for (let column = -1; column < 17; column += 1) {
      const x = column * 32 + offset;
      const y = row * 22;
      scaleContext.beginPath();
      scaleContext.moveTo(x, y);
      scaleContext.quadraticCurveTo(x + 16, y + 3, x + 32, y);
      scaleContext.quadraticCurveTo(x + 29, y + 19, x + 16, y + 22);
      scaleContext.quadraticCurveTo(x + 3, y + 19, x, y);
      scaleContext.fillStyle = (row + column) % 2 === 0 ? '#788363' : '#687657';
      scaleContext.fill();
      scaleContext.strokeStyle = 'rgba(221, 213, 157, 0.32)';
      scaleContext.lineWidth = 1;
      scaleContext.stroke();
    }
  }
  const scaleTexture = new THREE.CanvasTexture(scaleCanvas);
  scaleTexture.colorSpace = THREE.SRGBColorSpace;
  scaleTexture.wrapS = THREE.RepeatWrapping;
  scaleTexture.wrapT = THREE.RepeatWrapping;
  const scaleBump = scaleTexture.clone();
  scaleBump.colorSpace = THREE.NoColorSpace;

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: '#e1d8ae',
    map: scaleTexture,
    bumpMap: scaleBump,
    bumpScale: 0.045,
    metalness: 0.12,
    roughness: 0.52,
    emissive: '#14211b',
    emissiveIntensity: 0.16
  });
  const bodyHighlight = new THREE.MeshStandardMaterial({
    color: '#7d8059',
    map: scaleTexture,
    bumpMap: scaleBump,
    bumpScale: 0.04,
    metalness: 0.24,
    roughness: 0.4,
    emissive: '#17221a',
    emissiveIntensity: 0.12
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: '#11181b',
    metalness: 0.86,
    roughness: 0.22
  });
  const headMaterial = bodyHighlight.clone();
  headMaterial.color.set('#d7d0aa');
  headMaterial.emissive.set('#1a2316');
  headMaterial.emissiveIntensity = 0.1;

  const serpent = new THREE.Group();
  portal.add(serpent);

  const bodyStart = 1.86;
  const bodyEnd = 7.56;
  const bodyPathPoints = [
    new THREE.Vector3(-0.08, 1.39, 0.22),
    new THREE.Vector3(-0.18, 1.37, 0.16),
    new THREE.Vector3(-0.29, 1.32, 0.08),
    new THREE.Vector3(
      Math.cos(bodyStart) * (1.31 + Math.sin(bodyStart * 3.0) * 0.018),
      Math.sin(bodyStart) * (1.31 + Math.sin(bodyStart * 3.0) * 0.018),
      Math.sin(bodyStart * 2.0) * 0.012
    )
  ];
  for (let index = 1; index <= 64; index += 1) {
    const angle = bodyStart + ((bodyEnd - bodyStart) * index) / 64;
    const radius = 1.31 + Math.sin(angle * 3.0) * 0.018;
    bodyPathPoints.push(new THREE.Vector3(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      Math.sin(angle * 2.0) * 0.012
    ));
  }
  const bodyPath = new THREE.CatmullRomCurve3(bodyPathPoints, false, 'centripetal');
  const body = new THREE.Mesh(
    createTaperedTube(
      THREE,
      bodyPath,
      288,
      18,
      (progress) => 0.006 + 0.164 * THREE.MathUtils.smoothstep(progress, 0, 0.045)
    ),
    bodyMaterial
  );
  serpent.add(body);

  const innerRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.075, 0.027, 10, 180),
    new THREE.MeshStandardMaterial({
      color: '#d8f6ff',
      metalness: 0.55,
      roughness: 0.2,
      emissive: '#4cb9ee',
      emissiveIntensity: 0.85
    })
  );
  innerRim.position.z = 0.015;
  serpent.add(innerRim);

  const outerRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.57, 0.018, 8, 180),
    new THREE.MeshStandardMaterial({
      color: '#58686d',
      metalness: 0.85,
      roughness: 0.26,
      emissive: '#17333a',
      emissiveIntensity: 0.3
    })
  );
  outerRim.position.z = -0.025;
  serpent.add(outerRim);

  const head = new THREE.Group();
  head.position.set(0.38, 1.24, 0.05);
  head.rotation.y = 0.38;
  head.rotation.z = -0.22;
  serpent.add(head);

  const headShape = new THREE.Mesh(createSnakeHeadGeometry(THREE), headMaterial);
  head.add(headShape);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), headMaterial);
  muzzle.position.set(-0.49, 0, 0);
  muzzle.scale.set(0.09, 0.105, 0.19);
  head.add(muzzle);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), headMaterial);
  jaw.position.set(-0.2, -0.12, 0);
  jaw.scale.set(0.27, 0.065, 0.22);
  head.add(jaw);

  const mouthMaterial = new THREE.MeshStandardMaterial({
    color: '#283326',
    roughness: 0.72
  });
  const eyeMaterial = new THREE.MeshStandardMaterial({
    color: '#bd9c56',
    metalness: 0.28,
    roughness: 0.32,
    emissive: '#513c1c',
    emissiveIntensity: 0.12
  });
  const pupilMaterial = new THREE.MeshStandardMaterial({
    color: '#080d0c',
    roughness: 0.24
  });

  for (const side of [-1, 1]) {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.073, 18, 14), mouthMaterial);
    socket.position.set(-0.1, 0.145, side * 0.26);
    socket.scale.set(1.05, 0.85, 0.72);
    head.add(socket);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 14), eyeMaterial);
    eye.position.set(-0.105, 0.147, side * 0.29);
    eye.scale.set(1, 0.85, 0.66);
    head.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 12), pupilMaterial);
    pupil.position.set(-0.11, 0.147, side * 0.321);
    pupil.scale.set(0.42, 1.35, 0.48);
    head.add(pupil);

    const mouthCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.49, -0.06, side * 0.14),
      new THREE.Vector3(-0.35, -0.13, side * 0.2),
      new THREE.Vector3(-0.12, -0.15, side * 0.22),
      new THREE.Vector3(0.1, -0.08, side * 0.18)
    ]);
    head.add(new THREE.Mesh(
      new THREE.TubeGeometry(mouthCurve, 24, 0.007, 6, false),
      mouthMaterial
    ));
  }

  const nostrilGeometry = new THREE.SphereGeometry(0.014, 12, 10);
  for (const side of [-1, 1]) {
    const nostril = new THREE.Mesh(nostrilGeometry, pupilMaterial);
    nostril.position.set(-0.46, 0.055, side * 0.13);
    head.add(nostril);
  }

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
    bodyMaterial.emissiveIntensity = 0.08 + currentEnergy * 0.18;
    innerRim.material.emissiveIntensity = 0.45 + currentEnergy * 1.0;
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

function createTaperedTube(THREE, curve, tubularSegments, radialSegments, radiusAt) {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let segment = 0; segment <= tubularSegments; segment += 1) {
    const progress = segment / tubularSegments;
    const center = curve.getPointAt(progress);
    const radius = radiusAt(progress);

    for (let side = 0; side <= radialSegments; side += 1) {
      const angle = (side / radialSegments) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const vertex = center.clone()
        .addScaledVector(frames.normals[segment], radius * cos)
        .addScaledVector(frames.binormals[segment], radius * sin);
      positions.push(vertex.x, vertex.y, vertex.z);
      uvs.push(progress, side / radialSegments);
    }
  }

  for (let segment = 0; segment < tubularSegments; segment += 1) {
    for (let side = 0; side < radialSegments; side += 1) {
      const first = segment * (radialSegments + 1) + side;
      const next = first + radialSegments + 1;
      indices.push(first, first + 1, next, next, first + 1, next + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createSnakeHeadGeometry(THREE) {
  const profilePoints = [
    new THREE.Vector3(-0.52, 0.075, 0.16),
    new THREE.Vector3(-0.44, 0.12, 0.235),
    new THREE.Vector3(-0.25, 0.17, 0.29),
    new THREE.Vector3(-0.04, 0.185, 0.305),
    new THREE.Vector3(0.16, 0.15, 0.265),
    new THREE.Vector3(0.31, 0.095, 0.18),
    new THREE.Vector3(0.38, 0.025, 0.07)
  ];
  const profile = new THREE.CatmullRomCurve3(profilePoints, false, 'centripetal');
  const longitudinalSegments = 48;
  const radialSegments = 32;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let segment = 0; segment <= longitudinalSegments; segment += 1) {
    const progress = segment / longitudinalSegments;
    const section = profile.getPointAt(progress);

    for (let side = 0; side <= radialSegments; side += 1) {
      const angle = (side / radialSegments) * Math.PI * 2;
      positions.push(
        section.x,
        Math.cos(angle) * section.y,
        Math.sin(angle) * section.z
      );
      uvs.push(progress, side / radialSegments);
    }
  }

  for (let segment = 0; segment < longitudinalSegments; segment += 1) {
    for (let side = 0; side < radialSegments; side += 1) {
      const first = segment * (radialSegments + 1) + side;
      const next = first + radialSegments + 1;
      indices.push(first, first + 1, next, next, first + 1, next + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
