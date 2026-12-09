import type { AppView } from '../types/kaway';

interface HeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onNewSession: () => void;
  hasMessages: boolean;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'listen', label: 'Listen' },
  { id: 'breathe', label: 'Breathing Space' },
  { id: 'support', label: 'Support Lines' },
  { id: 'about', label: 'About Sandig' },
];

export function Header({
  activeView,
  onSelectView,
  onNewSession,
  hasMessages,
}: HeaderProps) {
  return (
    <header className="border-b border-stone-200/90 bg-[#FBF9F5]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('listen')}
          className="font-display text-2xl font-medium tracking-tight text-stone-900 whitespace-nowrap shrink-0 cursor-pointer text-left"
        >
          Sandig
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-stone-950 underline decoration-[#3B5249] decoration-2 underline-offset-8'
                    : 'text-stone-600 hover:text-stone-950 hover:underline hover:decoration-stone-300 hover:underline-offset-8'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewSession}
            disabled={!hasMessages && activeView === 'listen'}
            className="min-h-[40px] rounded-lg bg-[#3B5249] px-4 py-2 text-sm font-medium text-[#FBF9F5] transition-colors duration-150 hover:bg-[#2E413A] disabled:cursor-default disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Session
          </button>
        </div>
      </div>

      {/* Mobile single-row navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-5 overflow-x-auto border-t border-stone-200/70 px-4 py-2.5 text-sm font-medium"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] flex items-center whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'text-stone-950 underline decoration-[#3B5249] decoration-2 underline-offset-8'
                  : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
