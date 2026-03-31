let spritesize = 32;
let perlinScale = 200;
let tileSize = 32;
let grassimage;

let waterimage;
let sandimage;
let bushimage;
let saplingimage;

function preload() {
  grassimage = loadImage("assets/tiles/Leaves.png");
  waterimage = loadImage("assets/tiles/Water.png");
  sandimage = loadImage("assets/tiles/Wood.png");

  bushimage = loadImage("assets/sprite/RoundBush.png");
  saplingimage = loadImage("assets/sprite/Sapling.png");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  noStroke();
  noiseDetail(6);

  let centralX = width / 2;
  let centralY = height / 2;
  let seaLevel = 0.2;
  let beachLevel = 0.28;

  // tiles and sprites
  for (let x = 0; x < width; x = x + tileSize) {
    for (let y = 0; y < height; y = y + tileSize) {
      let altitude = computeAltitude(x, y, centralX, centralY);

      let img;
      if (altitude < seaLevel) {
        img = waterimage;
      } else if (altitude < beachLevel) {
        img = sandimage;
      } else {
        img = grassimage;
      }

      image(img, x, y, tileSize, tileSize);

      // sprite
      if (random() < 0.03 && altitude > beachLevel) {
        image(saplingimage, x, y, tileSize, tileSize);
      }

      if (random() < 0.05 && altitude > beachLevel) {
        image(bushimage, x, y, tileSize, tileSize);
      }
    }
  }
}

function computeAltitude(x, y, centralX, centralY) {
  let distanceFromCenter = dist(x, y, centralX, centralY);
  let normDistance = distanceFromCenter / (width / 2);
  let altitude = 1 - normDistance;

  let perlin = noise(x / perlinScale, y / perlinScale);
  altitude *= perlin;
  altitude += perlin;
  altitude -= 0.5;

  return altitude;
}