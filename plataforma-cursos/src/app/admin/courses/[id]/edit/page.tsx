import { CourseForm } from '@/components/admin/course-form';
import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';

interface EditCoursePageProps {
  params: {
    id: string;
  };
}

async function getCourse(id: string) {
  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      category: true,
      instructor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return course;
}

export default async function EditCoursePage({ params }: EditCoursePageProps) {
  const course = await getCourse(params.id);

  if (!course) {
    notFound();
  }

  const initialData = {
    title: course.title,
    description: course.description,
    shortDescription: course.shortDescription || '',
    thumbnail: course.thumbnail || '',
    price: course.price,
    originalPrice: course.originalPrice || undefined,
    categoryId: course.categoryId,
    level: course.level,
    language: course.language,
    status: course.status,
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <CourseForm courseId={params.id} initialData={initialData} />
    </div>
  );
}
