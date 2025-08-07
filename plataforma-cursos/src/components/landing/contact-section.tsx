'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone, MapPin, Clock, Send, MessageSquare } from 'lucide-react';

export function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    category: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = [
    { value: 'general', label: 'Dúvidas Gerais' },
    { value: 'technical', label: 'Suporte Técnico' },
    { value: 'billing', label: 'Pagamentos e Faturamento' },
    { value: 'courses', label: 'Sobre os Cursos' },
    { value: 'partnership', label: 'Parcerias' },
    { value: 'instructor', label: 'Quero ser Instrutor' },
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simular envio do formulário
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      // Aqui seria feito o envio real
      console.log('Form data:', formData);
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        category: '',
      });
      
      // Mostrar toast de sucesso
      alert('Mensagem enviada com sucesso! Retornaremos em breve.');
    } catch {
      alert('Erro ao enviar mensagem. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <MessageSquare className="w-8 h-8 text-blue-600 mr-2" />
            <h2 className="text-3xl lg:text-4xl font-bold">Entre em Contato</h2>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Tem dúvidas ou precisa de ajuda? Nossa equipe está pronta para atendê-lo. 
            Entre em contato conosco através dos canais abaixo.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact Info */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Mail className="w-5 h-5 mr-2 text-blue-600" />
                  Email
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-2">
                  Envie um email para nossa equipe de suporte
                </p>
                <p className="font-medium">contato@plataformacursos.com</p>
                <p className="text-sm text-gray-500 mt-2">
                  Respondemos em até 24 horas
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Phone className="w-5 h-5 mr-2 text-green-600" />
                  Telefone
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-2">
                  Fale diretamente com nossa equipe
                </p>
                <p className="font-medium">(11) 99999-9999</p>
                <p className="text-sm text-gray-500 mt-2">
                  WhatsApp disponível
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-red-600" />
                  Localização
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-2">
                  Nosso escritório
                </p>
                <p className="font-medium">São Paulo, SP - Brasil</p>
                <p className="text-sm text-gray-500 mt-2">
                  Atendimento remoto
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-purple-600" />
                  Horário de Atendimento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1 text-sm">
                  <p><span className="font-medium">Segunda a Sexta:</span> 9h às 18h</p>
                  <p><span className="font-medium">Sábado:</span> 9h às 14h</p>
                  <p><span className="font-medium">Domingo:</span> Fechado</p>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Horário de Brasília (GMT-3)
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Send className="w-5 h-5 mr-2 text-blue-600" />
                  Envie sua Mensagem
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nome Completo *</Label>
                      <Input
                        id="name"
                        placeholder="Seu nome completo"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="seu@email.com"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Categoria *</Label>
                    <Select
                      value={formData.category || undefined}
                      onValueChange={(value) => handleInputChange('category', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o assunto da sua mensagem" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Assunto *</Label>
                    <Input
                      id="subject"
                      placeholder="Resuma o motivo do seu contato"
                      value={formData.subject}
                      onChange={(e) => handleInputChange('subject', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Mensagem *</Label>
                    <Textarea
                      id="message"
                      placeholder="Descreva detalhadamente sua dúvida ou solicitação..."
                      rows={6}
                      value={formData.message}
                      onChange={(e) => handleInputChange('message', e.target.value)}
                      required
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="flex-1"
                    >
                      {isSubmitting ? 'Enviando...' : 'Enviar Mensagem'}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => setFormData({
                        name: '',
                        email: '',
                        subject: '',
                        message: '',
                        category: '',
                      })}
                      className="flex-1"
                    >
                      Limpar Formulário
                    </Button>
                  </div>

                  <p className="text-xs text-gray-500">
                    * Campos obrigatórios. Seus dados serão tratados conforme nossa{' '}
                    <a href="/privacy" className="text-blue-600 hover:underline">
                      Política de Privacidade
                    </a>.
                  </p>
                </form>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="mt-6 grid md:grid-cols-2 gap-4">
              <Card className="p-4">
                <div className="text-center">
                  <h3 className="font-medium mb-2">Suporte Técnico Rápido</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Problemas para acessar sua conta?
                  </p>
                  <Button variant="outline" size="sm" className="w-full">
                    Abrir Chat de Suporte
                  </Button>
                </div>
              </Card>

              <Card className="p-4">
                <div className="text-center">
                  <h3 className="font-medium mb-2">Central de Ajuda</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Consulte nossos tutoriais e guias
                  </p>
                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <a href="/help">
                      Acessar Central
                    </a>
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
