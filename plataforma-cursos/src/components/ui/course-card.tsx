import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Star, Clock, Users, Play, ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/lib/store/cart-store';
import { toast } from 'sonner';

interface CourseCardProps {
  course: {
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
    progressPercentage?: number;
  };
  variant?: 'default' | 'enrolled';
}

export function CourseCard({ course, variant = 'default' }: CourseCardProps) {
  const { addItem, items } = useCartStore();
  const isInCart = items.some(item => item.id === course.id);
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const handleAddToCart = () => {
    if (isInCart) {
      toast.info('Curso já está no carrinho');
      return;
    }

    addItem({
      id: course.id,
      title: course.title,
      price: course.price,
      originalPrice: course.originalPrice,
      thumbnail: course.thumbnail,
      instructor: course.instructor.name,
      level: course.level,
      durationMinutes: course.durationMinutes,
      category: course.category.name,
    });

    toast.success('Curso adicionado ao carrinho!');
  };

  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative aspect-video overflow-hidden">
        <Image
          src={course.thumbnail || '/placeholder-course.jpg'}
          alt={course.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {course.originalPrice && course.originalPrice > course.price && (
          <Badge className="absolute top-2 left-2 bg-red-500">
            {Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)}% OFF
          </Badge>
        )}
        {variant === 'enrolled' && (
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Button size="sm" className="bg-white text-black hover:bg-gray-100">
              <Play className="w-4 h-4 mr-2" />
              Continuar
            </Button>
          </div>
        )}
      </div>

      <CardContent className="p-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="text-xs">
              {course.category.name}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {course.level}
            </Badge>
          </div>

          <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-blue-600 transition-colors">
            <Link href={`/courses/${course.id}`}>
              {course.title}
            </Link>
          </h3>

          {course.shortDescription && (
            <p className="text-sm text-gray-600 line-clamp-2">
              {course.shortDescription}
            </p>
          )}

          <div className="flex items-center text-sm text-gray-500">
            <span className="font-medium">{course.instructor.name}</span>
          </div>

          <div className="flex items-center justify-between text-sm text-gray-500">
            <div className="flex items-center space-x-4">
              {course.averageRating && course.averageRating > 0 && (
                <div className="flex items-center">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 mr-1" />
                  <span>{course.averageRating.toFixed(1)}</span>
                </div>
              )}
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                <span>{formatDuration(course.durationMinutes)}</span>
              </div>
              {course.studentsCount && (
                <div className="flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  <span>{course.studentsCount}</span>
                </div>
              )}
            </div>
          </div>

          {variant === 'enrolled' && course.progressPercentage !== undefined && (
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>Progresso</span>
                <span>{Math.round(course.progressPercentage)}%</span>
              </div>
              <Progress value={course.progressPercentage} className="h-2" />
            </div>
          )}
        </div>
      </CardContent>

      {variant === 'default' && (
        <CardFooter className="p-4 pt-0">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-2">
              {course.originalPrice && course.originalPrice > course.price && (
                <span className="text-sm text-gray-500 line-through">
                  {formatPrice(course.originalPrice)}
                </span>
              )}
              <span className="text-lg font-bold text-blue-600">
                {course.price === 0 ? 'Gratuito' : formatPrice(course.price)}
              </span>
            </div>
            <div className="space-x-2">
              <Button asChild size="sm">
                <Link href={`/courses/${course.id}`}>
                  Ver Curso
                </Link>
              </Button>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleAddToCart}
                disabled={isInCart}
              >
                <ShoppingCart className="w-3 h-3 mr-1" />
                {isInCart ? 'Carrinho' : 'Comprar'}
              </Button>
            </div>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
