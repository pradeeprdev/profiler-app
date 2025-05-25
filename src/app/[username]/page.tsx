// src/app/card/[username]/page.tsx
import { Metadata } from 'next';
import PortFolioPage from '../components/Portfolio';

type Props = {
  params: {
    username: string;
  };
};

// Enable dynamic rendering
export const dynamic = 'force-dynamic';

// Optional: Dynamic metadata
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: `${params.username}'s Portfolio`,
    description: `Welcome to ${params.username}'s portfolio`,
  };
}

export default function CardPage({ params }: Props) {
  const { username } = params;

  return (
    <div className="min-h-screen flex items-center justify-center">
      <h2 className="text-2xl font-semibold">
        {/* This is {username}&apos;s portfolio */}
        <PortFolioPage />
      </h2>
    </div>
  );
}
