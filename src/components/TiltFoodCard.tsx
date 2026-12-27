import { useRef, useState, type MouseEvent } from 'react';
import { Check, Plus } from 'lucide-react';
import type { MenuItem } from '../data/dinerData';
import { DishPhoto } from './DishPhoto';

interface TiltFoodCardProps {
  item: MenuItem;
  onAddToCart: (item: MenuItem) => void;
  quantityInCart?: number;
}

export function TiltFoodCard({ item, onAddToCart, quantityInCart = 0 }: TiltFoodCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [tiltStyle, setTiltStyle] = useState({ transform: 'perspective(900px) rotateX(0deg) rotateY(0deg)' });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [justAdded, setJustAdded] = useState(false);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 7;
    const ry = (px - 0.5) * 9;
    setTiltStyle({
      transform: `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`,
    });
    setGlare({ x: px * 100, y: py * 100, opacity: 0.14 });
  };

  const handleMouseLeave = () => {
    setTiltStyle({ transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)' });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  const handleAdd = () => {
    onAddToCart(item);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 950);
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={tiltStyle}
      className="group relative flex flex-col h-full bg-[#FCF9F2] rounded-xl overflow-hidden border border-[#2B1810]/12 shadow-[0_8px_24px_-12px_rgba(34,20,15,0.22)] transition-[transform,box-shadow] duration-200 ease-out hover:shadow-[0_18px_36px_-14px_rgba(34,20,15,0.3)] will-change-transform"
    >
      {/* Subtle interactive specular glare on tilt */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 244, 224, 0.85), transparent 58%)`,
        }}
      />

      {/* Uniform 4:3 Photorealistic Food Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#2B1810]/10">
        <DishPhoto
          src={item.imageUrl}
          alt={item.name}
          crop={item.imageCrop}
          fallbackAccent={item.fallbackAccent}
          loading="lazy"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#22140F]/50 to-transparent pointer-events-none"
        />
      </div>

      {/* Card Body — Identical field order & zero-pill metadata */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        <div className="flex items-center gap-2 text-xs text-[#5E3F31]">
          <span>{item.category}</span>
          <span aria-hidden="true">·</span>
          <span>{item.prepTime}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{item.calories}</span>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-2xl font-semibold tracking-tight text-[#22140F] leading-tight">
            {item.name}
          </h3>
          <span className="font-mono-tabular text-base font-bold text-[#C8232C] whitespace-nowrap shrink-0">
            ${item.price.toFixed(2)}
          </span>
        </div>

        <p className="text-sm text-[#4B3126] leading-relaxed flex-1">
          {item.description}
        </p>

        <div className="pt-3 mt-1 border-t border-[#2B1810]/10 flex items-center justify-between gap-3">
          <span className="text-xs text-[#6B4A3B] truncate">
            {item.highlightNote || (item.bestSeller ? 'Diner favorite' : 'Made to order')}
          </span>
          <button
            type="button"
            onClick={handleAdd}
            data-cursor="Add"
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8232C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F2] cursor-pointer ${
              justAdded
                ? 'bg-[#22140F] text-[#F6EFE2]'
                : 'bg-[#C8232C] text-[#FCF9F2] hover:bg-[#A01921] active:scale-[0.97]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" />
                Added
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                {quantityInCart > 0 ? `Add (${quantityInCart})` : 'Add to Cart'}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
