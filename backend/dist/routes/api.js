"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = require("../controllers/authController");
const taskController_1 = require("../controllers/taskController");
const gamificationController_1 = require("../controllers/gamificationController");
const aiController_1 = require("../controllers/aiController");
const leaderboardController_1 = require("../controllers/leaderboardController");
const adminController_1 = require("../controllers/adminController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// AUTH ROUTES
router.post('/auth/register', authController_1.register);
router.post('/auth/login', authController_1.login);
router.get('/auth/profile', auth_1.authenticateJWT, authController_1.getProfile);
router.post('/auth/profile/update', auth_1.authenticateJWT, authController_1.updateProfile);
router.post('/auth/forgot-password', authController_1.forgotPassword);
router.post('/auth/reset-password', authController_1.resetPassword);
// TASK ROUTES
router.post('/tasks', auth_1.authenticateJWT, taskController_1.createTask);
router.get('/tasks', auth_1.authenticateJWT, taskController_1.getTasks);
router.post('/tasks/:id/start', auth_1.authenticateJWT, taskController_1.startTask);
router.post('/tasks/:id/complete', auth_1.authenticateJWT, taskController_1.completeTask);
router.put('/tasks/:id', auth_1.authenticateJWT, taskController_1.updateTask);
router.post('/tasks/:id/duplicate', auth_1.authenticateJWT, taskController_1.duplicateTask);
router.delete('/tasks/:id', auth_1.authenticateJWT, taskController_1.deleteTask);
// GAMIFICATION ROUTES
router.get('/achievements', auth_1.authenticateJWT, gamificationController_1.getAchievements);
router.get('/notifications', auth_1.authenticateJWT, gamificationController_1.getNotifications);
router.post('/notifications/read', auth_1.authenticateJWT, gamificationController_1.readNotifications);
router.post('/chest/open', auth_1.authenticateJWT, gamificationController_1.openChest);
// AI ROUTES
router.get('/ai/insights', auth_1.authenticateJWT, aiController_1.getInsights);
router.get('/ai/optimize', auth_1.authenticateJWT, aiController_1.getOptimizedSchedule);
router.post('/ai/chat', auth_1.authenticateJWT, aiController_1.chatWithCoach);
router.get('/ai/chat/history', auth_1.authenticateJWT, aiController_1.getChatHistory);
router.post('/ai/voice-parse', auth_1.authenticateJWT, aiController_1.voiceTaskParse);
// LEADERBOARD ROUTES
router.get('/leaderboard', auth_1.authenticateJWT, leaderboardController_1.getLeaderboard);
// ADMIN ROUTES
router.get('/admin/users', auth_1.authenticateJWT, auth_1.isAdmin, adminController_1.getUsers);
router.put('/admin/users/:id', auth_1.authenticateJWT, auth_1.isAdmin, adminController_1.updateUser);
router.post('/admin/users/:id/toggle-status', auth_1.authenticateJWT, auth_1.isAdmin, adminController_1.toggleUserStatus);
router.delete('/admin/users/:id', auth_1.authenticateJWT, auth_1.isAdmin, adminController_1.deleteUser);
router.get('/admin/stats', auth_1.authenticateJWT, auth_1.isAdmin, adminController_1.getPlatformStats);
router.get('/admin/reports', auth_1.authenticateJWT, auth_1.isAdmin, adminController_1.getReportData);
exports.default = router;
