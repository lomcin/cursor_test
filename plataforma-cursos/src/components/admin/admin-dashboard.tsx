'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { StatsCard } from '@/components/ui/stats-card';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  DollarSign,
  UserPlus,
  Eye,
  Award,
  Clock,
  Star,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface DashboardData {
  overview: {
    totalUsers: number;
    totalCourses: number;
    totalEnrollments: number;
    totalRevenue: number;
    activeUsers: number;
    publishedCourses: number;
    recentEnrollments: number;
    monthlyRevenue: number;
    revenueGrowth: number;
  };
  topCourses: Array<{
    id: string;
    title: string;
    thumbnail?: string;
    price: number;
    enrollmentCount: number;
    reviewCount: number;
    completionRate: number;
  }>;
  recentEnrollments: Array<{
    id: string;
    enrolledAt: string;
    user: {
      name: string;
      email: string;
      avatar?: string;
    };
    course: {
      title: string;
      price: number;
    };
  }>;
  charts: {
    userGrowth: Array<{ month: string; count: number }>;
    revenueByMonth: Array<{ month: string; revenue: number }>;
  };
  courseStats: Array<{
    id: string;
    title: string;
    enrollments: number;
    completionRate: number;
  }>;
  topInstructors: Array<{
    id: string;
    name: string;
    email: string;
    avatar?: string;
    courseCount: number;
    totalEnrollments: number;
  }>;
}

export function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/admin/dashboard');
      if (response.ok) {
        const dashboardData = await response.json();
        setData(dashboardData);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatMonth = (monthString: string) => {
    const [year, month] = monthString.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
        <span className="ml-2">Carregando dashboard...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Erro ao carregar dados do dashboard</p>
      </div>
    );
  }

  const pieChartData = [
    { name: 'Estudantes', value: data.overview.totalUsers * 0.8, color: '#3b82f6' },
    { name: 'Instrutores', value: data.overview.totalUsers * 0.15, color: '#10b981' },
    { name: 'Administradores', value: data.overview.totalUsers * 0.05, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total de Usuários"
          value={data.overview.totalUsers}
          description={`${data.overview.activeUsers} ativos este mês`}
          icon={Users}
          trend={{
            value: Math.round((data.overview.activeUsers / data.overview.totalUsers) * 100),
            isPositive: true
          }}
        />
        
        <StatsCard
          title="Cursos Publicados"
          value={data.overview.publishedCourses}
          description={`${data.overview.totalCourses} total de cursos`}
          icon={BookOpen}
        />
        
        <StatsCard
          title="Matrículas"
          value={data.overview.totalEnrollments}
          description={`${data.overview.recentEnrollments} este mês`}
          icon={UserPlus}
          trend={{
            value: data.overview.recentEnrollments,
            isPositive: true
          }}
        />
        
        <StatsCard
          title="Receita Total"
          value={formatPrice(data.overview.totalRevenue)}
          description={`${data.overview.revenueGrowth > 0 ? '+' : ''}${data.overview.revenueGrowth}% este mês`}
          icon={DollarSign}
          trend={{
            value: Math.abs(data.overview.revenueGrowth),
            isPositive: data.overview.revenueGrowth > 0
          }}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Charts Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                Receita Mensal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data.charts.revenueByMonth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="month" 
                    tickFormatter={formatMonth}
                  />
                  <YAxis tickFormatter={(value) => formatPrice(value)} />
                  <Tooltip 
                    formatter={(value) => [formatPrice(Number(value)), 'Receita']}
                    labelFormatter={(label) => formatMonth(label)}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#10b981" 
                    fill="#10b981" 
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* User Growth Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2 text-blue-600" />
                Crescimento de Usuários
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.charts.userGrowth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="month" 
                    tickFormatter={formatMonth}
                  />
                  <YAxis />
                  <Tooltip 
                    formatter={(value) => [value, 'Novos Usuários']}
                    labelFormatter={(label) => formatMonth(label)}
                  />
                  <Bar dataKey="count" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-6">
          {/* User Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2 text-purple-600" />
                Distribuição de Usuários
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={pieChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [Math.round(Number(value)), 'Usuários']} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Instructors */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Award className="w-5 h-5 mr-2 text-yellow-600" />
                Top Instrutores
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.topInstructors.slice(0, 5).map((instructor, index) => (
                <div key={instructor.id} className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{instructor.name}</p>
                    <p className="text-xs text-gray-600">
                      {instructor.courseCount} cursos • {instructor.totalEnrollments} alunos
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Courses */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
              Cursos Mais Populares
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.topCourses.slice(0, 5).map((course, index) => (
              <div key={course.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-sm">{course.title}</h4>
                  <div className="flex items-center space-x-4 text-xs text-gray-600 mt-1">
                    <span>{course.enrollmentCount} matrículas</span>
                    <span>{formatPrice(course.price)}</span>
                    <div className="flex items-center">
                      <Star className="w-3 h-3 mr-1 text-yellow-500" />
                      {course.reviewCount} avaliações
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Enrollments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="w-5 h-5 mr-2 text-green-600" />
              Matrículas Recentes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recentEnrollments.slice(0, 8).map((enrollment) => (
              <div key={enrollment.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{enrollment.user.name}</p>
                  <p className="text-xs text-gray-600 truncate">{enrollment.course.title}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">{formatDate(enrollment.enrolledAt)}</p>
                  <p className="text-xs font-medium">{formatPrice(enrollment.course.price)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Course Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
            Performance dos Cursos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.courseStats.slice(0, 10).map((course) => (
              <div key={course.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">{course.title}</h4>
                    <p className="text-xs text-gray-600">
                      {course.enrollments} matrículas
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-1">
                      <span className="text-sm font-medium">{course.completionRate}%</span>
                      {course.completionRate >= 70 ? (
                        <ChevronUp className="w-4 h-4 text-green-600" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500">conclusão</p>
                  </div>
                </div>
                <Progress value={course.completionRate} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
