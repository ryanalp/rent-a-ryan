import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { ProfileContent } from '@/components/ProfileContent';

export default function ProfilePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader variant="default" />
      <div className="flex-1">
        <ProfileContent />
      </div>
      <AppFooter />
    </div>
  );
}
