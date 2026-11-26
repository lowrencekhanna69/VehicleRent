import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';


// ========================================
// 1. HOMEPAGE ELEMENT
// ========================================

const hero = document.querySelector('.luxury-hero');
console.log("Homepage car script started");
console.log("Hero section:", hero);

if (!hero) {
    console.error('Homepage hero section not found');
} else {

    let container = document.getElementById('homepageCar3D');

    if (!container) {
        container = document.createElement('div');
        container.id = 'homepageCar3D';
        hero.prepend(container);
    }


    // ========================================
    // 2. SCENE
    // ========================================

    const scene = new THREE.Scene();

    scene.background = null;

    const camera = new THREE.PerspectiveCamera(
        38,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );


    // ========================================
    // 3. RENDERER
    // ========================================

    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.5;

    container.appendChild(renderer.domElement);


    // ========================================
    // 4. LIGHTING
    // ========================================

    const ambientLight = new THREE.AmbientLight(
        0xffffff,
        2.5
    );

    scene.add(ambientLight);


    const mainLight = new THREE.DirectionalLight(
        0xffffff,
        4
    );

    mainLight.position.set(5, 8, 6);

    scene.add(mainLight);


    const frontLight = new THREE.PointLight(
        0xffffff,
        100,
        30
    );

    frontLight.position.set(0, 3, 10);

    scene.add(frontLight);


    const pinkLight = new THREE.PointLight(
        0xff168e,
        100,
        25
    );

    pinkLight.position.set(-7, 2, 3);

    scene.add(pinkLight);


    const purpleLight = new THREE.PointLight(
        0x923cff,
        120,
        25
    );

    purpleLight.position.set(7, 3, -3);

    scene.add(purpleLight);


    const topLight = new THREE.DirectionalLight(
        0xffffff,
        3
    );

    topLight.position.set(0, 10, -5);

    scene.add(topLight);


    // ========================================
    // 5. LOAD 3D CAR
    // ========================================

    const loader = new GLTFLoader();

    const ktx2Loader = new KTX2Loader();

    ktx2Loader.setTranscoderPath(
        'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/basis/'
    );

    ktx2Loader.detectSupport(renderer);

    loader.setKTX2Loader(ktx2Loader);

    loader.setMeshoptDecoder(MeshoptDecoder);


    let car = null;

    let carBaseY = 0;

    const clock = new THREE.Clock();


    loader.load(

        '/static/models/supercar.glb',

        function (gltf) {

            car = gltf.scene;
            car.traverse(function (child) {

    if (!child.isMesh) return;

    child.castShadow = true;
    child.receiveShadow = true;

    const materials = Array.isArray(child.material)
        ? child.material
        : [child.material];

    materials.forEach(function (mat) {

        const name = (
            child.name + " " + mat.name
        ).toLowerCase();

        // Car body: pearl off-white
        if (
            name.includes('body') ||
            name.includes('paint') ||
            name.includes('exterior') ||
            name.includes('shell')
        ) {
            if (mat.color) {
                mat.color.set('#f3eee5');
            }

            mat.metalness = 0.55;
            mat.roughness = 0.24;
        }

        // Glass
        if (
            name.includes('glass') ||
            name.includes('window')
        ) {
            mat.roughness = 0.12;
        }

        // Tyres
        if (
            name.includes('tire') ||
            name.includes('tyre') ||
            name.includes('rubber')
        ) {
            mat.roughness = 0.85;
        }

        mat.needsUpdate = true;

    });

});
            // --------------------------------
            // MODEL SIZE
            // --------------------------------

            const initialBox = new THREE.Box3().setFromObject(car);

            const initialSize = initialBox.getSize(
                new THREE.Vector3()
            );

            const maxDimension = Math.max(
                initialSize.x,
                initialSize.y,
                initialSize.z
            );

            const scale = 10 / maxDimension;

            car.scale.setScalar(scale);


            // --------------------------------
            // CENTER MODEL
            // --------------------------------

            const box = new THREE.Box3().setFromObject(car);

            const center = box.getCenter(
                new THREE.Vector3()
            );

            car.position.sub(center);


            // --------------------------------
            // CAR MATERIALS
            // --------------------------------

            car.traverse(function (child) {

                if (child.isMesh) {

                    child.castShadow = true;

                    child.receiveShadow = true;

                    const material = child.material;

                    if (material) {

                        material.envMapIntensity = 1.5;

                        if (material.metalness !== undefined) {
                            material.metalness = Math.max(
                                material.metalness,
                                0.35
                            );
                        }

                        if (material.roughness !== undefined) {
                            material.roughness = Math.min(
                                material.roughness,
                                0.35
                            );
                        }

                        material.needsUpdate = true;
                    }
                }

            });


            scene.add(car);


            // --------------------------------
            // CAMERA AUTO FIT
            // --------------------------------

            const finalBox = new THREE.Box3().setFromObject(car);

            const sphere = finalBox.getBoundingSphere(
                new THREE.Sphere()
            );

            const distance = (
                sphere.radius /
                Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))
            ) * 0.95;

            camera.position.set(
                sphere.center.x,
                sphere.center.y + sphere.radius * 0.12,
                sphere.center.z + distance
            );

            camera.lookAt(sphere.center);

            camera.updateProjectionMatrix();

            carBaseY = car.position.y;


            console.log('Homepage 3D car loaded successfully');

            console.log('Car dimensions:', initialSize);

            console.log('Camera distance:', distance);

        },

        undefined,

        function (error) {

            console.error(
                'Homepage 3D car loading failed:',
                error
            );

        }

    );


    // ========================================
    // 6. ANIMATION
    // ========================================

    function animate() {

        requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();

        if (car) {

            // Smooth continuous rotation
            car.rotation.y += 0.0018;

            // Floating movement
            car.position.y =
                carBaseY + Math.sin(elapsed * 0.8) * 0.12;

        }

        renderer.render(scene, camera);

    }

    animate();


    // ========================================
    // 7. RESPONSIVE RESIZE
    // ========================================

    function resizeScene() {

        const width = container.clientWidth;

        const height = container.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;

        camera.updateProjectionMatrix();

        renderer.setSize(width, height);

    }

    window.addEventListener('resize', resizeScene);

}