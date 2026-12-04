export const PREFIXES = [
  { key: 'mr', label: 'Mr.' },
  { key: 'mrs', label: 'Mrs.' },
  { key: 'miss', label: 'Miss' },
  { key: 'mrmrs', label: 'Mr. & Mrs.' },
  { key: 'family', label: 'Family' },
  { key: 'dear', label: 'Dear' },
] as const;

export type PrefixKey = (typeof PREFIXES)[number]['key'];

const isPrefixKey = (v: string | null): v is PrefixKey =>
  !!v && PREFIXES.some((p) => p.key === v);

/** Display name WITHOUT the word "Dear" — greeting adds that separately. */
export function buildDisplayName(prefix: PrefixKey, rawName: string): string {
  const name = rawName.trim().replace(/\s+/g, ' ');
  if (!name) return '';
  switch (prefix) {
    case 'mr': return `Mr. ${name}`;
    case 'mrs': return `Mrs. ${name}`;
    case 'miss': return `Miss ${name}`;
    case 'mrmrs': return `Mr. & Mrs. ${name}`;
    case 'family': return `${name} and Family`;
    case 'dear': return name;
  }
}

/** "Dear Sanjaya ❤️" — never "Dear Dear Sanjaya". */
export const buildGreeting = (displayName: string) => `Dear ${displayName} ❤️`;

/** {baseURL}/{guestName}[?p=prefix]; the prefix is kept so the invitation can show the full display name. */
export function buildInviteLink(baseUrl: string, prefix: PrefixKey, rawName: string): string {
  const name = rawName.trim().replace(/\s+/g, ' ');
  const base = baseUrl.replace(/\/+$/, '');
  const query = prefix === 'dear' ? '' : `?p=${prefix}`;
  return `${base}/${encodeURIComponent(name)}${query}`;
}

export function buildInviteMessage(opts: {
  displayName: string;
  link: string;
  groomName: string;
  brideName: string;
}): string {
  return `${buildGreeting(opts.displayName)}

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${opts.link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${opts.groomName} & ${opts.brideName}`;
}

/** Reads the guest from the current URL (e.g. /Sanjaya?p=family → "Sanjaya and Family"). */
export function getGuestFromLocation(loc: Location = window.location): string | null {
  const segment = loc.pathname.split('/').filter(Boolean)[0];
  if (!segment) return null;
  let name: string;
  try {
    name = decodeURIComponent(segment);
  } catch {
    return null;
  }
  name = name.trim();
  if (!name) return null;
  const p = new URLSearchParams(loc.search).get('p');
  return buildDisplayName(isPrefixKey(p) ? p : 'dear', name);
}
