import { AdminDashboard } from '@/components/admin/admin-dashboard';

export default function AdminDashboardPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard Administrativo</h1>
        <p className="text-gray-600">
          Visão geral completa da plataforma com métricas e analytics
        </p>
      </div>
      
      <AdminDashboard />
    </div>
  );
}
