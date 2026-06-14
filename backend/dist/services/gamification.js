"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkAndAwardBadges = exports.calculateTaskPoints = exports.getLevelAndRankForXP = void 0;
const db_1 = __importDefault(require("../config/db"));
// Calculate level and rank based on XP
const getLevelAndRankForXP = (xp) => {
    // Let's define XP thresholds for each level
    // Level 1: 0 - 499
    // Level 2: 500 - 1499
    // Level 3: 1500 - 2999
    // Level 4: 3000 - 4999
    // Level 5: 5000 - 7499
    // Level 6: 7500 - 10499
    // Level 7: 10500 - 13999
    // Level 8: 14000 - 17999
    // Level 9: 18000 - 22499
    // Level 10+: 22500+
    const thresholds = [0, 500, 1500, 3000, 5000, 7500, 10500, 14000, 18000, 22500];
    let level = 1;
    for (let i = thresholds.length - 1; i >= 0; i--) {
        if (xp >= thresholds[i]) {
            level = i + 1;
            break;
        }
    }
    let rank = 'Rookie';
    if (level >= 10)
        rank = 'Legend';
    else if (level >= 8)
        rank = 'Elite';
    else if (level >= 6)
        rank = 'Warrior';
    else if (level >= 4)
        rank = 'Challenger';
    else if (level >= 2)
        rank = 'Explorer';
    const nextThreshold = thresholds[level] !== undefined ? thresholds[level] : thresholds[thresholds.length - 1] + (level - 9) * 5000;
    const xpNeededForNext = Math.max(0, nextThreshold - xp);
    return { level, rank, xpNeededForNext };
};
exports.getLevelAndRankForXP = getLevelAndRankForXP;
// Calculate task points and XP rewards
const calculateTaskPoints = (plannedEndTime, actualEndTime) => {
    const diffMs = actualEndTime.getTime() - plannedEndTime.getTime();
    const delayMinutes = Math.max(0, Math.floor(diffMs / (1000 * 60)));
    const basePoints = 100;
    if (delayMinutes === 0) {
        return { points: basePoints, delayMinutes: 0 };
    }
    const deduction = delayMinutes * 2;
    const points = Math.max(0, basePoints - deduction);
    return { points, delayMinutes };
};
exports.calculateTaskPoints = calculateTaskPoints;
// Check and award badges for a user
const checkAndAwardBadges = async (userId) => {
    const user = await db_1.default.user.findUnique({
        where: { id: userId },
        include: { achievements: true }
    });
    if (!user)
        return [];
    const existingBadges = new Set(user.achievements.map(a => a.badgeName));
    const newBadges = [];
    // Fetch metrics needed
    const totalTasks = await db_1.default.task.count({
        where: { userId, status: 'Completed' }
    });
    const onTimeTasks = await db_1.default.task.count({
        where: { userId, status: 'Completed', delayDuration: 0 }
    });
    // Helper to unlock badge
    const unlockBadge = async (badgeName) => {
        if (!existingBadges.has(badgeName)) {
            await db_1.default.achievement.create({
                data: {
                    userId,
                    badgeName
                }
            });
            newBadges.push(badgeName);
        }
    };
    // Badge 1: First Task Completed
    if (totalTasks >= 1) {
        await unlockBadge('First Task Completed');
    }
    // Badge 2: Productivity Master (10 tasks on time)
    if (onTimeTasks >= 10) {
        await unlockBadge('Productivity Master');
    }
    // Badge 3: 7-Day Streak
    if (user.currentStreak >= 7) {
        await unlockBadge('7-Day Streak');
    }
    // Badge 4: 30-Day Streak
    if (user.currentStreak >= 30) {
        await unlockBadge('30-Day Streak');
    }
    // Badge 5: 100 Tasks Completed
    if (totalTasks >= 100) {
        await unlockBadge('100 Tasks Completed');
    }
    // Badge 6: Speed Finisher (Completed task in < 50% planned duration)
    const speedTasks = await db_1.default.task.findFirst({
        where: {
            userId,
            status: 'Completed',
            actualDuration: { not: null },
            plannedDuration: { gt: 0 }
        }
    });
    if (speedTasks) {
        // If there is any task where actualDuration < 50% of plannedDuration
        const anySpeedTasks = await db_1.default.task.count({
            where: {
                userId,
                status: 'Completed',
                AND: [
                    { actualDuration: { not: null } },
                    { plannedDuration: { gt: 0 } }
                ]
            }
        });
        const tasks = await db_1.default.task.findMany({
            where: { userId, status: 'Completed' }
        });
        const fastTask = tasks.find(t => t.actualDuration && t.plannedDuration && t.actualDuration < (t.plannedDuration / 2));
        if (fastTask) {
            await unlockBadge('Speed Finisher');
        }
    }
    // Badge 7: Perfect Day
    // Check if there is a day where completion rate is 100% and daily scores exist
    const perfectDay = await db_1.default.dailyScore.findFirst({
        where: { userId, completionRate: 100 }
    });
    if (perfectDay) {
        await unlockBadge('Perfect Day');
    }
    return newBadges;
};
exports.checkAndAwardBadges = checkAndAwardBadges;
