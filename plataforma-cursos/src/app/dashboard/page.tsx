import { DashboardOverview } from '@/components/dashboard/dashboard-overview';

export default function DashboardPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-600">
          Acompanhe seu progresso e continue sua jornada de aprendizado
        </p>
      </div>
      
      <DashboardOverview />
    </div>
  );
}
