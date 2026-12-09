import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, Leaf, Phone } from 'lucide-react';
import { CONVERSATION_STARTERS } from '../data/helplines';
import type { AppView, ChatMessage, DetectedLanguage } from '../types/kaway';
import { BreathingSpace } from './BreathingSpace';
import { CrisisSupportCard } from './CrisisSupportCard';

interface ListeningSpaceProps {
  messages: ChatMessage[];
  isSending: boolean;
  errorMessage: string | null;
  onSendMessage: (text: string) => void;
  onRetryLast: () => void;
  onNewSession: () => void;
  onSelectView: (view: AppView) => void;
}

const SANCTUARY_IMAGE_PATH =
  '/src/assets/images/kaway_sanctuary_leaves_1795658597694.jpg';

function formatLanguageLabel(lang?: DetectedLanguage): string | null {
  if (lang === 'tagalog') return 'Tagalog';
  if (lang === 'taglish') return 'Taglish';
  if (lang === 'english') return 'English';
  return null;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function ListeningSpace({
  messages,
  isSending,
  errorMessage,
  onSendMessage,
  onRetryLast,
  onNewSession,
  onSelectView,
}: ListeningSpaceProps) {
  const [draft, setDraft] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isSending]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [draft]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isSending) return;
    setDraft('');
    onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left/Center Listening Canvas */}
        <section
          aria-label="Listening conversation"
          className="lg:col-span-8 flex flex-col min-h-[calc(100vh-11rem)] justify-between"
        >
          <div className="mx-auto w-full max-w-2xl flex-1">
            {messages.length === 0 ? (
              <div className="py-2 sm:py-4">
                <div className="overflow-hidden rounded-2xl border border-stone-200 bg-[#F3F0EA]">
                  <div className="grid sm:grid-cols-12 items-stretch">
                    <div className="sm:col-span-5 min-h-[180px] bg-[#ECE8DF]">
                      {!imgFailed ? (
                        <img
                          src={SANCTUARY_IMAGE_PATH}
                          alt="Soft watercolor bamboo leaves catching warm late-afternoon light"
                          referrerPolicy="no-referrer"
                          onError={() => setImgFailed(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EAE6DC] to-[#DDE3DC] p-6 text-center">
                          <Leaf className="h-8 w-8 text-[#3B5249]" aria-hidden="true" />
                          <span className="mt-2 font-display text-sm text-stone-700">
                            Sandig Sanctuary
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-center">
                      <p className="text-xs font-medium text-stone-500">
                        English · Tagalog · Taglish
                      </p>
                      <h1 className="font-display mt-2 text-2xl sm:text-3xl font-medium leading-tight text-stone-950 text-balance">
                        You don&apos;t have to carry today alone.
                      </h1>
                      <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-stone-600">
                        Take your time. Share whatever is feeling heavy—in English,
                        Tagalog, or Taglish—and Sandig will listen without judgment or
                        rushed advice.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <p className="text-xs font-medium text-stone-500">
                    If finding words feels tiring, you can start with one of these:
                  </p>
                  <div className="mt-3 grid gap-2.5">
                    {CONVERSATION_STARTERS.map((starter) => (
                      <button
                        key={starter.id}
                        type="button"
                        disabled={isSending}
                        onClick={() => onSendMessage(starter.prompt)}
                        className="group flex min-h-[48px] w-full items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white px-4 py-3 text-left transition-colors duration-150 hover:border-[#3B5249]/40 hover:bg-[#F5F2EC] cursor-pointer"
                      >
                        <div>
                          <span className="block text-xs font-medium text-stone-500">
                            {starter.languageLabel}
                          </span>
                          <span className="mt-0.5 block text-sm text-stone-800">
                            {starter.prompt}
                          </span>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-stone-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#3B5249]"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-7 pb-6">
                {messages.map((msg) => {
                  const timeLabel = formatTime(msg.createdAt);
                  const langLabel = formatLanguageLabel(msg.detectedLanguage);

                  if (msg.role === 'user') {
                    return (
                      <div key={msg.id} className="flex flex-col items-end">
                        <div className="max-w-[88%] sm:max-w-[78%] rounded-2xl bg-[#EFECE5] px-5 py-3.5 text-[15px] leading-relaxed text-stone-900 whitespace-pre-wrap">
                          {msg.content}
                        </div>
                        {timeLabel && (
                          <span className="mt-1.5 px-1 text-xs text-stone-400 tabular-nums">
                            You · {timeLabel}
                          </span>
                        )}
                      </div>
                    );
                  }

                  const paragraphs = msg.content
                    .split(/\n{2,}/)
                    .map((p) => p.trim())
                    .filter(Boolean);

                  return (
                    <article key={msg.id} className="space-y-4">
                      <div>
                        <div className="mb-2 flex items-center gap-2 text-xs text-stone-500">
                          <span className="font-medium text-stone-700">Sandig</span>
                          {timeLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{timeLabel}</span>
                            </>
                          )}
                          {langLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{langLabel}</span>
                            </>
                          )}
                        </div>
                        <div className="space-y-3.5 text-[15px] sm:text-base leading-[1.75] text-stone-800">
                          {paragraphs.map((para, idx) => (
                            <p key={idx} className="whitespace-pre-line">
                              {para}
                            </p>
                          ))}
                        </div>
                      </div>

                      {msg.crisisDetected && (
                        <CrisisSupportCard language={msg.detectedLanguage} />
                      )}
                    </article>
                  );
                })}

                {isSending && (
                  <div className="py-2 text-sm text-stone-500">
                    Sandig is listening…
                  </div>
                )}

                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#C9B3A2] bg-[#F6EFE9] p-4 text-sm text-stone-800 flex flex-wrap items-center justify-between gap-3"
                  >
                    <span>{errorMessage}</span>
                    <button
                      type="button"
                      onClick={onRetryLast}
                      className="min-h-[40px] rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-900 hover:bg-stone-100 cursor-pointer"
                    >
                      Try again
                    </button>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="mx-auto w-full max-w-2xl pt-4">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-stone-300 bg-white p-3 transition-colors focus-within:border-[#3B5249]"
            >
              <label htmlFor="kaway-composer" className="sr-only">
                Share what is on your mind in English, Tagalog, or Taglish
              </label>
              <textarea
                id="kaway-composer"
                ref={textareaRef}
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Write whatever feels heavy right now — in English, Tagalog, or Taglish…"
                disabled={isSending}
                className="w-full resize-none bg-transparent px-1.5 py-1 text-[15px] leading-relaxed text-stone-900 placeholder:text-stone-400 focus:outline-none disabled:opacity-60"
              />
              <div className="mt-2 flex items-center justify-between gap-3 border-t border-stone-100 pt-2">
                <span className="text-xs text-stone-500">
                  Press Enter to send · Shift+Enter for a new line
                </span>
                <button
                  type="submit"
                  disabled={isSending || !draft.trim()}
                  aria-label="Send message to Sandig"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-lg bg-[#3B5249] px-4 py-2 text-sm font-medium text-[#FBF9F5] transition-colors duration-150 hover:bg-[#2E413A] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  <span>Send</span>
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-stone-500">
              <span>
                Saved only in your browser · AI companion, not clinical care
              </span>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={onNewSession}
                  className="font-medium text-stone-600 underline decoration-stone-300 underline-offset-4 hover:text-stone-900 cursor-pointer"
                >
                  Clear conversation
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right Companion Margin Rail */}
        <aside
          aria-label="Grounding and crisis support resources"
          className="lg:col-span-4 space-y-5"
        >
          <BreathingSpace compact />

          <div className="rounded-xl border border-stone-200 bg-[#FBF9F5] p-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-medium text-stone-900">
                24/7 Human Support
              </h2>
              <span className="text-xs text-stone-500">Free &amp; Confidential</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              If things ever feel overwhelming or unsafe, trained people are available
              right now:
            </p>

            <dl className="mt-3.5 divide-y divide-stone-200 border-t border-stone-200 text-xs">
              <div className="py-2.5 flex items-baseline justify-between gap-3">
                <dt className="text-stone-700 font-medium">PH · NCMH Crisis</dt>
                <dd className="tabular-nums">
                  <a
                    href="tel:1553"
                    className="inline-flex items-center gap-1 font-semibold text-[#3B5249] hover:underline"
                  >
                    <Phone className="h-3 w-3" aria-hidden="true" />
                    1553
                  </a>
                </dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-3">
                <dt className="text-stone-700 font-medium">PH · In Touch</dt>
                <dd className="tabular-nums">
                  <a
                    href="tel:+639178001123"
                    className="font-semibold text-[#3B5249] hover:underline"
                  >
                    0917-800-1123
                  </a>
                </dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-3">
                <dt className="text-stone-700 font-medium">PH · Tawag Paglaum</dt>
                <dd className="tabular-nums">
                  <a
                    href="tel:+639664679626"
                    className="font-semibold text-[#3B5249] hover:underline"
                  >
                    0966-467-9626
                  </a>
                </dd>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-3">
                <dt className="text-stone-700 font-medium">US &amp; Canada</dt>
                <dd className="tabular-nums">
                  <a
                    href="tel:988"
                    className="font-semibold text-[#3B5249] hover:underline"
                  >
                    988
                  </a>
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => onSelectView('support')}
              className="mt-3 w-full min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-100 cursor-pointer"
            >
              See all hotlines &amp; international links
            </button>
          </div>

          <div className="rounded-xl border border-stone-200 bg-[#F4F1EA]/70 p-5 text-xs leading-relaxed text-stone-600">
            <p className="font-medium text-stone-800">Gentle reminder</p>
            <p className="mt-1">
              Sandig is an AI listening companion—not a therapist, doctor, or substitute
              for real-world relationships. Whenever you feel ready, sharing with a
              trusted friend, family member, or counselor can bring real human care.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
