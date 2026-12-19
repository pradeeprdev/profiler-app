import { Card } from '../../../shared/ui';

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Card>
          <h1 className="text-2xl font-bold text-slate-900">@{username}</h1>
          <p className="mt-2 text-sm text-slate-600">
            Public professional profile view. Visibility and contact details respect the user&apos;s privacy settings via{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
              GET /api/v1/profiles/u/{username}
            </code>
            .
          </p>
        </Card>
      </div>
    </div>
  );
}
