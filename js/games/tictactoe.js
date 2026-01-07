/**
 * 井字棋游戏逻辑
 */

class TicTacToe {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameMode = 'player'; // 'player' or 'ai'
        this.gameOver = false;
        this.xWins = 0;
        this.oWins = 0;
        this.init();
    }

    init() {
        this.loadStats();
        this.renderBoard();
        this.setupEventListeners();
        this.updateDisplay();
    }

    loadStats() {
        const stats = JSON.parse(localStorage.getItem('tictactoe_stats') || '{"xWins":0,"oWins":0}');
        this.xWins = stats.xWins || 0;
        this.oWins = stats.oWins || 0;
    }

    saveStats() {
        localStorage.setItem('tictactoe_stats', JSON.stringify({
            xWins: this.xWins,
            oWins: this.oWins
        }));
    }

    renderBoard() {
        const boardEl = document.getElementById('board');
        boardEl.innerHTML = '';
        this.board.forEach((cell, index) => {
            const cellEl = document.createElement('div');
            cellEl.className = `cell ${cell.toLowerCase()}`;
            cellEl.textContent = cell;
            if (cell || this.gameOver) {
                cellEl.classList.add('disabled');
            }
            cellEl.addEventListener('click', () => this.handleCellClick(index));
            boardEl.appendChild(cellEl);
        });
    }

    handleCellClick(index) {
        if (this.board[index] || this.gameOver) return;

        this.board[index] = this.currentPlayer;
        audioManager.playSound('click');
        this.renderBoard();

        if (this.checkWinner()) {
            this.endGame(this.currentPlayer);
            return;
        }

        if (this.isBoardFull()) {
            this.endGame('draw');
            return;
        }

        this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
        this.updateDisplay();

        // AI回合
        if (this.gameMode === 'ai' && this.currentPlayer === 'O' && !this.gameOver) {
            setTimeout(() => this.aiMove(), 300);
        }
    }

    aiMove() {
        const bestMove = this.getBestMove();
        if (bestMove !== -1) {
            this.handleCellClick(bestMove);
        }
    }

    getBestMove() {
        // 简单AI：优先获胜 > 阻止对手 > 中心 > 角落 > 边缘
        // 检查是否可以获胜
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = 'O';
                if (this.checkWinner('O')) {
                    this.board[i] = '';
                    return i;
                }
                this.board[i] = '';
            }
        }

        // 阻止对手获胜
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = 'X';
                if (this.checkWinner('X')) {
                    this.board[i] = '';
                    return i;
                }
                this.board[i] = '';
            }
        }

        // 优先选择中心
        if (this.board[4] === '') return 4;

        // 优先选择角落
        const corners = [0, 2, 6, 8];
        const availableCorners = corners.filter(i => this.board[i] === '');
        if (availableCorners.length > 0) {
            return availableCorners[Math.floor(Math.random() * availableCorners.length)];
        }

        // 选择边缘
        const edges = [1, 3, 5, 7];
        const availableEdges = edges.filter(i => this.board[i] === '');
        if (availableEdges.length > 0) {
            return availableEdges[Math.floor(Math.random() * availableEdges.length)];
        }

        return -1;
    }

    checkWinner(player = null) {
        const p = player || this.currentPlayer;
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // 行
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // 列
            [0, 4, 8], [2, 4, 6] // 对角线
        ];

        return winPatterns.some(pattern => {
            return pattern.every(index => this.board[index] === p);
        });
    }

    isBoardFull() {
        return this.board.every(cell => cell !== '');
    }

    endGame(winner) {
        this.gameOver = true;
        const statusEl = document.getElementById('gameStatus');
        statusEl.style.display = 'block';

        if (winner === 'draw') {
            statusEl.className = 'game-status info';
            statusEl.textContent = '平局！';
            audioManager.playSound('fail');
        } else {
            statusEl.className = 'game-status success';
            statusEl.textContent = `玩家 ${winner} 获胜！`;
            audioManager.playSound('success');

            if (winner === 'X') {
                this.xWins++;
            } else {
                this.oWins++;
            }
            this.saveStats();
            this.updateDisplay();

            // 保存到排行榜
            const score = winner === 'X' ? this.xWins : this.oWins;
            leaderboardManager.addScore('tictactoe', score);
        }

        this.renderBoard();
    }

    reset() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameOver = false;
        document.getElementById('gameStatus').style.display = 'none';
        this.renderBoard();
        this.updateDisplay();
    }

    updateDisplay() {
        document.getElementById('currentPlayer').textContent = this.currentPlayer;
        document.getElementById('xWins').textContent = this.xWins;
        document.getElementById('oWins').textContent = this.oWins;
    }

    setupEventListeners() {
        document.getElementById('restartBtn').addEventListener('click', () => {
            audioManager.playSound('click');
            this.reset();
        });

        document.getElementById('vsAIBtn').addEventListener('click', () => {
            audioManager.playSound('click');
            this.gameMode = 'ai';
            this.reset();
        });

        document.getElementById('vsPlayerBtn').addEventListener('click', () => {
            audioManager.playSound('click');
            this.gameMode = 'player';
            this.reset();
        });
    }
}

// 初始化游戏
let game;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        game = new TicTacToe();
    });
} else {
    game = new TicTacToe();
}

