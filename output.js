export function make({ THREE, anchor, hue }) {
  if (!THREE || !anchor || typeof anchor.add !== 'function') {
    throw new TypeError('make requires the sandbox THREE namespace and an Object3D anchor.');
  }

  const amount = Number.isFinite(Number(hue))
    ? THREE.MathUtils.clamp(Number(hue), 0, 1)
    : 0;
  const instanceKey = 'snakePortalSandboxPiece';
  let instance = anchor.userData[instanceKey];

  if (!instance) {
    const piece = new THREE.Group();
    piece.name = 'Snake-Portal';
    anchor.add(piece);

    const portal = new THREE.Group();
    portal.position.y = 2.05;
    piece.add(portal);

    const field = new THREE.Mesh(
      new THREE.CircleGeometry(1.12, 72),
      new THREE.MeshBasicMaterial({
        color: '#071426',
        transparent: true,
        opacity: 0.94,
        depthWrite: false
      })
    );
    field.position.z = -0.12;
    portal.add(field);

    const fieldRippleMaterial = new THREE.MeshBasicMaterial({
      color: '#146b9c',
      transparent: true,
      opacity: 0.36,
      depthWrite: false
    });
    const fieldRipples = [];
    for (const radius of [0.52, 0.78, 0.96]) {
      const ripple = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.012, 6, 96),
        fieldRippleMaterial
      );
      ripple.position.z = -0.1;
      ripple.rotation.z = radius * 1.7;
      portal.add(ripple);
      fieldRipples.push(ripple);
    }

    const rimMaterial = new THREE.MeshStandardMaterial({
      color: '#61c9eb',
      metalness: 0.45,
      roughness: 0.24,
      emissive: '#147fa9',
      emissiveIntensity: 0.6
    });
    const innerRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.035, 12, 128),
      rimMaterial
    );
    innerRim.position.z = 0.08;
    portal.add(innerRim);

    const frameMaterial = new THREE.MeshStandardMaterial({
      color: '#53666d',
      metalness: 0.82,
      roughness: 0.3
    });
    const outerFrame = new THREE.Mesh(
      new THREE.TorusGeometry(1.62, 0.025, 8, 128),
      frameMaterial
    );
    outerFrame.position.z = -0.08;
    portal.add(outerFrame);

    const serpent = new THREE.Group();
    portal.add(serpent);

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: '#7c8760',
      metalness: 0.16,
      roughness: 0.48
    });
    const headMaterial = new THREE.MeshStandardMaterial({
      color: '#a5a276',
      metalness: 0.12,
      roughness: 0.44
    });
    const darkMaterial = new THREE.MeshStandardMaterial({
      color: '#18211b',
      roughness: 0.6
    });
    const eyeMaterial = new THREE.MeshStandardMaterial({
      color: '#c4a24e',
      metalness: 0.2,
      roughness: 0.3
    });
    const pupilMaterial = new THREE.MeshStandardMaterial({
      color: '#080d0c',
      roughness: 0.24
    });

    const bodyStart = 1.86;
    const bodyEnd = 7.56;
    const bodyRadius = (angle) => 1.31 + Math.sin(angle * 3) * 0.018;
    const bodyPoints = [
      new THREE.Vector3(-0.08, 1.39, 0.22),
      new THREE.Vector3(-0.18, 1.37, 0.16),
      new THREE.Vector3(-0.29, 1.32, 0.08),
      new THREE.Vector3(
        Math.cos(bodyStart) * bodyRadius(bodyStart),
        Math.sin(bodyStart) * bodyRadius(bodyStart),
        Math.sin(bodyStart * 2) * 0.012
      )
    ];
    for (let index = 1; index <= 64; index += 1) {
      const angle = bodyStart + ((bodyEnd - bodyStart) * index) / 64;
      const radius = bodyRadius(angle);
      bodyPoints.push(new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        Math.sin(angle * 2) * 0.012
      ));
    }
    const bodyCurve = new THREE.CatmullRomCurve3(bodyPoints, false, 'centripetal');
    const body = new THREE.Mesh(
      createTaperedTube(
        THREE,
        bodyCurve,
        288,
        18,
        (progress) => 0.006 + 0.164 * THREE.MathUtils.smoothstep(progress, 0, 0.045)
      ),
      bodyMaterial
    );
    serpent.add(body);

    const head = new THREE.Group();
    head.position.set(0.38, 1.24, 0.05);
    head.rotation.y = 0.38;
    head.rotation.z = -0.22;
    serpent.add(head);
    head.add(new THREE.Mesh(createSnakeHeadGeometry(THREE), headMaterial));

    const muzzle = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 18),
      headMaterial
    );
    muzzle.position.set(-0.49, 0, 0);
    muzzle.scale.set(0.09, 0.105, 0.19);
    head.add(muzzle);

    const jaw = new THREE.Mesh(
      new THREE.SphereGeometry(1, 28, 18),
      headMaterial
    );
    jaw.position.set(-0.2, -0.12, 0);
    jaw.scale.set(0.27, 0.065, 0.22);
    head.add(jaw);

    for (const side of [-1, 1]) {
      const socket = new THREE.Mesh(
        new THREE.SphereGeometry(0.073, 18, 14),
        darkMaterial
      );
      socket.position.set(-0.1, 0.145, side * 0.26);
      socket.scale.set(1.05, 0.85, 0.72);
      head.add(socket);

      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 18, 14),
        eyeMaterial
      );
      eye.position.set(-0.105, 0.147, side * 0.29);
      eye.scale.set(1, 0.85, 0.66);
      head.add(eye);

      const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 14, 12),
        pupilMaterial
      );
      pupil.position.set(-0.11, 0.147, side * 0.321);
      pupil.scale.set(0.42, 1.35, 0.48);
      head.add(pupil);

      const mouth = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.49, -0.06, side * 0.14),
        new THREE.Vector3(-0.35, -0.13, side * 0.2),
        new THREE.Vector3(-0.12, -0.15, side * 0.22),
        new THREE.Vector3(0.1, -0.08, side * 0.18)
      ]);
      head.add(new THREE.Mesh(
        new THREE.TubeGeometry(mouth, 24, 0.007, 6, false),
        darkMaterial
      ));

      const nostril = new THREE.Mesh(
        new THREE.SphereGeometry(0.014, 12, 10),
        pupilMaterial
      );
      nostril.position.set(-0.46, 0.055, side * 0.13);
      head.add(nostril);
    }

    const pedestalMaterial = new THREE.MeshStandardMaterial({
      color: '#202e34',
      metalness: 0.74,
      roughness: 0.3
    });
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.64, 0.18, 40),
      pedestalMaterial
    );
    pedestal.position.y = 0.09;
    piece.add(pedestal);

    const column = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.28, 1.25, 32),
      pedestalMaterial
    );
    column.position.y = 0.72;
    piece.add(column);

    const baseRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.022, 8, 48),
      rimMaterial
    );
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.18;
    piece.add(baseRing);

    instance = {
      piece,
      portal,
      serpent,
      bodyMaterial,
      headMaterial,
      rimMaterial,
      fieldRippleMaterial,
      fieldRipples
    };
    anchor.userData[instanceKey] = instance;
  }

  const accent = new THREE.Color().setHSL(0.56 - amount * 0.42, 0.72, 0.55);
  instance.bodyMaterial.color.copy(accent).lerp(new THREE.Color('#59634b'), 0.42);
  instance.headMaterial.color.copy(accent).lerp(new THREE.Color('#c6bc91'), 0.5);
  instance.rimMaterial.color.copy(accent);
  instance.rimMaterial.emissive.copy(accent).multiplyScalar(0.42);
  instance.fieldRippleMaterial.color.copy(accent);
  instance.portal.rotation.y = (amount - 0.5) * 0.2;
  instance.serpent.scale.setScalar(0.97 + amount * 0.06);
  for (const [index, ripple] of instance.fieldRipples.entries()) {
    ripple.rotation.z = (index + 1) * amount * 0.55;
  }

  return instance.piece;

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
        const vertex = center.clone()
          .addScaledVector(frames.normals[segment], radius * Math.cos(angle))
          .addScaledVector(frames.binormals[segment], radius * Math.sin(angle));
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
}
