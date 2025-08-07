import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/utils/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status'); // 'in_progress', 'completed', 'all'
    const limit = parseInt(searchParams.get('limit') || '10');

    const where: Record<string, unknown> = {
      userId: user.id,
    };

    if (status === 'completed') {
      where.completedAt = { not: null };
    } else if (status === 'in_progress') {
      where.completedAt = null;
      where.progressPercentage = { gt: 0 };
    }

    const enrollments = await prisma.enrollment.findMany({
      where,
      include: {
        course: {
          include: {
            category: true,
            instructor: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
            modules: {
              include: {
                lessons: {
                  select: {
                    id: true,
                    durationMinutes: true,
                  },
                },
              },
            },
            _count: {
              select: {
                enrollments: true,
                reviews: true,
              },
            },
          },
        },
      },
      take: limit,
      orderBy: { lastAccessed: 'desc' },
    });

    // Calculate additional stats for each enrollment
    const enrollmentsWithStats = await Promise.all(
      enrollments.map(async (enrollment) => {
        const totalLessons = enrollment.course.modules.reduce(
          (total, module) => total + module.lessons.length,
          0
        );

        const completedLessons = await prisma.lessonProgress.count({
          where: {
            userId: user.id,
            lesson: {
              module: {
                courseId: enrollment.course.id,
              },
            },
            completed: true,
          },
        });

        const totalDuration = enrollment.course.modules.reduce(
          (total, module) => 
            total + module.lessons.reduce(
              (moduleTotal, lesson) => moduleTotal + lesson.durationMinutes,
              0
            ),
          0
        );

        const watchedTime = await prisma.lessonProgress.aggregate({
          where: {
            userId: user.id,
            lesson: {
              module: {
                courseId: enrollment.course.id,
              },
            },
          },
          _sum: {
            lastPosition: true,
          },
        });

        const watchedMinutes = Math.floor((watchedTime._sum.lastPosition || 0) / 60);

        return {
          ...enrollment,
          stats: {
            totalLessons,
            completedLessons,
            progressPercentage: totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0,
            totalDuration,
            watchedMinutes,
            remainingMinutes: Math.max(0, totalDuration - watchedMinutes),
          },
        };
      })
    );

    return NextResponse.json(enrollmentsWithStats);
  } catch (error) {
    console.error('Error fetching user enrollments:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
