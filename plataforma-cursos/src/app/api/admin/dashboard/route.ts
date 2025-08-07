import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/utils/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      );
    }

    // Get current date for calculations
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Total statistics
    const [
      totalUsers,
      totalCourses,
      totalEnrollments,
      totalRevenue,
      activeUsers,
      publishedCourses,
      recentEnrollments,
      monthlyRevenue,
      lastMonthRevenue
    ] = await Promise.all([
      // Total users
      prisma.user.count(),
      
      // Total courses
      prisma.course.count(),
      
      // Total enrollments
      prisma.enrollment.count(),
      
      // Total revenue
      prisma.purchase.aggregate({
        _sum: { totalAmount: true },
        where: { status: 'COMPLETED' }
      }),
      
      // Active users (users who accessed in last 30 days)
      prisma.user.count({
        where: {
          updatedAt: { gte: thirtyDaysAgo }
        }
      }),
      
      // Published courses
      prisma.course.count({
        where: { status: 'PUBLISHED' }
      }),
      
      // Recent enrollments (last 30 days)
      prisma.enrollment.count({
        where: {
          enrolledAt: { gte: thirtyDaysAgo }
        }
      }),
      
      // Current month revenue
      prisma.purchase.aggregate({
        _sum: { totalAmount: true },
        where: {
          status: 'COMPLETED',
          createdAt: { gte: currentMonth }
        }
      }),
      
      // Last month revenue
      prisma.purchase.aggregate({
        _sum: { totalAmount: true },
        where: {
          status: 'COMPLETED',
          createdAt: {
            gte: lastMonth,
            lt: currentMonth
          }
        }
      })
    ]);

    // Top courses by enrollments
    const topCourses = await prisma.course.findMany({
      select: {
        id: true,
        title: true,
        thumbnail: true,
        price: true,
        _count: {
          select: {
            enrollments: true,
            reviews: true
          }
        }
      },
      orderBy: {
        enrollments: {
          _count: 'desc'
        }
      },
      take: 5
    });

    // Recent enrollments with course and user info
    const recentEnrollmentsList = await prisma.enrollment.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
            avatar: true
          }
        },
        course: {
          select: {
            title: true,
            price: true
          }
        }
      },
      orderBy: {
        enrolledAt: 'desc'
      },
      take: 10
    });

    // User growth (last 12 months)
    const userGrowth = await prisma.$queryRaw`
      SELECT 
        DATE_FORMAT(createdAt, '%Y-%m') as month,
        COUNT(*) as count
      FROM User 
      WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(createdAt, '%Y-%m')
      ORDER BY month
    ` as Array<{ month: string; count: bigint }>;

    // Revenue by month (last 12 months)
    const revenueByMonth = await prisma.$queryRaw`
      SELECT 
        DATE_FORMAT(createdAt, '%Y-%m') as month,
        SUM(totalAmount) as revenue
      FROM Purchase 
      WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH) 
        AND status = 'COMPLETED'
      GROUP BY DATE_FORMAT(createdAt, '%Y-%m')
      ORDER BY month
    ` as Array<{ month: string; revenue: number }>;

    // Course completion rates
    const courseStats = await prisma.course.findMany({
      select: {
        id: true,
        title: true,
        _count: {
          select: {
            enrollments: true
          }
        },
        enrollments: {
          select: {
            completedAt: true
          }
        }
      },
      where: {
        status: 'PUBLISHED'
      },
      take: 10,
      orderBy: {
        enrollments: {
          _count: 'desc'
        }
      }
    });

    // Most active instructors
    const topInstructors = await prisma.user.findMany({
      where: { role: 'INSTRUCTOR' },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        _count: {
          select: {
            coursesInstructed: true
          }
        },
        coursesInstructed: {
          select: {
            _count: {
              select: {
                enrollments: true
              }
            }
          }
        }
      },
      orderBy: {
        coursesInstructed: {
          _count: 'desc'
        }
      },
      take: 5
    });

    // Calculate trends
    const revenueGrowth = lastMonthRevenue._sum.totalAmount 
      ? ((monthlyRevenue._sum.totalAmount || 0) - (lastMonthRevenue._sum.totalAmount || 0)) / (lastMonthRevenue._sum.totalAmount || 1) * 100
      : 0;

    const dashboard = {
      overview: {
        totalUsers,
        totalCourses,
        totalEnrollments,
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        activeUsers,
        publishedCourses,
        recentEnrollments,
        monthlyRevenue: monthlyRevenue._sum.totalAmount || 0,
        revenueGrowth: Math.round(revenueGrowth * 100) / 100
      },
      topCourses: topCourses.map(course => ({
        ...course,
        enrollmentCount: course._count.enrollments,
        reviewCount: course._count.reviews,
        completionRate: 0 // Will be calculated from courseStats
      })),
      recentEnrollments: recentEnrollmentsList,
      charts: {
        userGrowth: userGrowth.map(item => ({
          month: item.month,
          count: Number(item.count)
        })),
        revenueByMonth: revenueByMonth.map(item => ({
          month: item.month,
          revenue: Number(item.revenue)
        }))
      },
      courseStats: courseStats.map(course => {
        const completedCount = course.enrollments.filter(e => e.completedAt).length;
        const totalEnrollments = course._count.enrollments;
        return {
          id: course.id,
          title: course.title,
          enrollments: totalEnrollments,
          completionRate: totalEnrollments > 0 ? Math.round((completedCount / totalEnrollments) * 100) : 0
        };
      }),
      topInstructors: topInstructors.map(instructor => ({
        ...instructor,
        courseCount: instructor._count.coursesInstructed,
        totalEnrollments: instructor.coursesInstructed.reduce(
          (sum, course) => sum + course._count.enrollments, 0
        )
      }))
    };

    return NextResponse.json(dashboard);
  } catch (error) {
    console.error('Error fetching admin dashboard:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
