'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { StatsCard } from '@/components/ui/stats-card';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { 
  BookOpen, 
  Clock, 
  Award, 
  TrendingUp, 
  Target,
  Flame,
  Star,
  Trophy
} from 'lucide-react';

interface UserStats {
  overview: {
    totalCourses: number;
    completedCourses: number;
    inProgressCourses: number;
    totalHoursWatched: number;
    certificates: number;
  };
  progress: {
    totalLessons: number;
    completedLessons: number;
    completionRate: number;
    currentStreak: number;
  };
  gamification: {
    level: number;
    totalXP: number;
    xpForNextLevel: number;
    progress: number;
    maxProgress: number;
  };
  recentActivity: Array<{
    id: string;
    lessonTitle: string;
    courseTitle: string;
    completed: boolean;
    updatedAt: string;
    watchedPercentage: number;
  }>;
}

export function DashboardOverview() {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    try {
      const response = await fetch('/api/user/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
        <span className="ml-2">Carregando estatísticas...</span>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Erro ao carregar estatísticas</p>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Hoje';
    } else if (diffDays === 1) {
      return 'Ontem';
    } else if (diffDays < 7) {
      return `${diffDays} dias atrás`;
    } else {
      return date.toLocaleDateString('pt-BR');
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Cursos Ativos"
          value={stats.overview.totalCourses}
          description={`${stats.overview.inProgressCourses} em progresso`}
          icon={BookOpen}
          trend={stats.overview.inProgressCourses > 0 ? {
            value: Math.round((stats.overview.inProgressCourses / stats.overview.totalCourses) * 100),
            isPositive: true
          } : undefined}
        />
        
        <StatsCard
          title="Horas Estudadas"
          value={`${stats.overview.totalHoursWatched}h`}
          description="Tempo total de estudo"
          icon={Clock}
        />
        
        <StatsCard
          title="Certificados"
          value={stats.overview.certificates}
          description="Cursos concluídos"
          icon={Award}
          trend={stats.overview.certificates > 0 ? {
            value: Math.round((stats.overview.certificates / stats.overview.totalCourses) * 100),
            isPositive: true
          } : undefined}
        />
        
        <StatsCard
          title="Sequência Atual"
          value={`${stats.progress.currentStreak} dias`}
          description="Dias consecutivos estudando"
          icon={Flame}
          className={stats.progress.currentStreak > 0 ? 'border-orange-200 bg-orange-50' : ''}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Progress Overview */}
        <div className="lg:col-span-2 space-y-6">
          {/* Learning Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                Progresso de Aprendizado
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Aulas Concluídas</span>
                  <span className="font-medium">
                    {stats.progress.completedLessons}/{stats.progress.totalLessons}
                  </span>
                </div>
                <Progress value={stats.progress.completionRate} className="h-3" />
                <p className="text-xs text-gray-600">
                  {stats.progress.completionRate}% do conteúdo total concluído
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {stats.progress.completedLessons}
                  </div>
                  <div className="text-xs text-gray-600">Aulas Concluídas</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {stats.progress.totalLessons - stats.progress.completedLessons}
                  </div>
                  <div className="text-xs text-gray-600">Aulas Restantes</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="w-5 h-5 mr-2 text-purple-600" />
                Atividade Recente
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.recentActivity.length > 0 ? (
                <div className="space-y-3">
                  {stats.recentActivity.slice(0, 5).map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <div className={`w-2 h-2 rounded-full ${
                            activity.completed ? 'bg-green-500' : 'bg-blue-500'
                          }`} />
                          <span className="font-medium text-sm">
                            {activity.lessonTitle}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          {activity.courseTitle}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-500">
                          {formatDate(activity.updatedAt)}
                        </div>
                        {activity.completed ? (
                          <Badge variant="outline" className="text-xs mt-1 bg-green-50 text-green-700">
                            Concluída
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs mt-1">
                            {Math.round(activity.watchedPercentage)}%
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-500">
                  <Clock className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p>Nenhuma atividade recente</p>
                  <p className="text-sm">Comece estudando para ver seu progresso aqui</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Level Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Star className="w-5 h-5 mr-2 text-yellow-600" />
                Nível {stats.gamification.level}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-3">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <div className="text-lg font-bold">{stats.gamification.totalXP} XP</div>
                <div className="text-sm text-gray-600">
                  {stats.gamification.xpForNextLevel} XP para o próximo nível
                </div>
              </div>
              
              <div className="space-y-2">
                <Progress 
                  value={(stats.gamification.progress / stats.gamification.maxProgress) * 100} 
                  className="h-2"
                />
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Nível {stats.gamification.level}</span>
                  <span>Nível {stats.gamification.level + 1}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="w-5 h-5 mr-2 text-green-600" />
                Conquistas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    stats.progress.currentStreak >= 7 ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-400'
                  }`}>
                    <Flame className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Sequência de 7 dias</p>
                    <p className="text-xs text-gray-600">
                      {stats.progress.currentStreak >= 7 ? 'Conquistado!' : `${7 - stats.progress.currentStreak} dias restantes`}
                    </p>
                  </div>
                </div>
                {stats.progress.currentStreak >= 7 && (
                  <Badge className="bg-orange-100 text-orange-600">
                    🔥
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    stats.overview.certificates >= 1 ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'
                  }`}>
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Primeiro Certificado</p>
                    <p className="text-xs text-gray-600">
                      {stats.overview.certificates >= 1 ? 'Conquistado!' : 'Complete seu primeiro curso'}
                    </p>
                  </div>
                </div>
                {stats.overview.certificates >= 1 && (
                  <Badge className="bg-blue-100 text-blue-600">
                    🎓
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    stats.overview.totalHoursWatched >= 10 ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                  }`}>
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">10 Horas de Estudo</p>
                    <p className="text-xs text-gray-600">
                      {stats.overview.totalHoursWatched >= 10 
                        ? 'Conquistado!' 
                        : `${10 - stats.overview.totalHoursWatched} horas restantes`
                      }
                    </p>
                  </div>
                </div>
                {stats.overview.totalHoursWatched >= 10 && (
                  <Badge className="bg-green-100 text-green-600">
                    ⏰
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
