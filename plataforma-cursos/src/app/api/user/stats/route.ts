import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/utils/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    // Get user enrollments
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: user.id },
      include: {
        course: {
          include: {
            modules: {
              include: {
                lessons: true,
              },
            },
          },
        },
      },
    });

    // Get completed lessons
    const completedLessons = await prisma.lessonProgress.findMany({
      where: {
        userId: user.id,
        completed: true,
      },
      include: {
        lesson: {
          include: {
            module: {
              include: {
                course: true,
              },
            },
          },
        },
      },
    });

    // Get certificates (completed courses)
    const completedCourses = await prisma.enrollment.count({
      where: {
        userId: user.id,
        completedAt: { not: null },
      },
    });

    // Calculate total study time
    const totalWatchTime = await prisma.lessonProgress.aggregate({
      where: { userId: user.id },
      _sum: {
        lastPosition: true,
      },
    });

    const totalMinutesWatched = Math.floor((totalWatchTime._sum.lastPosition || 0) / 60);
    const totalHoursWatched = Math.floor(totalMinutesWatched / 60);

    // Calculate total lessons and completed lessons
    const totalLessons = enrollments.reduce((total, enrollment) => {
      return total + enrollment.course.modules.reduce((moduleTotal, module) => {
        return moduleTotal + module.lessons.length;
      }, 0);
    }, 0);

    const totalCompletedLessons = completedLessons.length;

    // Calculate current streak (days of consecutive study)
    const recentProgress = await prisma.lessonProgress.findMany({
      where: {
        userId: user.id,
        updatedAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    let currentStreak = 0;
    if (recentProgress.length > 0) {
      const today = new Date();
      const studyDays = new Set();
      
      recentProgress.forEach(progress => {
        const progressDate = new Date(progress.updatedAt);
        const dateString = progressDate.toDateString();
        studyDays.add(dateString);
      });

      const sortedDays = Array.from(studyDays).sort((a, b) => 
        new Date(b).getTime() - new Date(a).getTime()
      );

      // Check if studied today or yesterday
      const todayString = today.toDateString();
      const yesterdayString = new Date(today.getTime() - 24 * 60 * 60 * 1000).toDateString();

      if (sortedDays.includes(todayString) || sortedDays.includes(yesterdayString)) {
        currentStreak = 1;
        
        // Count consecutive days
        for (let i = 1; i < sortedDays.length; i++) {
          const currentDay = new Date(sortedDays[i]);
          const previousDay = new Date(sortedDays[i - 1]);
          const diffDays = Math.floor((previousDay.getTime() - currentDay.getTime()) / (24 * 60 * 60 * 1000));
          
          if (diffDays === 1) {
            currentStreak++;
          } else {
            break;
          }
        }
      }
    }

    // Get recent activity (last 7 days of progress)
    const recentActivity = await prisma.lessonProgress.findMany({
      where: {
        userId: user.id,
        updatedAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
      include: {
        lesson: {
          include: {
            module: {
              include: {
                course: true,
              },
            },
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
      take: 10,
    });

    // Calculate level and XP (gamification)
    const xpPerCompletedLesson = 10;
    const xpPerCompletedCourse = 100;
    const totalXP = (totalCompletedLessons * xpPerCompletedLesson) + (completedCourses * xpPerCompletedCourse);
    const level = Math.floor(totalXP / 500) + 1; // Level up every 500 XP
    const xpForNextLevel = (level * 500) - totalXP;

    const stats = {
      overview: {
        totalCourses: enrollments.length,
        completedCourses,
        inProgressCourses: enrollments.length - completedCourses,
        totalHoursWatched,
        certificates: completedCourses,
      },
      progress: {
        totalLessons,
        completedLessons: totalCompletedLessons,
        completionRate: totalLessons > 0 ? Math.round((totalCompletedLessons / totalLessons) * 100) : 0,
        currentStreak,
      },
      gamification: {
        level,
        totalXP,
        xpForNextLevel,
        progress: totalXP % 500,
        maxProgress: 500,
      },
      recentActivity: recentActivity.map(activity => ({
        id: activity.id,
        lessonTitle: activity.lesson.title,
        courseTitle: activity.lesson.module.course.title,
        completed: activity.completed,
        updatedAt: activity.updatedAt,
        watchedPercentage: activity.watchedPercentage,
      })),
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching user stats:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
