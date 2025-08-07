export const theme = {
  colors: {
    primary: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a',
    },
    gray: {
      50: '#f9fafb',
      100: '#f3f4f6',
      200: '#e5e7eb',
      300: '#d1d5db',
      400: '#9ca3af',
      500: '#6b7280',
      600: '#4b5563',
      700: '#374151',
      800: '#1f2937',
      900: '#111827',
    },
    success: {
      50: '#ecfdf5',
      100: '#d1fae5',
      500: '#10b981',
      600: '#059669',
    },
    warning: {
      50: '#fffbeb',
      100: '#fef3c7',
      500: '#f59e0b',
      600: '#d97706',
    },
    error: {
      50: '#fef2f2',
      100: '#fee2e2',
      500: '#ef4444',
      600: '#dc2626',
    },
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  },
  borderRadius: {
    sm: '0.125rem',
    DEFAULT: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem',
    '2xl': '1rem',
    full: '9999px',
  },
} as const;

export const courseStatuses = {
  DRAFT: {
    label: 'Rascunho',
    color: 'gray',
    bgColor: 'bg-gray-100',
    textColor: 'text-gray-800',
  },
  PUBLISHED: {
    label: 'Publicado',
    color: 'green',
    bgColor: 'bg-green-100',
    textColor: 'text-green-800',
  },
  ARCHIVED: {
    label: 'Arquivado',
    color: 'red',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800',
  },
} as const;

export const courseLevels = {
  BEGINNER: {
    label: 'Iniciante',
    color: 'blue',
    bgColor: 'bg-blue-100',
    textColor: 'text-blue-800',
  },
  INTERMEDIATE: {
    label: 'Intermediário',
    color: 'yellow',
    bgColor: 'bg-yellow-100',
    textColor: 'text-yellow-800',
  },
  ADVANCED: {
    label: 'Avançado',
    color: 'red',
    bgColor: 'bg-red-100',
    textColor: 'text-red-800',
  },
} as const;

export const userRoles = {
  STUDENT: {
    label: 'Estudante',
    icon: '👨‍🎓',
    color: 'blue',
  },
  INSTRUCTOR: {
    label: 'Instrutor',
    icon: '👨‍🏫',
    color: 'green',
  },
  ADMIN: {
    label: 'Administrador',
    icon: '👤',
    color: 'purple',
  },
} as const;
