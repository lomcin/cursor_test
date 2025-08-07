import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/utils/auth';
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar';
import { Toaster } from '@/components/ui/sonner';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <DashboardSidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
      <Toaster />
    </div>
  );
}
