import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { QuestCatalogContent } from '@/components/QuestCatalogContent';

export default function QuestsIndexPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader variant="default" />
      <div className="flex-1">
        <QuestCatalogContent />
      </div>
      <AppFooter />
    </div>
  );
}
