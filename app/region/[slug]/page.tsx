import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { REGIONS, findRegionBySlug } from '@/lib/carte-grise';
import { CarteGriseCalculator } from '@/components/CarteGriseCalculator';
import { PriceExamplesTable } from '@/components/PriceExamplesTable';
import { AdSlot } from '@/components/AdSlot';
import { absoluteUrl } from '@/lib/site';
import { buildPageMetadata, formatEuro, regionDescription, regionTitle } from '@/lib/seo';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return REGIONS.map((r) => ({
    slug: r.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const region = findRegionBySlug(slug);
  if (!region) return {};

  return buildPageMetadata(regionTitle(region), regionDescription(region), `/region/${region.slug}`);
}

export default async function RegionPage({ params }: Props) {
  const { slug } = await params;
  const region = findRegionBySlug(slug);
  if (!region) notFound();

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: region.name, item: absoluteUrl(`/region/${region.slug}`) },
    ],
  };

  return (
    <div className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {/* Fil d'Ariane */}
      <nav aria-label="Fil d'Ariane" className="text-xs text-secondary flex items-center gap-2">
        <Link href="/" className="hover:text-fg hover:underline">
          Accueil
        </Link>
        <span>/</span>
        <span className="text-fg font-medium">{region.name}</span>
      </nav>

      {/* En-tête de la région */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tag tag-accent font-bold text-xs">
            {formatEuro(region.chevalFiscal)} / CV
          </span>
          <span className="tag text-xs">
            {region.departements.length} départements
          </span>
        </div>

        <h1 className="text-3xl font-black text-fg tracking-tight">
          Prix de la Carte Grise en {region.name} (2026)
        </h1>

        <p className="text-sm text-secondary leading-relaxed">
          Le Conseil régional de {region.name} a fixé le montant du cheval fiscal unitaire à{' '}
          <strong className="text-fg">{formatEuro(region.chevalFiscal)}</strong>.
          Ce tarif s'applique pour toutes les démarches d'immatriculation des résidents des départements :{' '}
          {region.departements.map((d) => `${d.name} (${d.code})`).join(', ')}.
        </p>
        <p className="text-xs text-muted">
          Dernière mise à jour réglementaire : décembre 2026.
        </p>

        {/* Liste des départements (liens directs vers les fiches départementales) */}
        <div className="pt-2 flex flex-wrap gap-1.5">
          {region.departements.map((d) => (
            <Link
              key={d.code}
              href={`/departement/${d.code}`}
              className="px-2.5 py-1 rounded bg-surface border border-line hover:border-accent text-xs text-secondary hover:text-fg font-medium transition-colors"
            >
              {d.code} - {d.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Simulateur pré-sélectionné */}
      <section>
        <CarteGriseCalculator initialRegionSlug={region.slug} />
      </section>

      <AdSlot className="my-8" />

      <PriceExamplesTable
        region={region}
        heading={`Exemples de prix de carte grise en ${region.name}`}
      />

      {/* Liens vers d'autres régions */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-fg uppercase tracking-wider">
          Autres régions de France
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {REGIONS.filter((r) => r.slug !== region.slug).map((r) => (
            <Link
              key={r.slug}
              href={`/region/${r.slug}`}
              className="p-2.5 rounded-lg border border-line bg-surface hover:border-accent text-xs font-medium text-secondary hover:text-fg transition-all text-center"
            >
              <span className="block truncate">{r.name}</span>
              <span className="text-[11px] text-muted">{formatEuro(r.chevalFiscal)}/CV</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
