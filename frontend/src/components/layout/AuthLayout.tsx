import type { ReactNode } from 'react';

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-5 py-4 min-[900px]:min-h-[calc(100vh-7.5rem)] min-[900px]:grid-cols-[1.02fr_0.98fr]">
      <aside className="relative isolate flex min-h-[19rem] flex-col overflow-hidden rounded-[2rem] bg-[#292238] p-7 text-white shadow-[0_24px_70px_rgba(41,34,56,0.16)] sm:min-h-[25rem] sm:p-10 min-[900px]:min-h-[35rem] min-[900px]:justify-between min-[900px]:p-9 lg:min-h-[37rem] lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-32 -z-10 size-[25rem] rounded-full border border-white/10 bg-[radial-gradient(circle_at_35%_35%,rgba(218,250,124,0.23),rgba(217,106,74,0.18)_38%,transparent_69%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 -z-10 size-72 rounded-full bg-[#d96a4a]/20 blur-3xl"
        />

        <div>
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-[0.9rem] bg-[#dafa7c] text-lg font-black text-[#292238]">
              G
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-white">Gather</p>
              <p className="text-xs text-white/55">A better kind of going out</p>
            </div>
          </div>

          <p className="mt-8 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-[#dafa7c] sm:mt-12 min-[900px]:mt-10 lg:mt-16">
            Your people. Your city. Your night.
          </p>
          <h2 className="mt-4 max-w-lg text-4xl font-semibold leading-[1.05] tracking-[-0.045em] sm:text-5xl lg:text-[3.6rem]">
            Make room for
            <span className="block font-serif font-medium italic text-[#dafa7c]">a good story.</span>
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-6 text-white/65 sm:text-base">
            Find live music, local favorites, and little moments that turn into lasting memories.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="relative mt-8 hidden max-w-md rotate-[-2deg] rounded-[1.25rem] bg-[#f6f3ed] p-4 text-[#292438] shadow-[0_18px_40px_rgba(0,0,0,0.2)] min-[900px]:block min-[900px]:mt-8 lg:mt-12"
        >
          <div className="flex items-center justify-between border-b border-dashed border-[#d6d0c8] pb-3">
            <span className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#8b8292]">
              A night to remember
            </span>
            <svg viewBox="0 0 24 24" fill="none" className="size-5 text-[#d96a4a]">
              <path d="M4 7.5h16v10H4zM8 7.5v10M16 7.5v10" stroke="currentColor" strokeWidth="1.7" />
              <path d="M10 12.5h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </div>
          <div className="flex items-center justify-between gap-5 pt-4">
            <div>
              <p className="text-xl font-bold tracking-tight">Doors open.</p>
              <p className="mt-1 text-xs text-[#8b8292]">Your next favorite memory is out there.</p>
            </div>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#dafa7c] text-xs font-black">
              LET&apos;S<br />GO
            </span>
          </div>
        </div>
      </aside>

      <section className="flex min-h-[28rem] items-center justify-center rounded-[2rem] border border-[#e8e2d9] bg-[#fffefa] px-6 py-10 shadow-[0_12px_42px_rgba(41,34,56,0.05)] sm:px-10 lg:px-12">
        <div className="w-full max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c15a3e]">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#292438] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#797181]">{description}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 border-t border-[#eee9e2] pt-5 text-center text-sm text-[#797181]">
            {footer}
          </div>
        </div>
      </section>
    </div>
  );
}
