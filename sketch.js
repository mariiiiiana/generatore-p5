let perlinScale = 180;
let tileSize = 28;

// tiles
let grassimage;
let waterimage1;
let waterimage2;
let sandimage;
let snowImage;

// sprites
let bushimage;
let saplingimage;
let fishimage;
let waveimage;
let coconutTreeImage;
let mountainImage;
let cloudImage;

// world data
let tiles = [];
let entities = [];

let cols, rows;
let seedValue;

// terrain thresholds
let seaLevel = 0.22;
let beachLevel = 0.30;
let mountainLevel = 0.68;
let snowLevel = 0.70;

// cloud system
let cloudPositions = [];
let cloudCount = 18;
let cloudNoiseScale = 0.00035;
let cloudDriftX = 260;
let cloudDriftY = 45;

function preload() {
  grassimage = loadImage("assets/tiles/Leaves.png");
  waterimage1 = loadImage("assets/tiles/Water.png");
  waterimage2 = loadImage("assets/tiles/water2.png");
  sandimage = loadImage("assets/tiles/Wood.png");
  snowImage = loadImage("assets/tiles/Snow.png");

  bushimage = loadImage("assets/sprite/RoundBush.png");
  saplingimage = loadImage("assets/sprite/Sapling.png");
  fishimage = loadImage("assets/sprite/Fish.png");
  waveimage = loadImage("assets/sprite/Wave.png");
  coconutTreeImage = loadImage("assets/sprite/CoconutTree.png");
  mountainImage = loadImage("assets/sprite/Mountain.png");
  cloudImage = loadImage("assets/sprite/Cloud.png");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  noStroke();
  imageMode(CORNER);
  noiseDetail(6, 0.5);

  seedValue = floor(random(1000000));
  generateWorld();
  initClouds();
}

function draw() {
  background(170, 210, 255);

  drawTiles();
  drawSeaHighlights();
  drawEntities();
  drawClouds();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  generateWorld();
  initClouds();
}

function generateWorld() {
  randomSeed(seedValue);
  noiseSeed(seedValue);

  cols = ceil(width / tileSize);
  rows = ceil(height / tileSize);

  tiles = [];
  entities = [];

  let centerX = width / 2;
  let centerY = height / 2;

  for (let gx = 0; gx < cols; gx++) {
    for (let gy = 0; gy < rows; gy++) {
      let x = gx * tileSize;
      let y = gy * tileSize;

      let altitude = computeAltitude(x, y, centerX, centerY);
      let distNorm = normalizedDistanceToCenter(x, y, centerX, centerY);
      let biome = getBiome(altitude);

      tiles.push({
        gx,
        gy,
        x,
        y,
        altitude,
        biome,
        distNorm,
        shoreDir: createVector(0, 0),
        nearBeach: false
      });
    }
  }

  computeShoreData();

  for (let tile of tiles) {
    spawnEntitiesForTile(tile);
  }
}

function normalizedDistanceToCenter(x, y, centerX, centerY) {
  let d = dist(x, y, centerX, centerY);
  let maxDist = min(width, height) * 0.52;
  return constrain(d / maxDist, 0, 1);
}

function computeAltitude(x, y, centerX, centerY) {
  let d = dist(x, y, centerX, centerY);
  let maxDist = min(width, height) * 0.52;
  let radial = constrain(1 - d / maxDist, 0, 1);

  let terrainNoise = noise(x / perlinScale, y / perlinScale);
  let detailNoise = noise(1000 + x / 90, 1000 + y / 90) * 0.25;

  let altitude = radial * 0.98 + terrainNoise * 0.40 + detailNoise - 0.36;
  return altitude;
}

function getBiome(altitude) {
  if (altitude < seaLevel) return "sea";
  if (altitude < beachLevel) return "beach";
  if (altitude > snowLevel) return "snow";
  if (altitude > mountainLevel) return "mountain";
  return "land";
}

function computeShoreData() {
  for (let tile of tiles) {
    if (tile.biome !== "sea") continue;

    let closestBeach = null;
    let closestDist = Infinity;

    for (let other of tiles) {
      if (other.biome !== "beach") continue;

      let d = dist(tile.x, tile.y, other.x, other.y);
      if (d < closestDist) {
        closestDist = d;
        closestBeach = other;
      }
    }

    if (closestBeach && closestDist <= tileSize * 2.2) {
      tile.nearBeach = true;

      let dir = createVector(
        closestBeach.x - tile.x,
        closestBeach.y - tile.y
      );

      if (dir.mag() > 0) dir.normalize();
      tile.shoreDir = dir;
    }
  }
}

function spawnEntitiesForTile(tile) {
  let x = tile.x;
  let y = tile.y;
  let altitude = tile.altitude;
  let biome = tile.biome;
  let d = tile.distNorm;

  if (biome === "sea") {
    if (random() < 0.025) {
      entities.push({
        kind: "fish",
        x,
        y,
        phase: random(TWO_PI),
        speed: random(0.03, 0.07),
        dir: random() < 0.5 ? -1 : 1
      });
    }

    if (tile.nearBeach && random() < 0.16) {
      entities.push({
        kind: "wave",
        x,
        y,
        phase: random(TWO_PI),
        shoreDir: tile.shoreDir.copy(),
        strength: random(3, 7),
        bobOffset: random(TWO_PI)
      });
    }

    return;
  }

  if (biome === "beach") {
    if (random() < 0.11) {
      entities.push({
        kind: "tree",
        x,
        y,
        swayOffset: random(TWO_PI)
      });
    }
    return;
  }

  if (biome === "snow") {
    if (random() < 0.24) {
      entities.push({
        kind: "mountain",
        x,
        y,
        pulseOffset: random(TWO_PI)
      });
    }
    return;
  }

  if (biome === "mountain") {
    if (random() < 0.08) {
      entities.push({
        kind: "mountain",
        x,
        y,
        pulseOffset: random(TWO_PI)
      });
    }
    return;
  }

  if (altitude >= beachLevel && altitude < 0.52 && d > 0.42 && d < 0.72) {
    if (random() < 0.14) {
      entities.push({
        kind: "bush",
        x,
        y,
        swayOffset: random(TWO_PI)
      });
    }
  }

  if (d < 0.38 && altitude >= 0.48 && altitude < mountainLevel) {
    if (random() < 0.12) {
      entities.push({
        kind: "sapling",
        x,
        y,
        swayOffset: random(TWO_PI)
      });
    }
  }
}

function getAnimatedWaterTile() {
  let phase = floor(frameCount / 30) % 2; // bigger number = slower switching
  return phase === 0 ? waterimage1 : waterimage2;
}

function drawTiles() {
  let currentWaterTile = getAnimatedWaterTile();

  for (let tile of tiles) {
    let img;

    if (tile.biome === "sea") {
      img = currentWaterTile;
    } else if (tile.biome === "beach") {
      img = sandimage;
    } else if (tile.biome === "snow") {
      img = snowImage;
    } else if (tile.biome === "mountain") {
      img = tile.altitude > mountainLevel + 0.015 ? snowImage : grassimage;
    } else {
      img = grassimage;
    }

    image(img, tile.x, tile.y, tileSize, tileSize);
  }
}

function drawTiles() {
  for (let tile of tiles) {
    let img;

    if (tile.biome === "sea") {
      img = getAnimatedWaterTile(tile);
    } else if (tile.biome === "beach") {
      img = sandimage;
    } else if (tile.biome === "snow") {
      img = snowImage;
    } else if (tile.biome === "mountain") {
      img = tile.altitude > mountainLevel + 0.015 ? snowImage : grassimage;
    } else {
      img = grassimage;
    }

    image(img, tile.x, tile.y, tileSize, tileSize);
  }
}

function drawSeaHighlights() {
  for (let tile of tiles) {
    if (tile.biome !== "sea") continue;

    let t = frameCount * 0.006;
    let shimmer1 = noise(tile.x * 0.02, tile.y * 0.02, t);
    let shimmer2 = noise(500 + tile.x * 0.03, 700 + tile.y * 0.03, t * 1.15);

    fill(255, 255, 255, map(shimmer1, 0, 1, 4, 12));

    let bandY = map(
      sin(frameCount * 0.025 + tile.x * 0.06 + tile.y * 0.02),
      -1,
      1,
      tile.y + 6,
      tile.y + tileSize - 6
    );

    ellipse(tile.x + tileSize * 0.5, bandY, tileSize * 0.72, tileSize * 0.14);

    let bandX = map(
      cos(frameCount * 0.02 + tile.x * 0.04 - tile.y * 0.03),
      -1,
      1,
      tile.x + 5,
      tile.x + tileSize - 5
    );

    fill(255, 255, 255, map(shimmer2, 0, 1, 4, 10));
    ellipse(bandX, tile.y + tileSize * 0.40, tileSize * 0.16, tileSize * 0.36);
  }
}

function drawEntities() {
  for (let e of entities) {
    if (e.kind === "fish") {
      let swimX = sin(frameCount * e.speed + e.phase) * 8 * e.dir;
      let swimY = cos(frameCount * e.speed * 1.4 + e.phase) * 2;
      image(fishimage, e.x + swimX, e.y + swimY, tileSize, tileSize);
    }

    else if (e.kind === "wave") {
      drawShoreWave(e);
    }

    else if (e.kind === "tree") {
      let sway = sin(frameCount * 0.05 + e.swayOffset) * 2.5;
      image(coconutTreeImage, e.x + sway, e.y - tileSize * 0.35, tileSize, tileSize * 1.35);
    }

    else if (e.kind === "bush") {
      let sway = sin(frameCount * 0.04 + e.swayOffset) * 1.2;
      image(bushimage, e.x + sway, e.y, tileSize, tileSize);
    }

    else if (e.kind === "sapling") {
      let sway = sin(frameCount * 0.055 + e.swayOffset) * 1.8;
      image(saplingimage, e.x + sway, e.y, tileSize, tileSize);
    }

    else if (e.kind === "mountain") {
      let pulse = sin(frameCount * 0.02 + e.pulseOffset) * 1.2;
      image(mountainImage, e.x, e.y - pulse, tileSize, tileSize);
    }
  }
}

function drawShoreWave(e) {
  let crash = sin(frameCount * 0.12 + e.phase);
  let along = cos(frameCount * 0.06 + e.bobOffset) * 1.2;

  let dx = e.shoreDir.x * crash * e.strength;
  let dy = e.shoreDir.y * crash * e.strength;

  let perpX = -e.shoreDir.y * along;
  let perpY = e.shoreDir.x * along;

  image(
    waveimage,
    e.x + dx + perpX,
    e.y + dy + perpY,
    tileSize,
    tileSize
  );
}

function initClouds() {
  cloudPositions = [];

  for (let i = 0; i < cloudCount; i++) {
    cloudPositions.push({
      offset: random(10000),
      xBase: random(width + 120),
      yBase: random(height * 0.38),
      size: random(90, 190),
      alpha: random(150, 210)
    });
  }
}

function drawClouds() {
  if (!cloudImage) return;

  for (let c of cloudPositions) {
    let nt = c.offset + frameCount * cloudNoiseScale;

    let x = c.xBase + cloudDriftX * (noise(nt) - 0.5);
    let y = c.yBase + cloudDriftY * (noise(nt + 10000) - 0.5);

    tint(255, c.alpha);
    image(cloudImage, x, y, c.size, c.size * 0.5);
  }

  noTint();
}