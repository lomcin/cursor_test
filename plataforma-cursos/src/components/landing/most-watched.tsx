'use client';

import { useState, useEffect } from 'react';
import { CourseCard } from '@/components/ui/course-card';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Eye, Clock, Users, Star } from 'lucide-react';

interface Course {
  id: string;
  title: string;
  shortDescription?: string;
  thumbnail?: string;
  price: number;
  originalPrice?: number;
  level: string;
  durationMinutes: number;
  instructor: {
    name: string;
    avatar?: string;
  };
  category: {
    name: string;
  };
  averageRating?: number;
  studentsCount?: number;
  watchTime?: number;
  completionRate?: number;
}

export function MostWatchedCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  useEffect(() => {
    fetchMostWatchedCourses();
  }, [selectedPeriod]);

  const fetchMostWatchedCourses = async () => {
    try {
      setLoading(true);
      // Por enquanto, vamos usar os mesmos cursos com dados mockados de engagement
      const response = await fetch('/api/courses?limit=8');
      const data = await response.json();
      
      // Mock de dados de engagement
      const coursesWithEngagement = (data.courses || []).map((course: Course) => ({
        ...course,
        watchTime: Math.floor(Math.random() * 10000) + 5000, // 5000-15000 horas assistidas
        completionRate: Math.floor(Math.random() * 30) + 70, // 70-100% taxa de conclusão
        studentsCount: Math.floor(Math.random() * 2000) + 500, // 500-2500 alunos
      })).sort((a, b) => (b.watchTime || 0) - (a.watchTime || 0));

      setCourses(coursesWithEngagement.slice(0, 5));
    } catch (error) {
      console.error('Error fetching most watched courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const periods = [
    { value: 'week', label: 'Última Semana' },
    { value: 'month', label: 'Último Mês' },
    { value: 'quarter', label: 'Último Trimestre' },
    { value: 'year', label: 'Último Ano' },
  ];

  const formatWatchTime = (hours: number) => {
    if (hours >= 1000) {
      return `${(hours / 1000).toFixed(1)}K horas`;
    }
    return `${hours} horas`;
  };

  if (loading) {
    return (
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Cursos Mais Assistidos</h2>
            <p className="text-lg text-gray-600">Cursos com maior engajamento da comunidade</p>
          </div>
          <div className="flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Eye className="w-8 h-8 text-purple-600 mr-2" />
            <h2 className="text-3xl lg:text-4xl font-bold">Cursos Mais Assistidos</h2>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
            Descubra os cursos que estão movimentando nossa comunidade. 
            Rankings baseados em horas assistidas, taxa de conclusão e engajamento.
          </p>

          {/* Period Filter */}
          <div className="flex flex-wrap justify-center gap-2">
            {periods.map((period) => (
              <button
                key={period.value}
                onClick={() => setSelectedPeriod(period.value)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedPeriod === period.value
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {period.label}
              </button>
            ))}
          </div>
        </div>

        {courses.length > 0 ? (
          <div className="space-y-8">
            {/* Top 3 - Featured */}
            <div className="grid md:grid-cols-3 gap-6">
              {courses.slice(0, 3).map((course, index) => (
                <div key={course.id} className="relative">
                  {/* Ranking Badge */}
                  <div className={`absolute -top-3 -left-3 z-10 w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg ${
                    index === 0 ? 'bg-yellow-500' : 
                    index === 1 ? 'bg-gray-400' : 
                    'bg-orange-500'
                  }`}>
                    {index + 1}
                  </div>
                  
                  <div className="relative">
                    <CourseCard course={course} />
                    
                    {/* Engagement Stats Overlay */}
                    <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg p-3 space-y-2">
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div className="flex items-center">
                          <Clock className="w-3 h-3 mr-1 text-blue-600" />
                          <span className="font-medium">{formatWatchTime(course.watchTime!)}</span>
                        </div>
                        <div className="flex items-center">
                          <Star className="w-3 h-3 mr-1 text-yellow-500" />
                          <span className="font-medium">{course.completionRate}% conclusão</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Top 4-5 - List Format */}
            {courses.length > 3 && (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-center mb-6">Top 4-5 Mais Assistidos</h3>
                <div className="space-y-4">
                  {courses.slice(3, 5).map((course, index) => (
                    <div key={course.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                      <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                        <span className="font-bold text-purple-600">{index + 4}</span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-lg truncate">{course.title}</h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                          <span className="flex items-center">
                            <Users className="w-4 h-4 mr-1" />
                            {course.studentsCount} alunos
                          </span>
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {formatWatchTime(course.watchTime!)}
                          </span>
                          <Badge variant="secondary">
                            {course.completionRate}% conclusão
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex-shrink-0">
                        <Badge className="bg-purple-100 text-purple-800">
                          #{index + 4}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Statistics Summary */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-8">
              <div className="grid md:grid-cols-4 gap-6 text-center">
                <div>
                  <div className="text-3xl font-bold text-purple-600 mb-2">
                    {formatWatchTime(courses.reduce((acc, course) => acc + (course.watchTime || 0), 0))}
                  </div>
                  <div className="text-gray-600">Total Assistidas</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    {courses.reduce((acc, course) => acc + (course.studentsCount || 0), 0).toLocaleString()}
                  </div>
                  <div className="text-gray-600">Alunos Engajados</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {Math.round(courses.reduce((acc, course) => acc + (course.completionRate || 0), 0) / courses.length)}%
                  </div>
                  <div className="text-gray-600">Taxa Média de Conclusão</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-orange-600 mb-2">
                    {courses.reduce((acc, course) => acc + (course.averageRating || 0), 0) / courses.length > 0 
                      ? (courses.reduce((acc, course) => acc + (course.averageRating || 0), 0) / courses.length).toFixed(1)
                      : '0.0'}
                  </div>
                  <div className="text-gray-600">Avaliação Média</div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600">Nenhum dado de engajamento disponível no momento.</p>
          </div>
        )}
      </div>
    </section>
  );
}
