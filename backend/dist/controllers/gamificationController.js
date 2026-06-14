"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.openChest = exports.readNotifications = exports.getNotifications = exports.getAchievements = void 0;
const db_1 = __importDefault(require("../config/db"));
// Get achievements list for a user
const getAchievements = async (req, res) => {
    try {
        const userId = req.user.id;
        const achievements = await db_1.default.achievement.findMany({
            where: { userId },
            orderBy: { earnedDate: 'desc' }
        });
        res.json({ achievements });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.getAchievements = getAchievements;
// Get in-app notifications
const getNotifications = async (req, res) => {
    try {
        const userId = req.user.id;
        const notifications = await db_1.default.notification.findMany({
            where: { userId },
            orderBy: { notificationTime: 'desc' },
            take: 50
        });
        res.json({ notifications });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.getNotifications = getNotifications;
// Mark notifications as read
const readNotifications = async (req, res) => {
    try {
        const userId = req.user.id;
        await db_1.default.notification.updateMany({
            where: { userId, read: false },
            data: { read: true }
        });
        res.json({ success: true });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.readNotifications = readNotifications;
// Opening a chest (Daily Reward Game screen logic)
const openChest = async (req, res) => {
    try {
        const userId = req.user.id;
        // Deduct coins to open chest or mock chest opening
        const user = await db_1.default.user.findUnique({ where: { id: userId } });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        if (user.coins < 50) {
            return res.status(400).json({ error: 'Insuficient coins! You need at least 50 coins to unlock a treasure chest.' });
        }
        // Chest drop rate logic:
        // 70% chance of 100-300 XP
        // 30% chance of rare level booster or extra coins
        const isRare = Math.random() < 0.3;
        const xpReward = isRare ? 500 : Math.floor(Math.random() * 200) + 100;
        const coinReward = isRare ? 150 : Math.floor(Math.random() * 50) + 20;
        const newXp = user.xp + xpReward;
        // Calculate level update
        const thresholds = [0, 500, 1500, 3000, 5000, 7500, 10500, 14000, 18000, 22500];
        let newLevel = 1;
        for (let i = thresholds.length - 1; i >= 0; i--) {
            if (newXp >= thresholds[i]) {
                newLevel = i + 1;
                break;
            }
        }
        let rank = 'Rookie';
        if (newLevel >= 10)
            rank = 'Legend';
        else if (newLevel >= 8)
            rank = 'Elite';
        else if (newLevel >= 6)
            rank = 'Warrior';
        else if (newLevel >= 4)
            rank = 'Challenger';
        else if (newLevel >= 2)
            rank = 'Explorer';
        await db_1.default.user.update({
            where: { id: userId },
            data: {
                coins: user.coins - 50 + coinReward,
                xp: newXp,
                level: newLevel,
                productivityLevel: rank
            }
        });
        await db_1.default.notification.create({
            data: {
                userId,
                message: `🎁 Chest unlocked! Gained +${xpReward} XP and +${coinReward} Coins.`,
                type: 'GAMIFICATION'
            }
        });
        res.json({
            xpReward,
            coinReward,
            isRare,
            newXp,
            newLevel,
            newRank: rank,
            remainingCoins: user.coins - 50 + coinReward
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.openChest = openChest;
