'use client';

import { useState, useEffect } from 'react';
import { CourseCard } from '@/components/ui/course-card';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, TrendingUp } from 'lucide-react';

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

export function FeaturedCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchFeaturedCourses();
  }, []);

  const fetchFeaturedCourses = async () => {
    try {
      const response = await fetch('/api/courses?limit=6');
      const data = await response.json();
      setCourses(data.courses || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, courses.length - 2));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + Math.max(1, courses.length - 2)) % Math.max(1, courses.length - 2));
  };

  if (loading) {
    return (
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Cursos em Destaque</h2>
            <p className="text-lg text-gray-600">Cursos mais populares e bem avaliados</p>
          </div>
          <div className="flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <TrendingUp className="w-8 h-8 text-blue-600 mr-2" />
            <h2 className="text-3xl lg:text-4xl font-bold">Cursos em Destaque</h2>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Descubra os cursos mais populares e bem avaliados da nossa plataforma. 
            Escolhidos especialmente para acelerar sua carreira.
          </p>
        </div>

        {courses.length > 0 ? (
          <div className="relative">
            {/* Desktop Grid */}
            <div className="hidden lg:grid lg:grid-cols-3 gap-8">
              {courses.slice(0, 6).map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>

            {/* Mobile/Tablet Carousel */}
            <div className="lg:hidden">
              <div className="overflow-hidden">
                <div 
                  className="flex transition-transform duration-300 ease-in-out"
                  style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                >
                  {courses.map((course) => (
                    <div key={course.id} className="w-full flex-shrink-0 px-4">
                      <CourseCard course={course} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Carousel Controls */}
              {courses.length > 1 && (
                <div className="flex justify-center items-center mt-8 space-x-4">
                  <Button variant="outline" size="sm" onClick={prevSlide}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  
                  <div className="flex space-x-2">
                    {Array.from({ length: Math.max(1, courses.length - 2) }).map((_, index) => (
                      <button
                        key={index}
                        className={`w-2 h-2 rounded-full transition-colors ${
                          index === currentIndex ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                        onClick={() => setCurrentIndex(index)}
                      />
                    ))}
                  </div>
                  
                  <Button variant="outline" size="sm" onClick={nextSlide}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>

            <div className="text-center mt-12">
              <Button size="lg" variant="outline" asChild>
                <a href="/courses">Ver Todos os Cursos</a>
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600">Nenhum curso encontrado no momento.</p>
          </div>
        )}
      </div>
    </section>
  );
}
