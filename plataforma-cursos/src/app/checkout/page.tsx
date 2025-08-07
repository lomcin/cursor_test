'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCartStore } from '@/lib/store/cart-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  CreditCard, 
  Lock, 
  CheckCircle, 
  AlertCircle,
  Tag,
  ShoppingCart,
  ArrowLeft,
  Clock,
  Star
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { 
    items, 
    getTotalPrice, 
    getDiscount, 
    applyCoupon, 
    clearCart,
    couponCode,
    couponDiscount 
  } = useCartStore();

  const [loading, setLoading] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: '',
    cpf: '',
    phone: '',
  });

  useEffect(() => {
    if (!session) {
      router.push('/login?callbackUrl=/checkout');
      return;
    }

    if (items.length === 0) {
      router.push('/courses');
      return;
    }
  }, [session, items, router]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const handleCouponApply = async () => {
    if (!couponInput.trim()) return;
    
    setCouponLoading(true);
    try {
      const success = await applyCoupon(couponInput.trim());
      if (success) {
        toast.success('Cupom aplicado com sucesso!');
        setCouponInput('');
      } else {
        toast.error('Cupom inválido ou expirado');
      }
    } catch (error) {
      toast.error('Erro ao aplicar cupom');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setPaymentData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const { cardNumber, expiryDate, cvv, cardName, cpf, phone } = paymentData;
    return cardNumber && expiryDate && cvv && cardName && cpf && phone;
  };

  const handlePurchase = async () => {
    if (!validateForm()) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    setLoading(true);
    try {
      // Mock payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock enrollment API call
      const enrollmentData = {
        courses: items.map(item => item.id),
        totalAmount: getTotalPrice(),
        paymentMethod: 'credit_card',
        couponCode: couponCode,
      };

      const response = await fetch('/api/purchases', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(enrollmentData),
      });

      if (response.ok) {
        const result = await response.json();
        clearCart();
        toast.success('Compra realizada com sucesso!');
        router.push(`/purchase/success?id=${result.purchaseId}`);
      } else {
        throw new Error('Erro na compra');
      }
    } catch (error) {
      console.error('Purchase error:', error);
      toast.error('Erro ao processar pagamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const subtotal = items.reduce((total, item) => total + item.price, 0);
  const discount = getDiscount();
  const total = getTotalPrice();

  if (!session || items.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" asChild className="mb-4">
            <Link href="/courses">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar aos cursos
            </Link>
          </Button>
          
          <div className="flex items-center space-x-2 mb-2">
            <Lock className="w-5 h-5 text-green-600" />
            <span className="text-sm text-green-600 font-medium">Checkout Seguro</span>
          </div>
          
          <h1 className="text-3xl font-bold">Finalizar Compra</h1>
          <p className="text-gray-600">
            Complete sua compra e tenha acesso imediato aos cursos
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="w-5 h-5 mr-2" />
                  Informações de Pagamento
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Modo Demonstração:</strong> Este é um checkout simulado. 
                    Use qualquer número de cartão para testar.
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label htmlFor="cardName">Nome no Cartão</Label>
                    <Input
                      id="cardName"
                      placeholder="Nome completo como no cartão"
                      value={paymentData.cardName}
                      onChange={(e) => handleInputChange('cardName', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="cardNumber">Número do Cartão</Label>
                    <Input
                      id="cardNumber"
                      placeholder="1234 5678 9012 3456"
                      value={paymentData.cardNumber}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
                        handleInputChange('cardNumber', value);
                      }}
                      maxLength={19}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="expiryDate">Validade</Label>
                      <Input
                        id="expiryDate"
                        placeholder="MM/AA"
                        value={paymentData.expiryDate}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2');
                          handleInputChange('expiryDate', value);
                        }}
                        maxLength={5}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cvv">CVV</Label>
                      <Input
                        id="cvv"
                        placeholder="123"
                        value={paymentData.cvv}
                        onChange={(e) => handleInputChange('cvv', e.target.value.replace(/\D/g, ''))}
                        maxLength={4}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="cpf">CPF</Label>
                      <Input
                        id="cpf"
                        placeholder="000.000.000-00"
                        value={paymentData.cpf}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '')
                            .replace(/(\d{3})(\d)/, '$1.$2')
                            .replace(/(\d{3})(\d)/, '$1.$2')
                            .replace(/(\d{3})(\d{1,2})/, '$1-$2');
                          handleInputChange('cpf', value);
                        }}
                        maxLength={14}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Telefone</Label>
                      <Input
                        id="phone"
                        placeholder="(11) 99999-9999"
                        value={paymentData.phone}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '')
                            .replace(/(\d{2})(\d)/, '($1) $2')
                            .replace(/(\d{5})(\d{1,4})/, '$1-$2');
                          handleInputChange('phone', value);
                        }}
                        maxLength={15}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Coupon */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Tag className="w-5 h-5 mr-2" />
                  Cupom de Desconto
                </CardTitle>
              </CardHeader>
              <CardContent>
                {couponCode ? (
                  <Alert className="border-green-200 bg-green-50">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      Cupom <strong>{couponCode}</strong> aplicado! 
                      Desconto de {couponDiscount}% no total.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Digite seu cupom"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      onKeyPress={(e) => e.key === 'Enter' && handleCouponApply()}
                    />
                    <Button 
                      onClick={handleCouponApply}
                      disabled={!couponInput.trim() || couponLoading}
                      variant="outline"
                    >
                      {couponLoading ? 'Aplicando...' : 'Aplicar'}
                    </Button>
                  </div>
                )}
                
                <div className="mt-3 text-sm text-gray-600">
                  <p className="font-medium mb-1">Cupons disponíveis para teste:</p>
                  <div className="space-x-2">
                    <Badge variant="outline">WELCOME10</Badge>
                    <Badge variant="outline">STUDENT20</Badge>
                    <Badge variant="outline">SAVE15</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Resumo do Pedido
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Items */}
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex space-x-3">
                      <div className="w-16 h-12 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                        {item.thumbnail ? (
                          <Image
                            src={item.thumbnail}
                            alt={item.title}
                            width={64}
                            height={48}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                            <Star className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {item.title}
                        </h4>
                        <p className="text-xs text-gray-600">
                          {item.instructor}
                        </p>
                        <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {item.level}
                          </Badge>
                          <div className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {formatDuration(item.durationMinutes)}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-medium text-sm">
                          {formatPrice(item.price)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Totals */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  
                  {couponCode && discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Desconto ({couponCode}):</span>
                      <span>-{formatPrice(discount)}</span>
                    </div>
                  )}
                  
                  <Separator />
                  
                  <div className="flex justify-between font-medium text-lg">
                    <span>Total:</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handlePurchase}
                  disabled={loading || !validateForm()}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Processando...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 mr-2" />
                      Finalizar Compra
                    </>
                  )}
                </Button>

                <div className="text-center text-xs text-gray-500">
                  <Lock className="w-3 h-3 inline mr-1" />
                  Pagamento 100% seguro e criptografado
                </div>
              </CardContent>
            </Card>

            {/* Guarantee */}
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-green-900">
                      Garantia de 30 dias
                    </h4>
                    <p className="text-sm text-green-800">
                      Não ficou satisfeito? Devolvemos seu dinheiro em até 30 dias.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
