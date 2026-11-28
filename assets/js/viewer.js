/* Interactive 3D view of the SOLIDWORKS enclosure (STL export).
   Falls back to the static render if WebGL or the file cannot be loaded. */
import * as THREE from "three";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const host = document.getElementById("viewer");
const hint = document.getElementById("viewer-hint");
const resetButton = document.getElementById("viewer-reset");
const spinButton = document.getElementById("viewer-spin");

function fallback(reason) {
  host.classList.remove("live");
  hint.textContent = "Showing the SOLIDWORKS render (" + reason + ").";
  resetButton.disabled = true;
  spinButton.disabled = true;
}

function start() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (error) {
    fallback("3D is not available in this browser");
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 4 / 3, 1, 5000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(1, 1.4, 0.8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.5);
  rim.position.set(-1, 0.4, -1);
  scene.add(rim);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.2;

  let home = null;

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);

  new STLLoader().load(
    host.getAttribute("data-stl"),
    function (geometry) {
      geometry.rotateX(-Math.PI / 2); // SOLIDWORKS export is Z-up; three.js is Y-up
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      const center = new THREE.Vector3();
      geometry.boundingBox.getCenter(center);
      geometry.translate(-center.x, -center.y, -center.z);

      const material = new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.62, metalness: 0.02 });
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geometry, 30),
        new THREE.LineBasicMaterial({ color: 0x5b6474, transparent: true, opacity: 0.55 })
      );
      scene.add(edges);

      const size = new THREE.Vector3();
      geometry.boundingBox.getSize(size);
      const radius = size.length() / 2;
      home = new THREE.Vector3(radius * 1.5, radius * 1.75, radius * 1.9);
      camera.position.copy(home);
      controls.target.set(0, 0, 0);
      controls.minDistance = radius * 1.2;
      controls.maxDistance = radius * 6;
      controls.update();

      host.classList.add("live");
      resize();
      renderer.setAnimationLoop(function () {
        controls.update();
        renderer.render(scene, camera);
      });
    },
    undefined,
    function () {
      renderer.dispose();
      renderer.domElement.remove();
      fallback("the 3D file could not be loaded here");
    }
  );

  resetButton.addEventListener("click", function () {
    if (home) {
      camera.position.copy(home);
      controls.target.set(0, 0, 0);
      controls.update();
    }
  });

  spinButton.addEventListener("click", function () {
    controls.autoRotate = !controls.autoRotate;
    spinButton.setAttribute("aria-pressed", String(controls.autoRotate));
    spinButton.textContent = "Auto-rotate: " + (controls.autoRotate ? "on" : "off");
  });

  renderer.domElement.addEventListener("pointerdown", function () {
    controls.autoRotate = false;
    spinButton.setAttribute("aria-pressed", "false");
    spinButton.textContent = "Auto-rotate: off";
  });
}

if (host) {
  start();
}
