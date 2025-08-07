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

    // Check if user is enrolled in the course
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        courseId: params.id,
        userId: user.id,
      },
    });

    if (!enrollment) {
      return NextResponse.json(
        { error: 'Você não tem acesso a este curso' },
        { status: 403 }
      );
    }

    // Get course with modules, lessons, and user progress
    const course = await prisma.course.findUnique({
      where: { id: params.id },
      include: {
        instructor: {
          select: {
            name: true,
            avatar: true,
          },
        },
        modules: {
          include: {
            lessons: {
              include: {
                lessonProgress: {
                  where: { userId: user.id },
                  select: {
                    completed: true,
                    lastPosition: true,
                    watchedPercentage: true,
                    completedAt: true,
                  },
                },
              },
              orderBy: { order: 'asc' },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!course) {
      return NextResponse.json(
        { error: 'Curso não encontrado' },
        { status: 404 }
      );
    }

    // Format the response to include progress data
    const formattedCourse = {
      id: course.id,
      title: course.title,
      description: course.description,
      thumbnail: course.thumbnail,
      instructor: course.instructor,
      enrollment: {
        progressPercentage: enrollment.progressPercentage,
        completedAt: enrollment.completedAt,
      },
      modules: course.modules.map(module => ({
        id: module.id,
        title: module.title,
        order: module.order,
        lessons: module.lessons.map(lesson => ({
          id: lesson.id,
          title: lesson.title,
          videoUrl: lesson.videoUrl,
          content: lesson.content,
          durationMinutes: lesson.durationMinutes,
          order: lesson.order,
          progress: lesson.lessonProgress[0] || null,
        })),
      })),
    };

    return NextResponse.json(formattedCourse);
  } catch (error) {
    console.error('Error fetching course for watching:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
