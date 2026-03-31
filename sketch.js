let perlinScale = 50;

function setup() {
  createCanvas(200, 200);
  noStroke();
  noiseDetail(6);

  let centralX = width / 2;
  let centralY = height / 2;
  let seaLevel = 0.2;
  let beachLevel = 0.25;

  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      let distanceFromCenter = dist(x, y, centralX, centralY);
      let normDistance = distanceFromCenter / (width / 2);
      let islandShape = 1 - normDistance;

      let perlin = noise(x / perlinScale, y / perlinScale);

      let altitude = islandShape + perlin * 0.2;

      if (altitude < seaLevel) {
        fill(0, 0, 255);
      } else if (altitude < beachLevel) {
        fill(255, 255, 0);
      } else {
        fill(34, 139, 34);
      }

      rect(x, y, 1, 1);
    }
  }
}