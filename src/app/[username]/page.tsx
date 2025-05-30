// src/app/card/[username]/page.tsx
import { Metadata } from 'next';
import Template1 from '../components/templates/portfolio/template1/Template1';

type Props = {
  params: {
    username: string;
  };
};

// Enable dynamic rendering
export const dynamic = 'force-dynamic';

// Optional: Dynamic metadata
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params
  return {
    title: `${username}'s Portfolio`,
    description: `Welcome to ${username}'s portfolio`,
  };
}

async function fetchUserData(username: string) {

  const backendUrl = process.env.BACKEND_URL || 'http://localhost:3000/api/';

  const res = await fetch(`https://myprofilehub.vercel.app/api/user?username=${username}`, {
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error('Failed to fetch user data');
  }

  return res.json();
}

export default async function CardPage({ params }: Props) {
  // const { username } = await params;
  const { username } = await params
  const userData = await fetchUserData(`${username}`);
  console.log('User Data:', userData);
  return (
    <div className="min-h-screen flex items-center justify-center">
      <h2 className="text-2xl font-semibold">
        {/* This is {username}&apos;s portfolio, Hey there */}
        <Template1 data={userData} />
      </h2>
    </div>
  );
}
