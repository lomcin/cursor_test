'use client';

import { useCartStore } from '@/lib/store/cart-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { 
  X, 
  Trash2, 
  ShoppingCart, 
  CreditCard,
  Clock,
  Star
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export function CartSidebar() {
  const { 
    items, 
    isOpen, 
    toggleCart, 
    removeItem, 
    getTotalPrice, 
    getDiscount,
    couponCode 
  } = useCartStore();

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

  const subtotal = items.reduce((total, item) => total + item.price, 0);
  const discount = getDiscount();
  const total = getTotalPrice();

  return (
    <Sheet open={isOpen} onOpenChange={toggleCart}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center">
            <ShoppingCart className="w-5 h-5 mr-2" />
            Carrinho de Compras
            {items.length > 0 && (
              <Badge className="ml-2">{items.length}</Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <ShoppingCart className="w-16 h-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Seu carrinho está vazio
            </h3>
            <p className="text-gray-600 mb-4">
              Explore nossos cursos e adicione-os ao carrinho
            </p>
            <Button asChild onClick={toggleCart}>
              <Link href="/courses">
                Explorar Cursos
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 my-4">
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex space-x-3 p-3 border rounded-lg">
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
                      <p className="text-xs text-gray-600 mb-1">
                        Por {item.instructor}
                      </p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <Badge variant="outline" className="text-xs">
                          {item.level}
                        </Badge>
                        <div className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatDuration(item.durationMinutes)}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(item.id)}
                        className="h-6 w-6 p-0 text-gray-400 hover:text-red-600"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                      <div className="text-right">
                        {item.originalPrice && item.originalPrice > item.price && (
                          <div className="text-xs text-gray-500 line-through">
                            {formatPrice(item.originalPrice)}
                          </div>
                        )}
                        <div className="font-medium text-sm">
                          {formatPrice(item.price)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="space-y-4">
              <Separator />
              
              {/* Summary */}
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
                
                <div className="flex justify-between font-medium">
                  <span>Total:</span>
                  <span className="text-lg">{formatPrice(total)}</span>
                </div>
              </div>

              <SheetFooter className="space-y-2">
                <Button 
                  className="w-full" 
                  size="lg"
                  asChild
                  onClick={toggleCart}
                >
                  <Link href="/checkout">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Finalizar Compra
                  </Link>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={toggleCart}
                  asChild
                >
                  <Link href="/courses">
                    Continuar Comprando
                  </Link>
                </Button>
              </SheetFooter>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
