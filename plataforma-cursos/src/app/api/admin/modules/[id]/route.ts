import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/utils/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin();
    
    const data = await request.json();
    const { title, description, order } = data;

    const module = await prisma.module.update({
      where: { id: params.id },
      data: {
        title,
        description,
        order: order ? parseInt(order) : undefined,
        updatedAt: new Date(),
      },
      include: {
        lessons: {
          orderBy: { order: 'asc' },
        },
      },
    });

    return NextResponse.json(module);
  } catch (error) {
    console.error('Error updating module:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin();

    // Check if module has lessons
    const module = await prisma.module.findUnique({
      where: { id: params.id },
      include: { lessons: true },
    });

    if (!module) {
      return NextResponse.json(
        { error: 'Módulo não encontrado' },
        { status: 404 }
      );
    }

    if (module.lessons.length > 0) {
      return NextResponse.json(
        { error: 'Não é possível excluir módulo com aulas' },
        { status: 400 }
      );
    }

    await prisma.module.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: 'Módulo excluído com sucesso' });
  } catch (error) {
    console.error('Error deleting module:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
