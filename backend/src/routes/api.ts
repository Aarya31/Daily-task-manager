import { Router } from 'express';
import { register, login, getProfile, updateProfile, forgotPassword, resetPassword } from '../controllers/authController';
import { createTask, getTasks, startTask, completeTask, updateTask, duplicateTask, deleteTask } from '../controllers/taskController';
import { getAchievements, getNotifications, readNotifications, openChest } from '../controllers/gamificationController';
import { getInsights, getOptimizedSchedule, chatWithCoach, getChatHistory, voiceTaskParse } from '../controllers/aiController';
import { getLeaderboard } from '../controllers/leaderboardController';
import { getUsers, updateUser, toggleUserStatus, deleteUser, getPlatformStats, getReportData } from '../controllers/adminController';
import { authenticateJWT, isAdmin } from '../middleware/auth';

const router = Router();

// AUTH ROUTES
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/profile', authenticateJWT, getProfile);
router.post('/auth/profile/update', authenticateJWT, updateProfile);
router.post('/auth/forgot-password', forgotPassword);
router.post('/auth/reset-password', resetPassword);

// TASK ROUTES
router.post('/tasks', authenticateJWT, createTask);
router.get('/tasks', authenticateJWT, getTasks);
router.post('/tasks/:id/start', authenticateJWT, startTask);
router.post('/tasks/:id/complete', authenticateJWT, completeTask);
router.put('/tasks/:id', authenticateJWT, updateTask);
router.post('/tasks/:id/duplicate', authenticateJWT, duplicateTask);
router.delete('/tasks/:id', authenticateJWT, deleteTask);

// GAMIFICATION ROUTES
router.get('/achievements', authenticateJWT, getAchievements);
router.get('/notifications', authenticateJWT, getNotifications);
router.post('/notifications/read', authenticateJWT, readNotifications);
router.post('/chest/open', authenticateJWT, openChest);

// AI ROUTES
router.get('/ai/insights', authenticateJWT, getInsights);
router.get('/ai/optimize', authenticateJWT, getOptimizedSchedule);
router.post('/ai/chat', authenticateJWT, chatWithCoach);
router.get('/ai/chat/history', authenticateJWT, getChatHistory);
router.post('/ai/voice-parse', authenticateJWT, voiceTaskParse);

// LEADERBOARD ROUTES
router.get('/leaderboard', authenticateJWT, getLeaderboard);

// ADMIN ROUTES
router.get('/admin/users', authenticateJWT, isAdmin, getUsers);
router.put('/admin/users/:id', authenticateJWT, isAdmin, updateUser);
router.post('/admin/users/:id/toggle-status', authenticateJWT, isAdmin, toggleUserStatus);
router.delete('/admin/users/:id', authenticateJWT, isAdmin, deleteUser);
router.get('/admin/stats', authenticateJWT, isAdmin, getPlatformStats);
router.get('/admin/reports', authenticateJWT, isAdmin, getReportData);

export default router;
