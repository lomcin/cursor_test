'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { CourseCard } from '@/components/ui/course-card';
import { LoadingState } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { 
  BookOpen, 
  Clock, 
  Play, 
  CheckCircle, 
  Award,
  Filter
} from 'lucide-react';

interface EnrollmentStats {
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  totalDuration: number;
  watchedMinutes: number;
  remainingMinutes: number;
}

interface Enrollment {
  id: string;
  enrolledAt: string;
  completedAt: string | null;
  progressPercentage: number;
  lastAccessed: string | null;
  course: {
    id: string;
    title: string;
    shortDescription?: string;
    thumbnail?: string;
    price: number;
    level: string;
    durationMinutes: number;
    instructor: {
      name: string;
      avatar?: string;
    };
    category: {
      name: string;
    };
    _count: {
      enrollments: number;
      reviews: number;
    };
  };
  stats: EnrollmentStats;
}

export function MyCourses() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'in_progress' | 'completed'>('all');

  useEffect(() => {
    fetchEnrollments();
  }, [filter]);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter !== 'all') {
        params.append('status', filter);
      }
      
      const response = await fetch(`/api/user/enrollments?${params}`);
      if (response.ok) {
        const data = await response.json();
        setEnrollments(data || []);
      }
    } catch (error) {
      console.error('Error fetching enrollments:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getStatusBadge = (enrollment: Enrollment) => {
    if (enrollment.completedAt) {
      return (
        <Badge className="bg-green-100 text-green-800">
          <CheckCircle className="w-3 h-3 mr-1" />
          Concluído
        </Badge>
      );
    } else if (enrollment.stats.progressPercentage > 0) {
      return (
        <Badge className="bg-blue-100 text-blue-800">
          <Play className="w-3 h-3 mr-1" />
          Em Progresso
        </Badge>
      );
    } else {
      return (
        <Badge variant="outline">
          <BookOpen className="w-3 h-3 mr-1" />
          Não Iniciado
        </Badge>
      );
    }
  };

  const getContinueText = (enrollment: Enrollment) => {
    if (enrollment.completedAt) {
      return 'Revisar Curso';
    } else if (enrollment.stats.progressPercentage > 0) {
      return 'Continuar Assistindo';
    } else {
      return 'Começar Curso';
    }
  };

  if (loading) {
    return <LoadingState>Carregando seus cursos...</LoadingState>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Meus Cursos</h2>
          <p className="text-gray-600">
            Acompanhe seu progresso e continue aprendendo
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <div className="flex space-x-1">
            {[
              { key: 'all', label: 'Todos' },
              { key: 'in_progress', label: 'Em Progresso' },
              { key: 'completed', label: 'Concluídos' },
            ].map((option) => (
              <Button
                key={option.key}
                variant={filter === option.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(option.key as typeof filter)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Courses */}
      {enrollments.length > 0 ? (
        <div className="space-y-4">
          {enrollments.map((enrollment) => (
            <Card key={enrollment.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="flex flex-col lg:flex-row">
                  {/* Course Image */}
                  <div className="lg:w-80 h-48 lg:h-auto relative bg-gray-100">
                    {enrollment.course.thumbnail ? (
                      <img
                        src={enrollment.course.thumbnail}
                        alt={enrollment.course.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
                        <BookOpen className="w-12 h-12 text-white" />
                      </div>
                    )}
                    
                    {enrollment.completedAt && (
                      <div className="absolute top-4 right-4">
                        <div className="bg-green-500 text-white p-2 rounded-full">
                          <Award className="w-4 h-4" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Course Info */}
                  <div className="flex-1 p-6">
                    <div className="flex flex-col h-full">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <Badge variant="secondary" className="mb-2">
                              {enrollment.course.category.name}
                            </Badge>
                            <h3 className="text-xl font-semibold mb-2">
                              <Link 
                                href={`/courses/${enrollment.course.id}`}
                                className="hover:text-blue-600 transition-colors"
                              >
                                {enrollment.course.title}
                              </Link>
                            </h3>
                            {enrollment.course.shortDescription && (
                              <p className="text-gray-600 mb-3">
                                {enrollment.course.shortDescription}
                              </p>
                            )}
                          </div>
                          {getStatusBadge(enrollment)}
                        </div>

                        <div className="space-y-3 mb-4">
                          {/* Progress */}
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Progresso</span>
                              <span className="font-medium">
                                {enrollment.stats.completedLessons}/{enrollment.stats.totalLessons} aulas
                              </span>
                            </div>
                            <Progress value={enrollment.stats.progressPercentage} className="h-2" />
                            <p className="text-xs text-gray-600">
                              {Math.round(enrollment.stats.progressPercentage)}% concluído
                            </p>
                          </div>

                          {/* Stats */}
                          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                            <div className="flex items-center space-x-2">
                              <Clock className="w-4 h-4 text-gray-400" />
                              <div>
                                <p className="font-medium">{formatDuration(enrollment.stats.watchedMinutes)}</p>
                                <p className="text-gray-500 text-xs">assistido</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <BookOpen className="w-4 h-4 text-gray-400" />
                              <div>
                                <p className="font-medium">{enrollment.stats.totalLessons}</p>
                                <p className="text-gray-500 text-xs">aulas</p>
                              </div>
                            </div>

                            <div className="flex items-center space-x-2">
                              <div className="w-4 h-4 bg-blue-100 rounded-full flex items-center justify-center">
                                <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                              </div>
                              <div>
                                <p className="font-medium">{enrollment.course.level}</p>
                                <p className="text-gray-500 text-xs">nível</p>
                              </div>
                            </div>

                            <div className="flex items-center space-x-2">
                              <div className="w-4 h-4 text-gray-400">👨‍🏫</div>
                              <div>
                                <p className="font-medium text-xs">{enrollment.course.instructor.name}</p>
                                <p className="text-gray-500 text-xs">instrutor</p>
                              </div>
                            </div>
                          </div>

                          {/* Dates */}
                          <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                            <span>
                              Matriculado em {formatDate(enrollment.enrolledAt)}
                            </span>
                            {enrollment.lastAccessed && (
                              <span>
                                Último acesso: {formatDate(enrollment.lastAccessed)}
                              </span>
                            )}
                            {enrollment.completedAt && (
                              <span className="text-green-600 font-medium">
                                Concluído em {formatDate(enrollment.completedAt)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between">
                        <div className="flex space-x-2">
                          <Button asChild>
                            <Link href={`/courses/${enrollment.course.id}/watch`}>
                              <Play className="w-4 h-4 mr-2" />
                              {getContinueText(enrollment)}
                            </Link>
                          </Button>
                          
                          {enrollment.completedAt && (
                            <Button variant="outline" asChild>
                              <Link href={`/certificates/${enrollment.id}`}>
                                <Award className="w-4 h-4 mr-2" />
                                Certificado
                              </Link>
                            </Button>
                          )}
                        </div>

                        {enrollment.stats.remainingMinutes > 0 && (
                          <div className="text-right text-xs text-gray-500">
                            <p>{formatDuration(enrollment.stats.remainingMinutes)} restantes</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title={
            filter === 'completed' ? 'Nenhum curso concluído' :
            filter === 'in_progress' ? 'Nenhum curso em progresso' :
            'Você ainda não está matriculado em nenhum curso'
          }
          description={
            filter === 'completed' ? 'Complete seus primeiros cursos para ver seus certificados aqui.' :
            filter === 'in_progress' ? 'Comece a estudar para ver seus cursos em progresso.' :
            'Explore nossa biblioteca de cursos e comece sua jornada de aprendizado.'
          }
          action={{
            label: 'Explorar Cursos',
            href: '/courses',
          }}
        />
      )}
    </div>
  );
}
