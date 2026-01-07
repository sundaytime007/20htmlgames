/**
 * 公共功能模块
 * 提供本地存储管理、页面导航等通用功能
 */

// 本地存储管理器
const LocalStorageManager = {
    /**
     * 保存游戏最高分
     * @param {string} gameId - 游戏ID
     * @param {number} score - 分数
     */
    saveHighScore(gameId, score) {
        try {
            const key = `highscore_${gameId}`;
            const currentHigh = this.getHighScore(gameId);
            if (score > currentHigh) {
                localStorage.setItem(key, score.toString());
                return true;
            }
            return false;
        } catch (e) {
            console.error('保存最高分失败:', e);
            return false;
        }
    },

    /**
     * 获取游戏最高分
     * @param {string} gameId - 游戏ID
     * @returns {number} 最高分，默认0
     */
    getHighScore(gameId) {
        try {
            const key = `highscore_${gameId}`;
            const score = localStorage.getItem(key);
            return score ? parseInt(score, 10) : 0;
        } catch (e) {
            console.error('获取最高分失败:', e);
            return 0;
        }
    },

    /**
     * 保存设置
     * @param {Object} settings - 设置对象
     */
    saveSettings(settings) {
        try {
            localStorage.setItem('gameSettings', JSON.stringify(settings));
            return true;
        } catch (e) {
            console.error('保存设置失败:', e);
            return false;
        }
    },

    /**
     * 获取设置
     * @returns {Object} 设置对象
     */
    getSettings() {
        try {
            const settings = localStorage.getItem('gameSettings');
            return settings ? JSON.parse(settings) : {
                soundEnabled: true,
                musicEnabled: true,
                soundVolume: 0.7,
                musicVolume: 0.5
            };
        } catch (e) {
            console.error('获取设置失败:', e);
            return {
                soundEnabled: true,
                musicEnabled: true,
                soundVolume: 0.7,
                musicVolume: 0.5
            };
        }
    },

    /**
     * 清除所有数据
     */
    clearAll() {
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith('highscore_') || key.startsWith('leaderboard_') || key === 'gameSettings') {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (e) {
            console.error('清除数据失败:', e);
            return false;
        }
    }
};

// 页面导航辅助函数
const GameNavigator = {
    /**
     * 导航到游戏页面
     * @param {string} gameId - 游戏ID
     */
    navigateToGame(gameId) {
        window.location.href = `games/${gameId}.html`;
    },

    /**
     * 返回首页
     */
    goHome() {
        window.location.href = '../index.html';
    },

    /**
     * 获取当前游戏ID
     * @returns {string|null} 游戏ID
     */
    getCurrentGameId() {
        const path = window.location.pathname;
        const match = path.match(/games\/(\w+)\.html/);
        return match ? match[1] : null;
    }
};

// 响应式工具函数
const ResponsiveUtils = {
    /**
     * 检测是否为移动设备
     * @returns {boolean}
     */
    isMobile() {
        return window.innerWidth < 768;
    },

    /**
     * 检测是否为平板设备
     * @returns {boolean}
     */
    isTablet() {
        return window.innerWidth >= 768 && window.innerWidth < 1024;
    },

    /**
     * 检测是否为桌面设备
     * @returns {boolean}
     */
    isDesktop() {
        return window.innerWidth >= 1024;
    },

    /**
     * 获取设备类型
     * @returns {string} 'mobile' | 'tablet' | 'desktop'
     */
    getDeviceType() {
        if (this.isMobile()) return 'mobile';
        if (this.isTablet()) return 'tablet';
        return 'desktop';
    }
};

// 工具函数
const Utils = {
    /**
     * 防抖函数
     * @param {Function} func - 要防抖的函数
     * @param {number} wait - 等待时间（毫秒）
     * @returns {Function}
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * 节流函数
     * @param {Function} func - 要节流的函数
     * @param {number} limit - 时间限制（毫秒）
     * @returns {Function}
     */
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * 格式化数字（添加千分位）
     * @param {number} num - 数字
     * @returns {string}
     */
    formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },

    /**
     * 格式化时间（秒转MM:SS）
     * @param {number} seconds - 秒数
     * @returns {string}
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
};

// 导出（如果使用模块系统）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LocalStorageManager, GameNavigator, ResponsiveUtils, Utils };
}

