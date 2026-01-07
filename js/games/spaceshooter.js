/**
 * 太空射击游戏逻辑
 */

class SpaceShooter {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.ship = { x: 275, y: 350, width: 50, height: 50 };
        this.bullets = [];
        this.enemies = [];
        this.score = 0;
        this.lives = 3;
        this.gameRunning = false;
        this.gameLoop = null;
        this.init();
    }

    init() {
        this.adjustCanvasSize();
        window.addEventListener('resize', () => this.adjustCanvasSize());
        
        this.highScore = LocalStorageManager.getHighScore('spaceshooter');
        document.getElementById('highScore').textContent = this.highScore;
        this.setupEventListeners();
        this.draw();
    }

    adjustCanvasSize() {
        const container = this.canvas.parentElement;
        const maxWidth = Math.min(600, container.clientWidth - 32);
        this.canvas.style.width = maxWidth + 'px';
        this.canvas.style.height = (maxWidth * 2 / 3) + 'px';
    }

    startGame() {
        if (this.gameRunning) return;
        
        this.gameRunning = true;
        this.ship.x = 275;
        this.bullets = [];
        this.enemies = [];
        this.score = 0;
        this.lives = 3;
        document.getElementById('score').textContent = '0';
        document.getElementById('lives').textContent = '3';
        audioManager.playSound('click');
        
        this.gameLoop = requestAnimationFrame(() => this.update());
        
        setInterval(() => {
            if (this.gameRunning) {
                this.enemies.push({
                    x: Math.random() * (this.canvas.width - 30),
                    y: -30,
                    width: 30,
                    height: 30,
                    speed: 2 + Math.random() * 2
                });
            }
        }, 1500);
    }

    shoot() {
        this.bullets.push({
            x: this.ship.x + this.ship.width / 2,
            y: this.ship.y,
            width: 5,
            height: 15,
            speed: 7
        });
        audioManager.playSound('move');
    }

    update() {
        if (!this.gameRunning) return;

        // 更新子弹
        this.bullets.forEach((bullet, bIndex) => {
            bullet.y -= bullet.speed;
            
            if (bullet.y < 0) {
                this.bullets.splice(bIndex, 1);
                return;
            }

            // 检测碰撞
            this.enemies.forEach((enemy, eIndex) => {
                if (bullet.x < enemy.x + enemy.width &&
                    bullet.x + bullet.width > enemy.x &&
                    bullet.y < enemy.y + enemy.height &&
                    bullet.y + bullet.height > enemy.y) {
                    this.bullets.splice(bIndex, 1);
                    this.enemies.splice(eIndex, 1);
                    this.score += 100;
                    document.getElementById('score').textContent = this.score;
                    audioManager.playSound('explosion');
                }
            });
        });

        // 更新敌人
        this.enemies.forEach((enemy, index) => {
            enemy.y += enemy.speed;

            // 敌人与飞船碰撞
            if (enemy.x < this.ship.x + this.ship.width &&
                enemy.x + enemy.width > this.ship.x &&
                enemy.y < this.ship.y + this.ship.height &&
                enemy.y + enemy.height > this.ship.y) {
                this.enemies.splice(index, 1);
                this.lives--;
                document.getElementById('lives').textContent = this.lives;
                audioManager.playSound('fail');

                if (this.lives <= 0) {
                    this.endGame();
                    return;
                }
            }

            if (enemy.y > this.canvas.height) {
                this.enemies.splice(index, 1);
            }
        });

        this.draw();
        if (this.gameRunning) {
            this.gameLoop = requestAnimationFrame(() => this.update());
        }
    }

    draw() {
        // 清空画布
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制星空背景
        this.ctx.fillStyle = '#fff';
        for (let i = 0; i < 50; i++) {
            const x = (i * 37) % this.canvas.width;
            const y = (i * 53) % this.canvas.height;
            this.ctx.fillRect(x, y, 1, 1);
        }

        // 绘制敌人
        this.ctx.fillStyle = '#f00';
        this.enemies.forEach(enemy => {
            this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        });

        // 绘制子弹
        this.ctx.fillStyle = '#0f0';
        this.bullets.forEach(bullet => {
            this.ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
        });

        // 绘制飞船
        this.ctx.fillStyle = '#4a90e2';
        this.ctx.beginPath();
        this.ctx.moveTo(this.ship.x + this.ship.width / 2, this.ship.y);
        this.ctx.lineTo(this.ship.x, this.ship.y + this.ship.height);
        this.ctx.lineTo(this.ship.x + this.ship.width, this.ship.y + this.ship.height);
        this.ctx.closePath();
        this.ctx.fill();
    }

    endGame() {
        this.gameRunning = false;
        cancelAnimationFrame(this.gameLoop);
        
        const statusEl = document.createElement('div');
        statusEl.className = 'game-status error';
        statusEl.textContent = `游戏结束！得分: ${this.score}`;
        document.querySelector('.game-canvas-container').appendChild(statusEl);
        
        audioManager.playSound('fail');

        if (this.score > this.highScore) {
            this.highScore = this.score;
            LocalStorageManager.saveHighScore('spaceshooter', this.score);
            document.getElementById('highScore').textContent = this.highScore;
        }

        leaderboardManager.addScore('spaceshooter', this.score);
    }

    restart() {
        this.gameRunning = false;
        cancelAnimationFrame(this.gameLoop);
        document.querySelectorAll('.game-status').forEach(el => el.remove());
        audioManager.playSound('click');
        this.startGame();
    }

    setupEventListeners() {
        // 鼠标控制
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.ship.x = e.clientX - rect.left - this.ship.width / 2;
            this.ship.x = Math.max(0, Math.min(this.canvas.width - this.ship.width, this.ship.x));
        });

        this.canvas.addEventListener('click', () => {
            if (this.gameRunning) {
                this.shoot();
            }
        });

        // 键盘控制
        let keys = {};
        document.addEventListener('keydown', (e) => {
            keys[e.key] = true;
            if (e.key === ' ') {
                e.preventDefault();
                if (this.gameRunning) {
                    this.shoot();
                }
            }
        });

        document.addEventListener('keyup', (e) => {
            keys[e.key] = false;
        });

        setInterval(() => {
            if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
                this.ship.x = Math.max(0, this.ship.x - 5);
            }
            if (keys['ArrowRight'] || keys['d'] || keys['D']) {
                this.ship.x = Math.min(this.canvas.width - this.ship.width, this.ship.x + 5);
            }
        }, 16);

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
        game = new SpaceShooter();
    });
} else {
    game = new SpaceShooter();
}

