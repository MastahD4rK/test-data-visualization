import AdminGate from '@/components/AdminGate';

export const metadata = {
  title: 'Admin Dashboard | Analytics',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminDashboardPage() {
  return (
    <main className="min-h-screen bg-zinc-950">
      <AdminGate />
    </main>
  );
}
