import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../data/dinerData';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  scrolled: boolean;
}

const NAV_LINKS = [
  { label: 'Menu', href: '#menu', id: 'menu' },
  { label: 'Specials', href: '#specials', id: 'specials' },
  { label: 'Story', href: '#story', id: 'story' },
  { label: 'Tickets', href: '#tickets', id: 'tickets' },
  { label: 'Visit', href: '#visit', id: 'visit' },
];

export function Header({ cartCount, onOpenCart, scrolled }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('');
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));

      let current = '';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el) {
          const top = el.getBoundingClientRect().top;
          if (top <= 160) current = link.id;
        }
      }
      setActiveId(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'bg-[#22140F]/96 border-b border-[#D99126]/22 shadow-[0_8px_28px_rgba(12,6,4,0.45)]'
            : 'bg-[#22140F]/76 border-b border-[#F6EFE2]/12'
        }`}
      >
        {/* Smooth Top Scroll Progress Indicator */}
        <div
          aria-hidden="true"
          className="h-[2.5px] w-full bg-[#341E16]/40 overflow-hidden"
        >
          <div
            className="h-full bg-gradient-to-r from-[#C8232C] via-[#E45E1B] to-[#D99126] transition-[width] duration-100 ease-out"
            style={{ width: `${scrollPct.toFixed(1)}%` }}
          />
        </div>

        {/* Strict 3-zone Top Bar Contract */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark */}
          <a
            href="#top"
            className="font-display text-2xl sm:text-[27px] font-bold tracking-wider text-[#F6EFE2] whitespace-nowrap shrink-0 hover:text-[#F2B86A] transition-colors"
          >
            {RESTAURANT_CONFIG.brandName}
          </a>

          {/* Zone 2: 5 clean single-line text nav links with scroll-spy underline */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#F6EFE2]/82"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors after:absolute after:left-0 after:bottom-0 after:h-[2px] after:bg-[#E45E1B] after:transition-all after:duration-200 ${
                    isActive
                      ? 'text-[#FCF9F2] after:w-full'
                      : 'hover:text-[#F6EFE2] after:w-0 hover:after:w-full'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              data-cursor="Cart"
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#C8232C] text-[#FCF9F2] text-sm font-semibold whitespace-nowrap shrink-0 hover:bg-[#A01921] shadow-[0_6px_18px_-6px_rgba(200,35,44,0.85)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6EFE2]"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>Order</span>
              <span className="font-mono-tabular text-xs bg-[#22140F]/40 px-1.5 py-0.5 rounded">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#F6EFE2] hover:bg-[#F6EFE2]/10 transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div
        className={`fixed inset-0 z-50 md:hidden transition-opacity duration-200 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className="absolute inset-0 bg-[#140A07]/75"
        />
        <nav
          aria-label="Mobile navigation"
          className={`absolute top-0 right-0 h-full w-72 bg-[#22140F] text-[#F6EFE2] border-l border-[#D99126]/20 flex flex-col p-6 transition-transform duration-250 ease-out ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between pb-6 border-b border-[#F6EFE2]/12">
            <span className="font-display text-2xl font-bold tracking-wider">
              {RESTAURANT_CONFIG.brandName}
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#F6EFE2] hover:bg-[#F6EFE2]/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex flex-col py-6 gap-2 flex-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`font-display text-3xl tracking-wide py-2.5 border-b border-[#F6EFE2]/8 transition-colors ${
                  activeId === link.id
                    ? 'text-[#E45E1B]'
                    : 'text-[#F6EFE2]/90 hover:text-[#E45E1B]'
                }`}
              >
                {link.label}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenCart();
            }}
            className="w-full py-3.5 rounded-lg bg-[#C8232C] text-[#FCF9F2] font-semibold text-sm hover:bg-[#A01921] transition-colors cursor-pointer"
          >
            View Cart ({cartCount})
          </button>
        </nav>
      </div>
    </>
  );
}
