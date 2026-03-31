function setup() {
  createCanvas(200, 200);
  
  background(0);
  noStroke();

  let centralX = width / 2;
  let centralY = height / 2;

  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      let distancefromCenter = dist(x, y, centralX, centralY);
      let normdistance = distancefromCenter / (width / 2);

let altitude = 1 - normdistance; // Invert distance to get altitude

      fill(altitude * 255);
      rect(x, y, 1, 1);
    }
  }
}