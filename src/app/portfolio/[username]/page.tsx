import { Metadata } from 'next';

type Props = {
  params: {
    username: string;
  };
};

// Optional: Set dynamic metadata for SEO
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: `${params.username}'s Portfolio`,
    description: `Welcome to ${params.username}'s portfolio`,
  };
}

export default function UserPage({ params }: Props) {
  const { username } = params;

  return (
    <div className="min-h-screen flex items-center justify-center text-3xl font-bold">
      Hello, {username.charAt(0).toUpperCase() + username.slice(1)}! This is Your Portfolio
    </div>
    // <div className="bg-black text-white">
    //   <div className="flex justify-center">
    //     <div className="" style={{ maxWidth: '70rem' }}>
    //       <Header />
    //       <Hero />
    //       <About />
    //       <Resume />  
    //       <Services />
    //       <Skills />
    //       <Projects />
    //     </div>
    //   </div>
    //     <Highlights />
    //   <div className="flex justify-center">
    //     <div className="" style={{ maxWidth: '70rem' }}>
    //       <Contact />
    //       <Footer />
    //     </div>
    //   </div>
    // </div>
  );
}