import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Criar categorias
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Programação',
        slug: 'programacao',
        description: 'Cursos de desenvolvimento de software',
        icon: '💻',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Design',
        slug: 'design',
        description: 'Cursos de design gráfico e UI/UX',
        icon: '🎨',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Marketing',
        slug: 'marketing',
        description: 'Cursos de marketing digital',
        icon: '📈',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Negócios',
        slug: 'negocios',
        description: 'Cursos de empreendedorismo e gestão',
        icon: '💼',
      },
    }),
  ]);

  // Criar usuário admin
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@plataforma.com',
      password: adminPassword,
      name: 'Administrador',
      role: 'ADMIN',
      emailVerified: true,
    },
  });

  // Criar instrutor de exemplo
  const instructorPassword = await bcrypt.hash('instrutor123', 12);
  const instructor = await prisma.user.create({
    data: {
      email: 'instrutor@plataforma.com',
      password: instructorPassword,
      name: 'João Silva',
      role: 'INSTRUCTOR',
      emailVerified: true,
    },
  });

  // Criar estudante de exemplo
  const studentPassword = await bcrypt.hash('estudante123', 12);
  const student = await prisma.user.create({
    data: {
      email: 'estudante@plataforma.com',
      password: studentPassword,
      name: 'Maria Santos',
      role: 'STUDENT',
      emailVerified: true,
    },
  });

  // Criar curso de exemplo
  const course = await prisma.course.create({
    data: {
      title: 'Introdução ao React.js',
      description: 'Aprenda os fundamentos do React.js e crie aplicações modernas',
      shortDescription: 'Curso completo de React.js para iniciantes',
      price: 199.99,
      originalPrice: 299.99,
      categoryId: categories[0].id, // Programação
      instructorId: instructor.id,
      level: 'BEGINNER',
      durationMinutes: 1200, // 20 horas
      language: 'pt-BR',
      status: 'PUBLISHED',
    },
  });

  // Criar módulos do curso
  const module1 = await prisma.module.create({
    data: {
      courseId: course.id,
      title: 'Introdução ao React',
      description: 'Conceitos básicos e configuração',
      order: 1,
    },
  });

  const module2 = await prisma.module.create({
    data: {
      courseId: course.id,
      title: 'Componentes e Props',
      description: 'Criando e utilizando componentes',
      order: 2,
    },
  });

  // Criar aulas
  await Promise.all([
    prisma.lesson.create({
      data: {
        moduleId: module1.id,
        title: 'O que é React?',
        description: 'Introdução aos conceitos do React',
        durationMinutes: 15,
        order: 1,
        isPreview: true,
      },
    }),
    prisma.lesson.create({
      data: {
        moduleId: module1.id,
        title: 'Configurando o ambiente',
        description: 'Setup do projeto React',
        durationMinutes: 30,
        order: 2,
      },
    }),
    prisma.lesson.create({
      data: {
        moduleId: module2.id,
        title: 'Criando componentes',
        description: 'Como criar e estruturar componentes',
        durationMinutes: 45,
        order: 1,
      },
    }),
  ]);

  // Matricular estudante no curso
  await prisma.enrollment.create({
    data: {
      userId: student.id,
      courseId: course.id,
      progressPercentage: 25,
    },
  });

  // Criar compra
  await prisma.purchase.create({
    data: {
      userId: student.id,
      courseId: course.id,
      amount: 199.99,
      status: 'COMPLETED',
      paymentMethod: 'cartao',
    },
  });

  // Criar avaliação
  await prisma.review.create({
    data: {
      userId: student.id,
      courseId: course.id,
      rating: 5,
      comment: 'Excelente curso! Muito didático e completo.',
    },
  });

  console.log('✅ Seed completed successfully!');
  console.log('👤 Admin: admin@plataforma.com / admin123');
  console.log('👨‍🏫 Instrutor: instrutor@plataforma.com / instrutor123');
  console.log('👨‍🎓 Estudante: estudante@plataforma.com / estudante123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
