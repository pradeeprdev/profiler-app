import { Metadata } from 'next';

type Props = {
    params: {
      username: string;
    };
  };

  export async function generateMetadata({ params }: Props): Promise<Metadata> {
    return {
      title: `${params.username}'s Portfolio`,
      description: `Welcome to ${params.username}&#39;s portfolio`,
    };
  }
  
  export default function ResumePage({ params }: Props) {
    return (
      <section className="p-6">
        <h2 className="text-xl">Resume of {params.username}</h2>
        {/* Render resume info */}
      </section>
    );
  }
  