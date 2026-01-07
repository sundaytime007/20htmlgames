/**
 * 吃豆人游戏逻辑（简化版）
 */

class Pacman {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        this.pacman = { x: 10, y: 10, direction: 'right', nextDirection: 'right' };
        this.dots = [];
        this.ghosts = [];
        this.score = 0;
        this.lives = 3;
        this.gameRunning = false;
        this.gameLoop = null;
        this.init();
    }

    init() {
        this.adjustCanvasSize();
        window.addEventListener('resize', () => this.adjustCanvasSize());
        
        this.highScore = LocalStorageManager.getHighScore('pacman');
        document.getElementById('highScore').textContent = this.highScore;
        this.createLevel();
        this.setupEventListeners();
        this.draw();
    }

    adjustCanvasSize() {
        const container = this.canvas.parentElement;
        const maxWidth = Math.min(400, container.clientWidth - 32);
        this.canvas.style.width = maxWidth + 'px';
        this.canvas.style.height = maxWidth + 'px';
        this.tileCount = Math.floor(maxWidth / this.gridSize);
    }

    createLevel() {
        this.dots = [];
        for (let y = 1; y < this.tileCount - 1; y++) {
            for (let x = 1; x < this.tileCount - 1; x++) {
                if (Math.random() > 0.3) {
                    this.dots.push({ x, y });
                }
            }
        }

        this.ghosts = [
            { x: 8, y: 8, dx: 1, dy: 0 },
            { x: 12, y: 8, dx: -1, dy: 0 }
        ];
    }

    startGame() {
        if (this.gameRunning) return;
        
        this.gameRunning = true;
        audioManager.playSound('click');
        this.gameLoop = setInterval(() => {
            this.update();
            this.draw();
        }, 200);
    }

    update() {
        // 移动吃豆人
        const dirs = {
            'up': { dx: 0, dy: -1 },
            'down': { dx: 0, dy: 1 },
            'left': { dx: -1, dy: 0 },
            'right': { dx: 1, dy: 0 }
        };

        const dir = dirs[this.pacman.nextDirection];
        const newX = this.pacman.x + dir.dx;
        const newY = this.pacman.y + dir.dy;

        if (newX > 0 && newX < this.tileCount - 1 && newY > 0 && newY < this.tileCount - 1) {
            this.pacman.x = newX;
            this.pacman.y = newY;
            this.pacman.direction = this.pacman.nextDirection;
        }

        // 检查吃豆子
        this.dots = this.dots.filter(dot => {
            if (dot.x === this.pacman.x && dot.y === this.pacman.y) {
                this.score += 10;
                document.getElementById('score').textContent = this.score;
                audioManager.playSound('collect');
                return false;
            }
            return true;
        });

        // 检查完成
        if (this.dots.length === 0) {
            this.complete();
        }

        // 移动敌人
        this.ghosts.forEach(ghost => {
            if (Math.random() < 0.3) {
                const directions = [
                    { dx: 1, dy: 0 }, { dx: -1, dy: 0 },
                    { dx: 0, dy: 1 }, { dx: 0, dy: -1 }
                ];
                const dir = directions[Math.floor(Math.random() * directions.length)];
                ghost.dx = dir.dx;
                ghost.dy = dir.dy;
            }

            const newGX = ghost.x + ghost.dx;
            const newGY = ghost.y + ghost.dy;

            if (newGX > 0 && newGX < this.tileCount - 1 && newGY > 0 && newGY < this.tileCount - 1) {
                ghost.x = newGX;
                ghost.y = newGY;
            } else {
                ghost.dx = -ghost.dx;
                ghost.dy = -ghost.dy;
            }

            // 碰撞检测
            if (ghost.x === this.pacman.x && ghost.y === this.pacman.y) {
                this.lives--;
                document.getElementById('lives').textContent = this.lives;
                if (this.lives <= 0) {
                    this.endGame();
                } else {
                    this.pacman.x = 10;
                    this.pacman.y = 10;
                    audioManager.playSound('fail');
                }
            }
        });
    }

    complete() {
        this.gameRunning = false;
        clearInterval(this.gameLoop);
        
        const statusEl = document.createElement('div');
        statusEl.className = 'game-status success';
        statusEl.textContent = `完成！得分: ${this.score}`;
        document.querySelector('.game-canvas-container').appendChild(statusEl);
        
        audioManager.playSound('success');

        if (this.score > this.highScore) {
            this.highScore = this.score;
            LocalStorageManager.saveHighScore('pacman', this.score);
            document.getElementById('highScore').textContent = this.highScore;
        }

        leaderboardManager.addScore('pacman', this.score);
    }

    endGame() {
        this.gameRunning = false;
        clearInterval(this.gameLoop);
        
        const statusEl = document.createElement('div');
        statusEl.className = 'game-status error';
        statusEl.textContent = `游戏结束！得分: ${this.score}`;
        document.querySelector('.game-canvas-container').appendChild(statusEl);
        
        audioManager.playSound('fail');

        if (this.score > this.highScore) {
            this.highScore = this.score;
            LocalStorageManager.saveHighScore('pacman', this.score);
            document.getElementById('highScore').textContent = this.highScore;
        }

        leaderboardManager.addScore('pacman', this.score);
    }

    draw() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制豆子
        this.ctx.fillStyle = '#fff';
        this.dots.forEach(dot => {
            this.ctx.beginPath();
            this.ctx.arc(
                dot.x * this.gridSize + this.gridSize / 2,
                dot.y * this.gridSize + this.gridSize / 2,
                3,
                0,
                Math.PI * 2
            );
            this.ctx.fill();
        });

        // 绘制吃豆人
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        this.ctx.arc(
            this.pacman.x * this.gridSize + this.gridSize / 2,
            this.pacman.y * this.gridSize + this.gridSize / 2,
            this.gridSize / 2 - 2,
            0,
            Math.PI * 2
        );
        this.ctx.fill();

        // 绘制敌人
        this.ghosts.forEach(ghost => {
            this.ctx.fillStyle = '#f00';
            this.ctx.fillRect(
                ghost.x * this.gridSize + 2,
                ghost.y * this.gridSize + 2,
                this.gridSize - 4,
                this.gridSize - 4
            );
        });
    }

    changeDirection(direction) {
        this.pacman.nextDirection = direction;
    }

    restart() {
        this.gameRunning = false;
        clearInterval(this.gameLoop);
        this.score = 0;
        this.lives = 3;
        this.pacman = { x: 10, y: 10, direction: 'right', nextDirection: 'right' };
        document.getElementById('score').textContent = '0';
        document.getElementById('lives').textContent = '3';
        document.querySelectorAll('.game-status').forEach(el => el.remove());
        audioManager.playSound('click');
        this.createLevel();
        this.draw();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            const keyMap = {
                'ArrowUp': 'up',
                'ArrowDown': 'down',
                'ArrowLeft': 'left',
                'ArrowRight': 'right'
            };
            
            if (keyMap[e.key]) {
                e.preventDefault();
                this.changeDirection(keyMap[e.key]);
                if (!this.gameRunning) {
                    this.startGame();
                }
            }
        });

        document.querySelectorAll('.touch-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.changeDirection(btn.dataset.direction);
                if (!this.gameRunning) {
                    this.startGame();
                }
            });
        });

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
        game = new Pacman();
    });
} else {
    game = new Pacman();
}

