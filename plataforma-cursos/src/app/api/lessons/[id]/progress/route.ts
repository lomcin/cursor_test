import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/utils/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const progress = await prisma.lessonProgress.findFirst({
      where: {
        lessonId: params.id,
        userId: user.id,
      },
    });

    return NextResponse.json({
      progress: progress || {
        lessonId: params.id,
        userId: user.id,
        completed: false,
        lastPosition: 0,
        watchedPercentage: 0,
      },
    });
  } catch (error) {
    console.error('Error fetching lesson progress:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const { currentTime, duration, completed } = await request.json();

    if (typeof currentTime !== 'number' || typeof duration !== 'number') {
      return NextResponse.json(
        { error: 'Dados inválidos' },
        { status: 400 }
      );
    }

    const watchedPercentage = duration > 0 ? Math.round((currentTime / duration) * 100) : 0;
    const isCompleted = completed || watchedPercentage >= 90; // Consider 90% as completed

    // Check if lesson exists and user has access
    const lesson = await prisma.lesson.findFirst({
      where: {
        id: params.id,
      },
      include: {
        module: {
          include: {
            course: {
              include: {
                enrollments: {
                  where: { userId: user.id },
                  select: { id: true }
                }
              }
            }
          }
        }
      }
    });

    if (!lesson) {
      return NextResponse.json(
        { error: 'Aula não encontrada' },
        { status: 404 }
      );
    }

    if (lesson.module.course.enrollments.length === 0) {
      return NextResponse.json(
        { error: 'Você não tem acesso a esta aula' },
        { status: 403 }
      );
    }

    // Update or create progress
    const progress = await prisma.lessonProgress.upsert({
      where: {
        lessonId_userId: {
          lessonId: params.id,
          userId: user.id,
        },
      },
      update: {
        lastPosition: currentTime,
        watchedPercentage,
        completed: isCompleted,
        completedAt: isCompleted ? new Date() : null,
        updatedAt: new Date(),
      },
      create: {
        lessonId: params.id,
        userId: user.id,
        lastPosition: currentTime,
        watchedPercentage,
        completed: isCompleted,
        completedAt: isCompleted ? new Date() : null,
      },
    });

    // Update enrollment progress if lesson is completed
    if (isCompleted) {
      await updateEnrollmentProgress(user.id, lesson.module.course.id);
    }

    return NextResponse.json({
      success: true,
      progress,
    });
  } catch (error) {
    console.error('Error updating lesson progress:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

async function updateEnrollmentProgress(userId: string, courseId: string) {
  try {
    // Get all lessons in the course
    const totalLessons = await prisma.lesson.count({
      where: {
        module: {
          courseId: courseId,
        },
      },
    });

    // Get completed lessons by the user
    const completedLessons = await prisma.lessonProgress.count({
      where: {
        userId: userId,
        completed: true,
        lesson: {
          module: {
            courseId: courseId,
          },
        },
      },
    });

    // Calculate progress percentage
    const progressPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    const isCompleted = progressPercentage === 100;

    // Update enrollment
    await prisma.enrollment.updateMany({
      where: {
        userId: userId,
        courseId: courseId,
      },
      data: {
        progressPercentage,
        completedAt: isCompleted ? new Date() : null,
        lastAccessed: new Date(),
      },
    });

    return { progressPercentage, isCompleted };
  } catch (error) {
    console.error('Error updating enrollment progress:', error);
    throw error;
  }
}
