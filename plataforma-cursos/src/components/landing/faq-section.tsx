'use client';

import { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { HelpCircle, Search, MessageCircle } from 'lucide-react';

interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  votes: number;
}

export function FAQSection() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showQuestionForm, setShowQuestionForm] = useState(false);

  const categories = [
    { id: 'all', name: 'Todas', count: 12 },
    { id: 'platform', name: 'Plataforma', count: 4 },
    { id: 'payments', name: 'Pagamentos', count: 3 },
    { id: 'courses', name: 'Cursos', count: 3 },
    { id: 'certificates', name: 'Certificados', count: 2 },
  ];

  const faqs: FAQItem[] = [
    {
      id: '1',
      category: 'platform',
      question: 'Como funciona a plataforma de cursos?',
      answer: 'Nossa plataforma oferece cursos online com vídeo-aulas, materiais complementares e suporte dos instrutores. Você pode estudar no seu ritmo, assistir quantas vezes quiser e obter certificados de conclusão.',
      votes: 45
    },
    {
      id: '2',
      category: 'payments',
      question: 'Quais formas de pagamento são aceitas?',
      answer: 'Aceitamos cartões de crédito (Visa, Mastercard, Elo), débito, PIX e boleto bancário. Os pagamentos são processados de forma segura através de gateways certificados.',
      votes: 38
    },
    {
      id: '3',
      category: 'courses',
      question: 'Por quanto tempo tenho acesso aos cursos?',
      answer: 'Após a compra, você tem acesso vitalício ao curso. Isso inclui todas as atualizações de conteúdo que possam ser feitas pelo instrutor.',
      votes: 52
    },
    {
      id: '4',
      category: 'certificates',
      question: 'Os certificados são reconhecidos?',
      answer: 'Nossos certificados são digitais e válidos em todo o território nacional. Eles podem ser usados para atividades complementares, progressão de carreira e comprovação de conhecimento.',
      votes: 29
    },
    {
      id: '5',
      category: 'platform',
      question: 'Posso assistir os cursos no celular?',
      answer: 'Sim! Nossa plataforma é totalmente responsiva e você pode acessar os cursos através do navegador do seu celular ou tablet com a mesma qualidade.',
      votes: 33
    },
    {
      id: '6',
      category: 'payments',
      question: 'Existe política de reembolso?',
      answer: 'Oferecemos garantia de 30 dias. Se você não ficar satisfeito com o curso, pode solicitar o reembolso total dentro deste prazo.',
      votes: 26
    },
    {
      id: '7',
      category: 'courses',
      question: 'Como posso tirar dúvidas sobre o conteúdo?',
      answer: 'Cada curso possui uma área de comentários onde você pode fazer perguntas. Os instrutores respondem regularmente e outros alunos também podem ajudar.',
      votes: 31
    },
    {
      id: '8',
      category: 'platform',
      question: 'Posso baixar os vídeos para assistir offline?',
      answer: 'Por questões de direitos autorais, os vídeos não podem ser baixados. No entanto, você pode assistir online quantas vezes quiser.',
      votes: 18
    },
    {
      id: '9',
      category: 'certificates',
      question: 'Como obtenho o certificado do curso?',
      answer: 'Para obter o certificado, você precisa completar 100% das aulas do curso. O certificado fica disponível automaticamente na sua área do aluno.',
      votes: 42
    },
    {
      id: '10',
      category: 'payments',
      question: 'Posso parcelar a compra do curso?',
      answer: 'Sim, oferecemos parcelamento em até 12x no cartão de crédito. As condições podem variar dependendo do valor do curso e da bandeira do cartão.',
      votes: 24
    }
  ];

  const filteredFAQs = faqs.filter(faq => {
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Aqui implementaríamos o envio da pergunta
    setShowQuestionForm(false);
    // Mostrar toast de sucesso
  };

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <HelpCircle className="w-8 h-8 text-green-600 mr-2" />
            <h2 className="text-3xl lg:text-4xl font-bold">Perguntas Frequentes</h2>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Encontre respostas para as dúvidas mais comuns sobre nossa plataforma, 
            cursos e certificados.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Search and Categories */}
          <div className="mb-8 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar nas perguntas frequentes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-2 justify-center">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-green-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <span>{category.name}</span>
                  <Badge variant="secondary" className="ml-1">
                    {category.count}
                  </Badge>
                </button>
              ))}
            </div>
          </div>

          {/* FAQ Accordion */}
          {filteredFAQs.length > 0 ? (
            <Accordion type="single" collapsible className="space-y-4">
              {filteredFAQs.map((faq) => (
                <AccordionItem 
                  key={faq.id} 
                  value={faq.id}
                  className="bg-white rounded-lg border border-gray-200 px-6"
                >
                  <AccordionTrigger className="text-left hover:no-underline py-6">
                    <div className="flex items-start justify-between w-full">
                      <span className="font-medium text-gray-900 pr-4">
                        {faq.question}
                      </span>
                      <div className="flex items-center space-x-2 flex-shrink-0">
                        <Badge variant="outline" className="text-xs">
                          {categories.find(c => c.id === faq.category)?.name}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          👍 {faq.votes}
                        </Badge>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-6 text-gray-600">
                    {faq.answer}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-sm text-gray-500 mb-2">Esta resposta foi útil?</p>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          👍 Sim
                        </Button>
                        <Button variant="outline" size="sm">
                          👎 Não
                        </Button>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg">
              <HelpCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhuma pergunta encontrada
              </h3>
              <p className="text-gray-600 mb-4">
                Não encontramos perguntas que correspondam aos seus critérios de busca.
              </p>
              <Button 
                variant="outline" 
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchTerm('');
                }}
              >
                Limpar filtros
              </Button>
            </div>
          )}

          {/* Ask Question Section */}
          <div className="mt-12 bg-white rounded-lg p-8 border border-gray-200">
            <div className="text-center mb-6">
              <MessageCircle className="w-8 h-8 text-blue-600 mx-auto mb-3" />
              <h3 className="text-xl font-semibold mb-2">Não encontrou sua resposta?</h3>
              <p className="text-gray-600">
                Envie sua pergunta e nossa equipe responderá em breve.
              </p>
            </div>

            {!showQuestionForm ? (
              <div className="text-center">
                <Button onClick={() => setShowQuestionForm(true)}>
                  Fazer Nova Pergunta
                </Button>
              </div>
            ) : (
              <form onSubmit={handleQuestionSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <Input placeholder="Seu nome" required />
                  <Input type="email" placeholder="Seu email" required />
                </div>
                <Input placeholder="Assunto da pergunta" required />
                <Textarea 
                  placeholder="Descreva sua pergunta detalhadamente..."
                  rows={4}
                  required
                />
                <div className="flex space-x-3">
                  <Button type="submit">Enviar Pergunta</Button>
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => setShowQuestionForm(false)}
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
