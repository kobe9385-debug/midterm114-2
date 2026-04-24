class PaperFlightReview {
    constructor() {
        this.reviews = [
            {
                id: "01",
                title: "第一封紀錄",
                theme: "增添色彩 - 玩耍色彩與留下痕跡",
                focus: "理解色彩系統與基本操作。",
                note: "HSB、RGB、colormode、color。",
                handwritten: "增添色彩 - 玩耍色彩與留下痕跡",
                archive: "Week 01\nArchive 03.09",
                path: "week1/index.html",
                direction: { x: -120, y: -110 } // 左上
            },
            {
                id: "02",
                title: "第二封紀錄",
                theme: "網頁元素(DOM)",
                focus: "瞭解如何使用網頁元素與使用者互動。",
                note: "DOM 是一個樹狀的文件結構，藉由一層一層包覆的結構把網頁的內容架構起來。",
                handwritten: "網頁元素(DOM)",
                archive: "Week 02\nArchive 03.16",
                path: "week2/index.html",
                direction: { x: 0, y: -120 } // 正上
            },
            {
                id: "03",
                title: "第三封紀錄",
                theme: "增添色彩 - 海葵製作",
                focus: "使用noise與random 函式得差異性。",
                note: "vertex、map、noise。",
                handwritten: "增添色彩 - 海葵製作",
                archive: "Week 03\nArchive 03.23",
                path: "week3/index.html",
                direction: { x: 120, y: -110 } // 右上
            }
        ];
        
        this.openedReviews = new Set();
        this.desk = document.getElementById('desk');
        this.viewer = document.getElementById('viewer');
        this.statusText = document.getElementById('status-text');
        this.loadingTip = document.getElementById('loading-tip');
        this.projectFrame = document.getElementById('projectFrame');
        
        this.init();
        this.setupGlobalInteractions();
    }

    init() {
        this.createPapers();
        document.getElementById('backBtn').addEventListener('click', () => this.returnToDesk());
    }

    createPapers() {
        this.desk.innerHTML = '';
        this.reviews.forEach((review, index) => {
            const paper = document.createElement('div');
            paper.className = 'paper';
            
            let content = `<h3>${review.title}</h3>`;
            content += `<p class="paper-note">${review.handwritten}</p>`;
            content += `<div class="paper-archive">${review.archive.replace('\n', '<br>')}</div>`;
            
            if (this.openedReviews.has(index)) {
                content += `<div class="status-badge">OPENED</div>`;
            }
            
            paper.innerHTML = content;
            
            // 隨機旋轉角度增加手寫信散落在桌面的感覺
            const randomRot = (Math.random() - 0.5) * 15;
            paper.style.transform = `rotate(${randomRot}deg)`;
            
            paper.addEventListener('click', () => this.handleFlightSequence(index, paper));
            this.desk.appendChild(paper);
        });
    }

    handleFlightSequence(index, paperElement) {
        const review = this.reviews[index];
        this.openedReviews.add(index);
        this.statusText.innerText = `飛行狀態：展開中...`;
        
        // 1. 抽出紙張
        paperElement.classList.add('pull-out');

        setTimeout(() => {
            // 2. 執行摺紙
            paperElement.classList.remove('pull-out');
            paperElement.classList.add('folding');
        }, 600);

        setTimeout(() => {
            // 3. 執行飛行動畫 (注入方向)
            const dest = `translate(${review.direction.x}vw, ${review.direction.y}vh)`;
            paperElement.style.setProperty('--fly-destination', dest);
            paperElement.classList.add('flying');
            
            // 巧思：觸發雲朵擾動
            const clouds = document.querySelectorAll('.cloud');
            clouds.forEach(c => c.classList.add('perturbed'));
            setTimeout(() => {
                clouds.forEach(c => c.classList.remove('perturbed'));
            }, 2500);

            // 留下淡淡軌跡
            this.createPermanentTrail(paperElement, review.direction);
            this.loadingTip.classList.add('show-tip');
        }, 2100);

        setTimeout(() => {
            // 4. 顯示作品
            this.desk.classList.add('hidden');
            this.viewer.classList.remove('hidden');
            this.loadingTip.classList.remove('show-tip');
            this.updateInfo(review);

            // 巧思：觸發印章蓋下動畫
            const stamp = document.getElementById('info-stamp');
            stamp.classList.remove('animate');
            void stamp.offsetWidth; // 強制重繪以重啟動畫
            stamp.classList.add('animate');

            this.statusText.innerText = `飛行狀態：記憶航線已展開`;
        }, 3200);
    }

    createPermanentTrail(paper, dir) {
        const rect = paper.getBoundingClientRect();
        const trail = document.createElement('div');
        trail.className = 'flight-trail';
        
        // 計算軌跡線條
        const startX = rect.left + rect.width / 2;
        const startY = rect.top + rect.height / 2;
        
        // 使用 CSS 繪製一條射向遠方的線
        trail.style.left = startX + 'px';
        trail.style.top = startY + 'px';
        trail.style.width = '200vw'; // 延伸到螢幕外
        trail.style.height = '1px';
        
        // 計算角度
        const angle = Math.atan2(dir.y, dir.x) * 180 / Math.PI;
        trail.style.transform = `rotate(${angle}deg)`;
        trail.style.transformOrigin = 'left center';
        
        document.getElementById('flightPaths').appendChild(trail);
    }

    updateInfo(review) {
        this.projectFrame.src = review.path;
        document.getElementById('info-id').innerText = `#${review.id}`;
        document.getElementById('info-theme').innerText = review.theme;
        document.getElementById('info-focus').innerText = review.focus;
        document.getElementById('info-note').innerText = review.note;
    }

    returnToDesk() {
        this.viewer.classList.add('hidden');
        this.desk.classList.remove('hidden');
        this.statusText.innerText = `飛行狀態：記憶航線待選取`;
        this.projectFrame.src = '';
        document.getElementById('info-stamp').classList.remove('animate'); // 重置印章狀態
        this.createPapers(); // 重新產生以重置動畫狀態
    }

    setupGlobalInteractions() {
        const light = document.getElementById('cursorLight');

        window.addEventListener('mousemove', (e) => {
            // 更新光影位置
            light.style.left = e.clientX + 'px';
            light.style.top = e.clientY + 'px';
        });

        // 產生背景背景虛線 (淡淡的航線)
        const pathContainer = document.getElementById('flightPaths');
        for(let i=0; i<5; i++) {
            const line = document.createElement('div');
            line.style.position = 'absolute';
            line.style.width = '100%';
            line.style.height = '1px';
            line.style.borderTop = '1px dashed rgba(0,0,0,0.05)';
            line.style.top = Math.random() * 100 + '%';
            line.style.left = '0';
            line.style.transform = `rotate(${(Math.random()-0.5)*10}deg)`;
            pathContainer.appendChild(line);
        }
    }
}

// 當 DOM 載入完成後啟動
document.addEventListener('DOMContentLoaded', () => {
    new PaperFlightReview();
});
