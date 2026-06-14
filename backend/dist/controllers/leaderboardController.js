"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLeaderboard = void 0;
const db_1 = __importDefault(require("../config/db"));
const getLeaderboard = async (req, res) => {
    try {
        const users = await db_1.default.user.findMany({
            where: {
                role: 'USER',
                isDisabled: false
            },
            select: {
                id: true,
                name: true,
                email: true,
                profileImage: true,
                xp: true,
                currentStreak: true,
                totalPointsInt: true,
                productivityLevel: true
            },
            orderBy: { xp: 'desc' },
            take: 100
        });
        // Assign dynamic Leagues (Gold, Silver, Bronze)
        const rankedUsers = users.map((u, idx) => {
            let league = 'Bronze';
            if (idx === 0)
                league = 'Gold';
            else if (idx <= 2)
                league = 'Silver'; // top 3
            else if (idx <= 9)
                league = 'Bronze';
            else
                league = 'Unranked';
            return {
                rank: idx + 1,
                league,
                ...u
            };
        });
        res.json({ leaderboard: rankedUsers });
    }
    catch (err) {
        res.status(500).json({ error: err.message || 'Server error' });
    }
};
exports.getLeaderboard = getLeaderboard;
