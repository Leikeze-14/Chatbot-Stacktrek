import { useState } from 'react';
import { Check, Copy, ExternalLink, Phone } from 'lucide-react';
import { CRISIS_HELPLINES } from '../data/helplines';
import type { DetectedLanguage } from '../types/kaway';

interface CrisisSupportCardProps {
  language?: DetectedLanguage;
  compact?: boolean;
}

export function CrisisSupportCard({
  language = 'english',
  compact = false,
}: CrisisSupportCardProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(key);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // Clipboard fallback not critical when tel: link is available
    }
  };

  const heading =
    language === 'tagalog'
      ? 'May totoong taong handang makinig sa iyo ngayon'
      : language === 'taglish'
        ? 'May totoong taong handang tumulong at makinig right now'
        : 'Immediate 24/7 human support is here for you';

  const subtitle =
    language === 'tagalog'
      ? 'Libre at kumpidensyal ang mga linyang ito. Pakiusap, makipag-ugnayan sa kanila, sa isang pinagkakatiwalaang kaibigan o kapamilya, o sa pinakamalapit na ospital.'
      : language === 'taglish'
        ? 'Free and confidential ang mga hotlines na ito. Please consider calling one of them, reaching out to a trusted friend or family member, or contacting local emergency services.'
        : 'These free, confidential services connect you with trained people right now. Please also consider reaching out to a trusted friend, family member, or local emergency services.';

  return (
    <section
      aria-label="Immediate 24/7 Crisis Support Helplines"
      className="rounded-xl border border-[#C9B3A2] bg-[#F6EFE9] p-5 sm:p-6 text-stone-900"
    >
      <div className="mb-4">
        <p className="text-xs font-medium tracking-wide text-[#7C3A24]">
          Immediate Support · Available 24/7
        </p>
        <h3 className="font-display mt-1 text-lg sm:text-xl font-medium text-stone-950 text-balance">
          {heading}
        </h3>
        {!compact && (
          <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
            {subtitle}
          </p>
        )}
      </div>

      <div className="divide-y divide-[#E4D5C8] border-t border-[#E4D5C8]">
        {CRISIS_HELPLINES.map((line) => (
          <div key={line.id} className="py-3.5 first:pt-3 last:pb-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-sm font-semibold text-stone-950">
                {line.name}
              </div>
              <div className="text-xs text-stone-600">
                {line.region} · {line.availability}
              </div>
            </div>

            {!compact && (
              <p className="mt-0.5 text-xs text-stone-600">{line.description}</p>
            )}

            <div className="mt-2.5 flex flex-wrap gap-2">
              {line.channels.map((channel) => {
                const isExternal = channel.href.startsWith('http');
                const copyKey = `${line.id}-${channel.value}`;
                const isCopied = copiedId === copyKey;

                return (
                  <div
                    key={copyKey}
                    className="inline-flex items-center rounded-lg border border-[#D8C5B6] bg-[#FBF9F5]"
                  >
                    <a
                      href={channel.href}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="inline-flex min-h-[40px] items-center gap-2 px-3 py-1.5 text-xs font-medium text-stone-900 transition-colors hover:bg-[#EFE7E0] rounded-l-lg"
                    >
                      {isExternal ? (
                        <ExternalLink className="h-3.5 w-3.5 text-[#7C3A24]" aria-hidden="true" />
                      ) : (
                        <Phone className="h-3.5 w-3.5 text-[#7C3A24]" aria-hidden="true" />
                      )}
                      <span className="tabular-nums">{channel.value}</span>
                      <span className="text-stone-500 font-normal hidden sm:inline">
                        ({channel.label})
                      </span>
                    </a>
                    {channel.copyValue && (
                      <button
                        type="button"
                        onClick={() => handleCopy(copyKey, channel.copyValue!)}
                        aria-label={`Copy ${channel.value}`}
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center border-l border-[#E4D5C8] px-2 text-stone-600 transition-colors hover:bg-[#EFE7E0] hover:text-stone-950 rounded-r-lg cursor-pointer"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-[#3B5249]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
