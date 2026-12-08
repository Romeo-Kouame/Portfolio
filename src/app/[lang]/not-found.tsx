import { NotFoundView } from '@/components/page/NotFoundView';
import { getContent } from '@/lib/content';
import { shortName } from '@/lib/format';

export default async function NotFound() {
  const { featured } = await getContent();
  // A few real projects to go to instead of a dead end.
  const suggestions = featured.slice(0, 3).map((project) => ({ slug: project.slug, name: shortName(project) }));
  return <NotFoundView suggestions={suggestions} />;
}
