import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/utils/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const role = searchParams.get('role') || '';
    const status = searchParams.get('status') || '';
    
    const skip = (page - 1) * limit;

    // Build where clause
    const where: Record<string, unknown> = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    if (role && role !== 'all') {
      where.role = role;
    }

    if (status && status !== 'all') {
      if (status === 'active') {
        where.updatedAt = {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        };
      }
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatar: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              enrollments: true,
              coursesInstructed: true,
              purchases: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip
      }),
      prisma.user.count({ where })
    ]);

    // Get additional stats for each user
    const usersWithStats = await Promise.all(
      users.map(async (userData) => {
        let additionalStats = {};

        if (userData.role === 'STUDENT') {
          const enrollmentStats = await prisma.enrollment.aggregate({
            where: { userId: userData.id },
            _avg: { progressPercentage: true },
            _count: { completedAt: true }
          });

          const totalSpent = await prisma.purchase.aggregate({
            where: { 
              userId: userData.id,
              status: 'COMPLETED'
            },
            _sum: { totalAmount: true }
          });

          additionalStats = {
            avgProgress: Math.round(enrollmentStats._avg.progressPercentage || 0),
            completedCourses: enrollmentStats._count.completedAt,
            totalSpent: totalSpent._sum.totalAmount || 0
          };
        }

        if (userData.role === 'INSTRUCTOR') {
          const instructorStats = await prisma.course.aggregate({
            where: { instructorId: userData.id },
            _sum: { studentsCount: true }
          });

          const revenue = await prisma.purchase.aggregate({
            where: {
              status: 'COMPLETED',
              enrollments: {
                some: {
                  course: {
                    instructorId: userData.id
                  }
                }
              }
            },
            _sum: { totalAmount: true }
          });

          additionalStats = {
            totalStudents: instructorStats._sum.studentsCount || 0,
            totalRevenue: revenue._sum.totalAmount || 0
          };
        }

        return {
          ...userData,
          stats: additionalStats,
          isActive: new Date(userData.updatedAt).getTime() > Date.now() - 30 * 24 * 60 * 60 * 1000
        };
      })
    );

    return NextResponse.json({
      users: usersWithStats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      );
    }

    const { name, email, role, password } = await request.json();

    if (!name || !email || !role || !password) {
      return NextResponse.json(
        { error: 'Todos os campos são obrigatórios' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email já está em uso' },
        { status: 400 }
      );
    }

    // Hash password
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        role,
        password: hashedPassword
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    return NextResponse.json(newUser, { status: 201 });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
