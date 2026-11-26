import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function PortfolioPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect('/sign-in');
  }
  return (
    <div>
      <div></div>내 자산
    </div>
  );
}
