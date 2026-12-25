import type { Metadata } from 'next';
import HomePage from '~/components/pages/home-page';

export const metadata: Metadata = {
  title: { absolute: 'Noteslify — Calm notes workspace' },
};

export default function Home() {
  return <HomePage />;
}
