'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { VideoPlayer } from '@/components/video/video-player';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { 
  Play, 
  CheckCircle, 
  Clock, 
  BookOpen, 
  ArrowLeft,
  ArrowRight,
  Menu,
  X,
  Download,
  FileText
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface Lesson {
  id: string;
  title: string;
  videoUrl?: string;
  content?: string;
  durationMinutes: number;
  order: number;
  isCompleted?: boolean;
  progress?: {
    completed: boolean;
    lastPosition: number;
    watchedPercentage: number;
  };
}

interface Module {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail?: string;
  instructor: {
    name: string;
    avatar?: string;
  };
  modules: Module[];
  enrollment?: {
    progressPercentage: number;
    completedAt?: string;
  };
}

export default function WatchCoursePage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [progressSaving, setProgressSaving] = useState(false);

  useEffect(() => {
    if (!session) {
      router.push('/login');
      return;
    }

    fetchCourseData();
  }, [session, params.id, router]);

  const fetchCourseData = async () => {
    try {
      const response = await fetch(`/api/courses/${params.id}/watch`);
      if (response.ok) {
        const data = await response.json();
        setCourse(data);
        
        // Find first incomplete lesson or first lesson
        let firstLesson = null;
        for (const module of data.modules) {
          for (const lesson of module.lessons) {
            if (!lesson.progress?.completed) {
              firstLesson = lesson;
              break;
            }
          }
          if (firstLesson) break;
        }
        
        // If all lessons are completed, start with the first lesson
        if (!firstLesson && data.modules.length > 0 && data.modules[0].lessons.length > 0) {
          firstLesson = data.modules[0].lessons[0];
        }
        
        setCurrentLesson(firstLesson);
      } else if (response.status === 403) {
        toast.error('Você não tem acesso a este curso');
        router.push('/courses');
      } else {
        throw new Error('Failed to fetch course');
      }
    } catch (error) {
      console.error('Error fetching course:', error);
      toast.error('Erro ao carregar curso');
      router.push('/courses');
    } finally {
      setLoading(false);
    }
  };

  const saveProgress = async (lessonId: string, currentTime: number, duration: number, completed = false) => {
    if (progressSaving) return;
    
    try {
      setProgressSaving(true);
      const response = await fetch(`/api/lessons/${lessonId}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentTime,
          duration,
          completed,
        }),
      });

      if (response.ok) {
        const { progress } = await response.json();
        
        // Update lesson progress in state
        setCourse(prev => {
          if (!prev) return prev;
          
          const updatedCourse = { ...prev };
          updatedCourse.modules = prev.modules.map(module => ({
            ...module,
            lessons: module.lessons.map(lesson => 
              lesson.id === lessonId
                ? { ...lesson, progress }
                : lesson
            ),
          }));
          
          return updatedCourse;
        });

        if (completed) {
          toast.success('Aula concluída!');
        }
      }
    } catch (error) {
      console.error('Error saving progress:', error);
    } finally {
      setProgressSaving(false);
    }
  };

  const selectLesson = (lesson: Lesson) => {
    setCurrentLesson(lesson);
    setSidebarOpen(false);
  };

  const getNextLesson = () => {
    if (!course || !currentLesson) return null;
    
    for (const module of course.modules) {
      const lessonIndex = module.lessons.findIndex(l => l.id === currentLesson.id);
      if (lessonIndex !== -1) {
        // Next lesson in same module
        if (lessonIndex < module.lessons.length - 1) {
          return module.lessons[lessonIndex + 1];
        }
        
        // First lesson of next module
        const moduleIndex = course.modules.findIndex(m => m.id === module.id);
        if (moduleIndex < course.modules.length - 1) {
          const nextModule = course.modules[moduleIndex + 1];
          if (nextModule.lessons.length > 0) {
            return nextModule.lessons[0];
          }
        }
      }
    }
    
    return null;
  };

  const getPreviousLesson = () => {
    if (!course || !currentLesson) return null;
    
    for (const module of course.modules) {
      const lessonIndex = module.lessons.findIndex(l => l.id === currentLesson.id);
      if (lessonIndex !== -1) {
        // Previous lesson in same module
        if (lessonIndex > 0) {
          return module.lessons[lessonIndex - 1];
        }
        
        // Last lesson of previous module
        const moduleIndex = course.modules.findIndex(m => m.id === module.id);
        if (moduleIndex > 0) {
          const prevModule = course.modules[moduleIndex - 1];
          if (prevModule.lessons.length > 0) {
            return prevModule.lessons[prevModule.lessons.length - 1];
          }
        }
      }
    }
    
    return null;
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getTotalProgress = () => {
    if (!course) return 0;
    
    const totalLessons = course.modules.reduce((total, module) => total + module.lessons.length, 0);
    const completedLessons = course.modules.reduce((total, module) => 
      total + module.lessons.filter(lesson => lesson.progress?.completed).length, 0
    );
    
    return totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
        <span className="ml-2">Carregando curso...</span>
      </div>
    );
  }

  if (!course || !currentLesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Curso não encontrado</h1>
          <Button asChild>
            <Link href="/courses">Voltar aos Cursos</Link>
          </Button>
        </div>
      </div>
    );
  }

  const nextLesson = getNextLesson();
  const previousLesson = getPreviousLesson();
  const totalProgress = getTotalProgress();

  return (
    <div className="min-h-screen bg-black flex">
      {/* Sidebar */}
      <div className={`${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } fixed inset-y-0 left-0 z-50 w-80 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        
        {/* Header */}
        <div className="p-4 border-b bg-gray-50">
          <div className="flex items-center justify-between mb-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/courses/${course.id}`}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Link>
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <h2 className="font-semibold text-lg truncate">{course.title}</h2>
          <p className="text-sm text-gray-600">Por {course.instructor.name}</p>
          
          <div className="mt-3">
            <div className="flex justify-between text-sm mb-1">
              <span>Progresso do Curso</span>
              <span className="font-medium">{totalProgress}%</span>
            </div>
            <Progress value={totalProgress} className="h-2" />
          </div>
        </div>

        {/* Course Content */}
        <ScrollArea className="flex-1 h-full">
          <div className="p-4 space-y-4">
            {course.modules.map((module) => (
              <div key={module.id}>
                <h3 className="font-medium text-gray-900 mb-2 flex items-center">
                  <BookOpen className="w-4 h-4 mr-2" />
                  {module.title}
                </h3>
                
                <div className="space-y-1 ml-6">
                  {module.lessons.map((lesson) => (
                    <button
                      key={lesson.id}
                      onClick={() => selectLesson(lesson)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        currentLesson.id === lesson.id
                          ? 'bg-blue-100 border border-blue-200'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {lesson.progress?.completed ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : currentLesson.id === lesson.id ? (
                            <Play className="w-4 h-4 text-blue-600" />
                          ) : (
                            <div className="w-4 h-4 border border-gray-300 rounded-full" />
                          )}
                          <span className="text-sm font-medium truncate">
                            {lesson.title}
                          </span>
                        </div>
                        
                        <div className="flex items-center text-xs text-gray-500">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatDuration(lesson.durationMinutes)}
                        </div>
                      </div>
                      
                      {lesson.progress && lesson.progress.watchedPercentage > 0 && !lesson.progress.completed && (
                        <div className="mt-2">
                          <Progress value={lesson.progress.watchedPercentage} className="h-1" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b px-4 py-3 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </Button>
          <h1 className="font-semibold truncate">{currentLesson.title}</h1>
          <div className="w-8" />
        </div>

        {/* Video Player */}
        <div className="flex-1 bg-black">
          {currentLesson.videoUrl ? (
            <VideoPlayer
              src={currentLesson.videoUrl}
              title={currentLesson.title}
              onProgress={(currentTime, duration) => {
                // Auto-save progress every 10 seconds
                if (Math.floor(currentTime) % 10 === 0) {
                  saveProgress(currentLesson.id, currentTime, duration);
                }
              }}
              onComplete={() => {
                saveProgress(currentLesson.id, 0, 0, true);
              }}
              initialTime={currentLesson.progress?.lastPosition || 0}
              className="w-full h-full min-h-[400px] lg:min-h-[600px]"
            />
          ) : (
            <div className="w-full h-full min-h-[400px] lg:min-h-[600px] flex items-center justify-center bg-gray-900 text-white">
              <div className="text-center">
                <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-xl font-medium mb-2">Conteúdo em Texto</h3>
                <p className="text-gray-400">Esta aula não possui vídeo</p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Controls */}
        <div className="bg-white border-t p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => previousLesson && selectLesson(previousLesson)}
                disabled={!previousLesson}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Anterior
              </Button>
              
              <div className="hidden md:block">
                <h3 className="font-medium">{currentLesson.title}</h3>
                <p className="text-sm text-gray-600">
                  {formatDuration(currentLesson.durationMinutes)}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {currentLesson.progress?.completed && (
                <Badge className="bg-green-100 text-green-800">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Concluída
                </Badge>
              )}
              
              <Button
                onClick={() => nextLesson && selectLesson(nextLesson)}
                disabled={!nextLesson}
              >
                Próxima
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
