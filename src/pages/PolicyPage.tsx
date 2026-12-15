import { ExternalLink } from 'lucide-react';
import { policyPages, type PolicyPageConfig } from '../content/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

interface PolicyPageProps {
  policyId: PolicyPageConfig['id'];
}

export function PolicyPage({ policyId }: PolicyPageProps) {
  const policy = policyPages[policyId];

  useDocumentMeta({
    title: policy.seoTitle,
    description: policy.seoDescription,
  });

  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h1
            tabIndex={-1}
            className="font-serif text-[clamp(2.25rem,4.5vw,3.5rem)] font-medium leading-[1.12] tracking-[-0.02em] text-ink"
          >
            {policy.heading}
          </h1>

          <div className="mt-8 rounded-[16px] border border-dashed border-ink/20 bg-pearl p-6 sm:p-8">
            <p className="max-w-[62ch] text-[17px] leading-[1.6] text-ink md:text-[18px]">
              The clinic&apos;s approved {policy.policyName} goes here (demo
              placeholder).
            </p>

            <div className="mt-6">
              <a
                href={policy.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 text-[16px] font-semibold text-tide underline decoration-tide/45 underline-offset-4 transition-opacity duration-150 hover:opacity-75"
              >
                <span>{policy.externalLinkLabel}</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
