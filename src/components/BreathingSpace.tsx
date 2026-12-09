import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

interface BreathingSpaceProps {
  compact?: boolean;
  onReturnToListen?: () => void;
}

type Phase = 'inhale' | 'hold' | 'exhale';

const PHASE_DURATIONS: Record<Phase, number> = {
  inhale: 4,
  hold: 4,
  exhale: 6,
};

const PHASE_COPY: Record<Phase, { title: string; cue: string }> = {
  inhale: {
    title: 'Breathe in gently',
    cue: 'Slow breath in through your nose · Huminga nang dahan-dahan',
  },
  hold: {
    title: 'Rest for a moment',
    cue: 'Soften your shoulders · Hayaang gumaan ang balikat',
  },
  exhale: {
    title: 'Let the breath out',
    cue: 'Long, unhurried exhale · Ibuga nang dahan-dahan',
  },
};

const GROUNDING_STEPS = [
  { count: '5', sense: 'Things you can see around you right now' },
  { count: '4', sense: 'Textures you can physically feel (chair, fabric, floor)' },
  { count: '3', sense: 'Quiet sounds you can notice in the room or outside' },
  { count: '2', sense: 'Scents or fresh air sensations nearby' },
  { count: '1', sense: 'Kind, gentle thing you can allow yourself today — even just resting' },
];

export function BreathingSpace({
  compact = false,
  onReturnToListen,
}: BreathingSpaceProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [phase, setPhase] = useState<Phase>('inhale');
  const [secondsLeft, setSecondsLeft] = useState<number>(PHASE_DURATIONS.inhale);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) {
          return prev - 1;
        }
        if (phase === 'inhale') {
          setPhase('hold');
          return PHASE_DURATIONS.hold;
        }
        if (phase === 'hold') {
          setPhase('exhale');
          return PHASE_DURATIONS.exhale;
        }
        setPhase('inhale');
        setCyclesCompleted((c) => c + 1);
        return PHASE_DURATIONS.inhale;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, phase]);

  const resetBreathing = () => {
    setIsRunning(false);
    setPhase('inhale');
    setSecondsLeft(PHASE_DURATIONS.inhale);
    setCyclesCompleted(0);
  };

  const toggleStep = (count: string) => {
    setCheckedSteps((prev) => ({ ...prev, [count]: !prev[count] }));
  };

  const scaleClass = !isRunning
    ? 'scale-100 opacity-85'
    : phase === 'inhale'
      ? 'scale-115 opacity-100'
      : phase === 'hold'
        ? 'scale-115 opacity-95'
        : 'scale-90 opacity-80';

  if (compact) {
    return (
      <div className="rounded-xl border border-stone-200 bg-[#F3F0EA] p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-base font-medium text-stone-900">
            Gentle Breathing Pause
          </h2>
          <span className="text-xs text-stone-500 tabular-nums">4 · 4 · 6</span>
        </div>

        <div className="my-5 flex items-center gap-4">
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
            <div
              className={`h-14 w-14 rounded-full bg-[#3B5249]/15 border border-[#3B5249]/35 transition-transform duration-1000 ease-out ${scaleClass}`}
            />
            <span className="absolute text-sm font-semibold text-stone-900 tabular-nums">
              {secondsLeft}s
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-stone-900">
              {isRunning ? PHASE_COPY[phase].title : 'Take a slow breath'}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
              {isRunning
                ? PHASE_COPY[phase].cue
                : 'No rush. Pause whenever talking feels heavy.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg border border-stone-300 bg-[#FBF9F5] px-3 py-2 text-xs font-medium text-stone-900 transition-colors hover:bg-stone-100 cursor-pointer"
          >
            {isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start Breathing</span>
              </>
            )}
          </button>
          {(isRunning || cyclesCompleted > 0 || secondsLeft !== PHASE_DURATIONS.inhale) && (
            <button
              type="button"
              onClick={resetBreathing}
              aria-label="Reset breathing timer"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-stone-300 bg-[#FBF9F5] text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-12">
      <div className="border-b border-stone-200 pb-6">
        <p className="text-xs font-medium tracking-wide text-stone-500">
          Grounding &amp; Breath · Move at your own pace
        </p>
        <h1 className="font-display mt-2 text-3xl sm:text-4xl font-medium text-stone-950 text-balance">
          A quiet minute to catch your breath
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-stone-600">
          When everything feels heavy or loud, you do not have to explain it right away.
          Try a few slow 4-4-6 breaths or anchor yourself gently in the room.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
        {/* 4-4-6 Breathing Circle */}
        <section className="lg:col-span-6 rounded-2xl border border-stone-200 bg-[#F4F1EA] p-6 sm:p-8 flex flex-col items-center text-center">
          <div className="text-xs font-medium text-stone-500 tabular-nums">
            4s Inhale · 4s Hold · 6s Exhale
          </div>

          <div className="my-10 relative flex h-44 w-44 items-center justify-center">
            <div
              className={`h-36 w-36 rounded-full bg-[#3B5249]/12 border border-[#3B5249]/35 transition-transform duration-1000 ease-out ${scaleClass}`}
            />
            <div className="absolute flex flex-col items-center">
              <span className="font-display text-3xl font-medium text-stone-950 tabular-nums">
                {secondsLeft}
              </span>
              <span className="mt-0.5 text-xs text-stone-600">
                {isRunning ? phase : 'ready'}
              </span>
            </div>
          </div>

          <h2 className="font-display text-xl font-medium text-stone-950">
            {isRunning ? PHASE_COPY[phase].title : 'Begin whenever you are ready'}
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 min-h-[2.5rem]">
            {isRunning
              ? PHASE_COPY[phase].cue
              : 'Press start for a slow, unhurried breathing guide.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#3B5249] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#2E413A] cursor-pointer"
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Start Breathing</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={resetBreathing}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-stone-300 bg-[#FBF9F5] px-4 py-2.5 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-100 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          {cyclesCompleted > 0 && (
            <p className="mt-4 text-xs text-stone-500 tabular-nums">
              {cyclesCompleted} {cyclesCompleted === 1 ? 'cycle' : 'cycles'} completed
            </p>
          )}
        </section>

        {/* 5-4-3-2-1 Grounding */}
        <section className="lg:col-span-6 rounded-2xl border border-stone-200 bg-[#FBF9F5] p-6 sm:p-8">
          <h2 className="font-display text-xl font-medium text-stone-950">
            5–4–3–2–1 Sensory Grounding
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            Check off each sense gently as you notice it around you—no need to rush or finish all five.
          </p>

          <ul className="mt-5 divide-y divide-stone-200 border-t border-stone-200">
            {GROUNDING_STEPS.map((step) => {
              const checked = Boolean(checkedSteps[step.count]);
              return (
                <li key={step.count}>
                  <button
                    type="button"
                    onClick={() => toggleStep(step.count)}
                    className="flex w-full min-h-[52px] items-center gap-4 py-3 text-left transition-colors hover:bg-stone-100/60 px-2 rounded-lg cursor-pointer"
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-semibold tabular-nums transition-colors ${
                        checked
                          ? 'border-[#3B5249] bg-[#3B5249] text-[#FBF9F5]'
                          : 'border-stone-300 bg-white text-stone-700'
                      }`}
                    >
                      {step.count}
                    </span>
                    <span
                      className={`text-sm leading-snug transition-colors ${
                        checked ? 'text-stone-400 line-through' : 'text-stone-800'
                      }`}
                    >
                      {step.sense}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {onReturnToListen && (
            <div className="mt-6 pt-4 border-t border-stone-200">
              <button
                type="button"
                onClick={onReturnToListen}
                className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-900 transition-colors hover:bg-stone-100 cursor-pointer"
              >
                Return to Listening Space
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
