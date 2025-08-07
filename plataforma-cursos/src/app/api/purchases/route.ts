import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/utils/auth';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      );
    }

    const { courses, totalAmount, paymentMethod, couponCode } = await request.json();

    if (!courses || !Array.isArray(courses) || courses.length === 0) {
      return NextResponse.json(
        { error: 'Lista de cursos é obrigatória' },
        { status: 400 }
      );
    }

    // Verify courses exist and user doesn't already own them
    const existingCourses = await prisma.course.findMany({
      where: {
        id: { in: courses },
        status: 'PUBLISHED',
      },
    });

    if (existingCourses.length !== courses.length) {
      return NextResponse.json(
        { error: 'Um ou mais cursos não foram encontrados' },
        { status: 400 }
      );
    }

    // Check if user already enrolled in any of these courses
    const existingEnrollments = await prisma.enrollment.findMany({
      where: {
        userId: user.id,
        courseId: { in: courses },
      },
    });

    if (existingEnrollments.length > 0) {
      return NextResponse.json(
        { error: 'Você já está matriculado em um ou mais destes cursos' },
        { status: 400 }
      );
    }

    // Create purchase record
    const purchase = await prisma.purchase.create({
      data: {
        userId: user.id,
        totalAmount,
        paymentMethod,
        couponCode,
        status: 'COMPLETED', // Mock payment always succeeds
        paymentData: {
          method: paymentMethod,
          processedAt: new Date(),
          mockPayment: true,
        },
      },
    });

    // Create enrollments for each course
    const enrollments = await Promise.all(
      courses.map(courseId =>
        prisma.enrollment.create({
          data: {
            userId: user.id,
            courseId,
            purchaseId: purchase.id,
            enrolledAt: new Date(),
            progressPercentage: 0,
          },
        })
      )
    );

    return NextResponse.json({
      success: true,
      purchaseId: purchase.id,
      enrollments: enrollments.map(e => e.id),
      message: 'Compra realizada com sucesso!',
    });
  } catch (error) {
    console.error('Error processing purchase:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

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
    const limit = parseInt(searchParams.get('limit') || '10');
    const page = parseInt(searchParams.get('page') || '1');
    const skip = (page - 1) * limit;

    const purchases = await prisma.purchase.findMany({
      where: { userId: user.id },
      include: {
        enrollments: {
          include: {
            course: {
              select: {
                id: true,
                title: true,
                thumbnail: true,
                price: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip,
    });

    const total = await prisma.purchase.count({
      where: { userId: user.id },
    });

    return NextResponse.json({
      purchases,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching purchases:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
