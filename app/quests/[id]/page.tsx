import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';
import { QuestCatalogContent } from '@/components/QuestCatalogContent';

export default async function QuestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader variant="default" />
      <div className="flex-1">
        <QuestCatalogContent initialExpandedId={id} />
      </div>
      <AppFooter />
    </div>
  );
}
