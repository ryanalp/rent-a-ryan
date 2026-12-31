import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { LandingContent } from '@/components/LandingContent';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader variant="default" />
      <div className="flex-1">
        <LandingContent />
      </div>
      <AppFooter />
    </div>
  );
}
