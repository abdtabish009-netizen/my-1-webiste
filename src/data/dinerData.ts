export type MenuCategory = 'All' | 'Burgers' | 'Sides' | 'Pizza' | 'Shakes';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All'>;
  description: string;
  price: number;
  prepTime: string;
  calories: string;
  bestSeller?: boolean;
  chefPick?: boolean;
  highlightNote?: string;
  imageUrl: string;
  imageCrop?: 'full' | 'left-half' | 'right-half';
  fallbackAccent: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  date: string;
  quote: string;
  orderedItem: string;
}

export interface DiscountOffer {
  id: string;
  code: string;
  title: string;
  summary: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minSubtotal: number;
  validNote: string;
}

export interface GalleryPost {
  id: string;
  handle: string;
  caption: string;
  likes: number;
  imageUrl: string;
  imageCrop?: 'full' | 'left-half' | 'right-half';
  imagePosition?: string;
  dateLabel: string;
}

export const RESTAURANT_CONFIG = {
  brandName: 'RETRO BITE',
  tagline: 'Old school taste. New school experience.',
  defaultWhatsAppNumber: '15550191982', // Configurable restaurant WhatsApp digits (no + or spaces)
  phoneDisplay: '+1 (555) 019-1982',
  email: 'hello@retrobite.diner',
  addressLine1: '418 Neon Boulevard, Silver Lake',
  addressLine2: 'Los Angeles, CA 90026',
  instagramHandle: '@retrobitediner',
  hours: [
    { days: 'Monday – Thursday', time: '11:00 AM – 11:00 PM' },
    { days: 'Friday – Saturday', time: '11:00 AM – 01:00 AM' },
    { days: 'Sunday', time: '12:00 PM – 10:00 PM' },
  ],
};

export const MENU_IMAGES = {
  classicCheeseburger: '/src/assets/images/classic_cheeseburger_1798354696733.jpg',
  doubleSmashBurger: '/src/assets/images/double_smash_burger_1798354696581.jpg',
  crispyChickenBurger: '/src/assets/images/crispy_chicken_burger_1798354696443.jpg',
  loadedFrenchFries: '/src/assets/images/loaded_french_fries_1798354697093.jpg',
  pepperoniPizza: '/src/assets/images/pepperoni_pizza_1798354698588.jpg',
  milkshakesDuo: '/src/assets/images/milkshakes_duo_1798354697644.jpg',
} as const;

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'classic-cheeseburger',
    name: 'Classic Cheeseburger',
    category: 'Burgers',
    description:
      'Flame-seared prime chuck patty, double-draped American cheddar, crisp leaf lettuce, vine-ripened tomato, house dill pickles, and red onion on a toasted sesame bun.',
    price: 11.5,
    prepTime: '8 min',
    calories: '680 cal',
    bestSeller: true,
    highlightNote: 'House classic since 1982',
    imageUrl: MENU_IMAGES.classicCheeseburger,
    imageCrop: 'full',
    fallbackAccent: '#C8232C',
  },
  {
    id: 'double-smash-burger',
    name: 'Double Smash Burger',
    category: 'Burgers',
    description:
      'Two lacy-edged dry-aged smash patties caramelized on a 450°F flat-top, stacked with melted cheddar, sweet grilled onions, crinkle pickles, and smoky tangerine diner sauce.',
    price: 14.95,
    prepTime: '9 min',
    calories: '890 cal',
    bestSeller: true,
    chefPick: true,
    highlightNote: 'Most ordered combo base',
    imageUrl: MENU_IMAGES.doubleSmashBurger,
    imageCrop: 'full',
    fallbackAccent: '#E45E1B',
  },
  {
    id: 'crispy-chicken-burger',
    name: 'Crispy Chicken Burger',
    category: 'Burgers',
    description:
      '24-hour buttermilk-brined thigh fried until shatter-crisp, tossed with honey-paprika glaze, tangy cabbage slaw, and thick dill chips inside a warm brioche crown.',
    price: 13.25,
    prepTime: '10 min',
    calories: '740 cal',
    bestSeller: true,
    highlightNote: 'Spicy-sweet crunch',
    imageUrl: MENU_IMAGES.crispyChickenBurger,
    imageCrop: 'full',
    fallbackAccent: '#D99126',
  },
  {
    id: 'loaded-french-fries',
    name: 'Loaded French Fries',
    category: 'Sides',
    description:
      'Double-fried Idaho shoestrings piled high in a red wire basket, drenched in velvety aged cheddar sauce, smoky applewood bacon bits, and bright sliced scallions.',
    price: 8.75,
    prepTime: '6 min',
    calories: '620 cal',
    bestSeller: true,
    highlightNote: 'Served with orange dip',
    imageUrl: MENU_IMAGES.loadedFrenchFries,
    imageCrop: 'full',
    fallbackAccent: '#E45E1B',
  },
  {
    id: 'pepperoni-pizza',
    name: 'Pepperoni Pizza',
    category: 'Pizza',
    description:
      '12-inch stone-deck diner pie with slow-simmered San Marzano tomato sauce, bubbling whole-milk mozzarella, crisp cupped charred pepperoni, and crushed wild oregano.',
    price: 17.5,
    prepTime: '14 min',
    calories: '1,120 cal',
    chefPick: true,
    highlightNote: 'Baked in vintage steel pan',
    imageUrl: MENU_IMAGES.pepperoniPizza,
    imageCrop: 'full',
    fallbackAccent: '#C8232C',
  },
  {
    id: 'chocolate-milkshake',
    name: 'Chocolate Milkshake',
    category: 'Shakes',
    description:
      'Hand-spun Madagascar vanilla custard blended thick with dark Dutch cocoa fudge, crowned with whipped cream, warm chocolate drizzle, and a maraschino cherry.',
    price: 6.95,
    prepTime: '4 min',
    calories: '540 cal',
    highlightNote: 'Served in chilled ribbed glass',
    imageUrl: MENU_IMAGES.milkshakesDuo,
    imageCrop: 'left-half',
    fallbackAccent: '#4A2B1D',
  },
  {
    id: 'strawberry-shake',
    name: 'Strawberry Shake',
    category: 'Shakes',
    description:
      'Real California strawberries folded into velvety sweet cream ice cream, swirled with bright berry reduction, whipped peaks, and a fresh halved berry on the rim.',
    price: 6.95,
    prepTime: '4 min',
    calories: '510 cal',
    highlightNote: 'Hand-spun to order',
    imageUrl: MENU_IMAGES.milkshakesDuo,
    imageCrop: 'right-half',
    fallbackAccent: '#C8232C',
  },
];

export const DISCOUNT_OFFERS: DiscountOffer[] = [
  {
    id: 'retro20',
    code: 'RETRO20',
    title: '20% Off First Online Order',
    summary: 'Apply at checkout on any order of $20 or more, pickup or delivery.',
    discountType: 'percent',
    discountValue: 20,
    minSubtotal: 20,
    validNote: 'Active all week',
  },
  {
    id: 'nightbite',
    code: 'NEON5',
    title: '$5 Off Late-Night Cravings',
    summary: 'Save $5 on orders above $25 after 8 PM — burgers, pizza, and thick shakes.',
    discountType: 'fixed',
    discountValue: 5,
    minSubtotal: 25,
    validNote: 'Valid on orders $25+',
  },
  {
    id: 'shakehour',
    code: 'SHAKE10',
    title: '10% Off Duo Orders',
    summary: 'Bring a booth mate and take 10% off orders starting at $15.',
    discountType: 'percent',
    discountValue: 10,
    minSubtotal: 15,
    validNote: 'Combine with any burger',
  },
];

export const CUSTOMER_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Marcus Delgado',
    role: 'Vinyl Collector · Silver Lake',
    rating: 5,
    date: 'October 2026',
    quote:
      'Those lacy crispy edges on the Double Smash Burger brought me straight back to Friday nights in 1986. Ordered online on my walk home and it hit the counter piping hot.',
    orderedItem: 'Double Smash Burger',
  },
  {
    id: 'rev-2',
    name: 'Hannah Cho',
    role: 'Creative Director · Echo Park',
    rating: 5,
    date: 'November 2026',
    quote:
      'Zero gimmick, all flavor. The buttermilk chicken crunch holds up under the slaw and honey-paprika glaze, and the ribbed-glass strawberry shake tastes like actual berries.',
    orderedItem: 'Crispy Chicken Burger & Strawberry Shake',
  },
  {
    id: 'rev-3',
    name: 'Devon Brooks',
    role: 'Sound Engineer · Los Feliz',
    rating: 5,
    date: 'December 2026',
    quote:
      'Loaded fries at midnight after a studio session are basically a ritual now. Charred pepperoni cups on the pizza seal the deal — best late-night diner spot in the neighborhood.',
    orderedItem: 'Loaded French Fries & Pepperoni Pizza',
  },
];

export const GALLERY_POSTS: GalleryPost[] = [
  {
    id: 'ig-1',
    handle: '@retrobitediner',
    caption: 'Sesame crown, melted cheddar, zero shortcuts. The original 1982 build.',
    likes: 1482,
    imageUrl: MENU_IMAGES.classicCheeseburger,
    imageCrop: 'full',
    dateLabel: '2 days ago',
  },
  {
    id: 'ig-2',
    handle: '@retrobitediner',
    caption: 'Friday flat-top smash session. Double crust, double drip.',
    likes: 2190,
    imageUrl: MENU_IMAGES.doubleSmashBurger,
    imageCrop: 'full',
    dateLabel: '4 days ago',
  },
  {
    id: 'ig-3',
    handle: '@retrobitediner',
    caption: 'That blistered mozzarella stretch straight out of the steel pan.',
    likes: 1874,
    imageUrl: MENU_IMAGES.pepperoniPizza,
    imageCrop: 'full',
    dateLabel: '1 week ago',
  },
  {
    id: 'ig-4',
    handle: '@retrobitediner',
    caption: 'Golden hour fries with smoky bacon and aged cheddar pour.',
    likes: 1326,
    imageUrl: MENU_IMAGES.loadedFrenchFries,
    imageCrop: 'full',
    dateLabel: '1 week ago',
  },
  {
    id: 'ig-5',
    handle: '@retrobitediner',
    caption: 'Honey-paprika crunch stacked sky high. Ask for extra pickles.',
    likes: 1645,
    imageUrl: MENU_IMAGES.crispyChickenBurger,
    imageCrop: 'full',
    dateLabel: '2 weeks ago',
  },
  {
    id: 'ig-6',
    handle: '@retrobitediner',
    caption: 'Two straws, two moods: dark Dutch cocoa or fresh California berry.',
    likes: 2431,
    imageUrl: MENU_IMAGES.milkshakesDuo,
    imageCrop: 'full',
    dateLabel: '2 weeks ago',
  },
];

export const STORY_MILESTONES = [
  {
    year: '1982',
    title: 'The First Neon Switch',
    body: 'Opened as a 16-stool corner counter off Neon Boulevard with one cast-iron flat-top, a cherry-red jukebox, and a strict fresh-never-frozen grind.',
  },
  {
    year: '1994',
    title: 'Secret Sauce & Steel Pans',
    body: 'Our smoky tangerine diner sauce went on the house menu alongside blistered 12-inch pepperoni pies baked inside seasoned steel pans.',
  },
  {
    year: '2011',
    title: 'Hand-Spun Fountain Revival',
    body: 'We restored two chrome spindle mixers from 1979 to spin real custard chocolate and California strawberry shakes thick enough to bend a straw.',
  },
  {
    year: '2026',
    title: 'Old School, New School',
    body: 'Today Retro Bite pairs that exact 1982 griddle craft with an interactive 3D menu, instant pickup, and one-tap WhatsApp ordering.',
  },
];
