import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { ConfirmationContent } from '@/components/ConfirmationContent';

export default function ConfirmationPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader variant="minimal" />
      <div className="flex-1">
        <ConfirmationContent />
      </div>
      <AppFooter />
    </div>
  );
}
