import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { BookingFlowContent } from '@/components/BookingFlowContent';

export default function BookingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader variant="booking" />
      <div className="flex-1">
        <BookingFlowContent />
      </div>
      <AppFooter />
    </div>
  );
}
