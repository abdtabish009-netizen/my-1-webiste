import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { DISCOUNT_OFFERS, type MenuItem } from '../data/dinerData';
import { DishPhoto } from './DishPhoto';

export interface CartEntry {
  item: MenuItem;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartEntry[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  promoCode: string;
  onApplyPromo: (code: string) => { ok: boolean; message: string };
  whatsappNumber: string;
  onChangeWhatsappNumber: (value: string) => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  promoCode,
  onApplyPromo,
  whatsappNumber,
  onChangeWhatsappNumber,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [address, setAddress] = useState('');
  const [orderReceipt, setOrderReceipt] = useState<{ orderNo: string; total: number } | null>(null);
  const [showConfig, setShowConfig] = useState(false);

  const subtotal = items.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
  const activeOffer = DISCOUNT_OFFERS.find(
    (offer) => offer.code.toUpperCase() === promoCode.toUpperCase() && subtotal >= offer.minSubtotal
  );
  const discountAmount = activeOffer
    ? activeOffer.discountType === 'percent'
      ? (subtotal * activeOffer.discountValue) / 100
      : Math.min(subtotal, activeOffer.discountValue)
    : 0;
  const taxable = Math.max(0, subtotal - discountAmount);
  const deliveryFee = fulfillment === 'delivery' && items.length > 0 ? 3.5 : 0;
  const tax = taxable * 0.085;
  const total = taxable + tax + deliveryFee;

  const cleanWaDigits = whatsappNumber.replace(/\D/g, '') || '15550191982';

  const whatsappMessage = (() => {
    const lines = [
      `Hi RETRO BITE! I'd like to place a ${fulfillment} order:`,
      '',
      ...items.map(
        (entry) =>
          `• ${entry.quantity}x ${entry.item.name} — $${(entry.item.price * entry.quantity).toFixed(2)}`
      ),
      '',
      `Subtotal: $${subtotal.toFixed(2)}`,
      activeOffer ? `Promo (${activeOffer.code}): -$${discountAmount.toFixed(2)}` : '',
      deliveryFee > 0 ? `Delivery: $${deliveryFee.toFixed(2)}` : '',
      `Tax: $${tax.toFixed(2)}`,
      `Total: $${total.toFixed(2)}`,
      customerName ? `Name: ${customerName}` : '',
      fulfillment === 'delivery' && address ? `Address: ${address}` : '',
    ].filter(Boolean);
    return encodeURIComponent(lines.join('\n'));
  })();

  const whatsappHref = `https://wa.me/${cleanWaDigits}?text=${whatsappMessage}`;

  const handlePromoSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onApplyPromo(promoInput.trim().toUpperCase());
    setPromoFeedback(res);
  };

  const handlePlaceOrder = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    const orderNo = `RB-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderReceipt({ orderNo, total });
    onClearCart();
  };

  const handleClose = () => {
    setOrderReceipt(null);
    onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
      aria-hidden={!open}
    >
      {/* Dimmed Backdrop */}
      <div
        onClick={handleClose}
        className="absolute inset-0 bg-[#160B07]/70 transition-opacity"
      />

      {/* Slide-Over Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your diner order cart"
        className={`absolute top-0 right-0 h-full w-full max-w-md bg-[#FCF9F2] text-[#22140F] border-l border-[#2B1810]/15 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="diner-checker-cherry shrink-0" aria-hidden="true" />

        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2B1810]/12 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C8232C]" />
            <h2 className="font-display text-2xl font-bold tracking-tight">Your Order</h2>
            <span className="font-mono-tabular text-xs text-[#5E3F31]">
              ({items.reduce((acc, e) => acc + e.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#2B1810] hover:bg-[#E8DEC9]/70 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {orderReceipt ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-14 h-14 text-[#C8232C] mx-auto" />
              <h3 className="font-display text-3xl font-bold text-[#22140F]">
                Order Firing on the Grill
              </h3>
              <p className="text-sm text-[#4B3126] max-w-xs mx-auto leading-relaxed">
                Your order <strong className="font-mono-tabular text-[#22140F]">#{orderReceipt.orderNo}</strong> totaling{' '}
                <strong className="font-mono-tabular text-[#C8232C]">${orderReceipt.total.toFixed(2)}</strong> is confirmed for {fulfillment}.
                Expect sizzling freshness in about 15–20 minutes.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-4 inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#22140F] text-[#F6EFE2] text-sm font-semibold hover:bg-[#341E16] transition-colors cursor-pointer"
              >
                Back to Diner
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag className="w-10 h-10 text-[#5E3F31]/40 mx-auto" />
              <h3 className="font-display text-2xl font-semibold text-[#22140F]">
                Your tray is empty
              </h3>
              <p className="text-sm text-[#5E3F31] max-w-xs mx-auto">
                Add a smash burger, loaded fries, or a hand-spun milkshake from the menu to get started.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#C8232C] text-[#FCF9F2] text-sm font-semibold hover:bg-[#A01921] transition-colors cursor-pointer"
              >
                Explore Menu
              </button>
            </div>
          ) : (
            <>
              {/* Itemized List */}
              <ul className="divide-y divide-[#2B1810]/10">
                {items.map(({ item, quantity }) => (
                  <li key={item.id} className="py-4 first:pt-0 flex gap-3.5 items-start">
                    <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 border border-[#2B1810]/10">
                      <DishPhoto src={item.imageUrl} alt={item.name} crop={item.imageCrop} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-[#22140F] leading-snug truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1 text-[#5E3F31] hover:text-[#C8232C] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#5E3F31] mb-2.5">
                        ${item.price.toFixed(2)} each
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-[#2B1810]/18 bg-[#F6EFE2]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#E8DEC9] rounded-l-lg transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono-tabular text-xs font-bold">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#E8DEC9] rounded-r-lg transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-mono-tabular text-sm font-bold text-[#22140F]">
                          ${(item.price * quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Promo Code Form */}
              <form onSubmit={handlePromoSubmit} className="pt-3 border-t border-[#2B1810]/10 space-y-2">
                <label htmlFor="cart-promo" className="text-xs font-semibold text-[#4B3126] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#E45E1B]" />
                  Promo Code (try RETRO20, NEON5, or SHAKE10)
                </label>
                <div className="flex gap-2">
                  <input
                    id="cart-promo"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter code"
                    className="flex-1 px-3 py-2 text-sm bg-[#F6EFE2] border border-[#2B1810]/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C8232C]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#22140F] text-[#F6EFE2] text-xs font-semibold hover:bg-[#341E16] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoFeedback && (
                  <p className={`text-xs ${promoFeedback.ok ? 'text-[#2F6A2E]' : 'text-[#C8232C]'}`}>
                    {promoFeedback.message}
                  </p>
                )}
                {activeOffer && (
                  <p className="text-xs text-[#2F6A2E] font-medium">
                    Active: {activeOffer.code} — saving ${discountAmount.toFixed(2)}
                  </p>
                )}
              </form>

              {/* Pickup / Delivery & Quick Details */}
              <form id="checkout-form" onSubmit={handlePlaceOrder} className="pt-3 border-t border-[#2B1810]/10 space-y-3">
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#E8DEC9]/75 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setFulfillment('pickup')}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      fulfillment === 'pickup'
                        ? 'bg-[#FCF9F2] text-[#22140F] shadow-sm'
                        : 'text-[#5E3F31] hover:text-[#22140F]'
                    }`}
                  >
                    Counter Pickup
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillment('delivery')}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      fulfillment === 'delivery'
                        ? 'bg-[#FCF9F2] text-[#22140F] shadow-sm'
                        : 'text-[#5E3F31] hover:text-[#22140F]'
                    }`}
                  >
                    Delivery (+$3.50)
                  </button>
                </div>

                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name for the ticket"
                  aria-label="Your name"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6EFE2] border border-[#2B1810]/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C8232C]"
                />
                {fulfillment === 'delivery' && (
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street address & apt"
                    aria-label="Delivery address"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6EFE2] border border-[#2B1810]/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C8232C]"
                  />
                )}
              </form>

              {/* Configurable WhatsApp Destination Number */}
              <div className="pt-2 border-t border-[#2B1810]/10">
                <button
                  type="button"
                  onClick={() => setShowConfig((v) => !v)}
                  className="text-xs text-[#5E3F31] underline underline-offset-4 hover:text-[#22140F] cursor-pointer"
                >
                  {showConfig ? 'Hide WhatsApp number setting' : 'Configure restaurant WhatsApp number'}
                </button>
                {showConfig && (
                  <div className="mt-2 space-y-1">
                    <label htmlFor="wa-config" className="text-xs text-[#4B3126] block">
                      Digits with country code (e.g., 15550191982)
                    </label>
                    <input
                      id="wa-config"
                      type="tel"
                      value={whatsappNumber}
                      onChange={(e) => onChangeWhatsappNumber(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono-tabular bg-[#F6EFE2] border border-[#2B1810]/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C8232C]"
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer Totals & Actions */}
        {!orderReceipt && items.length > 0 && (
          <div className="px-6 py-5 bg-[#F6EFE2] border-t border-[#2B1810]/15 space-y-3 shrink-0">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#4B3126]">
                <span>Subtotal</span>
                <span className="font-mono-tabular">${subtotal.toFixed(2)}</span>
              </div>
              {activeOffer && (
                <div className="flex justify-between text-[#2F6A2E]">
                  <span>Discount ({activeOffer.code})</span>
                  <span className="font-mono-tabular">-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              {deliveryFee > 0 && (
                <div className="flex justify-between text-[#4B3126]">
                  <span>Delivery</span>
                  <span className="font-mono-tabular">${deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4B3126]">
                <span>Estimated Tax</span>
                <span className="font-mono-tabular">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#22140F] pt-2 border-t border-[#2B1810]/12">
                <span>Total</span>
                <span className="font-mono-tabular text-[#C8232C]">${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="submit"
                form="checkout-form"
                className="w-full py-3.5 rounded-lg bg-[#C8232C] text-[#FCF9F2] text-sm font-semibold hover:bg-[#A01921] transition-colors cursor-pointer"
              >
                Order Now · ${total.toFixed(2)}
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-lg bg-[#22140F] text-[#F6EFE2] text-sm font-semibold hover:bg-[#341E16] transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#E45E1B]" />
                Order on WhatsApp
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
