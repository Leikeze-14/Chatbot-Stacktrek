import type { AppView } from '../types/kaway';

interface AboutViewProps {
  onSelectView: (view: AppView) => void;
}

export function AboutView({ onSelectView }: AboutViewProps) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-12">
      <div className="border-b border-stone-200 pb-6">
        <p className="text-xs font-medium tracking-wide text-stone-500">
          About Sandig · Companion Scope &amp; Care
        </p>
        <h1 className="font-display mt-2 text-3xl sm:text-4xl font-medium text-stone-950 text-balance">
          A gentle space to feel heard, without pressure
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-stone-600">
          Named after the Tagalog word for leaning on someone for quiet support
          (sandigan), Sandig is built to sit gently with you through sadness, burnout,
          and heavy days.
        </p>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <section className="rounded-xl border border-stone-200 bg-[#F4F1EA] p-6">
          <h2 className="font-display text-xl font-medium text-stone-950">
            How Sandig listens
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-stone-700">
            <li>
              <strong className="font-semibold text-stone-900">Matches your voice:</strong>{' '}
              Write naturally in English, Tagalog, or everyday Taglish—Sandig adapts to
              your language and pace in every turn.
            </li>
            <li>
              <strong className="font-semibold text-stone-900">Short, breathable replies:</strong>{' '}
              Responses stay within two to three brief paragraphs so reading never adds
              to mental fatigue.
            </li>
            <li>
              <strong className="font-semibold text-stone-900">No forced positivity:</strong>{' '}
              Your feelings are acknowledged first without clichés or pressure to look
              on the bright side.
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-stone-200 bg-[#FBF9F5] p-6">
          <h2 className="font-display text-xl font-medium text-stone-950">
            Clear boundaries &amp; privacy
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-stone-700">
            <li>
              <strong className="font-semibold text-stone-900">Not clinical care:</strong>{' '}
              Sandig is an AI listening companion—not a licensed therapist, counselor,
              or medical doctor. It does not diagnose conditions or prescribe treatment.
            </li>
            <li>
              <strong className="font-semibold text-stone-900">Human connection matters:</strong>{' '}
              When things feel heavy, reaching out to a trusted friend, family member,
              or licensed professional offers care an AI cannot replace.
            </li>
            <li>
              <strong className="font-semibold text-stone-900">Browser-local history:</strong>{' '}
              Your conversation stays in your browser&apos;s local storage and can be
              cleared in one click using New Session.
            </li>
          </ul>
        </section>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onSelectView('listen')}
          className="min-h-[44px] rounded-lg bg-[#3B5249] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#2E413A] cursor-pointer"
        >
          Open Listening Space
        </button>
        <button
          type="button"
          onClick={() => onSelectView('support')}
          className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-900 transition-colors hover:bg-stone-100 cursor-pointer"
        >
          View 24/7 Support Lines
        </button>
      </div>
    </main>
  );
}
