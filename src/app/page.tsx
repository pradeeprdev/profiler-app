import UserForm from './components/UserForm';

export default function Page() {
  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center">
      Home Page
      {/* <PortFolio params={{ username: 'Prabhat' }}/> */}
      <UserForm />
      
    </main>
  );
}