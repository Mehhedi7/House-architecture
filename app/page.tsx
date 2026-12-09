import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white arch-grid-bg flex flex-col">
      <header className="h-16 border-b border-zinc-200 bg-white/90 backdrop-blur-xs px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg border border-zinc-900 flex items-center justify-center bg-white">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="w-4 h-4 text-zinc-900"
            >
              <path d="M3 10.5L12 3l9 7.5V21H3V10.5z" />
              <path d="M9 21v-6h6v6" />
            </svg>
          </span>
          <span className="font-semibold text-zinc-900 tracking-tight">
            Ghor Planner <span className="text-zinc-500 font-normal">ঘর প্ল্যানার</span>
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="rounded-xl border border-zinc-300 hover:bg-zinc-50 px-3.5 py-2 text-sm font-medium text-zinc-800 transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/dashboard"
            className="rounded-xl bg-[#14532d] hover:bg-[#166534] px-4 py-2 text-sm font-medium text-white transition-colors"
          >
            Open App
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-12 sm:py-20 flex flex-col lg:flex-row items-center gap-10">
        <div className="flex-1 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-3 py-1 text-xs font-medium text-zinc-700">
            100% Free • 2D Plan &amp; 3D Wireframe
          </div>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-zinc-900 leading-tight">
            Plan your Bangladeshi home floor by floor in 3D wireframe.
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 max-w-xl mx-auto lg:mx-0">
            Convert Katha, Decimal, and Feet automatically. Draw rooms, stairs,
            doors, windows, and furniture in 2D, then inspect every floor in crisp
            black-and-white 3D wireframe.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center rounded-xl bg-[#14532d] hover:bg-[#166534] px-6 py-3 text-sm font-medium text-white transition-colors"
            >
              Start Planning Free
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 px-6 py-3 text-sm font-medium text-zinc-800 transition-colors"
            >
              Sign in / Create Account
            </Link>
          </div>
        </div>

        <div className="w-full max-w-md rounded-2xl border border-zinc-900 bg-white p-6 shadow-sm">
          <svg
            viewBox="0 0 320 260"
            fill="none"
            className="w-full h-auto text-zinc-900"
            aria-label="3D Wireframe House Illustration"
          >
            {/* Ground plot */}
            <polygon
              points="40,200 160,245 280,200 160,155"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="4 3"
              opacity="0.45"
            />
            {/* Ground floor */}
            <polygon
              points="60,185 160,222 260,185 260,135 160,172 60,135"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <polygon
              points="60,135 160,98 260,135 160,172"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <line x1="160" y1="172" x2="160" y2="222" stroke="currentColor" strokeWidth="1.5" />
            {/* Interior hidden wireframe lines */}
            <line x1="160" y1="98" x2="160" y2="148" stroke="currentColor" strokeWidth="0.9" opacity="0.35" />
            <line x1="110" y1="153" x2="110" y2="203" stroke="currentColor" strokeWidth="1" opacity="0.5" />
            <line x1="210" y1="153" x2="210" y2="203" stroke="currentColor" strokeWidth="1" opacity="0.5" />
            {/* Upper floor (exploded slightly) */}
            <polygon
              points="60,115 160,152 260,115 260,65 160,102 60,65"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <polygon
              points="60,65 160,28 260,65 160,102"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <line x1="160" y1="102" x2="160" y2="152" stroke="currentColor" strokeWidth="1.5" />
            {/* Staircase hint */}
            <polyline
              points="185,180 198,175 198,167 211,162 211,154 224,149"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            {/* Labels */}
            <text x="14" y="24" fontSize="10" fill="currentColor" opacity="0.6" fontFamily="monospace">
              3D WIREFRAME • 10&apos; FLOOR
            </text>
          </svg>
        </div>
      </main>
    </div>
  );
}
