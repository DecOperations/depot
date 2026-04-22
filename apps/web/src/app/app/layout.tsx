import { AppSidebar } from '@/components/app-sidebar';
import { AppHeader } from '@/components/app-header';
import { requireSession, getCreditBalance } from '@/lib/auth';
import { getUserById } from '@depot/auth';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const [user, balance] = await Promise.all([
    getUserById(session.userId),
    getCreditBalance(session.userId),
  ]);

  return (
    <div className="flex h-screen bg-surface-0">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AppHeader
          user={
            user
              ? {
                  name: user.name ?? 'User',
                  email: user.email,
                  avatarUrl: user.avatarUrl,
                }
              : null
          }
          creditBalance={balance}
        />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
