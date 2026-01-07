/**
 * 节奏点击游戏逻辑
 */

class RhythmTap {
    constructor() {
        this.canvas = document.getElementById('rhythmCanvas');
        this.circles = [];
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.gameRunning = false;
        this.gameLoop = null;
        this.circleInterval = null;
        this.speed = 3;
        this.hitLineY = 500;
        this.init();
    }

    init() {
        this.highScore = LocalStorageManager.getHighScore('rhythmtap');
        document.getElementById('highScore').textContent = this.highScore;
        this.setupEventListeners();
        this.draw();
    }

    startGame() {
        if (this.gameRunning) return;
        
        this.gameRunning = true;
        this.circles = [];
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        document.getElementById('score').textContent = '0';
        document.getElementById('combo').textContent = '0';
        audioManager.playSound('click');
        
        this.gameLoop = requestAnimationFrame(() => this.update());
        
        this.circleInterval = setInterval(() => {
            if (this.gameRunning) {
                this.createCircle();
            }
        }, 1500);
    }

    createCircle() {
        const x = Math.random() * (this.canvas.clientWidth - 60) + 30;
        this.circles.push({
            x: x,
            y: -60,
            id: Date.now(),
            hit: false
        });
    }

    update() {
        if (!this.gameRunning) return;

        // 更新圆圈位置
        this.circles.forEach((circle, index) => {
            if (!circle.hit) {
                circle.y += this.speed;

                // 检查是否错过
                if (circle.y > this.canvas.clientHeight) {
                    this.circles.splice(index, 1);
                    this.combo = 0;
                    document.getElementById('combo').textContent = '0';
                    audioManager.playSound('fail');
                }
            }
        });

        this.draw();
        if (this.gameRunning) {
            this.gameLoop = requestAnimationFrame(() => this.update());
        }
    }

    hitCircle(circleId) {
        const circle = this.circles.find(c => c.id === circleId);
        if (!circle || circle.hit) return;

        const distance = Math.abs(circle.y - this.hitLineY);
        let points = 0;

        if (distance < 10) {
            points = 100; // 完美
            audioManager.playSound('success');
        } else if (distance < 30) {
            points = 50; // 良好
            audioManager.playSound('collect');
        } else {
            points = 20; // 普通
            audioManager.playSound('click');
        }

        // 连击加成
        this.combo++;
        if (this.combo > this.maxCombo) {
            this.maxCombo = this.combo;
        }
        const comboMultiplier = Math.min(5, 1 + this.combo / 10);
        points = Math.floor(points * comboMultiplier);

        this.score += points;
        document.getElementById('score').textContent = this.score;
        document.getElementById('combo').textContent = this.combo;

        circle.hit = true;
        setTimeout(() => {
            const index = this.circles.findIndex(c => c.id === circleId);
            if (index > -1) {
                this.circles.splice(index, 1);
            }
        }, 200);
    }

    draw() {
        // 清空画布（使用CSS背景）
        this.circles.forEach(circle => {
            const existing = document.querySelector(`[data-circle-id="${circle.id}"]`);
            if (existing) {
                existing.style.top = circle.y + 'px';
                existing.style.left = (circle.x - 30) + 'px';
            } else if (!circle.hit) {
                const circleEl = document.createElement('div');
                circleEl.className = 'hit-circle';
                circleEl.dataset.circleId = circle.id;
                circleEl.style.top = circle.y + 'px';
                circleEl.style.left = (circle.x - 30) + 'px';
                circleEl.textContent = '🎯';
                circleEl.addEventListener('click', () => this.hitCircle(circle.id));
                this.canvas.appendChild(circleEl);
            }
        });

        // 移除已点击的圆圈
        document.querySelectorAll('.hit-circle').forEach(el => {
            const circleId = parseInt(el.dataset.circleId);
            if (!this.circles.find(c => c.id === circleId)) {
                el.remove();
            }
        });
    }

    endGame() {
        this.gameRunning = false;
        cancelAnimationFrame(this.gameLoop);
        clearInterval(this.circleInterval);
        
        const finalScore = this.score + this.maxCombo * 10;

        const statusEl = document.createElement('div');
        statusEl.className = 'game-status success';
        statusEl.textContent = `游戏结束！得分: ${finalScore}，最高连击: ${this.maxCombo}`;
        document.querySelector('.game-canvas-container').appendChild(statusEl);
        
        audioManager.playSound('success');

        if (finalScore > this.highScore) {
            this.highScore = finalScore;
            LocalStorageManager.saveHighScore('rhythmtap', finalScore);
            document.getElementById('highScore').textContent = this.highScore;
        }

        leaderboardManager.addScore('rhythmtap', finalScore);
    }

    restart() {
        this.gameRunning = false;
        cancelAnimationFrame(this.gameLoop);
        clearInterval(this.circleInterval);
        this.canvas.querySelectorAll('.hit-circle').forEach(el => el.remove());
        document.querySelectorAll('.game-status').forEach(el => el.remove());
        audioManager.playSound('click');
        this.startGame();
    }

    setupEventListeners() {
        document.getElementById('startBtn').addEventListener('click', () => {
            this.startGame();
        });

        document.getElementById('restartBtn').addEventListener('click', () => {
            this.restart();
        });
    }
}

let game;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        game = new RhythmTap();
    });
} else {
    game = new RhythmTap();
}

