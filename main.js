// ===== Three.js Scene Setup =====
const container = document.getElementById('sceneContainer');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(window.innerWidth, window.innerHeight*0.8);
container.appendChild(renderer.domElement);

// Light
const light = new THREE.PointLight(0xffffff, 1);
light.position.set(5,5,5);
scene.add(light);

// Drone mesh (with image texture)
const textureLoader = new THREE.TextureLoader();
const droneTexture = textureLoader.load('https://cdn-icons-png.flaticon.com/512/3219/3219253.png'); // Example drone image
const droneGeo = new THREE.SphereGeometry(0.5,32,32);
const droneMat = new THREE.MeshStandardMaterial({map:droneTexture, emissive:0x00fffc, emissiveIntensity:1});
const drone = new THREE.Mesh(droneGeo, droneMat);
scene.add(drone);

// Beam cone
const coneGeo = new THREE.ConeGeometry(1,4,32,1,true);
const coneMat = new THREE.MeshBasicMaterial({color:0xff0000, transparent:true, opacity:0.3});
const beam = new THREE.Mesh(coneGeo, coneMat);
beam.rotation.x = Math.PI/2;
scene.add(beam);

// Trail
const trailMaterial = new THREE.LineBasicMaterial({color:0x00ffff});
let trailPoints = [];
const trailGeometry = new THREE.BufferGeometry().setFromPoints(trailPoints);
const trailLine = new THREE.Line(trailGeometry, trailMaterial);
scene.add(trailLine);

camera.position.z = 5;

// Telemetry variables
let battery=100, rssi=-50, heading=0;

// Animate loop
let clock = new THREE.Clock();
function animate(){
    requestAnimationFrame(animate);
    let t = clock.getElapsedTime();

    // Drone hover + glow
    drone.position.y = Math.sin(t)*0.5;
    drone.material.emissiveIntensity = 1 + Math.sin(t*5)*0.5;

    // Beam follows mouse drag
    renderer.render(scene,camera);

    // Update trail
    trailPoints.push(drone.position.clone());
    if(trailPoints.length>50) trailPoints.shift();
    trailGeometry.setFromPoints(trailPoints);

    // Update telemetry
    battery = Math.max(0,battery-0.05);
    rssi = -50-Math.random()*10;
    heading = (heading+1)%360;
    document.getElementById('battery').innerText = battery.toFixed(1)+'%';
    document.getElementById('rssi').innerText = rssi.toFixed(0)+' dBm';
    document.getElementById('heading').innerText = heading+'°';
    document.getElementById('batteryBar').style.width = battery+'%';
}
animate();

// Beam drag control
let dragging=false;
document.addEventListener('mousedown',()=>{dragging=true});
document.addEventListener('mouseup',()=>{dragging=false});
document.addEventListener('mousemove',(e)=>{
    if(dragging){
        beam.rotation.z += e.movementX*0.01;
    }
});

// Handle window resize
window.addEventListener('resize', ()=>{
    camera.aspect = window.innerWidth / (window.innerHeight*0.8);
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight*0.8);
});
