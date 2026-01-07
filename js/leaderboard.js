/**
 * 排行榜管理器
 * 管理所有游戏的分数记录和排行榜
 */

class LeaderboardManager {
    constructor() {
        this.maxRecordsPerGame = 10; // 每个游戏最多保存10条记录
    }

    /**
     * 添加分数记录
     * @param {string} gameId - 游戏ID
     * @param {number} score - 分数
     * @param {string} playerName - 玩家名称，默认为'玩家'
     * @returns {boolean} 是否是新纪录
     */
    addScore(gameId, score, playerName = '玩家') {
        try {
            const key = `leaderboard_${gameId}`;
            const records = this.getTopScores(gameId, this.maxRecordsPerGame);
            
            // 添加新记录
            const newRecord = {
                score: score,
                playerName: playerName,
                timestamp: Date.now(),
                date: new Date().toLocaleString('zh-CN')
            };
            
            records.push(newRecord);
            
            // 按分数降序排序
            records.sort((a, b) => b.score - a.score);
            
            // 只保留前N条
            const topRecords = records.slice(0, this.maxRecordsPerGame);
            
            // 保存到localStorage
            localStorage.setItem(key, JSON.stringify(topRecords));
            
            // 更新最高分
            const isNewRecord = score > LocalStorageManager.getHighScore(gameId);
            if (isNewRecord) {
                LocalStorageManager.saveHighScore(gameId, score);
            }
            
            return isNewRecord;
        } catch (e) {
            console.error('添加分数记录失败:', e);
            return false;
        }
    }

    /**
     * 获取指定游戏的Top N分数
     * @param {string} gameId - 游戏ID
     * @param {number} limit - 返回记录数，默认10
     * @returns {Array} 分数记录数组
     */
    getTopScores(gameId, limit = 10) {
        try {
            const key = `leaderboard_${gameId}`;
            const data = localStorage.getItem(key);
            if (!data) {
                return [];
            }
            const records = JSON.parse(data);
            return records.slice(0, limit);
        } catch (e) {
            console.error('获取排行榜失败:', e);
            return [];
        }
    }

    /**
     * 获取所有游戏的最高分汇总
     * @returns {Object} 游戏ID到最高分的映射
     */
    getAllScores() {
        const gameIds = [
            'snake', 'tetris', 'tictactoe', 'breakout', 'game2048',
            'flappybird', 'numberguess', 'memorymatch', 'pacman', 'pong',
            'minesweeper', 'jumpgame', 'mazerunner', 'whackamole', 'racer',
            'spaceshooter', 'fruitcatcher', 'slidingpuzzle', 'watersort', 'rhythmtap'
        ];
        
        const scores = {};
        gameIds.forEach(gameId => {
            const topScores = this.getTopScores(gameId, 1);
            scores[gameId] = topScores.length > 0 ? topScores[0].score : 0;
        });
        
        return scores;
    }

    /**
     * 清空指定游戏的排行榜
     * @param {string} gameId - 游戏ID
     * @returns {boolean}
     */
    clearLeaderboard(gameId) {
        try {
            const key = `leaderboard_${gameId}`;
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('清空排行榜失败:', e);
            return false;
        }
    }

    /**
     * 清空所有游戏的排行榜
     * @returns {boolean}
     */
    clearAllLeaderboards() {
        try {
            const gameIds = [
                'snake', 'tetris', 'tictactoe', 'breakout', 'game2048',
                'flappybird', 'numberguess', 'memorymatch', 'pacman', 'pong',
                'minesweeper', 'jumpgame', 'mazerunner', 'whackamole', 'racer',
                'spaceshooter', 'fruitcatcher', 'slidingpuzzle', 'watersort', 'rhythmtap'
            ];
            
            gameIds.forEach(gameId => {
                this.clearLeaderboard(gameId);
            });
            
            return true;
        } catch (e) {
            console.error('清空所有排行榜失败:', e);
            return false;
        }
    }

    /**
     * 获取指定游戏的最高分记录
     * @param {string} gameId - 游戏ID
     * @returns {Object|null} 最高分记录
     */
    getHighScoreRecord(gameId) {
        const topScores = this.getTopScores(gameId, 1);
        return topScores.length > 0 ? topScores[0] : null;
    }
}

// 创建全局排行榜管理器实例
const leaderboardManager = new LeaderboardManager();

