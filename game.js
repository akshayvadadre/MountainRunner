import * as THREE from 'three';

// --- ENGINE & PIXELS ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020205);
scene.fog = new THREE.FogExp2(0x020205, 0.1);
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: false });
const renderScale = 0.25;
renderer.setSize(window.innerWidth * renderScale, window.innerHeight * renderScale, false);
document.body.appendChild(renderer.domElement);
scene.add(new THREE.AmbientLight(0x404040, 0.5));

// --- THE ROAD ---
const road = new THREE.Mesh(new THREE.PlaneGeometry(10, 2000), new THREE.MeshStandardMaterial({ color: 0x0a0a0a }));
road.rotation.x = -Math.PI / 2;
scene.add(road);

// --- THE RAIN ---
const rainCount = 1500;
const rainGeo = new THREE.BufferGeometry();
const rainPos = new Float32Array(rainCount * 3);
for (let i = 0; i < rainCount * 3; i += 3) {
    rainPos[i] = (Math.random() - 0.5) * 30; rainPos[i + 1] = Math.random() * 20; rainPos[i + 2] = (Math.random() - 0.5) * 30;
}
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xaaaaaa, size: 0.1 }));
scene.add(rain);

// --- PLAYER & TRAFFIC ---
const player = new THREE.Group();
player.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 1.2), new THREE.MeshStandardMaterial({ color: 0x990000 })));
scene.add(player);
camera.position.set(0, 2, 6);

let currentLane = 0;
const lanes = [-2.5, 0, 2.5];
let obstacles = [];
let isGameOver = false;

window.addEventListener('keydown', (e) => {
    if (e.key === "ArrowLeft" && currentLane > -1) currentLane--;
    if (e.key === "ArrowRight" && currentLane < 1) currentLane++;
});

function spawnTraffic() {
    if (isGameOver) return;
    const obs = new THREE.Mesh(new THREE.BoxGeometry(1, 0.7, 1.5), new THREE.MeshStandardMaterial({ color: 0x222222 }));
    obs.position.set(lanes[Math.floor(Math.random() * 3)], 0.35, -60);
    scene.add(obs);
    obstacles.push(obs);
}
setInterval(spawnTraffic, 1200);

function animate() {
    if (isGameOver) return;
    requestAnimationFrame(animate);
    const pos = rain.geometry.attributes.position.array;
    for (let i = 1; i < pos.length; i += 3) { pos[i] -= 0.4; if (pos[i] < 0) pos[i] = 20; }
    rain.geometry.attributes.position.needsUpdate = true;
    player.position.x = THREE.MathUtils.lerp(player.position.x, lanes[currentLane + 1], 0.1);
    obstacles.forEach((obs, i) => {
        obs.position.z += 0.7;
        if (Math.abs(obs.position.z - player.position.z) < 1.5 && Math.abs(obs.position.x - player.position.x) < 0.8) {
            isGameOver = true;
            document.getElementById('game-over').style.display = 'block';
        }
    });
    renderer.render(scene, camera);
}
animate();