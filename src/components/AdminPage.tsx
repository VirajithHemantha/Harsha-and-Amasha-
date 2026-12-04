import React, { useState } from 'react';
import { Toaster, toast } from 'sonner';
import { Link2, Copy, MessageSquareHeart, Heart } from 'lucide-react';
import { WEDDING } from '../config/wedding';
import {
  PREFIXES,
  PrefixKey,
  buildDisplayName,
  buildGreeting,
  buildInviteLink,
  buildInviteMessage,
} from '../lib/guest';

interface Generated {
  displayName: string;
  link: string;
  message: string;
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback for older browsers / non-secure contexts
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
}

export const AdminPage: React.FC = () => {
  const [prefix, setPrefix] = useState<PrefixKey>('mr');
  const [guestName, setGuestName] = useState('');
  const [generated, setGenerated] = useState<Generated | null>(null);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      toast.error('Please enter a guest name.');
      return;
    }
    const displayName = buildDisplayName(prefix, guestName);
    const link = buildInviteLink(window.location.origin, prefix, guestName);
    const message = buildInviteMessage({
      displayName,
      link,
      groomName: WEDDING.groomName,
      brideName: WEDDING.brideName,
    });
    setGenerated({ displayName, link, message });
  };

  const handleCopyLink = async () => {
    if (!generated) return;
    await copyText(generated.link);
    toast.success('Link copied!');
  };

  const handleCopyMessage = async () => {
    if (!generated) return;
    await copyText(generated.message);
    toast.success('Message copied!');
  };

  const inputCls =
    'w-full bg-white px-5 py-3 rounded-xl border border-brand-gold/30 focus:ring-2 focus:ring-brand-gold/30 focus:border-brand-gold outline-none transition text-brand-mocha';
  const btnSecondary =
    'flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-brand-gold/50 text-brand-mocha text-xs uppercase tracking-[0.2em] font-semibold hover:bg-brand-gold/10 transition disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent';

  return (
    <div className="min-h-screen bg-brand-champagne font-sans text-brand-mocha py-12 px-4">
      <Toaster position="top-center" />
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <Heart className="w-6 h-6 mx-auto mb-3 text-brand-gold fill-brand-gold/20" />
          <h1 className="font-display text-3xl sm:text-4xl">Invitation Links</h1>
          <p className="text-brand-sand font-serif italic text-lg mt-1">
            {WEDDING.groomName} &amp; {WEDDING.brideName}
          </p>
        </div>

        <form
          onSubmit={handleGenerate}
          className="bg-white/80 rounded-2xl border border-brand-gold/20 shadow-[0_15px_40px_rgba(183,110,121,0.12)] p-6 sm:p-8 space-y-5"
        >
          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] font-bold text-brand-sand mb-2">
              Select Prefix
            </label>
            <select
              className={inputCls}
              value={prefix}
              onChange={(e) => setPrefix(e.target.value as PrefixKey)}
            >
              {PREFIXES.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.2em] font-bold text-brand-sand mb-2">
              Guest Name
            </label>
            <input
              type="text"
              className={inputCls}
              placeholder="e.g. Sanjaya"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-brand-gold text-white text-xs uppercase tracking-[0.25em] font-bold hover:bg-brand-mocha transition shadow-md"
          >
            <Link2 className="w-4 h-4" /> Generate Link
          </button>

          <div className="flex flex-col sm:flex-row gap-3">
            <button type="button" disabled={!generated} onClick={handleCopyLink} className={btnSecondary}>
              <Copy className="w-4 h-4" /> Copy Link Only
            </button>
            <button type="button" disabled={!generated} onClick={handleCopyMessage} className={btnSecondary}>
              <MessageSquareHeart className="w-4 h-4" /> Copy Full Message
            </button>
          </div>
        </form>

        {generated && (
          <div className="mt-6 space-y-4">
            <div className="bg-white/80 rounded-2xl border border-brand-gold/20 p-5">
              <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-brand-sand mb-2">Greeting</p>
              <p className="font-serif text-xl">{buildGreeting(generated.displayName)}</p>
              <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-brand-sand mt-4 mb-2">Link</p>
              <a
                href={generated.link}
                target="_blank"
                rel="noreferrer"
                className="block break-all text-brand-gold underline underline-offset-4 text-sm"
              >
                {generated.link}
              </a>
            </div>

            <div className="bg-white/80 rounded-2xl border border-brand-gold/20 p-5">
              <p className="text-[11px] uppercase tracking-[0.2em] font-bold text-brand-sand mb-2">Message Preview</p>
              <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed">
                {generated.message}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
