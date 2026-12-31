import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { AdminContent } from '@/components/AdminContent';

export default function AdminPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader variant="minimal" />
      <div className="flex-1">
        <AdminContent />
      </div>
      <AppFooter />
    </div>
  );
}
