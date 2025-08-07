import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/utils/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin();
    
    const data = await request.json();
    const { title, description, videoUrl, durationMinutes, isPreview, resources } = data;

    if (!title?.trim()) {
      return NextResponse.json(
        { error: 'Título é obrigatório' },
        { status: 400 }
      );
    }

    // Get the next order
    const lastLesson = await prisma.lesson.findFirst({
      where: { moduleId: params.id },
      orderBy: { order: 'desc' },
    });

    const nextOrder = lastLesson ? lastLesson.order + 1 : 1;

    const lesson = await prisma.lesson.create({
      data: {
        title,
        description: description || '',
        videoUrl,
        durationMinutes: durationMinutes ? parseInt(durationMinutes) : 0,
        isPreview: isPreview || false,
        resources: resources ? JSON.stringify(resources) : null,
        moduleId: params.id,
        order: nextOrder,
      },
    });

    return NextResponse.json(lesson, { status: 201 });
  } catch (error) {
    console.error('Error creating lesson:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
