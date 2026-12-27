import { useState, type FormEvent } from 'react';
import { ArrowRight, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../data/dinerData';

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(() => {
    try {
      return localStorage.getItem('retro_bite_newsletter') === 'true';
    } catch {
      return false;
    }
  });

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    try {
      localStorage.setItem('retro_bite_newsletter', 'true');
    } catch {
      // Ignore storage restrictions
    }
    setEmail('');
  };

  return (
    <footer className="bg-[#22140F] text-[#F6EFE2] border-t border-[#F6EFE2]/10">
      <div className="diner-checker-strip" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <a href="#top" className="font-display text-4xl font-bold tracking-wider neon-sign-red inline-block">
              {RESTAURANT_CONFIG.brandName}
            </a>
            <p className="text-sm text-[#E8DEC9]/80 leading-relaxed max-w-xs">
              {RESTAURANT_CONFIG.tagline} Serving flame-seared smash burgers, steel-pan pizza, and hand-spun custard shakes since 1982.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="#gallery"
                aria-label="Instagram Gallery"
                className="w-10 h-10 rounded-lg border border-[#F6EFE2]/20 inline-flex items-center justify-center hover:bg-[#C8232C] hover:border-[#C8232C] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${RESTAURANT_CONFIG.email}`}
                aria-label="Email Retro Bite"
                className="w-10 h-10 rounded-lg border border-[#F6EFE2]/20 inline-flex items-center justify-center hover:bg-[#E45E1B] hover:border-[#E45E1B] transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href={`tel:${RESTAURANT_CONFIG.phoneDisplay.replace(/\D/g, '')}`}
                aria-label="Call Retro Bite"
                className="w-10 h-10 rounded-lg border border-[#F6EFE2]/20 inline-flex items-center justify-center hover:bg-[#C8232C] hover:border-[#C8232C] transition-colors"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Address & Contact */}
          <div className="space-y-4">
            <h3 className="font-display text-xl tracking-wide text-[#E45E1B]">Visit the Counter</h3>
            <div className="space-y-3 text-sm text-[#E8DEC9]/85">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C8232C] mt-0.5 shrink-0" />
                <span>
                  {RESTAURANT_CONFIG.addressLine1}
                  <br />
                  {RESTAURANT_CONFIG.addressLine2}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C8232C] shrink-0" />
                <span className="font-mono-tabular">{RESTAURANT_CONFIG.phoneDisplay}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C8232C] shrink-0" />
                <span>{RESTAURANT_CONFIG.email}</span>
              </p>
            </div>
          </div>

          {/* Opening Hours */}
          <div className="space-y-4">
            <h3 className="font-display text-xl tracking-wide text-[#E45E1B]">Opening Hours</h3>
            <ul className="space-y-3 text-sm">
              {RESTAURANT_CONFIG.hours.map((entry) => (
                <li key={entry.days} className="pb-2.5 border-b border-[#F6EFE2]/10 last:border-b-0">
                  <div className="text-[#F6EFE2] font-medium">{entry.days}</div>
                  <div className="font-mono-tabular text-xs text-[#E8DEC9]/75 mt-0.5">
                    {entry.time}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h3 className="font-display text-xl tracking-wide text-[#E45E1B]">Diner Dispatch</h3>
            <p className="text-sm text-[#E8DEC9]/80 leading-relaxed">
              Get secret menu drops, vinyl night dates, and weekly promo codes straight to your inbox.
            </p>
            {subscribed ? (
              <div className="p-4 rounded-lg bg-[#341E16] border border-[#E45E1B]/40 text-sm text-[#F6EFE2]">
                You are on the list. Watch your inbox for our next Friday smash special.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col gap-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email for newsletter"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#341E16] border border-[#F6EFE2]/20 text-sm text-[#F6EFE2] placeholder:text-[#E8DEC9]/50 focus:outline-none focus:ring-2 focus:ring-[#E45E1B]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C8232C] text-[#FCF9F2] text-sm font-semibold hover:bg-[#A01921] transition-colors cursor-pointer"
                >
                  Join the Club
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#F6EFE2]/12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E8DEC9]/65">
          <p>© 2026 {RESTAURANT_CONFIG.brandName}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="#menu" className="hover:text-[#F6EFE2] transition-colors">Menu</a>
            <a href="#specials" className="hover:text-[#F6EFE2] transition-colors">Specials</a>
            <a href="#story" className="hover:text-[#F6EFE2] transition-colors">Our Story</a>
            <a href="#visit" className="hover:text-[#F6EFE2] transition-colors">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
