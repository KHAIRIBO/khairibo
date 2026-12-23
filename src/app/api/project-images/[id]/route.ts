import { getPicture } from '@/lib/projects';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const picture = await getPicture((await params).id);
  if (!picture) return new Response('Not found', { status: 404 });

  // A changed picture gets a new address, so this one can be kept forever.
  return new Response(new Uint8Array(picture.data), {
    headers: {
      'Content-Type': picture.type,
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    },
  });
}
