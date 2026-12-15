import { ArrowUpRight } from 'lucide-react';
import { TapAnchor } from '../components/MotionPrimitives';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

interface PolicyPageProps {
  policyName: string;
  metaTitle: string;
  metaDescription: string;
  officialUrl: string;
}

export function PolicyPage({
  policyName,
  metaTitle,
  metaDescription,
  officialUrl,
}: PolicyPageProps) {
  useDocumentMeta(metaTitle, metaDescription);

  return (
    <section className="bg-stone py-16 md:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h1 tabIndex={-1} className="font-serif font-normal text-forest">
          {policyName}
        </h1>

        <div className="mt-8 rounded-[2px] border border-linen bg-white p-6 sm:p-10">
          <p className="prose-measure text-[17px] leading-[1.7] text-charcoal">
            The clinic&apos;s approved {policyName} goes here (demo
            placeholder).
          </p>

          <div className="mt-6 border-t border-linen pt-6">
            <TapAnchor
              href={officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              View current {policyName}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </TapAnchor>
            <p className="mt-2 text-[13px] text-charcoal/75">
              Opens skinserenityandwellness.com in a new tab.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
