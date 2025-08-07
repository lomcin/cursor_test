'use client';

import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { CourseCard } from '@/components/ui/course-card';
import { CourseFilter } from '@/components/ui/course-filter';
import { LoadingState } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';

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
}

interface Category {
  id: string;
  name: string;
  slug: string;
  coursesCount: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    level: '',
    priceRange: '',
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, pagination.page]);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(filters.search && { search: filters.search }),
        ...(filters.category && { category: filters.category }),
        ...(filters.level && { level: filters.level }),
      });

      const response = await fetch(`/api/courses?${params}`);
      const data = await response.json();
      
      setCourses(data.courses || []);
      setPagination(prev => ({
        ...prev,
        total: data.pagination?.total || 0,
        pages: data.pagination?.pages || 0,
      }));
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFiltersChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MainLayout>
      <div className="py-8">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <BookOpen className="w-8 h-8 text-blue-600 mr-2" />
              <h1 className="text-3xl lg:text-4xl font-bold">Todos os Cursos</h1>
            </div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Explore nossa biblioteca completa de cursos. Use os filtros para encontrar 
              exatamente o que você está procurando.
            </p>
          </div>

          {/* Filters */}
          <div className="mb-8">
            <CourseFilter
              onFiltersChange={handleFiltersChange}
              categories={categories}
            />
          </div>

          {/* Results Summary */}
          {!loading && (
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-600">
                {pagination.total > 0 ? (
                  <>
                    Mostrando {((pagination.page - 1) * pagination.limit) + 1} - {' '}
                    {Math.min(pagination.page * pagination.limit, pagination.total)} de {' '}
                    {pagination.total} cursos
                  </>
                ) : (
                  'Nenhum curso encontrado'
                )}
              </p>
              
              {pagination.pages > 1 && (
                <div className="text-sm text-gray-500">
                  Página {pagination.page} de {pagination.pages}
                </div>
              )}
            </div>
          )}

          {/* Content */}
          {loading ? (
            <LoadingState>Carregando cursos...</LoadingState>
          ) : courses.length > 0 ? (
            <>
              {/* Courses Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                {courses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex justify-center items-center space-x-4">
                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    Anterior
                  </Button>

                  <div className="flex space-x-2">
                    {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                      let pageNumber;
                      if (pagination.pages <= 5) {
                        pageNumber = i + 1;
                      } else if (pagination.page <= 3) {
                        pageNumber = i + 1;
                      } else if (pagination.page >= pagination.pages - 2) {
                        pageNumber = pagination.pages - 4 + i;
                      } else {
                        pageNumber = pagination.page - 2 + i;
                      }

                      return (
                        <Button
                          key={pageNumber}
                          variant={pagination.page === pageNumber ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => handlePageChange(pageNumber)}
                        >
                          {pageNumber}
                        </Button>
                      );
                    })}
                  </div>

                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.pages}
                  >
                    Próxima
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="Nenhum curso encontrado"
              description="Não encontramos cursos que correspondam aos seus critérios de busca. Tente ajustar os filtros ou explore nossas categorias."
              action={{
                label: 'Limpar Filtros',
                onClick: () => handleFiltersChange({
                  search: '',
                  category: '',
                  level: '',
                  priceRange: '',
                }),
              }}
            />
          )}
        </div>
      </div>
    </MainLayout>
  );
}
