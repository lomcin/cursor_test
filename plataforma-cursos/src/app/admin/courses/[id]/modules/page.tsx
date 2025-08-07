import { ModuleManager } from '@/components/admin/module-manager';
import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface ModulesPageProps {
  params: {
    id: string;
  };
}

async function getCourse(id: string) {
  const course = await prisma.course.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      status: true,
    },
  });

  return course;
}

export default async function ModulesPage({ params }: ModulesPageProps) {
  const course = await getCourse(params.id);

  if (!course) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/courses">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar aos Cursos
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{course.title}</h1>
          <p className="text-gray-600">Gerenciar módulos e aulas</p>
        </div>
      </div>

      <ModuleManager courseId={params.id} />
    </div>
  );
}
