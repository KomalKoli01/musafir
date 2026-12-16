import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const gsap = window.gsap;

const viewport = document.querySelector('.cinematic-viewport');
const canvas = document.querySelector('.cinematic-canvas');
const status = document.querySelector('.cinema-status');
const scenes = [...document.querySelectorAll('.cinema-scene')];
const progress = document.querySelector('.cinema-progress i');
const counter = document.querySelector('.cinema-progress b');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 760px)').matches;

if (viewport && canvas && status && gsap) {
  let disposed = false;
  let loadedModel = null;
  let environmentTarget = null;
  let context = null;
  let renderer;

  try {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090a0b');
    scene.fog = new THREE.FogExp2('#090a0b', 0.027);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.08, 180);
    const lookTarget = new THREE.Vector3(0, 1, 0);
    camera.position.set(5.5, 2.8, 9.2);

    renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: !mobile, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.35 : 1.8));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = !mobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    environmentTarget = pmrem.fromScene(room, 0.04);
    scene.environment = environmentTarget.texture;
    room.traverse((object) => {
      object.geometry?.dispose?.();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material?.dispose?.());
    });
    pmrem.dispose();

    const hemisphere = new THREE.HemisphereLight(0xd8e5f3, 0x211b15, 1.65);
    scene.add(hemisphere);
    const key = new THREE.SpotLight(0xffe3bb, 420, 44, Math.PI * 0.3, 0.55, 1.5);
    key.position.set(-4, 7, 5);
    key.target.position.set(0, 0.5, 0);
    key.castShadow = !mobile;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key, key.target);
    const rim = new THREE.DirectionalLight(0x8cadd1, 4.6);
    rim.position.set(3, 4, -6);
    scene.add(rim);

    const headlamps = [-0.65, 0.65].map((x) => {
      const lamp = new THREE.PointLight(0xffe6bf, 8, 12, 1.8);
      lamp.position.set(x, 0.72, 2.15);
      scene.add(lamp);
      return lamp;
    });

    const environment = new THREE.Group();
    scene.add(environment);
    const roadway = new THREE.Group();
    environment.add(roadway);
    const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x202122, roughness: 0.76, metalness: 0.12 });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(42, 180), roadMaterial);
    road.rotation.x = -Math.PI / 2;
    road.position.y = -0.035;
    road.receiveShadow = !mobile;
    roadway.add(road);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x101112, roughness: 0.96 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.08;
    ground.receiveShadow = !mobile;
    roadway.add(ground);

    const dustGeometry = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 9;
      dustPositions[i * 3 + 1] = Math.random() * 2.2 + 0.15;
      dustPositions[i * 3 + 2] = -10 - Math.random() * 42;
    }
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: 0xc3ad89, size: 0.035, transparent: true, opacity: 0.26, depthWrite: false, sizeAttenuation: true }));
    environment.add(dust);

    const laneGroup = new THREE.Group();
    roadway.add(laneGroup);
    const laneMaterial = new THREE.MeshBasicMaterial({ color: 0xc6a570, transparent: true, opacity: 0.5 });
    for (let z = -78; z < 25; z += 8) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.012, 3.1), laneMaterial);
      dash.position.set(0, -0.016, z);
      laneGroup.add(dash);
    }

    const architecture = new THREE.Group();
    environment.add(architecture);
    const skylineMaterials = [0x252a31, 0x30343a, 0x1c2229].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.52, metalness: 0.24 }));
    const cityGlass = new THREE.MeshStandardMaterial({ color: 0x5b6875, emissive: 0x24303a, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.2 });
    for (let i = 0; i < 9; i++) {
      const z = -44 + i * 11;
      for (const side of [-1, 1]) {
        const width = 3.5 + (i % 3) * 1.2;
        const height = 10 + ((i * 7) % 15);
        const depth = 6 + (i % 2) * 2;
        const x = side * (10 + (i % 2) * 2);
        const building = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), skylineMaterials[i % skylineMaterials.length]);
        building.position.set(x, height * 0.5 - 0.05, z);
        architecture.add(building);
        for (let floor = 1; floor < Math.floor(height / 2.4); floor++) {
          const windows = new THREE.Mesh(new THREE.BoxGeometry(width * 0.74, 0.08, 0.035), cityGlass);
          windows.position.set(x, floor * 2.3, z + side * (depth * 0.5 + 0.02));
          architecture.add(windows);
        }
      }
    }
    const highway = new THREE.Group();
    environment.add(highway);
    const railMaterial = new THREE.MeshStandardMaterial({ color: 0x697078, metalness: 0.72, roughness: 0.3, transparent: true, opacity: 0 });
    const vergeMaterial = new THREE.MeshStandardMaterial({ color: 0x314034, roughness: 0.92, transparent: true, opacity: 0 });
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 150), railMaterial);
      rail.position.set(side * 5.4, 0.72, 27);
      highway.add(rail);
      for (let z = -38; z <= 92; z += 8) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), railMaterial);
        post.position.set(side * 5.4, 0.34, z);
        highway.add(post);
        const hill = new THREE.Mesh(new THREE.ConeGeometry(5.5, 15 + (z % 3) * 1.5, 5), vergeMaterial);
        hill.position.set(side * (13 + (z % 2) * 3), 5.2, z);
        hill.rotation.y = side < 0 ? 0.4 : -0.4;
        highway.add(hill);
      }
    }
    const destination = new THREE.Group();
    environment.add(destination);
    const destinationMaterial = new THREE.MeshStandardMaterial({ color: 0xb49a70, roughness: 0.72, transparent: true, opacity: 0 });
    const destinationDark = new THREE.MeshStandardMaterial({ color: 0x292c2d, roughness: 0.58, metalness: 0.18, transparent: true, opacity: 0 });
    const destinationArch = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.5), destinationMaterial);
    destinationArch.position.set(0, 2.6, 48);
    destination.add(destinationArch);
    const destinationDoor = new THREE.Mesh(new THREE.BoxGeometry(3.1, 3.4, 0.12), destinationDark);
    destinationDoor.position.set(0, 1.7, 47.7);
    destination.add(destinationDoor);
    for (const x of [-4.15, 4.15]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.7, 5.5, 0.8), destinationDark);
      pier.position.set(x, 2.75, 47.7);
      destination.add(pier);
    }

    const vehicle = new THREE.Group();
    scene.add(vehicle);
    const resize = () => {
      if (disposed) return;
      const width = Math.max(1, viewport.clientWidth);
      const height = Math.max(1, viewport.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      render();
    };

    const render = () => {
      if (disposed) return;
      camera.lookAt(lookTarget);
      renderer.render(scene, camera);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const experience = document.querySelector('.cinematic-experience');
    const setupCameraAnimation = (fitDistance, carHeight) => {
      const cameraDistance = Math.max(7.1, fitDistance * 1.12);
      const horizontalFrameShift = 2 * cameraDistance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect * (mobile ? 0.07 : 0.17);
      viewport.classList.add('cinematic-static');
      camera.position.set(cameraDistance * 0.42 - horizontalFrameShift, carHeight * 0.62 + cameraDistance * 0.1, cameraDistance * 0.92);
      lookTarget.set(-horizontalFrameShift, carHeight * 0.5, 0);
      scenes.forEach((item, index) => {
        item.setAttribute('aria-hidden', String(index !== 0));
        item.classList.toggle('is-active', index === 0);
      });
      counter?.closest('.cinema-progress')?.setAttribute('aria-hidden', 'true');
      if (reduceMotion) {
        gsap.set(scenes, { clearProps: 'all' });
        gsap.set(scenes.slice(1), { autoAlpha: 0 });
        gsap.set(scenes[0], { autoAlpha: 1 });
        render();
        return;
      }
      context = gsap.context(() => {
        gsap.set(vehicle.scale, { x: 0.94, y: 0.94, z: 0.94 });
        gsap.to(vehicle.scale, { x: 1, y: 1, z: 1, duration: 1.25, ease: 'power3.out', onUpdate: render });
        gsap.to(vehicle.rotation, { y: 0.045, duration: 7, ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate: render });
      }, viewport);
      render();
    };
    const loader = new GLTFLoader();
    loader.load('/assets/safar-sedan.glb', (gltf) => {
      if (disposed) {
        gltf.scene.traverse((object) => {
          object.geometry?.dispose?.();
          const material = Array.isArray(object.material) ? object.material : [object.material];
          material.forEach((entry) => entry?.dispose?.());
        });
        return;
      }
      loadedModel = gltf.scene;
      loadedModel.traverse((object) => {
        if (!object.isMesh) return;
        object.castShadow = !mobile;
        object.receiveShadow = !mobile;
        const name = object.name.toLowerCase();
        const isMaterialArray = Array.isArray(object.material);
        const materials = isMaterialArray ? object.material : [object.material];
        const paintedMaterials = materials.map((material) => {
          if (!/^paint$|body paint|^white$|coachwork|car body|exterior paint/i.test(`${material.name || ''} ${object.name || ''}`)) return material;
          const paint = material.clone();
          paint.color.set('#080808');
          paint.metalness = 0.82;
          paint.roughness = 0.2;
          return paint;
        });
        object.material = isMaterialArray ? paintedMaterials : paintedMaterials[0];
        if (/head.?light|headlamp|front.?lamp/.test(name)) {
          const hasLampMaterialArray = Array.isArray(object.material);
          const lampMaterials = hasLampMaterialArray ? object.material : [object.material];
          const litMaterials = lampMaterials.map((source) => {
            const material = source.clone();
            if ('emissive' in material) {
              material.emissive = new THREE.Color(0xfff0d5);
              material.emissiveIntensity = 0;
            }
            return material;
          });
          object.material = hasLampMaterialArray ? litMaterials : litMaterials[0];
        }
      });
      const box = new THREE.Box3().setFromObject(loadedModel);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      if (!size.x || !size.y || !size.z) throw new Error('Loaded GLB has an empty vehicle bounding box.');
      const scale = 4.75 / Math.max(size.x, size.z, 0.001);
      loadedModel.scale.setScalar(scale);
      loadedModel.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
      // Keep the longest horizontal axis aligned to the studio road (Z).
      loadedModel.rotation.y = size.x > size.z ? Math.PI / 2 : 0;
      vehicle.add(loadedModel);
      vehicle.updateMatrixWorld(true);
      loadedModel.updateWorldMatrix(true, true);
      const framedBounds = new THREE.Box3().setFromObject(vehicle);
      const framedSize = framedBounds.getSize(new THREE.Vector3());
      const verticalFov = THREE.MathUtils.degToRad(camera.fov);
      const fitWidth = Math.max(framedSize.x, framedSize.z);
      const fitDistance = Math.max(framedSize.y / (2 * Math.tan(verticalFov / 2)), fitWidth / (2 * Math.tan(verticalFov / 2) * camera.aspect)) * 1.25;
      lookTarget.set(0, framedSize.y * 0.53, 0);
      camera.near = Math.max(0.05, fitDistance / 200);
      camera.far = Math.max(180, fitDistance * 12);
      camera.updateProjectionMatrix();
      setupCameraAnimation(fitDistance, framedSize.y);
      status.textContent = 'Black sedan ready to explore.';
      status.dataset.ready = 'true';
      status.dataset.modelLoaded = 'true';
      render();
    }, undefined, () => {
      if (disposed) return;
      console.error('MUSAFIR vehicle GLB failed to load:', '/assets/safar-sedan.glb');
      status.textContent = 'The car model could not load. Check /assets/safar-sedan.glb and the network response.';
      status.dataset.ready = 'true';
      render();
    });

    window.addEventListener('pagehide', () => {
      disposed = true;
      window.removeEventListener('resize', resize);
      context?.revert();
      scene.traverse((object) => {
        object.geometry?.dispose?.();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material?.dispose?.());
      });
      environmentTarget?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    }, { once: true });

    document.body.classList.add('three-ready');
    if (status.textContent.startsWith('Preparing')) {
      status.textContent = '3D studio ready. Loading the black sedanâ€¦';
    }
  } catch (error) {
    console.error('MUSAFIR cinematic initialization failed:', error);
    status.textContent = 'The 3D experience could not start. Please refresh or continue to explore the fleet below.';
    status.dataset.ready = 'true';
  }
}
