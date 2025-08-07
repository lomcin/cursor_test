'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard,
  BookOpen,
  User,
  Award,
  Settings,
  ChevronLeft,
  ChevronRight,
  Home
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardSidebarProps {
  className?: string;
}

export function DashboardSidebar({ className }: DashboardSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [stats, setStats] = useState<{
    inProgressCourses: number;
    certificates: number;
  } | null>(null);
  
  const pathname = usePathname();
  const { data: session } = useSession();

  useEffect(() => {
    fetchQuickStats();
  }, []);

  const fetchQuickStats = async () => {
    try {
      const response = await fetch('/api/user/stats');
      if (response.ok) {
        const data = await response.json();
        setStats({
          inProgressCourses: data.overview.inProgressCourses,
          certificates: data.overview.certificates,
        });
      }
    } catch (error) {
      console.error('Error fetching quick stats:', error);
    }
  };

  const navigation = [
    {
      name: 'Visão Geral',
      href: '/dashboard',
      icon: LayoutDashboard,
      current: pathname === '/dashboard',
    },
    {
      name: 'Meus Cursos',
      href: '/dashboard/courses',
      icon: BookOpen,
      current: pathname === '/dashboard/courses',
      badge: stats?.inProgressCourses || 0,
    },
    {
      name: 'Certificados',
      href: '/dashboard/certificates',
      icon: Award,
      current: pathname === '/dashboard/certificates',
      badge: stats?.certificates || 0,
    },
    {
      name: 'Perfil',
      href: '/dashboard/profile',
      icon: User,
      current: pathname === '/dashboard/profile',
    },
    {
      name: 'Configurações',
      href: '/dashboard/settings',
      icon: Settings,
      current: pathname === '/dashboard/settings',
    },
  ];

  return (
    <div className={cn(
      'flex flex-col bg-white border-r border-gray-200 transition-all duration-300',
      collapsed ? 'w-16' : 'w-64',
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        {!collapsed && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">PC</span>
            </div>
            <div>
              <h2 className="font-semibold">Dashboard</h2>
              <p className="text-xs text-gray-600">
                Olá, {session?.user?.name?.split(' ')[0]}!
              </p>
            </div>
          </div>
        )}
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className="h-8 w-8 p-0"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {/* Back to Home */}
        <Button
          variant="ghost"
          className={cn(
            'w-full justify-start',
            collapsed && 'justify-center px-2'
          )}
          asChild
        >
          <Link href="/">
            <Home className="w-4 h-4" />
            {!collapsed && <span className="ml-3">Voltar ao Site</span>}
          </Link>
        </Button>

        <div className="border-t pt-4 mt-4">
          {navigation.map((item) => (
            <Button
              key={item.name}
              variant={item.current ? 'default' : 'ghost'}
              className={cn(
                'w-full justify-start mb-1',
                collapsed && 'justify-center px-2'
              )}
              asChild
            >
              <Link href={item.href}>
                <item.icon className="w-4 h-4" />
                {!collapsed && (
                  <>
                    <span className="ml-3 flex-1 text-left">{item.name}</span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <Badge 
                        variant={item.current ? 'secondary' : 'outline'}
                        className="ml-auto text-xs"
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}
              </Link>
            </Button>
          ))}
        </div>
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="p-4 border-t bg-gray-50">
          <div className="text-center">
            <div className="text-sm font-medium text-gray-900">
              {session?.user?.name}
            </div>
            <div className="text-xs text-gray-600">
              {session?.user?.email}
            </div>
            <Badge variant="outline" className="mt-2 text-xs">
              {session?.user?.role === 'ADMIN' && '👤 Administrador'}
              {session?.user?.role === 'INSTRUCTOR' && '👨‍🏫 Instrutor'}
              {session?.user?.role === 'STUDENT' && '👨‍🎓 Estudante'}
            </Badge>
          </div>
        </div>
      )}
    </div>
  );
}
