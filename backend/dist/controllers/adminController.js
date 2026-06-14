"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getReportData = exports.getPlatformStats = exports.deleteUser = exports.toggleUserStatus = exports.updateUser = exports.getUsers = void 0;
const db_1 = __importDefault(require("../config/db"));
// Get all users with search
const getUsers = async (req, res) => {
    try {
        const { search } = req.query;
        let filter = {};
        if (search) {
            filter = {
                OR: [
                    { name: { contains: search } },
                    { email: { contains: search } },
                    { productivityLevel: { contains: search } }
                ]
            };
        }
        const users = await db_1.default.user.findMany({
            where: filter,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                profileImage: true,
                totalPointsInt: true,
                xp: true,
                level: true,
                currentStreak: true,
                longestStreak: true,
                productivityLevel: true,
                createdAt: true,
                isDisabled: true
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json({ users });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.getUsers = getUsers;
// Update user details
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, role, xp, level, currentStreak } = req.body;
        const user = await db_1.default.user.update({
            where: { id: id },
            data: {
                ...(name && { name }),
                ...(role && { role }),
                ...(xp !== undefined && { xp: parseInt(xp) }),
                ...(level !== undefined && { level: parseInt(level) }),
                ...(currentStreak !== undefined && { currentStreak: parseInt(currentStreak) })
            }
        });
        res.json({ user });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.updateUser = updateUser;
// Toggle user disabled status
const toggleUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await db_1.default.user.findUnique({ where: { id: id } });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        // Since isDisabled might not exist yet, we will access it safely or set default
        const updated = await db_1.default.user.update({
            where: { id: id },
            data: {
                isDisabled: !user.isDisabled
            }
        });
        res.json({ message: `User status updated successfully. Disabled: ${updated.isDisabled}`, user: updated });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.toggleUserStatus = toggleUserStatus;
// Delete user account
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await db_1.default.user.delete({ where: { id: id } });
        res.json({ message: 'User account deleted successfully' });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.deleteUser = deleteUser;
// Get Admin platform analytics
const getPlatformStats = async (req, res) => {
    try {
        const totalUsers = await db_1.default.user.count();
        const activeUsers = await db_1.default.user.count({ where: { isDisabled: false } });
        const totalTasks = await db_1.default.task.count();
        const completedTasks = await db_1.default.task.count({ where: { status: 'Completed' } });
        // Average productivity points
        const users = await db_1.default.user.findMany({ select: { totalPointsInt: true } });
        const totalPointsSum = users.reduce((sum, u) => sum + (u.totalPointsInt || 0), 0);
        const avgPoints = totalUsers > 0 ? Math.round(totalPointsSum / totalUsers) : 0;
        // Daily completions
        const dailyCompletedCount = await db_1.default.task.count({
            where: {
                status: 'Completed',
                actualCompletionTime: {
                    gte: new Date(new Date().setHours(0, 0, 0, 0))
                }
            }
        });
        res.json({
            stats: {
                totalUsers,
                activeUsers,
                totalTasks,
                completedTasks,
                completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
                avgPoints,
                dailyCompletedCount
            }
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.getPlatformStats = getPlatformStats;
// Generate reports data (for CSV / PDF export)
const getReportData = async (req, res) => {
    try {
        const { range } = req.query; // daily, weekly, monthly
        const tasks = await db_1.default.task.findMany({
            include: {
                user: {
                    select: { name: true, email: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        const report = tasks.map(t => ({
            taskId: t.id,
            userName: t.user.name,
            userEmail: t.user.email,
            title: t.title,
            category: t.category,
            priority: t.priority,
            status: t.status,
            pointsEarned: t.pointsEarned,
            plannedDuration: t.plannedDuration,
            actualDuration: t.actualDuration || 0,
            delayMinutes: t.delayDuration || 0,
            date: t.createdAt.toISOString().split('T')[0]
        }));
        res.json({ report });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.getReportData = getReportData;
