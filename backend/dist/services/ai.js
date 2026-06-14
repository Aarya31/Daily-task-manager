"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAIChatResponse = exports.optimizeSchedule = exports.getDailyInsights = void 0;
const db_1 = __importDefault(require("../config/db"));
// Generate data-driven daily insights for the user
const getDailyInsights = async (userId) => {
    const completedTasks = await db_1.default.task.findMany({
        where: { userId, status: 'Completed' }
    });
    const totalCompleted = completedTasks.length;
    if (totalCompleted === 0) {
        return [
            "No missions completed yet! Complete your first mission to unlock advanced tactical insights.",
            "Tactical tip: Break large tasks into smaller 25-minute Pomodoro sessions to maintain focus.",
            "Peak focus reminder: Studies show that mental processing power peaks between 9:00 AM and 11:30 AM."
        ];
    }
    const onTimeTasks = completedTasks.filter(t => (t.delayDuration || 0) === 0);
    const completionRate = totalCompleted > 0 ? Math.round((onTimeTasks.length / totalCompleted) * 100) : 0;
    // Let's analyze time patterns
    const morningTasks = completedTasks.filter(t => {
        const hour = new Date(t.startTime).getHours();
        return hour >= 6 && hour < 12;
    });
    const eveningTasks = completedTasks.filter(t => {
        const hour = new Date(t.startTime).getHours();
        return hour >= 17 && hour < 23;
    });
    const insights = [];
    if (completionRate >= 85) {
        insights.push(`🔥 Tactical Supremacy: Your on-time completion rate is a stellar ${completionRate}%. You are executing tasks with elite precision!`);
    }
    else {
        insights.push(`🎯 On-time completion is currently at ${completionRate}%. Focus on setting wider, more realistic completion windows.`);
    }
    if (morningTasks.length > eveningTasks.length) {
        insights.push("⚡ Peak Focus Window: You complete more missions in the morning. Schedule your High and Critical priority tasks before 12:00 PM!");
    }
    else if (eveningTasks.length > morningTasks.length) {
        insights.push("🌙 Night Owl Advantage: You show high momentum during evening hours. Use this zone for focused creative or technical sprints.");
    }
    else {
        insights.push("⚖️ Steady Performer: Your activity is balanced throughout the day. Continue maintaining a consistent workflow pacing.");
    }
    // Look for delays
    const delayedTasks = completedTasks.filter(t => (t.delayDuration || 0) > 0);
    if (delayedTasks.length > 3) {
        const categories = delayedTasks.map(t => t.category);
        const mostDelayedCategory = categories.sort((a, b) => categories.filter(v => v === a).length - categories.filter(v => v === b).length).pop();
        insights.push(`⚠️ Fatigue Zone: You tend to experience delays with "${mostDelayedCategory}" missions. Try tackling these earlier in your queue.`);
    }
    else {
        insights.push("🛡️ Defense Maxed: You have very few delayed tasks. Your planning estimation skills are highly accurate.");
    }
    return insights;
};
exports.getDailyInsights = getDailyInsights;
// Optimizes user's schedule by ordering tasks based on priority & performance
const optimizeSchedule = async (userId) => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    const tasks = await db_1.default.task.findMany({
        where: {
            userId,
            startTime: { gte: todayStart, lte: todayEnd },
            status: { in: ['Pending', 'In Progress'] }
        }
    });
    if (tasks.length <= 1)
        return tasks;
    // Sorting weight rules:
    // Critical = 4, High = 3, Medium = 2, Low = 1
    const priorityWeight = {
        'Critical': 4,
        'High': 3,
        'Medium': 2,
        'Low': 1
    };
    // Sort by priority weight descending, then by original planned start time
    const optimized = [...tasks].sort((a, b) => {
        const weightA = priorityWeight[a.priority] || 1;
        const weightB = priorityWeight[b.priority] || 1;
        if (weightA !== weightB) {
            return weightB - weightA; // Higher weight first
        }
        return a.startTime.getTime() - b.startTime.getTime();
    });
    return optimized;
};
exports.optimizeSchedule = optimizeSchedule;
// RPG style AI Productivity Coach chatbot
const getAIChatResponse = async (userId, chatHistory, userMessage) => {
    const user = await db_1.default.user.findUnique({ where: { id: userId } });
    const username = user?.name || 'Warrior';
    const level = user?.level || 1;
    const streak = user?.currentStreak || 0;
    const msgLower = userMessage.toLowerCase();
    let response = '';
    if (msgLower.includes('hello') || msgLower.includes('hi ') || msgLower.includes('hey')) {
        response = `Greetings, **Level ${level} ${user?.productivityLevel || 'Rookie'}**! I am your AI Tactical Advisor. Current Streak is **${streak} days**. Ready to deploy for today's daily missions, or do you need a strategic assessment?`;
    }
    else if (msgLower.includes('streak') || msgLower.includes('consecutive')) {
        response = `🔥 **Streak Analysis**: Your current streak is **${streak} days**. To keep this streak alive, complete at least one mission before midnight! Remember, letting a day slip resets your multiplier to zero. Stay disciplined!`;
    }
    else if (msgLower.includes('optimize') || msgLower.includes('schedule') || msgLower.includes('plan')) {
        response = `⚙️ **Schedule Protocol Activated**: I recommend arranging your queue using the **Priority-Zone strategy**. Tackle your **Critical** missions first between 9:00 AM and 11:30 AM when cognitive resources are at 100%. Would you like me to auto-sort your Mission Board?`;
    }
    else if (msgLower.includes('lazy') || msgLower.includes('tired') || msgLower.includes('motivation') || msgLower.includes('slacking')) {
        response = `🚨 **Adrenaline Injector!** Listen up, ${username}. Motivation is fleeting; **discipline is absolute**. You have XP waiting to be claimed on the board. Do not let points decay! Break your next task down to just 5 minutes. Get up, clear your screen, and complete a single sub-mission. Let's go!`;
    }
    else if (msgLower.includes('badge') || msgLower.includes('achievement')) {
        response = `🏆 **Hall of Fame Status**: You've unlocked several milestones. Check out your Achievements tab! The next big unlock is the **7-Day Streak** badge. Every badge grants a massive **XP boost** and unlocks profile customizations!`;
    }
    else if (msgLower.includes('points') || msgLower.includes('xp') || msgLower.includes('level')) {
        response = `📊 **Tactical Status**: You are currently at **Level ${level}** with **${user?.totalPointsInt || 0} total points**. Completing tasks on time awards the base **100 XP**. Completing tasks late deducts points at **2 XP per minute late**, so act swiftly!`;
    }
    else {
        // Default dynamic response
        const tips = [
            `Maintain focus! The Pomodoro mode is active in your Task Manager to lock down distraction.`,
            `Focus Mode blocks incoming UI triggers. Turn it on during your active tasks to maximize XP returns.`,
            `Remember, completing missions early yields maximum points. Don't leave tasks running past deadlines!`,
            `I'm monitoring your performance charts. Your analytics indicate high efficiency when tasks are scheduled back-to-back.`
        ];
        const randomTip = tips[Math.floor(Math.random() * tips.length)];
        response = `Roger that, ${username}. ${randomTip} Tell me, what mission are we prioritizing next?`;
    }
    // Save conversation history
    await db_1.default.chatHistory.create({
        data: {
            userId,
            role: 'user',
            message: userMessage
        }
    });
    await db_1.default.chatHistory.create({
        data: {
            userId,
            role: 'assistant',
            message: response
        }
    });
    return response;
};
exports.getAIChatResponse = getAIChatResponse;
