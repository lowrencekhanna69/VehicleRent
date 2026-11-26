import * as THREE from 'three';

import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';

import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';


// =====================================
// 1. GET HTML ELEMENTS
// =====================================

const container = document.getElementById('car3D');
const intro = document.getElementById('carIntro');
const loading = document.getElementById('carLoading');

if (!container || !intro) {
    console.error('Car intro elements not found');
}


// =====================================
// 2. SCENE
// =====================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0xead8e8);


// =====================================
// 3. CAMERA
// =====================================

const camera = new THREE.PerspectiveCamera(
    35,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);

camera.position.set(0, 1.5, 9);

camera.lookAt(0, 0.8, 0);


// Camera movement settings

let cameraEntering = false;
let cameraEntryCompleted = false;
let cameraEntryStartTime = 0;

const cameraEntryDuration = 2500;

const cameraStartPosition = new THREE.Vector3(0, 1.5, 9);

const cameraEndPosition = new THREE.Vector3(0, 0.9, 0.5);

const cameraStartTarget = new THREE.Vector3(0, 0.9, 0);

const cameraEndTarget = new THREE.Vector3(0, 0.9, -2);


// =====================================
// 4. RENDERER
// =====================================

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setSize(
    container.clientWidth,
    container.clientHeight
);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.shadowMap.enabled = true;

renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.toneMapping = THREE.ACESFilmicToneMapping;

renderer.toneMappingExposure = 1.2;

container.appendChild(renderer.domElement);


// =====================================
// 5. LIGHTING
// =====================================

// Soft ambient light

const ambientLight = new THREE.AmbientLight(
    0xffffff,
    2
);

scene.add(ambientLight);


// Main light

const mainLight = new THREE.DirectionalLight(
    0xffffff,
    3
);

mainLight.position.set(5, 8, 5);

mainLight.castShadow = true;

scene.add(mainLight);


// Front light

const frontLight = new THREE.PointLight(
    0xffffff,
    70,
    25
);

frontLight.position.set(0, 2, 7);

scene.add(frontLight);


// Left soft pink light

const leftPinkLight = new THREE.PointLight(
    0xe9a4c8,
    35,
    25
);

leftPinkLight.position.set(-5, 3, -3);

scene.add(leftPinkLight);


// Right soft pink light

const rightPinkLight = new THREE.PointLight(
    0xd5a0d8,
    25,
    25
);

rightPinkLight.position.set(5, 2, -3);

scene.add(rightPinkLight);


// Top light

const topLight = new THREE.PointLight(
    0xffffff,
    50,
    25
);

topLight.position.set(0, 7, 0);

scene.add(topLight);


// Subtle front pink reflection

const frontPinkLight = new THREE.PointLight(
    0xffb6d5,
    30,
    20
);

frontPinkLight.position.set(0, 1, 5);

scene.add(frontPinkLight);


// =====================================
// 6. FLOOR
// =====================================

const floorGeometry = new THREE.PlaneGeometry(
    200,
    200
);

const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x30232e,
    roughness: 0.35,
    metalness: 0.25
});

const floor = new THREE.Mesh(
    floorGeometry,
    floorMaterial
);

floor.rotation.x = -Math.PI / 2;

floor.position.y = -1.2;

floor.receiveShadow = true;

scene.add(floor);


// Floor pink reflection

const floorLight = new THREE.PointLight(
    0xe99ac7,
    8,
    18
);

floorLight.position.set(0, 0.2, 0);

scene.add(floorLight);


// =====================================
// 7. LOADERS
// =====================================

const loader = new GLTFLoader();

const ktx2Loader = new KTX2Loader();

ktx2Loader.setTranscoderPath(
    'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/basis/'
);

ktx2Loader.detectSupport(renderer);

loader.setKTX2Loader(ktx2Loader);

loader.setMeshoptDecoder(MeshoptDecoder);


// =====================================
// 8. CAR MODEL
// =====================================

let car = null;

loader.load(

    '/static/models/supercar.glb',

    function (gltf) {

        car = gltf.scene;


        // Calculate original dimensions

        const box = new THREE.Box3().setFromObject(car);

        const size = box.getSize(new THREE.Vector3());

        const maxDimension = Math.max(
            size.x,
            size.y,
            size.z
        );


        // Scale car

        const scale = 10 / maxDimension;

        car.scale.setScalar(scale);

        car.updateMatrixWorld(true);


        // Center car

        const scaledBox = new THREE.Box3().setFromObject(car);

        const center = scaledBox.getCenter(new THREE.Vector3());

        car.position.sub(center);


        // =====================================
        // REALISTIC CAR MATERIALS
        // =====================================

        car.traverse(function (child) {

            if (!child.isMesh) return;

            child.castShadow = true;

            child.receiveShadow = true;


            const materials = Array.isArray(child.material)
                ? child.material
                : [child.material];


            materials.forEach(function (mat) {

                if (!mat) return;

                const name = (mat.name || '').toLowerCase();


                // Metallic graphite car body

                if (
                    name.includes('body') ||
                    name.includes('paint') ||
                    name.includes('exterior')
                ) {

                    mat.color.set('#29242d');

                    mat.metalness = 0.8;

                    mat.roughness = 0.24;

                }


                // Dark smoked windows

                else if (
                    name.includes('glass') ||
                    name.includes('window')
                ) {

                    mat.color.set('#171923');

                    mat.metalness = 0.45;

                    mat.roughness = 0.12;

                }


                // Black tyres

                else if (
                    name.includes('tire') ||
                    name.includes('tyre') ||
                    name.includes('rubber')
                ) {

                    mat.color.set('#101014');

                    mat.roughness = 0.85;

                }


                // Silver rims

                else if (
                    name.includes('rim') ||
                    name.includes('alloy')
                ) {

                    mat.color.set('#a7a9b0');

                    mat.metalness = 0.9;

                    mat.roughness = 0.22;

                }


                // Preserve other original materials

                mat.needsUpdate = true;

            });

        });


        scene.add(car);


        // Hide loading text

        if (loading) {

            loading.style.opacity = '0';

            setTimeout(function () {

                loading.style.display = 'none';

            }, 500);

        }


        console.log('3D Supercar loaded successfully');


        // =====================================
        // 9. START CAMERA ENTRY
        // =====================================

        setTimeout(function () {

            if (!car) return;

            cameraEntering = true;

            cameraEntryStartTime = performance.now();

            cameraStartPosition.copy(camera.position);

            console.log('Camera entering the car...');

        }, 2000);

    },


    function (xhr) {

        if (xhr.total > 0 && loading) {

            const percent = Math.round(
                (xhr.loaded / xhr.total) * 100
            );

            loading.innerText = 'LOADING EXPERIENCE ' + percent + '%';

        }

    },


    function (error) {

        console.error('3D car loading failed:', error);

        if (loading) {

            loading.innerText = 'Unable to load 3D car';

        }

    }

);


// =====================================
// 10. CAMERA TARGET
// =====================================

const currentTarget = new THREE.Vector3();


// =====================================
// 11. ANIMATION
// =====================================

function animate() {

    requestAnimationFrame(animate);


    // Rotate car before camera entry

    if (car && !cameraEntering && !cameraEntryCompleted) {

        car.rotation.y += 0.004;

    }


    // Camera enters through windshield

    if (cameraEntering) {

        const elapsed = performance.now() - cameraEntryStartTime;

        let progress = Math.min(
            elapsed / cameraEntryDuration,
            1
        );


        // Smooth camera movement

        progress = progress * progress * (3 - 2 * progress);


        // Move camera

        camera.position.lerpVectors(
            cameraStartPosition,
            cameraEndPosition,
            progress
        );


        // Move camera viewing direction

        currentTarget.lerpVectors(
            cameraStartTarget,
            cameraEndTarget,
            progress
        );

        camera.lookAt(currentTarget);


        // Camera entry completed
if (progress >= 1) {

    cameraEntering = false;

    cameraEntryCompleted = true;

    console.log('Camera entered the car');

    // Show DRIVE WITH US

    const driveText = document.getElementById('driveText');

    if (driveText) {
        driveText.classList.add('show-drive-text');
    }

    // Wait for 2 seconds, then reveal website

    setTimeout(function () {

        intro.classList.add('intro-finished');

        setTimeout(function () {

            intro.style.display = 'none';

        }, 1200);

    }, 3500);

}
       

    }


    renderer.render(scene, camera);

}

animate();


// =====================================
// 13. RESPONSIVE RESIZE
// =====================================

window.addEventListener('resize', function () {

    const width = container.clientWidth;

    const height = container.clientHeight;


    camera.aspect = width / height;

    camera.updateProjectionMatrix();


    renderer.setSize(width, height);

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

});