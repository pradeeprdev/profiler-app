import { Metadata } from 'next';

type Props = {
  params: {
    username: string;
  };
};

// Optional: if you want dynamic rendering
export const dynamic = 'force-dynamic';

// ✅ Dynamic metadata generation
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = params;

  return {
    title: `${username}'s Card`,
    description: `Welcome to ${username}'s card`,
  };
}

// ✅ This does NOT need to be async unless you fetch data
export default async function CardPage({ params }: Props) {
  const { username } = await params;

  return (
    <div className="min-h-screen flex items-center justify-center">
      <h2 className="text-2xl font-semibold">
        This is {username}&apos;s card
      </h2>
    </div>
  );
}
