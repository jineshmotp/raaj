import type { Category } from './pieces.ts';

// Shop details. Change them here; the whole page follows.
export const SHOP = {
  address: 'Peak Vista Tower, Near Bus Stop, Kothakurssi, Panamanna, Kerala - 679501',
  shortAddress: 'Peak Vista Tower, Near Bus Stop, Kothakurssi',
  geo: '10.826323,76.348296', // exact shop pin (lat, long given by the owner, 2026-12-10); every map uses this
  primaryPhone: '+91 88481 10535',
  secondaryPhone: '+91 90481 10535',
  whatsappNumber: '918848110535',
  email: 'raajfancy22@gmail.com',
  weekdayHours: 'Monday – Saturday: 09:00 AM – 09:00 PM', // the table and "Open now" both read these two lines
  sundayHours: 'Sunday: 10:00 AM – 07:00 PM',
  instagramUrl: 'https://www.instagram.com/raaj.fancy/',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61592427685760',
};

export const NEWS = ['Open all 7 days', 'Bridal jewellery on rent', 'Gold covering ornaments', 'Genuine cosmetics', 'Gifts and toys', `WhatsApp ${SHOP.primaryPhone}`, SHOP.shortAddress];

export type Reel = { video: string; poster: string };
export type Moment = { full: string; cap: string; video?: string; tall?: boolean };
export type Mood = { name: string; note: string; image: string; at?: string; size?: string; href?: string; cat?: Category };

// Short silent clips of real @raaj.fancy reels. A tap opens the Instagram profile.
export const REELS: Reel[] = [1, 2, 3, 4, 5].map((n) => ({ video: `assets/reels/reel${n}.mp4`, poster: `assets/reels/reel${n}.jpg` }));

// The inauguration, in the order they are shown: outside from far, the shop front, inside, people, then purchases. The film stands beside the photos and opens alone. tall: a portrait photo.
export const MOMENTS: Moment[] = [
  { full: 'assets/opening/06.jpg', video: 'assets/opening/06.mp4?v=2', cap: 'The inauguration film' },
  { full: 'assets/opening/01.jpg', cap: 'The Raaj Fancy shop front at Peak Vista Tower' },
  { full: 'assets/opening/07.jpg', cap: 'The shop front, with toys, gifts and flowers in the windows' },
  { full: 'assets/opening/08.jpg', cap: 'Inside the shop, with necklace sets on the back wall' },
  { full: 'assets/opening/04.jpg?v=2', cap: 'Family and guests inside the shop' },
  { full: 'assets/opening/05.jpg', cap: 'Children at the counter beside the lit lamp', tall: true },
  { full: 'assets/opening/02.jpg', cap: 'The first sale at the counter' },
  { full: 'assets/opening/03.jpg', cap: 'Handing over the first purchase' },
];

const photo = (id: string, w = 700) => `https://images.unsplash.com/photo-${id}?w=${w}&auto=format&fit=crop&q=80`;
// href: a section to open. cat: the pieces to show on the rail.
export const MOODS: Mood[] = [
  { name: 'Bridal', note: 'Sets on rent', image: photo('1600685890506-593fdf55949b', 500), href: '#look' },
  { name: 'Temple', note: 'Classic gold tones', image: photo('1601121141461-9d6647bca1ed'), at: '22% 50%', cat: 'rental jewellery' },
  { name: 'Fancy ornaments', note: 'Bangles, jhumkas, clips', image: photo('1690175867343-2af70ea57537'), at: '62% 50%', cat: 'fancy ornaments' },
  { name: 'Cosmetics', note: 'Shades and scents', image: 'assets/ui/store-2x.webp', at: '71% 46%', size: '560%', cat: 'cosmetics' },
  { name: 'Gifts', note: 'Wrapped and ready', image: photo('1549465220-1a8b9238cd48'), cat: 'gift accessories' },
  { name: 'Toys', note: 'For the little ones', image: photo('1602734846297-9299fc2d4703'), cat: 'toys' },
];
