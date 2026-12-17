import type { Metadata } from 'next';
import HomePage from '@/app/(website)/home/page';

export const revalidate = 3600;

export const metadata: Metadata = {
  other: {
    'business-profile-verification': 'GWg_EoQPmsIoQLvXs7bLInsK2dECGtFawerLXdpo7yA',
  },
};

export default function Home() {
  return <HomePage />;
}
