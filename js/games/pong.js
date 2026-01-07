/**
 * 弹球游戏逻辑
 */

class Pong {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.paddleHeight = 80;
        this.paddleWidth = 10;
        this.playerY = 160;
        this.aiY = 160;
        this.ball = { x: 300, y: 200, radius: 10, dx: 5, dy: 5 };
        this.playerScore = 0;
        this.aiScore = 0;
        this.gameRunning = false;
        this.gameLoop = null;
        this.init();
    }

    init() {
        this.adjustCanvasSize();
        window.addEventListener('resize', () => this.adjustCanvasSize());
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
        this.resetBall();
        audioManager.playSound('click');
        this.gameLoop = requestAnimationFrame(() => this.update());
    }

    pauseGame() {
        this.gameRunning = false;
        cancelAnimationFrame(this.gameLoop);
        audioManager.playSound('click');
    }

    resetBall() {
        this.ball.x = this.canvas.width / 2;
        this.ball.y = this.canvas.height / 2;
        this.ball.dx = (Math.random() > 0.5 ? 1 : -1) * 5;
        this.ball.dy = (Math.random() * 2 - 1) * 5;
    }

    update() {
        if (!this.gameRunning) return;

        // 更新球的位置
        this.ball.x += this.ball.dx;
        this.ball.y += this.ball.dy;

        // 球与上下边界碰撞
        if (this.ball.y - this.ball.radius < 0 || this.ball.y + this.ball.radius > this.canvas.height) {
            this.ball.dy = -this.ball.dy;
            audioManager.playSound('click');
        }

        // 球与玩家挡板碰撞
        if (this.ball.x - this.ball.radius < this.paddleWidth &&
            this.ball.y > this.playerY &&
            this.ball.y < this.playerY + this.paddleHeight) {
            this.ball.dx = -this.ball.dx;
            this.ball.x = this.paddleWidth + this.ball.radius;
            audioManager.playSound('collect');
        }

        // 球与AI挡板碰撞
        if (this.ball.x + this.ball.radius > this.canvas.width - this.paddleWidth &&
            this.ball.y > this.aiY &&
            this.ball.y < this.aiY + this.paddleHeight) {
            this.ball.dx = -this.ball.dx;
            this.ball.x = this.canvas.width - this.paddleWidth - this.ball.radius;
            audioManager.playSound('collect');
        }

        // AI移动
        const aiCenter = this.aiY + this.paddleHeight / 2;
        if (aiCenter < this.ball.y - 10) {
            this.aiY += 4;
        } else if (aiCenter > this.ball.y + 10) {
            this.aiY -= 4;
        }

        // 限制AI挡板位置
        this.aiY = Math.max(0, Math.min(this.canvas.height - this.paddleHeight, this.aiY));

        // 检查得分
        if (this.ball.x < 0) {
            this.aiScore++;
            document.getElementById('aiScore').textContent = this.aiScore;
            this.checkWin();
            this.resetBall();
            audioManager.playSound('fail');
        } else if (this.ball.x > this.canvas.width) {
            this.playerScore++;
            document.getElementById('playerScore').textContent = this.playerScore;
            this.checkWin();
            this.resetBall();
            audioManager.playSound('success');
        }

        this.draw();
        if (this.gameRunning) {
            this.gameLoop = requestAnimationFrame(() => this.update());
        }
    }

    checkWin() {
        if (this.playerScore >= 5) {
            this.endGame('玩家');
        } else if (this.aiScore >= 5) {
            this.endGame('AI');
        }
    }

    endGame(winner) {
        this.gameRunning = false;
        cancelAnimationFrame(this.gameLoop);
        
        const statusEl = document.createElement('div');
        statusEl.className = 'game-status success';
        statusEl.textContent = `${winner} 获胜！`;
        document.querySelector('.game-canvas-container').appendChild(statusEl);
        
        audioManager.playSound('success');
        
        if (winner === '玩家') {
            leaderboardManager.addScore('pong', this.playerScore);
        }

        setTimeout(() => {
            this.restart();
        }, 3000);
    }

    restart() {
        this.playerScore = 0;
        this.aiScore = 0;
        this.playerY = 160;
        this.aiY = 160;
        document.getElementById('playerScore').textContent = '0';
        document.getElementById('aiScore').textContent = '0';
        document.querySelectorAll('.game-status').forEach(el => el.remove());
        this.resetBall();
        this.draw();
    }

    draw() {
        // 清空画布
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制中线
        this.ctx.strokeStyle = '#fff';
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width / 2, 0);
        this.ctx.lineTo(this.canvas.width / 2, this.canvas.height);
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        // 绘制挡板
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(0, this.playerY, this.paddleWidth, this.paddleHeight);
        this.ctx.fillRect(this.canvas.width - this.paddleWidth, this.aiY, this.paddleWidth, this.paddleHeight);

        // 绘制球
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    setupEventListeners() {
        // 鼠标控制
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const y = e.clientY - rect.top;
            this.playerY = Math.max(0, Math.min(this.canvas.height - this.paddleHeight, y - this.paddleHeight / 2));
        });

        // 键盘控制
        let keys = {};
        document.addEventListener('keydown', (e) => {
            keys[e.key] = true;
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault();
            }
        });

        document.addEventListener('keyup', (e) => {
            keys[e.key] = false;
        });

        setInterval(() => {
            if (keys['ArrowUp']) {
                this.playerY = Math.max(0, this.playerY - 5);
            }
            if (keys['ArrowDown']) {
                this.playerY = Math.min(this.canvas.height - this.paddleHeight, this.playerY + 5);
            }
        }, 16);

        document.getElementById('startBtn').addEventListener('click', () => {
            this.startGame();
        });

        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.pauseGame();
        });
    }
}

let game;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        game = new Pong();
    });
} else {
    game = new Pong();
}

