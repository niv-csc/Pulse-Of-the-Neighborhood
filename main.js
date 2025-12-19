let score = 0;
const scoreEl = document.getElementById('score');
const music = document.getElementById('music');
const insight = document.getElementById('insight');
const mapillaryClientId = 'MLY|25980196748230691|7506a125fd01a295f5b09975d2e190ba';

document.getElementById('playBtn').addEventListener('click', () => {
  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  music.play();
});

const map = new maplibregl.Map({
  container: 'map',
  style: 'https://demotiles.maplibre.org/style.json',
  center: [80.2707, 13.0827], zoom: 14
});
map.addControl(new maplibregl.NavigationControl());

// Initialize Mapillary viewer
const viewer = new Mapillary.Viewer({
  container: 'streetview',
  accessToken: mapillaryClientId,
});

// Avatar state
const avatar = {
  lng: 80.2707,
  lat: 13.0827,
  speed: 0.0001
};

// Keyboard input handling
const keys = {};
document.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
});
document.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

// Update street view based on coordinates
async function updateStreetView(lng, lat) {
  const url = `https://graph.mapillary.com/images?access_token=${mapillaryClientId}&fields=id&closeto=${lng},${lat}&limit=1`;
  const response = await fetch(url);
  const data = await response.json();
  if (data.data && data.data.length > 0) {
    const imageId = data.data[0].id;
    viewer.moveTo(imageId);
  }
}

// Map click handler to update street view
map.on('click', function(e) {
  updateStreetView(e.lngLat.lng, e.lngLat.lat);
});

// Avatar movement tick function
function tick() {
  let moved = false;
  
  // Handle arrow keys and WASD
  if (keys['arrowup'] || keys['w']) {
    avatar.lat += avatar.speed;
    moved = true;
  }
  if (keys['arrowdown'] || keys['s']) {
    avatar.lat -= avatar.speed;
    moved = true;
  }
  if (keys['arrowleft'] || keys['a']) {
    avatar.lng -= avatar.speed;
    moved = true;
  }
  if (keys['arrowright'] || keys['d']) {
    avatar.lng += avatar.speed;
    moved = true;
  }
  
  // Update street view when avatar moves
  if (moved) {
    updateStreetView(avatar.lng, avatar.lat);
    // Update map center to follow avatar
    map.setCenter([avatar.lng, avatar.lat]);
  }
  
  requestAnimationFrame(tick);
}

// Start the animation loop
tick();

function showInsight(text) {
  insight.textContent = text;
  gsap.to(insight, { opacity:1, duration:0.3 });
  gsap.to(insight, { opacity:0, delay:2, duration:0.4 });
}

document.getElementById('controls').addEventListener('click', (e) => {
  const mode = e.target.dataset.mode;
  if (!mode) return;
  if (mode === 'clear') { music.src = 'assets/audio/day.mp3'; showInsight('Clear skies.'); }
  if (mode === 'flood') { music.src = 'assets/audio/flood.mp3'; showInsight('Flood drill: seek higher ground.'); }
  if (mode === 'night') { music.src = 'assets/audio/night.mp3'; showInsight('Night drill: stick to lit streets.'); }
  music.play();
});

