import { useMemo, useState, type FormEvent } from 'react';
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Ticket, Users } from 'lucide-react';

interface EventItem {
  id: string;
  title: string;
  dayLabel: string;
  time: string;
  priceLabel: string;
  description: string;
}

interface BookedTicket {
  code: string;
  eventTitle: string;
  dateLabel: string;
  time: string;
  guests: number;
  guestName: string;
}

const DINER_EVENTS: EventItem[] = [
  {
    id: 'vinyl-night',
    title: 'Vinyl & Smash Night',
    dayLabel: 'Every Friday',
    time: '8:00 PM',
    priceLabel: 'Free Booth Pass',
    description: 'Live 1980s synth-pop & soul vinyl sets paired with double-smash combo deals.',
  },
  {
    id: 'shake-social',
    title: 'Midnight Milkshake Social',
    dayLabel: 'Every Saturday',
    time: '9:30 PM',
    priceLabel: '$12 Tasting Pass',
    description: 'Sample seasonal custard shakes and take home a commemorative diner coaster.',
  },
  {
    id: 'cruise-in',
    title: 'Chrome Classic Car Sunday',
    dayLabel: 'Every Sunday',
    time: '4:00 PM',
    priceLabel: 'Free Entry',
    description: 'Retro cruisers outside the neon lot, outdoor fries bar, and golden-hour DJ set.',
  },
];

const TIME_SLOTS = ['5:30 PM', '6:30 PM', '7:30 PM', '8:30 PM', '9:30 PM'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function BookingTicketSection({ onBooked }: { onBooked?: (msg: string) => void }) {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[2]);
  const [selectedEventId, setSelectedEventId] = useState(DINER_EVENTS[0].id);
  const [guests, setGuests] = useState(2);
  const [guestName, setGuestName] = useState('');

  const [myTickets, setMyTickets] = useState<BookedTicket[]>(() => {
    try {
      const saved = localStorage.getItem('retro_bite_tickets');
      if (saved) return JSON.parse(saved) as BookedTicket[];
    } catch {
      // Ignore storage restrictions
    }
    return [];
  });

  const [latestTicket, setLatestTicket] = useState<BookedTicket | null>(null);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedDay(1);
  };

  const handleReserve = (e: FormEvent) => {
    e.preventDefault();
    const ev = DINER_EVENTS.find((x) => x.id === selectedEventId) || DINER_EVENTS[0];
    const dateLabel = `${MONTH_NAMES[viewMonth].slice(0, 3)} ${selectedDay}, ${viewYear}`;
    const ticket: BookedTicket = {
      code: `RB-${Math.floor(10000 + Math.random() * 89999)}`,
      eventTitle: ev.title,
      dateLabel,
      time: selectedSlot,
      guests,
      guestName: guestName.trim() || 'Diner Guest',
    };
    const next = [ticket, ...myTickets].slice(0, 5);
    setMyTickets(next);
    setLatestTicket(ticket);
    setGuestName('');
    try {
      localStorage.setItem('retro_bite_tickets', JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    onBooked?.(`Booth ticket ${ticket.code} confirmed for ${dateLabel}`);
  };

  const activeEvent = DINER_EVENTS.find((ev) => ev.id === selectedEventId) || DINER_EVENTS[0];

  return (
    <section
      id="tickets"
      className="relative reveal-section bg-[#2B1711] text-[#F6EFE2] py-20 sm:py-24 overflow-hidden scroll-mt-16"
    >
      {/* Subtle rotating vintage sunburst aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 -right-48 w-[640px] h-[640px] rounded-full diner-sunburst animate-slow-spin opacity-80"
      />
      <div className="diner-chrome-divider absolute top-0 inset-x-0" aria-hidden="true" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#F2B86A] flex items-center gap-1.5">
              <Ticket className="w-4 h-4" />
              Events Calendar &amp; Booth Passes
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight [text-wrap:balance]">
              Reserve a Booth or Claim a Diner Ticket
            </h2>
            <p className="text-sm sm:text-base text-[#E8DEC9]/82">
              Pick a date on the calendar, choose an event night or dinner slot, and generate an instant vintage admission stub saved to your device.
            </p>
          </div>
          {myTickets.length > 0 && (
            <div className="font-mono-tabular text-xs text-[#F2B86A]">
              {myTickets.length} saved pass{myTickets.length === 1 ? '' : 'es'} in your wallet
            </div>
          )}
        </div>

        {/* Event selector strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {DINER_EVENTS.map((ev) => {
            const active = ev.id === selectedEventId;
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => setSelectedEventId(ev.id)}
                className={`text-left p-5 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#3C2118] border-[#E45E1B] shadow-[0_12px_28px_-14px_rgba(228,94,27,0.55)]'
                    : 'bg-[#22140F]/80 border-[#F6EFE2]/14 hover:border-[#F2B86A]/55'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-[#F2B86A] mb-2">
                  <span>{ev.dayLabel} · {ev.time}</span>
                  <span className="font-mono-tabular">{ev.priceLabel}</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-[#FCF9F2]">{ev.title}</h3>
                <p className="text-xs text-[#E8DEC9]/78 mt-1.5 leading-relaxed">
                  {ev.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Monthly Calendar */}
          <div className="lg:col-span-5 bg-[#22140F] border border-[#F6EFE2]/15 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2 font-display text-2xl font-bold">
                <CalendarDays className="w-5 h-5 text-[#E45E1B]" />
                {MONTH_NAMES[viewMonth]} {viewYear}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Previous month"
                  className="w-9 h-9 rounded-lg border border-[#F6EFE2]/15 inline-flex items-center justify-center hover:bg-[#3C2118] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label="Next month"
                  className="w-9 h-9 rounded-lg border border-[#F6EFE2]/15 inline-flex items-center justify-center hover:bg-[#3C2118] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-mono-tabular text-[#E8DEC9]/60 mb-2">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="py-1">{wd}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstWeekday }).map((_, i) => (
                <div key={`pad-${i}`} aria-hidden="true" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const isSelected = day === selectedDay;
                const isPast =
                  viewYear < today.getFullYear() ||
                  (viewYear === today.getFullYear() && viewMonth < today.getMonth()) ||
                  (viewYear === today.getFullYear() &&
                    viewMonth === today.getMonth() &&
                    day < today.getDate());
                const isWeekend = new Date(viewYear, viewMonth, day).getDay() >= 5;

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={isPast}
                    onClick={() => setSelectedDay(day)}
                    className={`h-10 rounded-lg font-mono-tabular text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-[#C8232C] text-[#FCF9F2] shadow-md scale-[1.04] cursor-pointer'
                        : isPast
                        ? 'text-[#E8DEC9]/22 cursor-not-allowed'
                        : isWeekend
                        ? 'bg-[#3C2118]/90 text-[#F2B86A] hover:bg-[#E45E1B] hover:text-[#FCF9F2] cursor-pointer'
                        : 'text-[#F6EFE2]/88 hover:bg-[#3C2118] cursor-pointer'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#E8DEC9]/62 mt-4">
              Warm highlighted dates indicate live weekend events &amp; late-night hours.
            </p>
          </div>

          {/* Booking Form & Live Vintage Ticket Stub */}
          <div className="lg:col-span-7 space-y-6">
            <form
              onSubmit={handleReserve}
              className="bg-[#341E16] border border-[#F6EFE2]/15 rounded-2xl p-6 sm:p-7 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ticket-name" className="block text-xs font-semibold text-[#F2B86A] mb-1.5">
                    Name on Ticket
                  </label>
                  <input
                    id="ticket-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Jordan Patel"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#22140F] border border-[#F6EFE2]/20 text-sm text-[#F6EFE2] placeholder:text-[#E8DEC9]/45 focus:outline-none focus:ring-2 focus:ring-[#E45E1B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#F2B86A] mb-1.5">
                    Booth Party Size
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 4, 6].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setGuests(n)}
                        className={`flex-1 py-2.5 rounded-lg text-xs font-mono-tabular font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-1 ${
                          guests === n
                            ? 'bg-[#E45E1B] text-[#FCF9F2]'
                            : 'bg-[#22140F] text-[#E8DEC9] border border-[#F6EFE2]/15 hover:border-[#E45E1B]'
                        }`}
                      >
                        <Users className="w-3 h-3" />
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#F2B86A] mb-2">
                  Select Time Slot
                </span>
                <div className="flex flex-wrap gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`px-4 py-2 rounded-lg font-mono-tabular text-xs font-semibold transition-colors cursor-pointer ${
                        selectedSlot === slot
                          ? 'bg-[#C8232C] text-[#FCF9F2]'
                          : 'bg-[#22140F] text-[#E8DEC9] border border-[#F6EFE2]/15 hover:border-[#F2B86A]'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-lg bg-[#C8232C] text-[#FCF9F2] text-sm font-semibold hover:bg-[#A01921] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Ticket className="w-4 h-4" />
                Claim Ticket · {MONTH_NAMES[viewMonth].slice(0, 3)} {selectedDay} at {selectedSlot}
              </button>
            </form>

            {/* Live Vintage Perforated Ticket Preview */}
            <div className="diner-ticket-card rounded-xl text-[#22140F] overflow-hidden shadow-[0_18px_40px_-14px_rgba(0,0,0,0.6)] border border-[#D99126]/55">
              <div className="flex flex-col sm:flex-row">
                <div className="flex-1 p-6 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono-tabular text-[#C8232C] font-bold">
                    <span>ADMIT {latestTicket ? latestTicket.guests : guests} · RETRO BITE</span>
                    <span>
                      {latestTicket ? latestTicket.code : 'PREVIEW'}
                    </span>
                  </div>
                  <h3 className="font-display text-3xl font-bold tracking-tight text-[#22140F]">
                    {latestTicket ? latestTicket.eventTitle : activeEvent.title}
                  </h3>
                  <p className="text-xs text-[#5E3F31]">
                    {latestTicket ? `Reserved for ${latestTicket.guestName}` : 'Fill out the form above to lock in your booth'}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-mono-tabular text-[#22140F]">
                    <span>
                      {latestTicket
                        ? latestTicket.dateLabel
                        : `${MONTH_NAMES[viewMonth].slice(0, 3)} ${selectedDay}, ${viewYear}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{latestTicket ? latestTicket.time : selectedSlot}</span>
                    <span aria-hidden="true">·</span>
                    <span>418 Neon Blvd</span>
                  </div>
                </div>
                <div className="sm:w-44 bg-[#C8232C] text-[#FCF9F2] p-5 flex flex-col items-center justify-center text-center border-t-2 sm:border-t-0 sm:border-l-2 border-dashed border-[#FCF9F2]/60 gap-1.5">
                  {latestTicket ? (
                    <>
                      <CheckCircle2 className="w-7 h-7 text-[#F2B86A]" />
                      <span className="font-display text-xl tracking-wide">CONFIRMED</span>
                      <span className="font-mono-tabular text-[11px] opacity-90">
                        Show at counter
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-display text-2xl tracking-wider">EST. 1982</span>
                      <span className="font-mono-tabular text-[11px] opacity-85">
                        VIP BOOTH STUB
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
