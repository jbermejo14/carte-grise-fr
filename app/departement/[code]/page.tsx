import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DEPARTEMENTS, findDepartementByCode } from '@/lib/carte-grise';
import { getDepartementLocative } from '@/lib/departement-articles';
import { CarteGriseCalculator } from '@/components/CarteGriseCalculator';
import { PriceExamplesTable } from '@/components/PriceExamplesTable';
import { AdSlot } from '@/components/AdSlot';
import { absoluteUrl } from '@/lib/site';
import { buildPageMetadata, departementDescription, departementTitle, formatEuro } from '@/lib/seo';

interface Props {
  params: Promise<{ code: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return DEPARTEMENTS.map((d) => ({ code: d.code }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const dept = findDepartementByCode(code);
  if (!dept) return {};

  return buildPageMetadata(departementTitle(dept), departementDescription(dept), `/departement/${dept.code}`);
}

export default async function DepartementPage({ params }: Props) {
  const { code } = await params;
  const dept = findDepartementByCode(code);
  if (!dept) notFound();

  const { region } = dept;
  const where = getDepartementLocative(dept.code);
  const siblings = region.departements.filter((d) => d.code !== dept.code);

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: region.name, item: absoluteUrl(`/region/${region.slug}`) },
      {
        '@type': 'ListItem',
        position: 3,
        name: `${dept.name} (${dept.code})`,
        item: absoluteUrl(`/departement/${dept.code}`),
      },
    ],
  };

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <nav aria-label="Fil d'Ariane" className="text-xs text-secondary flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-fg hover:underline">
          Accueil
        </Link>
        <span>/</span>
        <Link href={`/region/${region.slug}`} className="hover:text-fg hover:underline">
          {region.name}
        </Link>
        <span>/</span>
        <span className="text-fg font-medium">
          {dept.name} ({dept.code})
        </span>
      </nav>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tag tag-accent font-bold text-xs">
            {formatEuro(region.chevalFiscal)} / CV
          </span>
          <span className="tag text-xs">
            Département {dept.code} · {region.name}
          </span>
        </div>

        <h1 className="text-3xl font-black text-fg tracking-tight">
          Prix de la Carte Grise {where} ({dept.code}) en 2026
        </h1>

        <p className="text-sm text-secondary leading-relaxed">
          Dans le département <strong>{dept.name} ({dept.code})</strong>, rattaché à la région{' '}
          <Link href={`/region/${region.slug}`} className="text-accent font-semibold underline">
            {region.name}
          </Link>
          , le tarif unitaire du cheval fiscal (taxe Y.1) est fixé à{' '}
          <strong className="text-fg">{formatEuro(region.chevalFiscal)}</strong>. Les véhicules de plus de 10 ans
          bénéficient de la réduction de 50 %, et les voitures 100 % électriques ne payent que 13,76 € (taxes fixes
          Y.4 et Y.5).
        </p>
      </section>

      <section>
        <CarteGriseCalculator initialRegionSlug={region.slug} />
      </section>

      <AdSlot className="my-8" />

      <PriceExamplesTable
        region={region}
        heading={`Barème carte grise ${where} (${dept.code})`}
      />

      <section className="card space-y-3">
        <h2 className="text-lg font-bold text-fg">Autres démarches utiles pour votre véhicule</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <a
            href="/fr/malus-ecologique"
            className="p-3 rounded-lg border border-line bg-surface hover:border-accent transition-all block"
          >
            <strong className="block text-fg">Malus écologique &amp; poids 2026 →</strong>
            <span className="text-secondary mt-1 block">
              Estimer la taxe CO₂ WLTP (Y.3) pour un véhicule neuf ou importé.
            </span>
          </a>
          <a
            href="/fr/plaque-immatriculation"
            className="p-3 rounded-lg border border-line bg-surface hover:border-accent transition-all block"
          >
            <strong className="block text-fg">Année &amp; Crit&apos;Air par plaque →</strong>
            <span className="text-secondary mt-1 block">
              Vérifier si la voiture a plus de 10 ans (-50 % sur Y.1) et sa vignette ZFE.
            </span>
          </a>
          <a
            href="/fr/zfe"
            className="p-3 rounded-lg border border-line bg-surface hover:border-accent transition-all block"
          >
            <strong className="block text-fg">Zones ZFE &amp; Crit&apos;Air →</strong>
            <span className="text-secondary mt-1 block">
              Vérifier les restrictions de circulation dans les métropoles françaises.
            </span>
          </a>
        </div>
      </section>

      {siblings.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-fg uppercase tracking-wider">
            Autres départements en {region.name}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {siblings.map((d) => (
              <Link
                key={d.code}
                href={`/departement/${d.code}`}
                className="p-2.5 rounded-lg border border-line bg-surface hover:border-accent text-xs font-medium text-secondary hover:text-fg transition-all text-center"
              >
                <span className="block truncate font-bold text-fg">
                  {d.code} - {d.name}
                </span>
                <span className="text-[11px] text-muted">{formatEuro(region.chevalFiscal)}/CV</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
