import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db';
import { getLevelAndRankForXP } from '../services/gamification';

const JWT_SECRET = process.env.JWT_SECRET || 'taskmaster_super_secret_key_1337';

// Register User
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Please fill in all fields (name, email, password).' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    
    // First user is Admin, others are USER
    const userCount = await prisma.user.count();
    const role = userCount === 0 ? 'ADMIN' : 'USER';
    const productivityLevel = userCount === 0 ? 'Legend' : 'Rookie';

    const user = await prisma.user.create({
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

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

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
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

// Login User
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Please enter email and password.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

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
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

// Get User Profile
export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { achievements: true }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Refresh level and rank dynamically
    const levelInfo = getLevelAndRankForXP(user.xp);
    if (levelInfo.level !== user.level || levelInfo.rank !== user.productivityLevel) {
      await prisma.user.update({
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
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

// Update Profile
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { name, profileImage } = req.body;

    const updatedUser = await prisma.user.update({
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
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

// Mock Forgot Password
export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Please provide email.' });
  }
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(404).json({ error: 'Email not found.' });
  }
  res.json({ message: 'Password reset link sent to your email. (Simulated)', resetToken: 'mock_reset_token_xyz' });
};

// Mock Reset Password
export const resetPassword = async (req: Request, res: Response) => {
  const { password, token } = req.body;
  if (!password || !token) {
    return res.status(400).json({ error: 'Password and token are required.' });
  }
  res.json({ message: 'Password reset successful. (Simulated)' });
};
