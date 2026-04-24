let seaweeds = [];
let bubbles = []; // 儲存氣泡的陣列

function setup() {
    let cnv = createCanvas(windowWidth, windowHeight);
    cnv.style('position', 'fixed'); // 固定 Canvas 位置，確保覆蓋且 z-index 生效
    cnv.style('top', '0');
    cnv.style('left', '0');
    cnv.style('pointer-events', 'none'); // 讓滑鼠點擊穿透 Canvas，以便操作 iframe 網頁
    cnv.style('z-index', '1'); // Canvas 設定在上層

    let iframe = createElement('iframe'); // 建立 iframe
    iframe.attribute('src', 'https://www.et.tku.edu.tw');
    iframe.style('position', 'absolute');
    iframe.style('top', '0');
    iframe.style('left', '0');
    iframe.style('width', '100%');
    iframe.style('height', '100%');
    iframe.style('border', 'none');
    iframe.style('z-index', '0'); // iframe 設定在底層 (0)，避免負值導致無法操作
    
    let colors = ['#f94144', '#f3722c', '#f8961e', '#f9844a', '#f9c74f', '#90be6d', '#43aa8b', '#4d908e', '#577590', '#277da1'];

    // 增加數量到 80 以增強重疊效果
    for (let i = 0; i < 80; i++) {
        let z = random(0.3, 1); // 產生深度值 (0.3 遠 - 1.0 近)
        seaweeds.push({
            x: random(width),
            // 縮小整體高度，並依據深度 z 調整 (遠小近大)
            yTop: height - random(height * 0.15, height * 0.4) * z,
            c: random(colors),
            noiseOffset: random(1000), // 讓每株搖晃不同步
            // 縮小整體寬度，並依據深度 z 調整
            thickness: random(10, 30) * z,
            z: z,
            swaySpeed: random(0.002, 0.01) // 隨機產生搖晃頻率 (速度)
        });
    }
    // 根據深度排序，先畫遠的 (z 小的)，產生前後遮擋立體感
    seaweeds.sort((a, b) => a.z - b.z);
    noStroke();
}

function draw() {
    clear(); // 清除畫布背景使其透明，讓後方的 iframe 網頁顯示出來

    let numPoints = 20;        // 水草的節點數量，減少節點

    for (let s of seaweeds) {
        let c = color(s.c);
        c.setAlpha(150); // 設定透明度，保留原色
        fill(c);
        let startX = s.x;
        let thickness = s.thickness;
        let yTop = s.yTop;

        // 根據深度 z 決定搖晃幅度 (遠處搖晃小)
        let swayRange = map(s.z, 0, 1, 20, 80);

        beginShape();
        // 1. 左側邊緣：從底部往上畫
        for (let i = 0; i <= numPoints; i++) {
            let y = map(i, 0, numPoints, height, yTop);
            let noiseVal = noise(i * 0.1 + s.noiseOffset, frameCount * s.swaySpeed + s.noiseOffset);
            let xOffset = map(noiseVal, 0, 1, -swayRange, swayRange) * (i / numPoints);
            curveVertex(startX + xOffset - thickness, y);
        }

        // 2. 頂部圓弧
        let noiseTop = noise(numPoints * 0.1 + s.noiseOffset, frameCount * s.swaySpeed + s.noiseOffset);
        let xOffTop = map(noiseTop, 0, 1, -swayRange, swayRange);
        curveVertex(startX + xOffTop, yTop - thickness);

        // 3. 右側邊緣：從頂部往下畫
        for (let i = numPoints; i >= 0; i--) {
            let y = map(i, 0, numPoints, height, yTop);
            let noiseVal = noise(i * 0.1 + s.noiseOffset, frameCount * s.swaySpeed + s.noiseOffset);
            let xOffset = map(noiseVal, 0, 1, -swayRange, swayRange) * (i / numPoints);
            curveVertex(startX + xOffset + thickness, y);
        }
        endShape(CLOSE);
    }

    // 產生並繪製氣泡
    if (random() < 0.05) { // 控制氣泡產生機率
        bubbles.push(new Bubble());
    }

    for (let i = bubbles.length - 1; i >= 0; i--) {
        let b = bubbles[i];
        b.update();
        b.display();
        if (b.isDead()) {
            bubbles.splice(i, 1);
        }
    }
}

// 氣泡類別
class Bubble {
    constructor() {
        this.x = random(width);
        this.y = height + 20; // 從視窗底部下方開始
        this.size = random(10, 20); // 氣泡稍微變大
        this.speed = random(1, 3);
        this.popY = random(height * 0.1, height * 0.8); // 設定隨機破掉的高度
        this.popping = false; // 是否正在破掉
        this.alpha = 127;     // 透明度 0.5
    }

    update() {
        if (!this.popping) {
            this.y -= this.speed; // 向上移動
            this.x += sin(frameCount * 0.05 + this.x) * 0.5; // 左右輕微搖晃
            
            // 到達指定高度後破掉
            if (this.y < this.popY) {
                this.popping = true;
            }
        } else {
            // 破掉效果：瞬間變大並消失
            this.size += 2;
            this.alpha -= 25;
        }
    }

    display() {
        noStroke();
        fill(255, 255, 255, this.alpha);
        circle(this.x, this.y, this.size);

        fill(255, 255, 255, 178); // 白色亮點，透明度 0.7
        circle(this.x + this.size * 0.2, this.y - this.size * 0.2, this.size * 0.25);
    }

    isDead() {
        return this.alpha <= 0;
    }
}