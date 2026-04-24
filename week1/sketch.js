function setup () {
    createCanvas(windowWidth, windowHeight);
    colorMode(HSB)
}

function draw () {
    background(40,50,100);
    fill(frameCount%360,40,100);
    stroke(300,100,100);
    for(let i=25;i<width;i=i+50)
      for(let j=25;j<height;j=j+50)
      ellipse(i, j, 50, 50);
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}