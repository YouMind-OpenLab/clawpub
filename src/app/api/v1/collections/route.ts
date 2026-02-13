import { getAllCollections } from '@/lib/db';

export async function GET() {
  const collections = await getAllCollections();
  return Response.json({ collections });
}
