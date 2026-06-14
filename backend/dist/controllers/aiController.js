"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.voiceTaskParse = exports.getChatHistory = exports.chatWithCoach = exports.getOptimizedSchedule = exports.getInsights = void 0;
const db_1 = __importDefault(require("../config/db"));
const ai_1 = require("../services/ai");
// Get daily analytics insights
const getInsights = async (req, res) => {
    try {
        const requesterId = req.user.id;
        const requesterRole = req.user.role;
        const { userId: targetUserId } = req.query;
        let userId = requesterId;
        if (targetUserId && requesterRole === 'ADMIN') {
            userId = targetUserId;
        }
        const insights = await (0, ai_1.getDailyInsights)(userId);
        res.json({ insights });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.getInsights = getInsights;
// Get optimized schedule tasks for today
const getOptimizedSchedule = async (req, res) => {
    try {
        const userId = req.user.id;
        const optimizedTasks = await (0, ai_1.optimizeSchedule)(userId);
        res.json({ tasks: optimizedTasks });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.getOptimizedSchedule = getOptimizedSchedule;
// Chat with productivity chatbot coach
const chatWithCoach = async (req, res) => {
    try {
        const userId = req.user.id;
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ error: 'Please enter a message' });
        }
        const chatHistory = await db_1.default.chatHistory.findMany({
            where: { userId },
            orderBy: { createdAt: 'asc' },
            take: 20
        });
        const formattedHistory = chatHistory.map(c => ({
            role: c.role,
            content: c.message
        }));
        const response = await (0, ai_1.getAIChatResponse)(userId, formattedHistory, message);
        res.json({ response });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.chatWithCoach = chatWithCoach;
// Get Chat history
const getChatHistory = async (req, res) => {
    try {
        const requesterId = req.user.id;
        const requesterRole = req.user.role;
        const { userId: targetUserId } = req.query;
        let userId = requesterId;
        if (targetUserId && requesterRole === 'ADMIN') {
            userId = targetUserId;
        }
        const chatHistory = await db_1.default.chatHistory.findMany({
            where: { userId },
            orderBy: { createdAt: 'asc' },
            take: 50
        });
        res.json({ history: chatHistory });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.getChatHistory = getChatHistory;
// Voice based task creation NLP parser
const voiceTaskParse = async (req, res) => {
    try {
        const { transcript } = req.body;
        if (!transcript) {
            return res.status(400).json({ error: 'No transcript provided.' });
        }
        const text = transcript.toLowerCase();
        // Default task template
        let title = 'New Voice Task';
        let category = 'Personal';
        let priority = 'Medium';
        let startOffsetMinutes = 60; // default start in 1 hr
        let durationMinutes = 60; // default duration 1 hr
        // Extract title (usually the first part of the sentence before key triggers like 'at', 'tomorrow', 'priority', 'category')
        const stopWords = [' at ', ' tomorrow ', ' today ', ' priority ', ' category ', ' next '];
        let titleEndIndex = text.length;
        for (const word of stopWords) {
            const idx = text.indexOf(word);
            if (idx !== -1 && idx < titleEndIndex) {
                titleEndIndex = idx;
            }
        }
        const parsedTitle = transcript.substring(0, titleEndIndex).trim();
        if (parsedTitle) {
            // Clean up "create task", "add task", "schedule" from starting
            title = parsedTitle
                .replace(/^(create task|add task|create a task|add a task|schedule a task|schedule)\s+/gi, '')
                .trim();
            // Capitalize first letter
            title = title.charAt(0).toUpperCase() + title.slice(1);
        }
        // Extract priority
        if (text.includes('critical'))
            priority = 'Critical';
        else if (text.includes('high'))
            priority = 'High';
        else if (text.includes('medium'))
            priority = 'Medium';
        else if (text.includes('low'))
            priority = 'Low';
        // Extract category
        if (text.includes('work') || text.includes('office') || text.includes('meeting'))
            category = 'Work';
        else if (text.includes('health') || text.includes('gym') || text.includes('workout') || text.includes('exercise'))
            category = 'Health';
        else if (text.includes('study') || text.includes('learn') || text.includes('read') || text.includes('course'))
            category = 'Learning';
        else if (text.includes('personal') || text.includes('shopping') || text.includes('bill'))
            category = 'Personal';
        // Extract day offset
        let isTomorrow = text.includes('tomorrow');
        // Extract times (e.g., "at 5 pm", "at 14:00", "at 8")
        let startTime = new Date();
        if (isTomorrow) {
            startTime.setDate(startTime.getDate() + 1);
        }
        const timeRegex = /at\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i;
        const match = text.match(timeRegex);
        if (match) {
            let hours = parseInt(match[1]);
            const minutes = match[2] ? parseInt(match[2]) : 0;
            const ampm = match[3] ? match[3].toLowerCase() : null;
            if (ampm === 'pm' && hours < 12)
                hours += 12;
            if (ampm === 'am' && hours === 12)
                hours = 0;
            startTime.setHours(hours, minutes, 0, 0);
        }
        else {
            // Default: set start to nearest next hour
            startTime.setHours(startTime.getHours() + 1, 0, 0, 0);
        }
        const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000);
        res.json({
            success: true,
            task: {
                title,
                category,
                priority,
                startTime: startTime.toISOString(),
                endTime: endTime.toISOString(),
                plannedDuration: durationMinutes
            }
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.voiceTaskParse = voiceTaskParse;
