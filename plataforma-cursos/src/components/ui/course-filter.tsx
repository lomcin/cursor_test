'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, X } from 'lucide-react';

interface CourseFilterProps {
  onFiltersChange: (filters: {
    search: string;
    category: string;
    level: string;
    priceRange: string;
  }) => void;
  categories: Array<{ id: string; name: string; slug: string }>;
}

export function CourseFilter({ onFiltersChange, categories }: CourseFilterProps) {
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    level: '',
    priceRange: '',
  });

  const levels = [
    { value: 'BEGINNER', label: 'Iniciante' },
    { value: 'INTERMEDIATE', label: 'Intermediário' },
    { value: 'ADVANCED', label: 'Avançado' },
  ];

  const priceRanges = [
    { value: 'free', label: 'Gratuito' },
    { value: '0-50', label: 'Até R$ 50' },
    { value: '50-100', label: 'R$ 50 - R$ 100' },
    { value: '100-200', label: 'R$ 100 - R$ 200' },
    { value: '200+', label: 'Acima de R$ 200' },
  ];

  const updateFilters = (key: string, value: string) => {
    // Convert "all" values back to empty strings for the filter logic
    const filterValue = value === 'all' ? '' : value;
    const newFilters = { ...filters, [key]: filterValue };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      search: '',
      category: '',
      level: '',
      priceRange: '',
    };
    setFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  const hasActiveFilters = Object.values(filters).some(filter => filter !== '');

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Buscar cursos..."
          value={filters.search}
          onChange={(e) => updateFilters('search', e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Categoria</Label>
          <Select
            value={filters.category || 'all'}
            onValueChange={(value) => updateFilters('category', value || '')}
          >
            <SelectTrigger>
              <SelectValue placeholder="Todas as categorias" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.slug}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="level">Nível</Label>
          <Select
            value={filters.level || 'all'}
            onValueChange={(value) => updateFilters('level', value || '')}
          >
            <SelectTrigger>
              <SelectValue placeholder="Todos os níveis" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os níveis</SelectItem>
              {levels.map((level) => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="price">Preço</Label>
          <Select
            value={filters.priceRange || 'all'}
            onValueChange={(value) => updateFilters('priceRange', value || '')}
          >
            <SelectTrigger>
              <SelectValue placeholder="Todos os preços" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os preços</SelectItem>
              {priceRanges.map((range) => (
                <SelectItem key={range.value} value={range.value}>
                  {range.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Active Filters & Clear */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-600">Filtros ativos:</span>
            <div className="flex flex-wrap gap-2">
              {filters.search && (
                <Badge variant="secondary" className="text-xs">
                  Busca: {filters.search}
                  <X 
                    className="ml-1 h-3 w-3 cursor-pointer"
                    onClick={() => updateFilters('search', '')}
                  />
                </Badge>
              )}
              {filters.category && (
                <Badge variant="secondary" className="text-xs">
                  Categoria: {categories.find(c => c.slug === filters.category)?.name}
                  <X 
                    className="ml-1 h-3 w-3 cursor-pointer"
                    onClick={() => updateFilters('category', '')}
                  />
                </Badge>
              )}
              {filters.level && (
                <Badge variant="secondary" className="text-xs">
                  Nível: {levels.find(l => l.value === filters.level)?.label}
                  <X 
                    className="ml-1 h-3 w-3 cursor-pointer"
                    onClick={() => updateFilters('level', '')}
                  />
                </Badge>
              )}
              {filters.priceRange && (
                <Badge variant="secondary" className="text-xs">
                  Preço: {priceRanges.find(p => p.value === filters.priceRange)?.label}
                  <X 
                    className="ml-1 h-3 w-3 cursor-pointer"
                    onClick={() => updateFilters('priceRange', '')}
                  />
                </Badge>
              )}
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={clearFilters}>
            Limpar Filtros
          </Button>
        </div>
      )}
    </div>
  );
}
