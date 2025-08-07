'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { 
  Plus, 
  BookOpen, 
  Play,
  Edit,
  Trash2,
  GripVertical,
  Clock,
  Eye,
  EyeOff
} from 'lucide-react';

interface Lesson {
  id: string;
  title: string;
  description?: string;
  videoUrl?: string;
  durationMinutes: number;
  order: number;
  isPreview: boolean;
  resources?: string;
}

interface Module {
  id: string;
  title: string;
  description?: string;
  order: number;
  lessons: Lesson[];
}

interface ModuleManagerProps {
  courseId: string;
}

export function ModuleManager({ courseId }: ModuleManagerProps) {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModuleDialog, setShowModuleDialog] = useState(false);
  const [showLessonDialog, setShowLessonDialog] = useState(false);
  const [selectedModuleId, setSelectedModuleId] = useState<string>('');
  
  const [moduleForm, setModuleForm] = useState({
    title: '',
    description: '',
  });

  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    videoUrl: '',
    durationMinutes: '',
    isPreview: false,
  });

  useEffect(() => {
    fetchModules();
  }, [courseId]);

  const fetchModules = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/courses/${courseId}/modules`);
      const data = await response.json();
      
      if (response.ok) {
        setModules(data || []);
      } else {
        setError(data.error || 'Erro ao carregar módulos');
      }
    } catch (error) {
      setError('Erro interno do servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch(`/api/admin/courses/${courseId}/modules`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(moduleForm),
      });

      if (response.ok) {
        setModuleForm({ title: '', description: '' });
        setShowModuleDialog(false);
        fetchModules();
      } else {
        const error = await response.json();
        setError(error.error || 'Erro ao criar módulo');
      }
    } catch (error) {
      setError('Erro interno do servidor');
    }
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch(`/api/admin/modules/${selectedModuleId}/lessons`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...lessonForm,
          durationMinutes: parseInt(lessonForm.durationMinutes) || 0,
        }),
      });

      if (response.ok) {
        setLessonForm({
          title: '',
          description: '',
          videoUrl: '',
          durationMinutes: '',
          isPreview: false,
        });
        setShowLessonDialog(false);
        setSelectedModuleId('');
        fetchModules();
      } else {
        const error = await response.json();
        setError(error.error || 'Erro ao criar aula');
      }
    } catch (error) {
      setError('Erro interno do servidor');
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    if (!confirm('Tem certeza que deseja excluir este módulo?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/modules/${moduleId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchModules();
      } else {
        const error = await response.json();
        setError(error.error || 'Erro ao excluir módulo');
      }
    } catch (error) {
      setError('Erro interno do servidor');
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

  const getTotalDuration = (lessons: Lesson[]) => {
    return lessons.reduce((total, lesson) => total + lesson.durationMinutes, 0);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <LoadingSpinner size="lg" />
            <span className="ml-2">Carregando módulos...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Conteúdo do Curso</h2>
          <p className="text-gray-600">
            Organize seu curso em módulos e aulas
          </p>
        </div>
        
        <Dialog open={showModuleDialog} onOpenChange={setShowModuleDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Novo Módulo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Novo Módulo</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateModule} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="moduleTitle">Título do Módulo *</Label>
                <Input
                  id="moduleTitle"
                  placeholder="Ex: Introdução ao React"
                  value={moduleForm.title}
                  onChange={(e) => setModuleForm(prev => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="moduleDescription">Descrição</Label>
                <Textarea
                  id="moduleDescription"
                  placeholder="Descreva o que será abordado neste módulo..."
                  value={moduleForm.description}
                  onChange={(e) => setModuleForm(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
              </div>
              
              <div className="flex space-x-2">
                <Button type="submit">Criar Módulo</Button>
                <Button type="button" variant="outline" onClick={() => setShowModuleDialog(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Modules */}
      {modules.length > 0 ? (
        <Accordion type="multiple" className="space-y-4">
          {modules.map((module, moduleIndex) => (
            <AccordionItem 
              key={module.id} 
              value={module.id}
              className="border rounded-lg"
            >
              <AccordionTrigger className="px-6 py-4 hover:no-underline">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <GripVertical className="w-4 h-4 text-gray-400" />
                      <BookOpen className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold">
                        Módulo {moduleIndex + 1}: {module.title}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                        <span>{module.lessons.length} aulas</span>
                        <span className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatDuration(getTotalDuration(module.lessons))}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedModuleId(module.id);
                        setShowLessonDialog(true);
                      }}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Aula
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteModule(module.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </AccordionTrigger>
              
              <AccordionContent className="px-6 pb-4">
                {module.description && (
                  <p className="text-gray-600 mb-4">{module.description}</p>
                )}
                
                {/* Lessons */}
                {module.lessons.length > 0 ? (
                  <div className="space-y-2">
                    {module.lessons.map((lesson, lessonIndex) => (
                      <div 
                        key={lesson.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center space-x-2">
                            <GripVertical className="w-3 h-3 text-gray-400" />
                            <Play className="w-4 h-4 text-green-600" />
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">
                                {lessonIndex + 1}. {lesson.title}
                              </span>
                              {lesson.isPreview && (
                                <Badge variant="outline" className="text-xs">
                                  <Eye className="w-3 h-3 mr-1" />
                                  Preview
                                </Badge>
                              )}
                            </div>
                            {lesson.description && (
                              <p className="text-sm text-gray-600 mt-1">
                                {lesson.description}
                              </p>
                            )}
                            <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                              <Clock className="w-3 h-3" />
                              <span>{formatDuration(lesson.durationMinutes)}</span>
                              {lesson.videoUrl && (
                                <span className="text-green-600">• Vídeo</span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-1">
                          <Button variant="ghost" size="sm">
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600">
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Play className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <p>Nenhuma aula criada ainda</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() => {
                        setSelectedModuleId(module.id);
                        setShowLessonDialog(true);
                      }}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Adicionar Primeira Aula
                    </Button>
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="Nenhum módulo criado"
          description="Comece organizando seu curso em módulos. Cada módulo pode conter várias aulas."
          action={{
            label: 'Criar Primeiro Módulo',
            onClick: () => setShowModuleDialog(true),
          }}
        />
      )}

      {/* Create Lesson Dialog */}
      <Dialog open={showLessonDialog} onOpenChange={setShowLessonDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Criar Nova Aula</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateLesson} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lessonTitle">Título da Aula *</Label>
                <Input
                  id="lessonTitle"
                  placeholder="Ex: Instalação e Setup"
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm(prev => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="duration">Duração (minutos)</Label>
                <Input
                  id="duration"
                  type="number"
                  min="0"
                  placeholder="15"
                  value={lessonForm.durationMinutes}
                  onChange={(e) => setLessonForm(prev => ({ ...prev, durationMinutes: e.target.value }))}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="lessonDescription">Descrição</Label>
              <Textarea
                id="lessonDescription"
                placeholder="Descreva o que será abordado nesta aula..."
                value={lessonForm.description}
                onChange={(e) => setLessonForm(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="videoUrl">URL do Vídeo</Label>
              <Input
                id="videoUrl"
                type="url"
                placeholder="https://exemplo.com/video.mp4"
                value={lessonForm.videoUrl}
                onChange={(e) => setLessonForm(prev => ({ ...prev, videoUrl: e.target.value }))}
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isPreview"
                checked={lessonForm.isPreview}
                onChange={(e) => setLessonForm(prev => ({ ...prev, isPreview: e.target.checked }))}
                className="rounded"
              />
              <Label htmlFor="isPreview" className="text-sm">
                Aula de preview (pode ser assistida gratuitamente)
              </Label>
            </div>
            
            <div className="flex space-x-2">
              <Button type="submit">Criar Aula</Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setShowLessonDialog(false);
                  setSelectedModuleId('');
                }}
              >
                Cancelar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
