// 用於儲存要顯示的文字
let displayText = '淡江大學';
// 用於儲存文字輸入框物件
let input;
// 用於儲存文字大小滑桿物件
let sizeSlider;
// 用於儲存跳動按鈕
let bounceButton;
// 用於判斷是否跳動
let isBouncing = true;
// 用於儲存網頁區塊 div
let webDiv;
// 用於儲存 iframe 元素
let iframeElement;
// 用於儲存網址下拉選單
let urlSelect;
// 網站清單資料
const siteList = [
  { name: '淡江大學', url: 'https://www.tku.edu.tw' },
  { name: '淡江大學教育科技系', url: 'https://www.et.tku.edu.tw/' },
  { name: '課程查詢系統', url: 'https://esquery.tku.edu.tw/acad/' },
  { name: '校務行政查詢系統', url: 'http://sinfo.ais.tku.edu.tw/eMis/' }
];
// 定義色票陣列
const palette = [
  "#03045e", "#023e8a", "#0077b6", "#0096c7", "#00b4d8", 
  "#48cae4", "#90e0ef", "#ade8f4", "#caf0f8"
];

function setup() {
  // 建立一個填滿整個視窗的畫布
  createCanvas(windowWidth, windowHeight);

  // 建立一個文字輸入框
  // 這需要 p5.dom.js 函式庫
  input = createInput('淡江大學');
  // 將輸入框定位在左上角 (20, 20) 的位置，留下一點邊距
  input.position(20, 20);

  // 當輸入框內容輸入時 (即時同步)，呼叫 updateText 函數
  input.input(updateText);

  // 建立一個滑桿，範圍 15-80，初始值 32
  sizeSlider = createSlider(15, 80, 30);
  // 將滑桿定位在輸入框右側，間距 20px，高度一致
  sizeSlider.position(input.x + input.width + 20, input.y);

  // 建立一個按鈕來控制跳動
  bounceButton = createButton('跳動: 開');
  bounceButton.position(sizeSlider.x + sizeSlider.width + 20, input.y);
  bounceButton.mousePressed(toggleBounce);

  // 建立下拉式選單
  urlSelect = createSelect();
  urlSelect.position(bounceButton.x + bounceButton.width + 20, input.y);
  for (let site of siteList) {
    urlSelect.option(site.name, site.url);
  }
  urlSelect.changed(updateSite);

  // 建立一個 DIV，位於視窗中間，四周保留 200px 距離
  webDiv = createDiv('');
  webDiv.position(200, 100);
  webDiv.style('width', (windowWidth - 400) + 'px');
  webDiv.style('height', (windowHeight - 200) + 'px');

  // 在 DIV 內放入 iframe 顯示網頁
  iframeElement = createElement('iframe');
  iframeElement.attribute('src', siteList[0].url);
  iframeElement.style('width', '100%');
  iframeElement.style('height', '100%');
  iframeElement.parent(webDiv);

  // 設定文字對齊方式為靠左 (垂直置中)，以便從左側開始重複排列
  textAlign(LEFT, CENTER);
}

function draw() {
  // 設定背景顏色
  background(230);

  // 從滑桿取得目前的文字大小
  let currentSize = sizeSlider.value();
  // 設定文字大小
  textSize(currentSize);

  // 取得目前文字的寬度
  let w = textWidth(displayText);
  let spacing = 20; // 設定文字之間的間距
  let lineHeight = currentSize * 1.5; // 根據文字大小動態設定行高

  // 如果有文字且寬度大於 0，重複繪製直到佈滿整個視窗
  if (displayText.length > 0 && w > 0) {
    let count = 0; // 用於計數，決定顏色
    // 垂直方向重複：從 y=50 開始，每次增加行高
    for (let y = 50; y < height + lineHeight; y += lineHeight) {
      // 水平方向重複
      for (let x = 0; x < width; x += w + spacing) {
        // 根據計數器從色票中選取顏色，並循環使用
        fill(palette[count % palette.length]);
        // 如果開啟跳動，計算 x 和 y 軸的偏移量
        let xOffset = 0;
        let yOffset = 0;
        if (isBouncing) {
          // 水平跳動：受 y 座標與時間影響，產生錯落感
          xOffset = sin(frameCount * 0.05 + y * 0.05) * 15;
          // 垂直跳動：受 x 座標與時間影響
          yOffset = cos(frameCount * 0.05 + x * 0.05) * 15;
        }
        text(displayText, x + xOffset, y + yOffset);
        count++;
      }
    }
  }
}

// 當輸入框的值被使用者確認後，這個函數會被呼叫
function updateText() {
  // 將輸入框的目前內容，存到 displayText 變數中
  displayText = input.value();
}

// 切換文字跳動狀態
function toggleBounce() {
  isBouncing = !isBouncing;
  if (isBouncing) {
    bounceButton.html('跳動: 開');
  } else {
    bounceButton.html('跳動: 關');
  }
}

// 當下拉選單改變時，更新 iframe 網址與輸入框文字
function updateSite() {
  let selectedUrl = urlSelect.value();
  iframeElement.attribute('src', selectedUrl);
  
  // 找出對應的名稱來更新輸入框
  let selectedSite = siteList.find(s => s.url === selectedUrl);
  if (selectedSite) {
    input.value(selectedSite.name);
    updateText();
  }
}

// 當瀏覽器視窗大小改變時，這個 p5.js 內建函數會自動執行
function windowResized() {
  // 將畫布大小調整為新的視窗大小
  resizeCanvas(windowWidth, windowHeight);
  // 更新 DIV 的大小，維持四周 200px 的距離
  if (webDiv) {
    webDiv.style('width', (windowWidth - 400) + 'px');
    webDiv.style('height', (windowHeight - 200) + 'px');
  }
}