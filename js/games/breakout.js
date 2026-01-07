/**
 * 打砖块游戏逻辑
 */

class Breakout {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.paddle = { x: 250, width: 100, height: 10 };
        this.ball = { x: 300, y: 300, radius: 8, dx: 4, dy: -4 };
        this.bricks = [];
        this.score = 0;
        this.level = 1;
        this.gameRunning = false;
        this.gameLoop = null;
        this.init();
    }

    init() {
        this.adjustCanvasSize();
        window.addEventListener('resize', () => this.adjustCanvasSize());
        
        this.highScore = LocalStorageManager.getHighScore('breakout');
        document.getElementById('highScore').textContent = this.highScore;
        this.createBricks();
        this.setupEventListeners();
        this.draw();
    }

    adjustCanvasSize() {
        const container = this.canvas.parentElement;
        const maxWidth = Math.min(600, container.clientWidth - 32);
        this.canvas.style.width = maxWidth + 'px';
        this.canvas.style.height = (maxWidth * 2 / 3) + 'px';
    }

    createBricks() {
        this.bricks = [];
        const rows = 5;
        const cols = 8;
        const brickWidth = (this.canvas.width - 40) / cols;
        const brickHeight = 20;
        const colors = ['#e74c3c', '#e67e22', '#f39c12', '#2ecc71', '#3498db'];

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                this.bricks.push({
                    x: col * brickWidth + 20,
                    y: row * brickHeight + 50,
                    width: brickWidth - 4,
                    height: brickHeight - 4,
                    color: colors[row],
                    points: (rows - row) * 10
                });
            }
        }
    }

    startGame() {
        if (this.gameRunning) return;
        
        this.gameRunning = true;
        audioManager.playSound('click');
        this.gameLoop = requestAnimationFrame(() => this.update());
    }

    update() {
        if (!this.gameRunning) return;

        // 更新球的位置
        this.ball.x += this.ball.dx;
        this.ball.y += this.ball.dy;

        // 球与左右边界碰撞
        if (this.ball.x - this.ball.radius < 0 || this.ball.x + this.ball.radius > this.canvas.width) {
            this.ball.dx = -this.ball.dx;
            audioManager.playSound('click');
        }

        // 球与顶部边界碰撞
        if (this.ball.y - this.ball.radius < 0) {
            this.ball.dy = -this.ball.dy;
            audioManager.playSound('click');
        }

        // 球与挡板碰撞
        if (this.ball.y + this.ball.radius > this.canvas.height - 30 &&
            this.ball.x > this.paddle.x &&
            this.ball.x < this.paddle.x + this.paddle.width) {
            const hitPos = (this.ball.x - (this.paddle.x + this.paddle.width / 2)) / (this.paddle.width / 2);
            this.ball.dy = -Math.abs(this.ball.dy);
            this.ball.dx = hitPos * 5;
            audioManager.playSound('collect');
        }

        // 球与砖块碰撞
        this.bricks.forEach((brick, index) => {
            if (this.ball.x + this.ball.radius > brick.x &&
                this.ball.x - this.ball.radius < brick.x + brick.width &&
                this.ball.y + this.ball.radius > brick.y &&
                this.ball.y - this.ball.radius < brick.y + brick.height) {
                this.bricks.splice(index, 1);
                this.score += brick.points;
                document.getElementById('score').textContent = this.score;
                this.ball.dy = -this.ball.dy;
                audioManager.playSound('explosion');

                if (this.bricks.length === 0) {
                    this.nextLevel();
                }
            }
        });

        // 球掉到底部
        if (this.ball.y > this.canvas.height) {
            this.endGame();
            return;
        }

        this.draw();
        if (this.gameRunning) {
            this.gameLoop = requestAnimationFrame(() => this.update());
        }
    }

    nextLevel() {
        this.level++;
        document.getElementById('level').textContent = this.level;
        this.ball.dx *= 1.1;
        this.ball.dy *= 1.1;
        this.ball.x = this.canvas.width / 2;
        this.ball.y = this.canvas.height / 2;
        this.createBricks();
        audioManager.playSound('success');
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
            LocalStorageManager.saveHighScore('breakout', this.score);
            document.getElementById('highScore').textContent = this.highScore;
        }

        leaderboardManager.addScore('breakout', this.score);
    }

    restart() {
        this.score = 0;
        this.level = 1;
        this.ball = { x: 300, y: 300, radius: 8, dx: 4, dy: -4 };
        this.paddle.x = 250;
        document.getElementById('score').textContent = '0';
        document.getElementById('level').textContent = '1';
        document.querySelectorAll('.game-status').forEach(el => el.remove());
        audioManager.playSound('click');
        this.createBricks();
        this.draw();
    }

    draw() {
        // 清空画布
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制砖块
        this.bricks.forEach(brick => {
            this.ctx.fillStyle = brick.color;
            this.ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
        });

        // 绘制挡板
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(this.paddle.x, this.canvas.height - 20, this.paddle.width, this.paddle.height);

        // 绘制球
        this.ctx.fillStyle = '#fff';
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    setupEventListeners() {
        // 鼠标控制
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.paddle.x = e.clientX - rect.left - this.paddle.width / 2;
            this.paddle.x = Math.max(0, Math.min(this.canvas.width - this.paddle.width, this.paddle.x));
        });

        // 键盘控制
        let keys = {};
        document.addEventListener('keydown', (e) => {
            keys[e.key] = true;
        });

        document.addEventListener('keyup', (e) => {
            keys[e.key] = false;
        });

        setInterval(() => {
            if (keys['ArrowLeft']) {
                this.paddle.x = Math.max(0, this.paddle.x - 5);
            }
            if (keys['ArrowRight']) {
                this.paddle.x = Math.min(this.canvas.width - this.paddle.width, this.paddle.x + 5);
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
        game = new Breakout();
    });
} else {
    game = new Breakout();
}

