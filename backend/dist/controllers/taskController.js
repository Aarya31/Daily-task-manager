"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTask = exports.duplicateTask = exports.updateTask = exports.completeTask = exports.startTask = exports.getTasks = exports.createTask = void 0;
const db_1 = __importDefault(require("../config/db"));
const gamification_1 = require("../services/gamification");
// Helper to convert date to local YYYY-MM-DD
const toLocalDateString = (date) => {
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().split('T')[0];
};
// Create Task
const createTask = async (req, res) => {
    try {
        const userId = req.user.id;
        const { title, description, category, priority, startTime, endTime, reminderSettings } = req.body;
        if (!title || !category || !priority || !startTime || !endTime) {
            return res.status(400).json({ error: 'Please provide all required fields.' });
        }
        const start = new Date(startTime);
        const end = new Date(endTime);
        const plannedDuration = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60)));
        const task = await db_1.default.task.create({
            data: {
                userId,
                title,
                description,
                category,
                priority,
                startTime: start,
                endTime: end,
                plannedDuration,
                reminderSettings,
                status: 'Pending'
            }
        });
        res.status(201).json({ task });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.createTask = createTask;
// Get User Tasks
const getTasks = async (req, res) => {
    try {
        const requesterId = req.user.id;
        const requesterRole = req.user.role;
        const { date, userId: targetUserId } = req.query; // YYYY-MM-DD format
        let userId = requesterId;
        if (targetUserId && requesterRole === 'ADMIN') {
            userId = targetUserId;
        }
        let dateFilter = {};
        if (date) {
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);
            dateFilter = {
                startTime: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            };
        }
        const tasks = await db_1.default.task.findMany({
            where: {
                userId,
                ...dateFilter
            },
            orderBy: { startTime: 'asc' }
        });
        res.json({ tasks });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.getTasks = getTasks;
// Start Task (In Progress)
const startTask = async (req, res) => {
    try {
        const userId = req.user.id;
        const id = req.params.id;
        const task = await db_1.default.task.findFirst({
            where: { id, userId }
        });
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }
        const actualStart = new Date();
        const actualEnd = new Date(actualStart.getTime() + task.plannedDuration * 60 * 1000);
        const updatedTask = await db_1.default.task.update({
            where: { id },
            data: {
                status: 'In Progress',
                startTime: actualStart,
                endTime: actualEnd
            }
        });
        res.json({ task: updatedTask });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.startTask = startTask;
// Complete Task
const completeTask = async (req, res) => {
    try {
        const userId = req.user.id;
        const id = req.params.id;
        const { completionTime } = req.body;
        const task = await db_1.default.task.findFirst({
            where: { id, userId }
        });
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }
        if (task.status === 'Completed') {
            return res.status(400).json({ error: 'Task already completed' });
        }
        const actualCompletionTime = completionTime ? new Date(completionTime) : new Date();
        const actualDuration = Math.max(1, Math.round((actualCompletionTime.getTime() - task.startTime.getTime()) / (1000 * 60)));
        // Calculate points and delays
        const { points, delayMinutes } = (0, gamification_1.calculateTaskPoints)(task.endTime, actualCompletionTime);
        // Determine status (Completed or Missed/Overdue depending on how late)
        // If it's done, it's Completed, but points reflect delay
        const finalStatus = 'Completed';
        // Update Task
        const updatedTask = await db_1.default.task.update({
            where: { id },
            data: {
                status: finalStatus,
                actualCompletionTime,
                actualDuration,
                delayDuration: delayMinutes,
                pointsEarned: points,
                xpEarned: points
            }
        });
        // Update User Stats
        const user = await db_1.default.user.findUnique({ where: { id: userId } });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        // Streak and Daily Progress Logic
        let streakIncremented = false;
        let coinsEarned = Math.round(points / 2);
        let xpEarned = points;
        let perfectDayReward = false;
        // Check if task completed today is the first task completed today
        const todayStr = toLocalDateString(actualCompletionTime);
        const completedToday = await db_1.default.task.count({
            where: {
                userId,
                status: 'Completed',
                actualCompletionTime: {
                    gte: new Date(todayStr + 'T00:00:00.000Z'),
                    lte: new Date(todayStr + 'T23:59:59.999Z')
                },
                id: { not: id } // exclude current task
            }
        });
        let currentStreak = user.currentStreak;
        if (completedToday === 0) {
            // First task of today! Check if user completed tasks yesterday
            const yesterday = new Date(actualCompletionTime.getTime() - 24 * 60 * 60 * 1000);
            const yesterdayStr = toLocalDateString(yesterday);
            const completedYesterday = await db_1.default.task.count({
                where: {
                    userId,
                    status: 'Completed',
                    actualCompletionTime: {
                        gte: new Date(yesterdayStr + 'T00:00:00.000Z'),
                        lte: new Date(yesterdayStr + 'T23:59:59.999Z')
                    }
                }
            });
            if (completedYesterday > 0) {
                currentStreak += 1;
                streakIncremented = true;
            }
            else {
                // Streak broken or brand new
                currentStreak = 1;
                streakIncremented = true;
            }
        }
        const longestStreak = Math.max(user.longestStreak, currentStreak);
        // Check if all today's tasks are completed (Daily Perfect Day System)
        // Find all tasks scheduled for today
        const startOfDay = new Date(todayStr + 'T00:00:00.000Z');
        const endOfDay = new Date(todayStr + 'T23:59:59.999Z');
        const totalTodayTasks = await db_1.default.task.count({
            where: {
                userId,
                startTime: { gte: startOfDay, lte: endOfDay }
            }
        });
        const completedTodayTasks = await db_1.default.task.count({
            where: {
                userId,
                status: 'Completed',
                startTime: { gte: startOfDay, lte: endOfDay }
            }
        });
        // If all tasks of today are completed (and there is at least 1 task)
        if (totalTodayTasks > 0 && completedTodayTasks === totalTodayTasks) {
            perfectDayReward = true;
            coinsEarned += 200; // Battle Pass / chest bonus
            xpEarned += 500; // Perfect day XP
        }
        // Save Daily Scores
        const completionRate = totalTodayTasks > 0 ? (completedTodayTasks / totalTodayTasks) * 100 : 0;
        await db_1.default.dailyScore.upsert({
            where: {
                userId_date: {
                    userId,
                    date: todayStr
                }
            },
            create: {
                userId,
                date: todayStr,
                score: points,
                tasksCompleted: completedTodayTasks,
                tasksMissed: totalTodayTasks - completedTodayTasks,
                completionRate,
                timeUtilized: actualDuration
            },
            update: {
                score: { increment: points },
                tasksCompleted: completedTodayTasks,
                tasksMissed: Math.max(0, totalTodayTasks - completedTodayTasks),
                completionRate,
                timeUtilized: { increment: actualDuration }
            }
        });
        const newXp = user.xp + xpEarned;
        const levelInfo = (0, gamification_1.getLevelAndRankForXP)(newXp);
        const leveledUp = levelInfo.level > user.level;
        // Save User updates
        await db_1.default.user.update({
            where: { id: userId },
            data: {
                xp: newXp,
                level: levelInfo.level,
                productivityLevel: levelInfo.rank,
                totalPointsInt: { increment: points },
                coins: { increment: coinsEarned },
                currentStreak,
                longestStreak
            }
        });
        // Check for badge achievements
        const unlockedBadges = await (0, gamification_1.checkAndAwardBadges)(userId);
        // Create system notification for task completion
        await db_1.default.notification.create({
            data: {
                userId,
                taskId: id,
                message: `Mission "${task.title}" completed! Earned +${points} XP/Coins. ${delayMinutes > 0 ? `(${delayMinutes} min late deduction applied)` : ''}`,
                type: 'GAMIFICATION'
            }
        });
        if (perfectDayReward) {
            await db_1.default.notification.create({
                data: {
                    userId,
                    message: `🏆 Victory Complete! Perfect Day Bonus Claimed: +500 XP and +200 Coins!`,
                    type: 'GAMIFICATION'
                }
            });
        }
        if (leveledUp) {
            await db_1.default.notification.create({
                data: {
                    userId,
                    message: `✨ Level Up! You reached Level ${levelInfo.level} [${levelInfo.rank}]!`,
                    type: 'GAMIFICATION'
                }
            });
        }
        res.json({
            task: updatedTask,
            xpGained: xpEarned,
            coinsGained: coinsEarned,
            pointsEarned: points,
            currentStreak,
            leveledUp,
            newLevel: levelInfo.level,
            newRank: levelInfo.rank,
            perfectDayReward,
            unlockedBadges
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.completeTask = completeTask;
// Edit Task
const updateTask = async (req, res) => {
    try {
        const userId = req.user.id;
        const id = req.params.id;
        const { title, description, category, priority, startTime, endTime, reminderSettings, status } = req.body;
        const task = await db_1.default.task.findFirst({
            where: { id, userId }
        });
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }
        const start = startTime ? new Date(startTime) : task.startTime;
        const end = endTime ? new Date(endTime) : task.endTime;
        const plannedDuration = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60)));
        const updatedTask = await db_1.default.task.update({
            where: { id },
            data: {
                ...(title && { title }),
                ...(description !== undefined && { description }),
                ...(category && { category }),
                ...(priority && { priority }),
                ...(startTime && { startTime: start }),
                ...(endTime && { endTime: end }),
                plannedDuration,
                ...(reminderSettings !== undefined && { reminderSettings }),
                ...(status && { status })
            }
        });
        res.json({ task: updatedTask });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.updateTask = updateTask;
// Duplicate Task
const duplicateTask = async (req, res) => {
    try {
        const userId = req.user.id;
        const id = req.params.id;
        const task = await db_1.default.task.findFirst({
            where: { id, userId }
        });
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }
        // Create duplicate task on same day but shifted 1 hour
        const start = new Date(task.startTime.getTime() + 60 * 60 * 1000);
        const end = new Date(task.endTime.getTime() + 60 * 60 * 1000);
        const duplicated = await db_1.default.task.create({
            data: {
                userId,
                title: `${task.title} (Copy)`,
                description: task.description,
                category: task.category,
                priority: task.priority,
                startTime: start,
                endTime: end,
                plannedDuration: task.plannedDuration,
                reminderSettings: task.reminderSettings,
                status: 'Pending'
            }
        });
        res.status(201).json({ task: duplicated });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.duplicateTask = duplicateTask;
// Delete Task
const deleteTask = async (req, res) => {
    try {
        const userId = req.user.id;
        const id = req.params.id;
        const task = await db_1.default.task.findFirst({
            where: { id, userId }
        });
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }
        await db_1.default.task.delete({
            where: { id }
        });
        res.json({ message: 'Task deleted successfully' });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.deleteTask = deleteTask;
