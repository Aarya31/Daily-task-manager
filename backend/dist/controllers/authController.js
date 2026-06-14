"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPassword = exports.forgotPassword = exports.updateProfile = exports.getProfile = exports.login = exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../config/db"));
const gamification_1 = require("../services/gamification");
const JWT_SECRET = process.env.JWT_SECRET || 'taskmaster_super_secret_key_1337';
// Register User
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Please fill in all fields (name, email, password).' });
        }
        const existingUser = await db_1.default.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered.' });
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 10);
        // First user is Admin, others are USER
        const userCount = await db_1.default.user.count();
        const role = userCount === 0 ? 'ADMIN' : 'USER';
        const productivityLevel = userCount === 0 ? 'Legend' : 'Rookie';
        const user = await db_1.default.user.create({
            data: {
                name,
                email,
                passwordHash,
                role,
                productivityLevel,
                totalPointsInt: 0,
                xp: 0,
                level: 1,
                coins: 100, // starting coins
                profileImage: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${encodeURIComponent(name)}`
            }
        });
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage,
                totalPoints: user.totalPointsInt,
                xp: user.xp,
                level: user.level,
                coins: user.coins,
                currentStreak: user.currentStreak,
                longestStreak: user.longestStreak,
                productivityLevel: user.productivityLevel
            }
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.register = register;
// Login User
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Please enter email and password.' });
        }
        const user = await db_1.default.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage,
                totalPoints: user.totalPointsInt,
                xp: user.xp,
                level: user.level,
                coins: user.coins,
                currentStreak: user.currentStreak,
                longestStreak: user.longestStreak,
                productivityLevel: user.productivityLevel
            }
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.login = login;
// Get User Profile
const getProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await db_1.default.user.findUnique({
            where: { id: userId },
            include: { achievements: true }
        });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        // Refresh level and rank dynamically
        const levelInfo = (0, gamification_1.getLevelAndRankForXP)(user.xp);
        if (levelInfo.level !== user.level || levelInfo.rank !== user.productivityLevel) {
            await db_1.default.user.update({
                where: { id: userId },
                data: {
                    level: levelInfo.level,
                    productivityLevel: levelInfo.rank
                }
            });
            user.level = levelInfo.level;
            user.productivityLevel = levelInfo.rank;
        }
        res.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage,
                totalPoints: user.totalPointsInt,
                xp: user.xp,
                level: user.level,
                coins: user.coins,
                currentStreak: user.currentStreak,
                longestStreak: user.longestStreak,
                productivityLevel: user.productivityLevel,
                xpNeededForNext: levelInfo.xpNeededForNext,
                achievements: user.achievements
            }
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.getProfile = getProfile;
// Update Profile
const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, profileImage } = req.body;
        const updatedUser = await db_1.default.user.update({
            where: { id: userId },
            data: {
                ...(name && { name }),
                ...(profileImage && { profileImage })
            }
        });
        res.json({
            user: {
                id: updatedUser.id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                profileImage: updatedUser.profileImage,
                totalPoints: updatedUser.totalPointsInt,
                xp: updatedUser.xp,
                level: updatedUser.level,
                coins: updatedUser.coins,
                currentStreak: updatedUser.currentStreak,
                longestStreak: updatedUser.longestStreak,
                productivityLevel: updatedUser.productivityLevel
            }
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.updateProfile = updateProfile;
// Mock Forgot Password
const forgotPassword = async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ error: 'Please provide email.' });
    }
    const user = await db_1.default.user.findUnique({ where: { email } });
    if (!user) {
        return res.status(404).json({ error: 'Email not found.' });
    }
    res.json({ message: 'Password reset link sent to your email. (Simulated)', resetToken: 'mock_reset_token_xyz' });
};
exports.forgotPassword = forgotPassword;
// Mock Reset Password
const resetPassword = async (req, res) => {
    const { password, token } = req.body;
    if (!password || !token) {
        return res.status(400).json({ error: 'Password and token are required.' });
    }
    res.json({ message: 'Password reset successful. (Simulated)' });
};
exports.resetPassword = resetPassword;
