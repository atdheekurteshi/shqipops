import bcrypt from 'bcrypt';

const COST = 10;
// Checking a password is slow on purpose. It runs outside the main thread, so other requests carry on meanwhile.
// One at a time: on a small server, several at once would take the processor away from everybody else.
// Past this many in line, new ones are turned away at once: otherwise nobody would be answered in time.
const MAX_IN_LINE = 40;
let inLine = 0;
let last: Promise<unknown> = Promise.resolve();

export class PasswordsBusy extends Error {}

async function queued<T>(work: () => Promise<T>): Promise<T> {
  if (inLine >= MAX_IN_LINE) throw new PasswordsBusy('Too many password checks at once');
  inLine += 1;
  const mine = last.then(work);
  last = mine.catch(() => {});
  try { return await mine; } finally { inLine -= 1; }
}

export const hashPassword = (password: string) => queued(() => bcrypt.hash(password, COST));
export const checkPassword = (password: string, hash: string) => queued(() => bcrypt.compare(password, hash));
/** A hash that no password is known for. */
export const unknownPasswordHash = (random: string) => bcrypt.hashSync(random, COST);
