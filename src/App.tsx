import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  Flame,
  Heart,
  Instagram,
  Layers,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Send,
  Star,
  X,
} from 'lucide-react';
import {
  CUSTOMER_REVIEWS,
  DISCOUNT_OFFERS,
  GALLERY_POSTS,
  MENU_ITEMS,
  RESTAURANT_CONFIG,
  STORY_MILESTONES,
  type GalleryPost,
  type MenuCategory,
  type MenuItem,
} from './data/dinerData';
import { DinerHero3D, type HeroViewMode } from './components/DinerHero3D';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { TiltFoodCard } from './components/TiltFoodCard';
import { CartDrawer, type CartEntry } from './components/CartDrawer';
import { DishPhoto } from './components/DishPhoto';
import { CustomCursor } from './components/CustomCursor';
import { MagneticButton } from './components/MagneticButton';
import { BookingTicketSection } from './components/BookingTicketSection';
import {
  FlatTopGrillSVG,
  JukeboxVinylSVG,
  NeonDinerSignSVG,
  SodaFountainSVG,
} from './components/StoryIllustrations';

gsap.registerPlugin(ScrollTrigger);

const CATEGORIES: MenuCategory[] = ['All', 'Burgers', 'Sides', 'Pizza', 'Shakes'];

const STORY_SVGS = [NeonDinerSignSVG, FlatTopGrillSVG, JukeboxVinylSVG, SodaFountainSVG];

const MARQUEE_PHRASES = [
  'Flame-Seared Smash Burgers',
  'Crispy Loaded Fries',
  'Steel-Pan Pepperoni Pizza',
  'Hand-Spun Custard Shakes',
  'Est. 1982 · Neon Boulevard',
  'Order Online or via WhatsApp',
];

export default function App() {
  const heroRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);
  const pageRef = useRef<HTMLDivElement>(null);

  // Header scroll state & 3D hero camera preset
  const [scrolled, setScrolled] = useState(false);
  const [heroViewMode, setHeroViewMode] = useState<HeroViewMode>('classic');

  // Menu search & category filter
  const [category, setCategory] = useState<MenuCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart & Promo state persisted in localStorage
  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const saved = localStorage.getItem('retro_bite_cart');
      if (saved) return JSON.parse(saved) as CartEntry[];
    } catch {
      // Ignore storage error
    }
    return [];
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [whatsappNumber, setWhatsappNumber] = useState(() => {
    try {
      return localStorage.getItem('retro_bite_wa') || RESTAURANT_CONFIG.defaultWhatsAppNumber;
    } catch {
      return RESTAURANT_CONFIG.defaultWhatsAppNumber;
    }
  });

  // Gallery lightbox
  const [activePost, setActivePost] = useState<GalleryPost | null>(null);

  // Contact form
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSent, setContactSent] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  };

  useEffect(() => {
    try {
      localStorage.setItem('retro_bite_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage quota
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('retro_bite_wa', whatsappNumber);
    } catch {
      // Ignore storage quota
    }
  }, [whatsappNumber]);

  // Scroll tracking for header + 3D hero explode progression
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      const heroH = heroRef.current?.offsetHeight || window.innerHeight;
      scrollProgressRef.current = Math.min(1, Math.max(0, y / (heroH * 0.75)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // GSAP Entrance & ScrollTrigger Section Reveals
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((sec) => {
        gsap.fromTo(
          sec,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: sec,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, entry) => sum + entry.quantity, 0), [cart]);

  const handleAddToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((e) => e.item.id === item.id);
      if (existing) {
        return prev.map((e) => (e.item.id === item.id ? { ...e, quantity: e.quantity + 1 } : e));
      }
      return [...prev, { item, quantity: 1 }];
    });
    showToast(`Added ${item.name} to your tray`);
  };

  const handleAddCombo = () => {
    const smash = MENU_ITEMS.find((i) => i.id === 'double-smash-burger');
    const fries = MENU_ITEMS.find((i) => i.id === 'loaded-french-fries');
    const shake = MENU_ITEMS.find((i) => i.id === 'chocolate-milkshake');
    if (smash) handleAddToCart(smash);
    if (fries) handleAddToCart(fries);
    if (shake) handleAddToCart(shake);
    showToast('Chef’s Special Combo added to your tray');
    setCartOpen(true);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) => (e.item.id === id ? { ...e, quantity: e.quantity + delta } : e))
        .filter((e) => e.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart((prev) => prev.filter((e) => e.item.id !== id));
  };

  const handleClearCart = () => setCart([]);

  const handleApplyPromo = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      setPromoCode('');
      return { ok: false, message: 'Enter a promo code to apply.' };
    }
    const found = DISCOUNT_OFFERS.find((o) => o.code === code);
    if (!found) {
      return { ok: false, message: 'Code not recognized. Try RETRO20, NEON5, or SHAKE10.' };
    }
    setPromoCode(found.code);
    const currentSub = cart.reduce((s, e) => s + e.item.price * e.quantity, 0);
    if (currentSub < found.minSubtotal) {
      return {
        ok: true,
        message: `${found.code} saved — unlocks automatically at $${found.minSubtotal}+ subtotal.`,
      };
    }
    return { ok: true, message: `${found.code} applied to your order.` };
  };

  const handleCopyAndApplyOffer = async (code: string) => {
    setPromoCode(code);
    setCopiedCode(code);
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // Clipboard optional in sandboxed iframe
    }
    showToast(`Promo ${code} applied to your cart`);
    window.setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    setContactSent(true);
    setContactForm({ name: '', email: '', message: '' });
    showToast('Message received by the diner counter');
  };

  const bestSellers = useMemo(() => MENU_ITEMS.filter((m) => m.bestSeller), []);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const catOk = category === 'All' || item.category === category;
      const queryOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [category, searchQuery]);

  const chefSpecialBurger = MENU_ITEMS.find((i) => i.id === 'double-smash-burger')!;
  const cleanWaDigits = whatsappNumber.replace(/\D/g, '') || RESTAURANT_CONFIG.defaultWhatsAppNumber;

  const qtyMap = useMemo(() => {
    const map: Record<string, number> = {};
    cart.forEach((e) => {
      map[e.item.id] = e.quantity;
    });
    return map;
  }, [cart]);

  return (
    <div id="top" ref={pageRef} className="min-h-screen bg-[#F6EFE2] text-[#2B1810]">
      <CustomCursor />
      <Header
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        scrolled={scrolled}
      />

      {/* =======================================================
          1. FULL-SCREEN 3D RETRO DINER HERO
      ======================================================= */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] w-full overflow-hidden bg-[#22140F] text-[#F6EFE2] flex items-center"
      >
        {/* Warm Radial Diner Stage Gradient Background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 72% 48%, rgba(200, 35, 44, 0.34) 0%, rgba(228, 94, 27, 0.14) 28%, rgba(34, 20, 15, 0.96) 66%)',
          }}
        />

        {/* Retro Horizontal Diner Neon Wall Stripes (subtle background depth) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-24 right-8 sm:right-14 z-0 select-none text-right hidden md:block animate-neon-flicker"
        >
          <div className="inline-block border-2 border-[#C8232C]/65 rounded-xl px-5 py-2 neon-border-tube">
            <span className="font-display text-3xl tracking-[0.22em] neon-sign-red">
              OPEN LATE
            </span>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-20 left-8 z-0 select-none hidden xl:block"
        >
          <span className="font-display text-2xl tracking-[0.24em] neon-sign-orange opacity-80">
            DINER · EST. 1982
          </span>
        </div>

        {/* Live Interactive Three.js 3D Scene */}
        <DinerHero3D scrollProgressRef={scrollProgressRef} viewMode={heroViewMode} />

        {/* Soft contrast scrim so left-side hero typography stays razor legible */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-r from-[#22140F]/92 via-[#22140F]/58 to-transparent lg:w-[60%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 z-10 pointer-events-none bg-gradient-to-t from-[#22140F] to-transparent"
        />

        {/* Semantic Hero Copy & Primary Actions */}
        <div className="relative z-20 max-w-7xl mx-auto px-5 sm:px-8 pt-28 pb-20 w-full pointer-events-none">
          <div className="max-w-xl space-y-6 pointer-events-auto">
            <p className="hero-stagger font-mono-tabular text-xs sm:text-sm tracking-[0.16em] text-[#F2B86A]">
              {RESTAURANT_CONFIG.tagline}
            </p>

            <h1 className="hero-stagger font-display text-[clamp(3.2rem,6.8vw,5.75rem)] font-bold leading-[0.94] tracking-tight text-[#FCF9F2] [text-wrap:balance]">
              Taste the good old days.
            </h1>

            <p className="hero-stagger text-base sm:text-lg text-[#E8DEC9]/90 leading-relaxed max-w-md">
              Hand-smashed prime chuck patties, golden shoestring fries, steel-pan pepperoni pies, and thick custard shakes crafted in our Silver Lake diner since 1982.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-3.5 pt-2">
              <MagneticButton
                cursorLabel="Go"
                onClick={() => setCartOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] rounded-lg bg-[#C8232C] text-[#FCF9F2] text-sm sm:text-base font-semibold tracking-wide hover:bg-[#A01921] transition-colors cursor-pointer"
              >
                ORDER NOW
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>

              <MagneticButton
                cursorLabel="Menu"
                href="#menu"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] rounded-lg bg-[#341E16] border border-[#F6EFE2]/25 text-[#F6EFE2] text-sm sm:text-base font-semibold tracking-wide hover:bg-[#48291E] hover:border-[#E45E1B] transition-colors"
              >
                EXPLORE MENU
              </MagneticButton>
            </div>

            {/* Sleek interactive 3D camera & layer preset switcher */}
            <div className="hero-stagger pt-3 flex flex-wrap items-center gap-3 text-xs text-[#E8DEC9]/80">
              <div
                role="group"
                aria-label="3D view preset"
                className="inline-flex items-center p-1 rounded-lg border border-[#F6EFE2]/22 bg-[#22140F]/88"
              >
                {([
                  { id: 'classic', label: 'Classic' },
                  { id: 'exploded', label: 'Exploded' },
                  { id: 'closeup', label: 'Close-Up' },
                ] as const).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setHeroViewMode(preset.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      heroViewMode === preset.id
                        ? 'bg-[#E45E1B] text-[#FCF9F2]'
                        : 'text-[#E8DEC9]/82 hover:text-[#FCF9F2]'
                    }`}
                  >
                    {preset.id === 'exploded' && <Layers className="w-3.5 h-3.5" />}
                    {preset.label}
                  </button>
                ))}
              </div>
              <span className="hidden sm:inline">Drag to spin · Scroll to separate</span>
            </div>
          </div>
        </div>
      </section>

      {/* Scrolling Vintage Marquee Ribbon */}
      <div className="bg-[#C8232C] text-[#FCF9F2] overflow-hidden py-3 border-y border-[#22140F]">
        <div className="animate-marquee">
          {[...MARQUEE_PHRASES, ...MARQUEE_PHRASES].map((phrase, idx) => (
            <div key={idx} className="flex items-center shrink-0">
              <span className="font-display text-lg sm:text-xl tracking-[0.12em] uppercase px-6">
                {phrase}
              </span>
              <span aria-hidden="true" className="text-[#F6EFE2]/60 text-sm">
                •
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* =======================================================
          2. BEST SELLERS SPOTLIGHT
      ======================================================= */}
      <section className="reveal-section diner-paper-texture py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#C8232C]">
                Most Ordered
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#22140F] tracking-tight">
                Best Sellers on the Counter
              </h2>
            </div>
            <a
              href="#menu"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#22140F] border-b-2 border-[#C8232C] pb-0.5 self-start md:self-auto hover:text-[#C8232C] transition-colors"
            >
              Browse full menu
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((item) => (
              <div
                key={item.id}
                className="group flex flex-col bg-[#FCF9F2] rounded-xl overflow-hidden border border-[#2B1810]/12 hover:-translate-y-1 transition-transform duration-200"
              >
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#2B1810]/10">
                  <DishPhoto
                    src={item.imageUrl}
                    alt={item.name}
                    crop={item.imageCrop}
                    fallbackAccent={item.fallbackAccent}
                  />
                </div>
                <div className="p-4 flex flex-col flex-1 gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-[#22140F] truncate">
                      {item.name}
                    </h3>
                    <span className="font-mono-tabular text-sm font-bold text-[#C8232C] shrink-0">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-[#5E3F31] line-clamp-2 flex-1">
                    {item.highlightNote || item.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleAddToCart(item)}
                    className="mt-2 w-full py-2.5 rounded-lg bg-[#22140F] text-[#F6EFE2] text-xs font-semibold hover:bg-[#C8232C] transition-colors cursor-pointer"
                  >
                    Quick Add · ${item.price.toFixed(2)}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="diner-checker-strip" aria-hidden="true" />

      {/* =======================================================
          3. FULL INTERACTIVE FOOD MENU (SEARCH + FILTERS + TILT CARDS)
      ======================================================= */}
      <section id="menu" className="reveal-section bg-[#E8DEC9]/45 py-20 sm:py-24 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#C8232C]">
                Fresh Off the Flat-Top
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#22140F] tracking-tight">
                The Retro Bite Menu
              </h2>
              <p className="text-sm sm:text-base text-[#4B3126]">
                Tilt any card to catch the kitchen light. Filter by craving or search for your go-to booth order.
              </p>
            </div>

            {/* Search Bar */}
            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-[#5E3F31] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search burgers, fries, shakes..."
                aria-label="Search food menu"
                className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-lg bg-[#FCF9F2] border border-[#2B1810]/18 text-sm text-[#22140F] placeholder:text-[#6B4A3B]/75 focus:outline-none focus:ring-2 focus:ring-[#C8232C]"
              />
            </div>
          </div>

          {/* Interactive Category Filter Segmented Controls */}
          <div
            role="tablist"
            aria-label="Filter menu by category"
            className="flex flex-wrap items-center gap-2 mb-10"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              const count =
                cat === 'All'
                  ? MENU_ITEMS.length
                  : MENU_ITEMS.filter((i) => i.category === cat).length;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#22140F] text-[#F6EFE2]'
                      : 'bg-[#FCF9F2] text-[#4B3126] border border-[#2B1810]/14 hover:border-[#C8232C] hover:text-[#22140F]'
                  }`}
                >
                  {cat} <span className="font-mono-tabular text-xs opacity-70 ml-1">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Menu Grid */}
          {filteredMenu.length === 0 ? (
            <div className="py-16 text-center bg-[#FCF9F2] rounded-xl border border-[#2B1810]/12">
              <p className="font-display text-2xl text-[#22140F] mb-2">No dishes match “{searchQuery}”</p>
              <p className="text-sm text-[#5E3F31] mb-4">
                Try another search term or view our entire diner menu.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategory('All');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#C8232C] text-[#FCF9F2] text-sm font-semibold hover:bg-[#A01921] transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredMenu.map((item) => (
                <TiltFoodCard
                  key={item.id}
                  item={item}
                  onAddToCart={handleAddToCart}
                  quantityInCart={qtyMap[item.id] || 0}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =======================================================
          4. CHEF'S SPECIAL SPOTLIGHT
      ======================================================= */}
      <section className="reveal-section bg-[#22140F] text-[#F6EFE2] py-20 sm:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-stretch">
            <div className="relative rounded-2xl overflow-hidden border border-[#F6EFE2]/12 min-h-[320px] lg:min-h-[440px]">
              <DishPhoto
                src={chefSpecialBurger.imageUrl}
                alt="Chef's Special Double Smash Burger Combo"
                fallbackAccent="#E45E1B"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#22140F]/85 via-[#22140F]/30 to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-mono-tabular text-[#F2B86A]">
                    Double Smash · Loaded Fries · Chocolate Shake
                  </span>
                </div>
                <span className="font-mono-tabular text-2xl font-bold text-[#FCF9F2]">
                  $30.65
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#E45E1B]">
                <Flame className="w-4 h-4" />
                Chef’s Special
              </div>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[0.98] [text-wrap:balance]">
                The 1982 Neon Boulevard Combo
              </h2>
              <p className="text-base text-[#E8DEC9]/85 leading-relaxed max-w-lg">
                Our pitmaster’s Friday night ritual in one tray: the crispy-edged Double Smash Burger dripping with tangerine house sauce, a full red wire basket of bacon-cheddar Loaded French Fries, and a chilled Chocolate Milkshake spun thick with real Dutch cocoa.
              </p>

              <div className="grid grid-cols-3 gap-4 py-5 border-y border-[#F6EFE2]/14 max-w-lg">
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[#F6EFE2]">450°F</div>
                  <div className="text-xs text-[#E8DEC9]/70 mt-1">Cast-iron sear</div>
                </div>
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[#F6EFE2]">100%</div>
                  <div className="text-xs text-[#E8DEC9]/70 mt-1">Fresh prime chuck</div>
                </div>
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[#F6EFE2]">9 min</div>
                  <div className="text-xs text-[#E8DEC9]/70 mt-1">Grill to counter</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <MagneticButton
                  cursorLabel="Combo"
                  onClick={handleAddCombo}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-[#E45E1B] text-[#FCF9F2] text-sm font-semibold hover:bg-[#C8232C] transition-colors cursor-pointer"
                >
                  Add Full Combo to Cart
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
                <span className="text-xs text-[#E8DEC9]/70">
                  Tip: Use code <strong className="font-mono-tabular text-[#F2B86A]">RETRO20</strong> for 20% off
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
          5. SPECIAL DISCOUNTS
      ======================================================= */}
      <section id="specials" className="reveal-section diner-paper-texture py-20 sm:py-24 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#C8232C]">
              Diner Deals
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#22140F]">
              Special Discounts &amp; Promo Codes
            </h2>
            <p className="text-sm sm:text-base text-[#4B3126]">
              Tap any coupon to copy and automatically apply it to your current order cart.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DISCOUNT_OFFERS.map((offer) => {
              const isApplied = promoCode === offer.code;
              const isCopied = copiedCode === offer.code;
              return (
                <div
                  key={offer.id}
                  className={`flex flex-col justify-between p-6 rounded-xl border border-dashed transition-colors ${
                    isApplied
                      ? 'bg-[#FCF9F2] border-[#C8232C]'
                      : 'bg-[#FCF9F2] border-[#2B1810]/28 hover:border-[#E45E1B]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#5E3F31]">
                      <span>{offer.validNote}</span>
                      <span className="font-mono-tabular font-bold text-[#C8232C]">
                        {offer.discountType === 'percent'
                          ? `${offer.discountValue}% OFF`
                          : `$${offer.discountValue} OFF`}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#22140F]">
                      {offer.title}
                    </h3>
                    <p className="text-sm text-[#4B3126] leading-relaxed">{offer.summary}</p>
                  </div>

                  <div className="pt-5 mt-5 border-t border-[#2B1810]/12 flex items-center justify-between gap-3">
                    <span className="font-mono-tabular text-base font-bold tracking-wider text-[#22140F]">
                      {offer.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyAndApplyOffer(offer.code)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isApplied
                          ? 'bg-[#22140F] text-[#F6EFE2]'
                          : 'bg-[#C8232C] text-[#FCF9F2] hover:bg-[#A01921]'
                      }`}
                    >
                      {isCopied || isApplied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          {isCopied ? 'Copied & Applied' : 'Applied'}
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy &amp; Apply
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="diner-checker-cherry" aria-hidden="true" />

      {/* =======================================================
          6. OUR STORY WITH RETRO SVG ILLUSTRATIONS
      ======================================================= */}
      <section id="story" className="reveal-section bg-[#FCF9F2] py-20 sm:py-24 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl space-y-2 mb-14">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#C8232C]">
              Our Story
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#22140F]">
              Four Decades of Chrome, Vinyl &amp; Griddle Smoke
            </h2>
            <p className="text-base text-[#4B3126] leading-relaxed">
              Started with sixteen red vinyl stools and a buzzing neon arrow. Every burger still gets smashed to order with the exact seasoning blend scrawled on the original kitchen chalkboard.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STORY_MILESTONES.map((step, index) => {
              const IconSVG = STORY_SVGS[index];
              return (
                <article
                  key={step.year}
                  className="pt-6 border-t border-[#2B1810]/18 flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between">
                    <span className="font-display text-4xl font-bold text-[#C8232C]">
                      {step.year}
                    </span>
                    <IconSVG className="w-16 h-16 shrink-0" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#22140F]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#4B3126] leading-relaxed">{step.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =======================================================
          7. CUSTOMER REVIEWS
      ======================================================= */}
      <section className="reveal-section bg-[#E8DEC9]/55 py-20 sm:py-24 border-y border-[#2B1810]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#C8232C]">
                Regulars Say It Best
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#22140F]">
                Customer Reviews
              </h2>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#22140F]">
              <div className="flex items-center text-[#D99126]" aria-label="4.9 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="font-mono-tabular font-bold">4.9</span>
              <span className="text-[#5E3F31]">· 1,240 verified diner reviews</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {CUSTOMER_REVIEWS.map((review) => (
              <blockquote
                key={review.id}
                className="flex flex-col justify-between p-6 rounded-xl bg-[#FCF9F2] border border-[#2B1810]/12 gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-[#D99126]">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-[#6B4A3B]">{review.date}</span>
                  </div>
                  <p className="text-sm sm:text-[15px] text-[#2B1810] leading-relaxed">
                    “{review.quote}”
                  </p>
                </div>
                <footer className="pt-4 border-t border-[#2B1810]/10 space-y-0.5">
                  <div className="font-semibold text-sm text-[#22140F]">{review.name}</div>
                  <div className="text-xs text-[#5E3F31]">{review.role}</div>
                  <div className="text-xs text-[#C8232C] pt-1">Ordered: {review.orderedItem}</div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* =======================================================
          8. INSTAGRAM GALLERY
      ======================================================= */}
      <section id="gallery" className="reveal-section diner-paper-texture py-20 sm:py-24 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#C8232C] flex items-center gap-1.5">
                <Instagram className="w-3.5 h-3.5" />
                {RESTAURANT_CONFIG.instagramHandle}
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#22140F]">
                Fresh From the Feed
              </h2>
            </div>
            <p className="text-sm text-[#5E3F31]">Click any shot to inspect the full dish card.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
            {GALLERY_POSTS.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => setActivePost(post)}
                data-cursor="View"
                className="group relative aspect-square w-full overflow-hidden rounded-xl border border-[#2B1810]/12 bg-[#22140F] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8232C]"
              >
                <DishPhoto src={post.imageUrl} alt={post.caption} crop={post.imageCrop} />
                <div className="absolute inset-0 bg-[#22140F]/0 group-hover:bg-[#22140F]/62 transition-colors duration-200 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100">
                  <p className="text-xs sm:text-sm text-[#FCF9F2] line-clamp-2 mb-2">
                    {post.caption}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-[#F2B86A] font-mono-tabular">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 fill-current" />
                      {post.likes.toLocaleString()}
                    </span>
                    <span>{post.dateLabel}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =======================================================
          8B. EVENTS CALENDAR & VINTAGE BOOTH TICKETS
      ======================================================= */}
      <BookingTicketSection onBooked={showToast} />

      {/* =======================================================
          9. LOCATION, OPENING HOURS & CONTACT FORM
      ======================================================= */}
      <section id="visit" className="reveal-section bg-[#FCF9F2] py-20 sm:py-24 border-t border-[#2B1810]/10 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            {/* Location & Hours Info */}
            <div className="space-y-8">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#C8232C]">
                  Find the Neon Sign
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#22140F]">
                  Location &amp; Opening Hours
                </h2>
                <p className="text-base text-[#4B3126] leading-relaxed">
                  Walk in for a booth, swing by the chrome counter for pickup, or drop us a message on WhatsApp for group catering and late-night orders.
                </p>
              </div>

              <div className="space-y-5 divide-y divide-[#2B1810]/12">
                <div className="pt-4 first:pt-0 flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#C8232C] mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#22140F]">Address</h3>
                    <p className="text-sm text-[#4B3126] mt-0.5">
                      {RESTAURANT_CONFIG.addressLine1}, {RESTAURANT_CONFIG.addressLine2}
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#C8232C] mt-0.5 shrink-0" />
                  <div className="w-full">
                    <h3 className="font-display text-xl font-semibold text-[#22140F] mb-2">
                      Opening Hours
                    </h3>
                    <ul className="space-y-2 text-sm max-w-md">
                      {RESTAURANT_CONFIG.hours.map((row) => (
                        <li key={row.days} className="flex items-center justify-between gap-4">
                          <span className="text-[#4B3126]">{row.days}</span>
                          <span className="font-mono-tabular text-[#22140F] font-semibold">
                            {row.time}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#C8232C] mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#22140F]">Direct Line</h3>
                    <p className="font-mono-tabular text-sm text-[#4B3126] mt-0.5">
                      {RESTAURANT_CONFIG.phoneDisplay}
                    </p>
                    <a
                      href={`https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(
                        'Hi RETRO BITE! I have a question about an order.'
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-[#C8232C] hover:text-[#A01921] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Chat &amp; Order on WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="p-7 sm:p-9 rounded-2xl bg-[#F6EFE2] border border-[#2B1810]/14 space-y-6">
              <div>
                <h3 className="font-display text-3xl font-bold text-[#22140F]">
                  Drop Us a Note
                </h3>
                <p className="text-sm text-[#5E3F31] mt-1">
                  Booth reservations, private events, or feedback for the kitchen.
                </p>
              </div>

              {contactSent ? (
                <div className="p-6 rounded-xl bg-[#FCF9F2] border border-[#2F6A2E]/35 space-y-3 text-center">
                  <Check className="w-8 h-8 text-[#2F6A2E] mx-auto" />
                  <h4 className="font-display text-2xl text-[#22140F]">Message Sent!</h4>
                  <p className="text-sm text-[#4B3126]">
                    Thanks for writing in. Our diner manager replies within a few hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setContactSent(false)}
                    className="px-4 py-2 rounded-lg bg-[#22140F] text-[#F6EFE2] text-xs font-semibold cursor-pointer"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-[#4B3126] mb-1.5">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Alex Rivera"
                      className="w-full px-4 py-2.5 rounded-lg bg-[#FCF9F2] border border-[#2B1810]/18 text-sm focus:outline-none focus:ring-2 focus:ring-[#C8232C]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-[#4B3126] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                      placeholder="alex@example.com"
                      className="w-full px-4 py-2.5 rounded-lg bg-[#FCF9F2] border border-[#2B1810]/18 text-sm focus:outline-none focus:ring-2 focus:ring-[#C8232C]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-msg" className="block text-xs font-semibold text-[#4B3126] mb-1.5">
                      Message
                    </label>
                    <textarea
                      id="contact-msg"
                      required
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                      placeholder="Tell us about your order, group booth request, or question..."
                      className="w-full px-4 py-2.5 rounded-lg bg-[#FCF9F2] border border-[#2B1810]/18 text-sm focus:outline-none focus:ring-2 focus:ring-[#C8232C] resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-lg bg-[#C8232C] text-[#FCF9F2] text-sm font-semibold hover:bg-[#A01921] transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {/* Slide-Over Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        promoCode={promoCode}
        onApplyPromo={handleApplyPromo}
        whatsappNumber={whatsappNumber}
        onChangeWhatsappNumber={setWhatsappNumber}
      />

      {/* Instagram Lightbox Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#140A07]/80"
          onClick={() => setActivePost(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Gallery preview"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full bg-[#FCF9F2] rounded-2xl overflow-hidden shadow-2xl border border-[#2B1810]/20"
          >
            <button
              type="button"
              onClick={() => setActivePost(null)}
              aria-label="Close gallery preview"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-[#22140F]/85 text-[#F6EFE2] inline-flex items-center justify-center hover:bg-[#C8232C] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-[4/3] w-full overflow-hidden">
              <DishPhoto src={activePost.imageUrl} alt={activePost.caption} crop={activePost.imageCrop} />
            </div>
            <div className="p-6 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#5E3F31]">
                <span className="font-semibold text-[#22140F]">{activePost.handle}</span>
                <span className="font-mono-tabular">
                  {activePost.likes.toLocaleString()} likes · {activePost.dateLabel}
                </span>
              </div>
              <p className="text-sm text-[#2B1810] leading-relaxed">{activePost.caption}</p>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Action Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none transition-all duration-200 ${
          toast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        <div className="px-5 py-2.5 rounded-lg bg-[#22140F] text-[#F6EFE2] text-sm font-medium border border-[#E45E1B]/50 shadow-xl whitespace-nowrap">
          {toast}
        </div>
      </div>
    </div>
  );
}
