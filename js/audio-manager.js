/**
 * 音频管理器
 * 管理音效和背景音乐的播放
 */

class AudioManager {
    constructor() {
        this.sounds = {};
        this.music = {};
        this.currentMusic = null;
        this.settings = LocalStorageManager.getSettings();
        this.soundEnabled = this.settings.soundEnabled !== false;
        this.musicEnabled = this.settings.musicEnabled !== false;
        this.soundVolume = this.settings.soundVolume || 0.7;
        this.musicVolume = this.settings.musicVolume || 0.5;
        
        // 预加载音频文件
        this.preloadSounds();
        this.preloadMusic();
    }

    /**
     * 预加载音效
     */
    preloadSounds() {
        const soundFiles = {
            click: 'audio/sounds/click.mp3',
            success: 'audio/sounds/success.mp3',
            fail: 'audio/sounds/fail.mp3',
            collect: 'audio/sounds/collect.mp3',
            explosion: 'audio/sounds/explosion.mp3',
            move: 'audio/sounds/move.mp3'
        };

        Object.keys(soundFiles).forEach(name => {
            const audio = new Audio();
            audio.src = soundFiles[name];
            audio.volume = this.soundVolume;
            audio.preload = 'auto';
            // 静默加载错误处理
            audio.addEventListener('error', () => {
                console.warn(`音效加载失败: ${soundFiles[name]}`);
            });
            this.sounds[name] = audio;
        });
    }

    /**
     * 预加载背景音乐
     */
    preloadMusic() {
        const musicFiles = {
            'bgm-main': 'audio/music/bgm-main.mp3',
            'bgm-game': 'audio/music/bgm-game.mp3'
        };

        Object.keys(musicFiles).forEach(name => {
            const audio = new Audio();
            audio.src = musicFiles[name];
            audio.volume = this.musicVolume;
            audio.preload = 'auto';
            audio.loop = true;
            audio.addEventListener('error', () => {
                console.warn(`背景音乐加载失败: ${musicFiles[name]}`);
            });
            this.music[name] = audio;
        });
    }

    /**
     * 播放音效
     * @param {string} soundName - 音效名称
     * @param {number} volume - 音量（0-1），可选
     */
    playSound(soundName, volume = null) {
        if (!this.soundEnabled) return;

        const sound = this.sounds[soundName];
        if (!sound) {
            console.warn(`音效不存在: ${soundName}`);
            return;
        }

        try {
            // 克隆音频以支持重叠播放
            const audioClone = sound.cloneNode();
            if (volume !== null) {
                audioClone.volume = Math.max(0, Math.min(1, volume));
            } else {
                audioClone.volume = this.soundVolume;
            }
            audioClone.play().catch(e => {
                // 用户交互后才能播放音频，静默失败
                console.debug('音效播放失败（可能需要用户交互）:', e);
            });
        } catch (e) {
            console.warn('播放音效失败:', e);
        }
    }

    /**
     * 播放背景音乐
     * @param {string} trackName - 音乐名称
     * @param {boolean} loop - 是否循环，默认true
     */
    playMusic(trackName, loop = true) {
        if (!this.musicEnabled) return;

        // 停止当前音乐
        this.stopMusic();

        const music = this.music[trackName];
        if (!music) {
            console.warn(`背景音乐不存在: ${trackName}`);
            return;
        }

        try {
            music.loop = loop;
            music.volume = this.musicVolume;
            this.currentMusic = music;
            music.play().catch(e => {
                console.debug('背景音乐播放失败（可能需要用户交互）:', e);
            });
        } catch (e) {
            console.warn('播放背景音乐失败:', e);
        }
    }

    /**
     * 停止背景音乐
     */
    stopMusic() {
        if (this.currentMusic) {
            try {
                this.currentMusic.pause();
                this.currentMusic.currentTime = 0;
            } catch (e) {
                console.warn('停止背景音乐失败:', e);
            }
            this.currentMusic = null;
        }
    }

    /**
     * 设置音效音量
     * @param {number} volume - 音量（0-1）
     */
    setSoundVolume(volume) {
        this.soundVolume = Math.max(0, Math.min(1, volume));
        Object.values(this.sounds).forEach(sound => {
            sound.volume = this.soundVolume;
        });
        this.saveSettings();
    }

    /**
     * 设置音乐音量
     * @param {number} volume - 音量（0-1）
     */
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.currentMusic) {
            this.currentMusic.volume = this.musicVolume;
        }
        Object.values(this.music).forEach(music => {
            music.volume = this.musicVolume;
        });
        this.saveSettings();
    }

    /**
     * 切换音效开关
     */
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        this.saveSettings();
        return this.soundEnabled;
    }

    /**
     * 切换音乐开关
     */
    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        if (!this.musicEnabled) {
            this.stopMusic();
        }
        this.saveSettings();
        return this.musicEnabled;
    }

    /**
     * 保存设置
     */
    saveSettings() {
        const settings = LocalStorageManager.getSettings();
        settings.soundEnabled = this.soundEnabled;
        settings.musicEnabled = this.musicEnabled;
        settings.soundVolume = this.soundVolume;
        settings.musicVolume = this.musicVolume;
        LocalStorageManager.saveSettings(settings);
    }

    /**
     * 获取音效状态
     * @returns {boolean}
     */
    isSoundEnabled() {
        return this.soundEnabled;
    }

    /**
     * 获取音乐状态
     * @returns {boolean}
     */
    isMusicEnabled() {
        return this.musicEnabled;
    }
}

// 创建全局音频管理器实例
let audioManager;

// 初始化音频管理器（在DOM加载后）
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        audioManager = new AudioManager();
    });
} else {
    audioManager = new AudioManager();
}

