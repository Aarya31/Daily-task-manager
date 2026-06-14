import { Request, Response } from 'express';
import prisma from '../config/db';

// Get all users with search
export const getUsers = async (req: Request, res: Response) => {
  try {
    const { search } = req.query;

    let filter = {};
    if (search) {
      filter = {
        OR: [
          { name: { contains: search as string } },
          { email: { contains: search as string } },
          { productivityLevel: { contains: search as string } }
        ]
      };
    }

    const users = await prisma.user.findMany({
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
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

// Update user details
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, role, xp, level, currentStreak } = req.body;

    const user = await prisma.user.update({
      where: { id: id as string },
      data: {
        ...(name && { name }),
        ...(role && { role }),
        ...(xp !== undefined && { xp: parseInt(xp) }),
        ...(level !== undefined && { level: parseInt(level) }),
        ...(currentStreak !== undefined && { currentStreak: parseInt(currentStreak) })
      }
    });

    res.json({ user });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

// Toggle user disabled status
export const toggleUserStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const user = await prisma.user.findUnique({ where: { id: id as string } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Since isDisabled might not exist yet, we will access it safely or set default
    const updated = await prisma.user.update({
      where: { id: id as string },
      data: {
        isDisabled: !(user as any).isDisabled
      }
    });

    res.json({ message: `User status updated successfully. Disabled: ${(updated as any).isDisabled}`, user: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

// Delete user account
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.user.delete({ where: { id: id as string } });
    res.json({ message: 'User account deleted successfully' });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

// Get Admin platform analytics
export const getPlatformStats = async (req: Request, res: Response) => {
  try {
    const totalUsers = await prisma.user.count();
    const activeUsers = await prisma.user.count({ where: { isDisabled: false } });
    const totalTasks = await prisma.task.count();
    const completedTasks = await prisma.task.count({ where: { status: 'Completed' } });
    
    // Average productivity points
    const users = await prisma.user.findMany({ select: { totalPointsInt: true } });
    const totalPointsSum = users.reduce((sum, u) => sum + (u.totalPointsInt || 0), 0);
    const avgPoints = totalUsers > 0 ? Math.round(totalPointsSum / totalUsers) : 0;

    // Daily completions
    const dailyCompletedCount = await prisma.task.count({
      where: {
        status: 'Completed',
        actualCompletionTime: {
          gte: new Date(new Date().setHours(0,0,0,0))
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
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

// Generate reports data (for CSV / PDF export)
export const getReportData = async (req: Request, res: Response) => {
  try {
    const { range } = req.query; // daily, weekly, monthly
    
    const tasks = await prisma.task.findMany({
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
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
};
