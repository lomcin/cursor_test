'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Download, PlayCircle, Home, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Confetti } from '@/components/ui/confetti';

interface PurchaseDetails {
  id: string;
  totalAmount: number;
  createdAt: string;
  enrollments: Array<{
    id: string;
    course: {
      id: string;
      title: string;
      thumbnail?: string;
      price: number;
    };
  }>;
}

export default function PurchaseSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const purchaseId = searchParams.get('id');
  
  const [purchase, setPurchase] = useState<PurchaseDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    if (!purchaseId) {
      router.push('/courses');
      return;
    }

    fetchPurchaseDetails();
    
    // Hide confetti after 3 seconds
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, [purchaseId, router]);

  const fetchPurchaseDetails = async () => {
    try {
      const response = await fetch(`/api/purchases/${purchaseId}`);
      if (response.ok) {
        const data = await response.json();
        setPurchase(data);
      } else {
        router.push('/courses');
      }
    } catch (error) {
      console.error('Error fetching purchase details:', error);
      router.push('/courses');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Carregando detalhes da compra...</p>
        </div>
      </div>
    );
  }

  if (!purchase) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Compra não encontrada
          </h1>
          <Button asChild>
            <Link href="/courses">Voltar aos Cursos</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {showConfetti && <Confetti />}
      
      <div className="max-w-4xl mx-auto px-4">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🎉 Compra realizada com sucesso!
          </h1>
          
          <p className="text-lg text-gray-600 mb-4">
            Parabéns! Você agora tem acesso aos seus novos cursos.
          </p>
          
          <Badge className="bg-green-100 text-green-800 text-sm px-3 py-1">
            Pedido #{purchase.id.slice(-8).toUpperCase()}
          </Badge>
        </div>

        {/* Purchase Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Resumo da Compra</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Detalhes do Pagamento</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total pago:</span>
                    <span className="font-medium">{formatPrice(purchase.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Data da compra:</span>
                    <span>{formatDate(purchase.createdAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Método de pagamento:</span>
                    <span>Cartão de Crédito</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Acesso aos Cursos</h3>
                <div className="space-y-1 text-sm text-gray-600">
                  <p>✅ Acesso imediato liberado</p>
                  <p>✅ Certificado após conclusão</p>
                  <p>✅ Suporte da comunidade</p>
                  <p>✅ Garantia de 30 dias</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Courses Purchased */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BookOpen className="w-5 h-5 mr-2" />
              Seus Novos Cursos ({purchase.enrollments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {purchase.enrollments.map((enrollment) => (
                <div 
                  key={enrollment.id} 
                  className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg"
                >
                  <div className="w-16 h-12 bg-gray-200 rounded overflow-hidden flex-shrink-0">
                    {enrollment.course.thumbnail ? (
                      <img
                        src={enrollment.course.thumbnail}
                        alt={enrollment.course.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                        <BookOpen className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">
                      {enrollment.course.title}
                    </h4>
                    <p className="text-sm text-gray-600">
                      Valor: {formatPrice(enrollment.course.price)}
                    </p>
                  </div>

                  <Button asChild>
                    <Link href={`/courses/${enrollment.course.id}/watch`}>
                      <PlayCircle className="w-4 h-4 mr-2" />
                      Começar Curso
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Next Steps */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Próximos Passos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <PlayCircle className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <h3 className="font-medium text-gray-900 mb-1">1. Comece a Estudar</h3>
                <p className="text-sm text-gray-600">
                  Acesse seus cursos e comece sua jornada de aprendizado
                </p>
              </div>

              <div className="text-center p-4 bg-green-50 rounded-lg">
                <BookOpen className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-medium text-gray-900 mb-1">2. Acompanhe o Progresso</h3>
                <p className="text-sm text-gray-600">
                  Use o dashboard para ver seu progresso e estatísticas
                </p>
              </div>

              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <Download className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <h3 className="font-medium text-gray-900 mb-1">3. Ganhe Certificados</h3>
                <p className="text-sm text-gray-600">
                  Complete os cursos e baixe seus certificados
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" asChild>
            <Link href="/dashboard">
              <BookOpen className="w-4 h-4 mr-2" />
              Ir para o Dashboard
            </Link>
          </Button>
          
          <Button variant="outline" size="lg" asChild>
            <Link href="/courses">
              <Home className="w-4 h-4 mr-2" />
              Explorar Mais Cursos
            </Link>
          </Button>
        </div>

        {/* Support */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600 mb-2">
            Precisa de ajuda? Entre em contato conosco.
          </p>
          <Button variant="outline" size="sm" asChild>
            <Link href="/contact">
              Suporte
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
