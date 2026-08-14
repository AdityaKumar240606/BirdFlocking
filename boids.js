let width = 150;
let height = 150;
const numBoids = 100;
const visualRange = 75;
var boids = [];

function distance(boid1,boid2) {
    return Math.sqrt((boid1.x-boid2.x)*(boid1.x-boid2.x)+(boid1.y-boid2.y)*(boid1.y-boid2.y));
}
function initBoids(){
    for(var i=0;i<numBoids;i++){
        boids[boids.length] = {
            x:Math.random()*width,
            y:Math.random()*height,
            dx:Math.random()*10 - 5,
            dy:Math.random()*10 - 5,
            history: [],
        }
    }
}

function flyTowardsCenter(boid){
    let centerX = 0;
    let centerY = 0;
    let numNeighbors = 0;
    const centeringFactor = 0.005;
    for(let otherBoid of boids){
        if(distance(boid,otherBoid) < visualRange){
            centerX += otherBoid.x;
            centerY += otherBoid.y;
            numNeighbors++;
        }

    }
    if(numNeighbors > 0){
        centerX = centerX / numNeighbors;
        centerY = centerY / numNeighbors;
        boid.dx += (centerX - boid.x) * centeringFactor;
        boid.dy += (centerY - boid.y) * centeringFactor;
    }
}

function avoidOthers(boid){
    let moveX = 0;
    let moveY = 0;
    const avoidFactor = 0.05;
    const minDistance = 20;
    for(let otherBoid of boids){
        if(otherBoid !== boid && distance(boid,otherBoid) < minDistance){
            moveX += boid.x - otherBoid.x;
            moveY += boid.y - otherBoid.y;
        }
    }
    boid.dx += moveX * avoidFactor;
    boid.dy += moveY * avoidFactor;
}

function matchVelocity(boid){
    let avgDX = 0;
    let avgDY = 0;
    let numNeighbors =0;
    const matchingFactor = 0.05;
    for(let otherBoid of boids){
        if(distance(boid,otherBoid) < visualRange){
            avgDX += otherBoid.dx;
            avgDY += otherBoid.dy;
            numNeighbors++;
        }
    }
    if(numNeighbors){
        avgDX = avgDX / numNeighbors;
        avgDY = avgDY / numNeighbors;
        boid.dx += (avgDX - boid.dx) * matchingFactor;
        boid.dy += (avgDY - boid.dy) * matchingFactor;
    }
}

function limitSpeed(boid){
    const speedLimit = 15;
    const speed = Math.sqrt(boid.dx * boid.dx + boid.dy * boid.dy);
    if(speed > speedLimit){
        boid.dx = (boid.dx / speed) * speedLimit;
        boid.dy = (boid.dy / speed) * speedLimit;
    }
}

const DRAW_TRAIL = false;

function drawBoids(ctx,boid){
    const angle = Math.atan2(boid.dy, boid.dx);
    ctx.translate(boid.x,boid.y);
    ctx.rotate(angle);
    ctx.translate(-boid.x,-boid.y);
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.moveTo(boid.x , boid.y);
    ctx.lineTo(boid.x - 15, boid.y + 5);
    ctx.lineTo(boid.x - 15, boid.y - 5);
    ctx.lineTo(boid.x , boid.y);
    ctx.fill();
    ctx.setTransform(1,0,0,1,0,0);

    if(DRAW_TRAIL){
        ctx.strokeStyle = "rgba(0,0,0,0.5)";
        ctx.beginPath();
        ctx.moveTo(boid.history[0][0],boid.history[0][1]);
        for(const point of boid.history){
            ctx.lineTo(point[0],point[1]);
        }
        ctx.stroke();
    }
}


function sizeCanvas(){
    const canvas = document.getElementById("boids");
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
}

function keepWithinBounds(boid){
    const margin = 200;
    const turnFactor = 1;
    if(boid.x < margin){
        boid.dx += turnFactor;
    }
    if(boid.x > width - margin){
        boid.dx -= turnFactor;
    }
    if(boid.y < margin){
        boid.dy += turnFactor;
    }
    if(boid.y > height - margin){
        boid.dy -= turnFactor;
    }
}



function animationLoop(){
    for(let boid of boids){
        flyTowardsCenter(boid);
        avoidOthers(boid);
        matchVelocity(boid);
        limitSpeed(boid);
        keepWithinBounds(boid);

        boid.x += boid.dx;
        boid.y += boid.dy;
        boid.history.push([boid.x,boid.y]);
        boid.history = boid.history.slice(-50);

    }
    const ctx = document.getElementById("boids").getContext("2d");
    ctx.clearRect(0,0,width,height);
    for(let boid of boids){
        drawBoids(ctx,boid);
    }
    window.requestAnimationFrame(animationLoop);
}

window.onload = () => {
    window.addEventListener("resize",sizeCanvas,false);
    sizeCanvas();
    initBoids();
    window.requestAnimationFrame(animationLoop);
}

