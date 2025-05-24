import { Metadata } from 'next';

type Props = {
  params: {
    username: string;
  };
};

// Optional: Set dynamic metadata for SEO
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: `${params.username}'s Card`,
    description: `Welcome to ${params.username}'s card`,
  };
}


export default function CardPage({ params }: Props) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <h2 className="text-2xl font-semibold">This is {params.username}&#39;s card</h2>
    </div>
  );
}
