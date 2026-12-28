import { api } from "./axios";
import { SITE_URL } from "./site";

// Vendor invites: nestlyapp.site/join?invite=<code>. Like seller ?ref= links,
// the code is kept for 30 days so a vendor who signs up or opens a shop
// later still counts for whoever invited them, and the API hears about the
// visit at most once a day per code.

const KEY = "nestly:vendor-invite";
const OPEN_KEY = "nestly:vendor-invite-open";
const KEEP_MS = 30 * 24 * 60 * 60 * 1000;
const CODE = /^[A-Z0-9]{4,20}$/;

interface Stored {
  code: string;
  at: number;
}

const read = <T>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode / storage blocked - the link just won't be remembered.
  }
};

/** Call on every page view; picks up ?invite= when present. */
export const captureVendorInvite = (search: string) => {
  const code = new URLSearchParams(search).get("invite")?.trim().toUpperCase();
  if (!code || !CODE.test(code)) return;

  // The latest link someone followed wins.
  write(KEY, { code, at: Date.now() } satisfies Stored);

  const today = new Date().toISOString().slice(0, 10);
  const opened = read<{ code: string; day: string }>(OPEN_KEY);
  if (opened?.code === code && opened.day === today) return;
  write(OPEN_KEY, { code, day: today });

  api.post(`/vendor-invites/code/${code}/open`).catch(() => {});
};

/** The invite code to send with sign-up / quick start, if still fresh. */
export const vendorInviteCode = () => {
  const stored = read<Stored>(KEY);
  return stored && Date.now() - stored.at < KEEP_MS ? stored.code : undefined;
};

/** The full link a buyer or admin sends. */
export const vendorInviteUrl = (path: string) => `${SITE_URL}${path}`;

/** "nestlyapp.site/join?invite=K7Q2M9WX" for showing. */
export const vendorInviteDisplay = (path: string) => vendorInviteUrl(path).replace(/^https?:\/\/(www\.)?/, "");

/** The message a buyer sends their vendor (they can edit it in the app). */
export const buyerInviteMessage = (link: string) =>
  `Hi! I'd love to keep buying from you, but I'd feel safer paying through Nestly. My money is protected until I get my order, and you still get paid. You can set up your shop in about 2 minutes, it's free: ${link}`;

/** Fill in an admin message template: {name} and {link}. */
export const fillTemplate = (body: string, values: { name: string; link: string }) =>
  body.replaceAll("{name}", values.name).replaceAll("{link}", values.link);
