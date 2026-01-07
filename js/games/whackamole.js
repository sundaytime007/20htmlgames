/**
 * 打地鼠游戏逻辑
 */

class WhackAMole {
    constructor() {
        this.score = 0;
        this.timeLeft = 30;
        this.gameActive = false;
        this.moleInterval = null;
        this.timerInterval = null;
        this.holes = [];
        this.init();
    }

    init() {
        this.highScore = LocalStorageManager.getHighScore('whackamole');
        document.getElementById('highScore').textContent = this.highScore;
        this.createHoles();
        this.setupEventListeners();
    }

    createHoles() {
        const grid = document.getElementById('moleGrid');
        grid.innerHTML = '';
        this.holes = [];

        for (let i = 0; i < 9; i++) {
            const hole = document.createElement('div');
            hole.className = 'mole-hole';
            const mole = document.createElement('div');
            mole.className = 'mole';
            mole.textContent = '🐹';
            hole.appendChild(mole);
            hole.addEventListener('click', () => this.whackMole(i));
            grid.appendChild(hole);
            this.holes.push({ element: hole, mole: mole, active: false });
        }
    }

    startGame() {
        if (this.gameActive) return;
        
        this.gameActive = true;
        this.score = 0;
        this.timeLeft = 30;
        document.getElementById('score').textContent = '0';
        document.getElementById('timeLeft').textContent = '30';
        audioManager.playSound('click');

        // 开始计时
        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            document.getElementById('timeLeft').textContent = this.timeLeft;
            
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);

        // 随机出现地鼠
        this.showRandomMole();
        this.moleInterval = setInterval(() => {
            if (this.gameActive) {
                this.showRandomMole();
            }
        }, 1000);
    }

    showRandomMole() {
        // 隐藏所有地鼠
        this.holes.forEach(hole => {
            if (hole.active) {
                hole.mole.classList.remove('active');
                hole.active = false;
            }
        });

        // 随机选择一个洞显示地鼠
        const randomIndex = Math.floor(Math.random() * this.holes.length);
        const hole = this.holes[randomIndex];
        hole.mole.classList.add('active');
        hole.active = true;

        // 2秒后自动隐藏
        setTimeout(() => {
            if (hole.active) {
                hole.mole.classList.remove('active');
                hole.active = false;
            }
        }, 2000);
    }

    whackMole(index) {
        if (!this.gameActive) return;

        const hole = this.holes[index];
        if (hole.active) {
            // 打中了
            hole.mole.classList.add('hit');
            hole.mole.classList.remove('active');
            hole.active = false;
            this.score += 10;
            document.getElementById('score').textContent = this.score;
            audioManager.playSound('collect');

            setTimeout(() => {
                hole.mole.classList.remove('hit');
            }, 300);
        } else {
            audioManager.playSound('fail');
        }
    }

    endGame() {
        this.gameActive = false;
        clearInterval(this.timerInterval);
        clearInterval(this.moleInterval);

        // 隐藏所有地鼠
        this.holes.forEach(hole => {
            hole.mole.classList.remove('active');
            hole.active = false;
        });

        const statusEl = document.createElement('div');
        statusEl.className = 'game-status success';
        statusEl.textContent = `游戏结束！你的得分: ${this.score}`;
        document.querySelector('.game-canvas-container').appendChild(statusEl);

        audioManager.playSound('success');

        // 保存最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            LocalStorageManager.saveHighScore('whackamole', this.score);
            document.getElementById('highScore').textContent = this.highScore;
        }

        // 保存到排行榜
        leaderboardManager.addScore('whackamole', this.score);

        setTimeout(() => {
            statusEl.remove();
        }, 5000);
    }

    restart() {
        this.gameActive = false;
        clearInterval(this.timerInterval);
        clearInterval(this.moleInterval);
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

// 初始化游戏
let game;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        game = new WhackAMole();
    });
} else {
    game = new WhackAMole();
}

