import React from 'react';
import { regionExamplePrices, type RegionInfo } from '@/lib/carte-grise';
import { formatEuro } from '@/lib/seo';

interface PriceExamplesTableProps {
  region: RegionInfo;
  heading: string;
}

/** Tableau récapitulatif des coûts Y.6 selon la puissance fiscale pour une région. */
export function PriceExamplesTable({ region, heading }: PriceExamplesTableProps) {
  const examples = regionExamplePrices(region);

  return (
    <section className="card space-y-4">
      <div>
        <h2 className="text-lg font-bold text-fg">{heading}</h2>
        <p className="text-xs text-secondary mt-0.5">
          Estimation du coût total (taxes fiscales Y.1 à Y.6) pour les puissances courantes.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-line bg-surface text-secondary font-semibold">
              <th className="py-2.5 px-3">Puissance fiscale</th>
              <th className="py-2.5 px-3 text-right">Taxe Y.1 (-10 ans)</th>
              <th className="py-2.5 px-3 text-right">Total à payer (-10 ans)</th>
              <th className="py-2.5 px-3 text-right text-positive">Total à payer (+10 ans, -50%)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {examples.map((item) => (
              <tr key={item.cv} className="hover:bg-elevated transition-colors">
                <td className="py-2.5 px-3 font-bold text-fg">{item.cv} CV</td>
                <td className="py-2.5 px-3 text-right font-mono text-secondary">
                  {formatEuro(item.cv * region.chevalFiscal)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-fg">
                  {formatEuro(item.under10Total)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-positive">
                  {formatEuro(item.over10Total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
