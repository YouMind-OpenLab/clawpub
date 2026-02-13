/**
 * /collections — Browse curated collections
 */

import { getAllCollections } from '@/lib/db';
import { CollectionCard } from '@/components/collections/collection-card';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Collections — ClawPub',
  description: 'Curated collections of AI agents.',
};

export default async function CollectionsPage() {
  const collections = await getAllCollections();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold text-text-primary mb-2">
        📦 Collections
      </h1>
      <p className="text-text-muted mb-8">Curated sets of agents for every use case</p>

      {collections.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-4">📦</div>
          <p className="text-text-muted">No collections yet. Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {collections.map(c => (
            <CollectionCard key={c.id} collection={c} />
          ))}
        </div>
      )}
    </div>
  );
}
