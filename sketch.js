let perlinScale = 200;
let tileSize = 16;

function setup() {
  createCanvas(1000, 1000);
  noStroke();
  noiseDetail(6);

  let centralX = width / 2;
  let centralY = height / 2;
  let seaLevel = 0.2;
  let beachLevel = 0.28;

  for (let x = 0; x < width; x=x+tileSize) {
    for (let y = 0; y < height; y=y+tileSize ) {
      let distanceFromCenter = dist(x, y, centralX, centralY);
      let normDistance = distanceFromCenter / (width / 2);
      let altitude = 1 - normDistance; 


      noiseDetail(6);
      let perlin = noise(x / perlinScale, y / perlinScale);
      altitude*= perlin
      altitude+=perlin
      altitude-=0.5

    

      if (altitude < seaLevel) {
        fill(0, 0, 255);
      } else if (altitude < beachLevel) {
        fill(255, 255, 0);
      } else {
        fill(34, 139, 34);
      }

      rect(x, y, tileSize, tileSize);
    }
  }
}