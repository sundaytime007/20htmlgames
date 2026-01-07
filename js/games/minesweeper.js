/**
 * 扫雷游戏逻辑
 */

class Minesweeper {
    constructor() {
        this.rows = 10;
        this.cols = 10;
        this.mines = 10;
        this.grid = [];
        this.revealed = [];
        this.flagged = [];
        this.gameOver = false;
        this.gameWon = false;
        this.startTime = 0;
        this.timer = 0;
        this.timerInterval = null;
        this.init();
    }

    init() {
        this.highScore = LocalStorageManager.getHighScore('minesweeper');
        document.getElementById('highScore').textContent = this.highScore;
        this.newGame();
        this.setupEventListeners();
    }

    newGame() {
        this.grid = Array(this.rows).fill(null).map(() => Array(this.cols).fill(0));
        this.revealed = Array(this.rows).fill(null).map(() => Array(this.cols).fill(false));
        this.flagged = Array(this.rows).fill(null).map(() => Array(this.cols).fill(false));
        this.gameOver = false;
        this.gameWon = false;
        this.timer = 0;
        document.getElementById('timer').textContent = '0';
        clearInterval(this.timerInterval);
        
        // 放置地雷
        let minesPlaced = 0;
        while (minesPlaced < this.mines) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);
            if (this.grid[row][col] !== -1) {
                this.grid[row][col] = -1;
                minesPlaced++;
            }
        }

        // 计算数字
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.grid[row][col] !== -1) {
                    let count = 0;
                    for (let dr = -1; dr <= 1; dr++) {
                        for (let dc = -1; dc <= 1; dc++) {
                            const nr = row + dr;
                            const nc = col + dc;
                            if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                                if (this.grid[nr][nc] === -1) count++;
                            }
                        }
                    }
                    this.grid[row][col] = count;
                }
            }
        }

        this.render();
    }

    reveal(row, col) {
        if (this.gameOver || this.revealed[row][col] || this.flagged[row][col]) return;

        if (!this.startTime) {
            this.startTime = Date.now();
            this.timerInterval = setInterval(() => {
                this.timer = Math.floor((Date.now() - this.startTime) / 1000);
                document.getElementById('timer').textContent = this.timer;
            }, 1000);
        }

        this.revealed[row][col] = true;
        audioManager.playSound('click');

        if (this.grid[row][col] === -1) {
            // 踩到地雷
            this.gameOver = true;
            this.revealed[row][col] = true;
            this.render();
            this.endGame(false);
            return;
        }

        if (this.grid[row][col] === 0) {
            // 递归展开空白区域
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const nr = row + dr;
                    const nc = col + dc;
                    if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                        if (!this.revealed[nr][nc] && !this.flagged[nr][nc]) {
                            this.reveal(nr, nc);
                        }
                    }
                }
            }
        }

        this.checkWin();
        this.render();
    }

    toggleFlag(row, col) {
        if (this.gameOver || this.revealed[row][col]) return;
        
        this.flagged[row][col] = !this.flagged[row][col];
        audioManager.playSound('click');
        this.render();
    }

    checkWin() {
        let revealedCount = 0;
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.revealed[row][col]) revealedCount++;
            }
        }

        if (revealedCount === this.rows * this.cols - this.mines) {
            this.gameWon = true;
            this.gameOver = true;
            clearInterval(this.timerInterval);
            this.endGame(true);
        }
    }

    endGame(won) {
        // 显示所有地雷
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.grid[row][col] === -1) {
                    this.revealed[row][col] = true;
                }
            }
        }
        this.render();

        const statusEl = document.createElement('div');
        statusEl.className = `game-status ${won ? 'success' : 'error'}`;
        
        if (won) {
            // 计算分数：基础分1000，时间越短分数越高
            const timeBonus = Math.max(0, 500 - this.timer * 10);
            const score = 1000 + timeBonus;
            statusEl.textContent = `恭喜完成！用时: ${Utils.formatTime(this.timer)}，得分: ${score}`;
            audioManager.playSound('success');

            if (score > this.highScore) {
                this.highScore = score;
                LocalStorageManager.saveHighScore('minesweeper', score);
                document.getElementById('highScore').textContent = this.highScore;
            }

            leaderboardManager.addScore('minesweeper', score);
        } else {
            statusEl.textContent = '游戏结束！踩到地雷了！';
            audioManager.playSound('fail');
        }

        document.querySelector('.game-canvas-container').appendChild(statusEl);
    }

    render() {
        const gridEl = document.getElementById('grid');
        gridEl.innerHTML = '';

        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;

                if (this.revealed[row][col]) {
                    cell.classList.add('revealed');
                    if (this.grid[row][col] === -1) {
                        cell.classList.add('mine');
                        cell.textContent = '💣';
                    } else if (this.grid[row][col] > 0) {
                        cell.dataset.count = this.grid[row][col];
                        cell.textContent = this.grid[row][col];
                    }
                } else if (this.flagged[row][col]) {
                    cell.classList.add('flagged');
                    cell.textContent = '🚩';
                }

                cell.addEventListener('click', (e) => {
                    if (e.button === 0) { // 左键
                        this.reveal(row, col);
                    }
                });

                cell.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    this.toggleFlag(row, col);
                });

                gridEl.appendChild(cell);
            }
        }
    }

    setupEventListeners() {
        document.getElementById('restartBtn').addEventListener('click', () => {
            audioManager.playSound('click');
            this.newGame();
        });
    }
}

let game;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        game = new Minesweeper();
    });
} else {
    game = new Minesweeper();
}

