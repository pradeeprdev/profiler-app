import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  portfolioDtoToRenderModel,
  PortfolioRenderer,
} from '../../../components/portfolio-templates/PortfolioRenderer';
import { PortfolioDto } from '../../../shared/types';

export const dynamic = 'force-dynamic';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

async function fetchPublicPortfolio(slug: string): Promise<PortfolioDto | null> {
  try {
    const res = await fetch(
      `${API_BASE}/portfolios/public/${encodeURIComponent(slug)}`,
      { cache: 'no-store' },
    );
    if (!res.ok) return null;
    return (await res.json()) as PortfolioDto;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const portfolio = await fetchPublicPortfolio(username);

  if (!portfolio) {
    return {
      title: 'Portfolio Not Found — Profiler',
    };
  }

  const title =
    portfolio.seoTitle || `${portfolio.fullName} — ${portfolio.professionalTitle}`;
  const description =
    portfolio.seoDescription ||
    portfolio.shortIntro ||
    `Portfolio of ${portfolio.fullName}`;
  const ogImage = portfolio.ogImageUrl || portfolio.profilePhotoUrl;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function PublicPortfolioPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const portfolio = await fetchPublicPortfolio(username);

  if (!portfolio) {
    notFound();
  }

  const model = portfolioDtoToRenderModel(portfolio);
  return <PortfolioRenderer model={model} />;
}
