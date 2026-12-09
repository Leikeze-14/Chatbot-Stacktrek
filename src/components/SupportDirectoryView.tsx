import { CrisisSupportCard } from './CrisisSupportCard';

interface SupportDirectoryViewProps {
  onReturnToListen: () => void;
}

export function SupportDirectoryView({
  onReturnToListen,
}: SupportDirectoryViewProps) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-12">
      <div className="border-b border-stone-200 pb-6">
        <p className="text-xs font-medium tracking-wide text-stone-500">
          Human Support Directory · Free &amp; Confidential
        </p>
        <h1 className="font-display mt-2 text-3xl sm:text-4xl font-medium text-stone-950 text-balance">
          Real people who are ready to listen
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-stone-600">
          An AI companion can hold space for late-night thoughts, but real human care
          matters deeply. If you are in crisis, feeling unsafe, or simply ready to speak
          with a trained person or counselor, please reach out to any of the lines below.
        </p>
      </div>

      <div className="mt-8 space-y-8">
        <CrisisSupportCard language="english" />

        <section className="rounded-xl border border-stone-200 bg-[#F4F1EA] p-6">
          <h2 className="font-display text-xl font-medium text-stone-950">
            Reaching out to someone you trust
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-700">
            If calling a hotline feels overwhelming, even sending a short message to a
            trusted friend, sibling, coworker, or mentor can lighten the isolation. You
            do not have to explain everything at once—something simple is enough:
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-stone-200 bg-[#FBF9F5] p-4 text-sm text-stone-800">
              “Hey, things feel really heavy today. Do you have a few minutes to sit or talk with me?”
            </div>
            <div className="rounded-lg border border-stone-200 bg-[#FBF9F5] p-4 text-sm text-stone-800">
              “Medyo mabigat yung araw ko ngayon. Pwede bang makausap ka saglit, kahit walang advice—makinig lang?”
            </div>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={onReturnToListen}
              className="min-h-[44px] rounded-lg bg-[#3B5249] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#2E413A] cursor-pointer"
            >
              Back to Listening Space
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
