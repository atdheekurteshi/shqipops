/** A learner's initials. The name is always written next to it, so screen readers skip this. */
export function Initials({ name }: { name?: string }) {
  const letters = (name || '').trim().split(/\s+/).filter(Boolean).map(part => Array.from(part)[0]);
  const shown = letters.length > 1 ? letters[0] + letters[letters.length - 1] : letters[0] || '?';
  return (
    <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xs font-semibold uppercase text-zinc-300">
      {shown}
    </span>
  );
}
