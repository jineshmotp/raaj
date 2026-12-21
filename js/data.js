// Raaj Fancy static catalogue — edit this file to change products, prices, photos or shop details.
// Product fields: id, name, category, price, (rental items: perDay + deposit), rating, reviews,
// badge ('New' | 'Bestseller' | 'Bridal'), description, image, inStock.
// NOTE: prices, rental rates and deposits below are SAMPLE values — change them to the shop's real prices.
const U = (id, w = 700) => `https://images.unsplash.com/photo-${id}?w=${w}&auto=format&fit=crop&q=80`;

window.STORE = {
  storeName: 'RAAJ FANCY',
  tagline: 'Fancy, Cosmetics & Gifts',
  slogan: 'Style Your Life…',
  address: 'Peak Vista Tower, Near Bus Stop, Kothakurssi, Panamanna, Kerala - 679501',
  shortAddress: 'Peak Vista Tower, Near Bus Stop, Kothakurssi',
  geo: '10.826323,76.348296', // exact shop pin (lat, long given by the owner, 2026-12-10); every map uses this
  plusCode: 'R8GX+88Q Kothakurussi, Kerala 679501', // old, not used for maps any more
  primaryPhone: '+91 88481 10535',
  secondaryPhone: '+91 90481 10535',
  whatsappNumber: '918848110535',
  email: 'raajfancy22@gmail.com',
  weekdayHours: 'Monday – Saturday: 09:00 AM – 09:00 PM',
  sundayHours: 'Sunday: 10:00 AM – 07:00 PM',
  instagramHandle: '@raaj.fancy',
  instagramUrl: 'https://www.instagram.com/raaj.fancy/',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61592427685760',
  youtubeUrl: '', // add the YouTube channel link here when there is one
  grandOpening: '2026-12-14T10:00:00+05:30'
};

// Short silent clips of real @raaj.fancy reels (assets/reels/). They autoplay on the site;
// clicking any card opens the Instagram profile. Add more as { video, poster }.
window.INSTAGRAM_REELS = [
  { video: 'assets/reels/reel1.mp4', poster: 'assets/reels/reel1.jpg' },
  { video: 'assets/reels/reel2.mp4', poster: 'assets/reels/reel2.jpg' },
  { video: 'assets/reels/reel3.mp4', poster: 'assets/reels/reel3.jpg' },
  { video: 'assets/reels/reel4.mp4', poster: 'assets/reels/reel4.jpg' },
  { video: 'assets/reels/reel5.mp4', poster: 'assets/reels/reel5.jpg' }
];

// Grand-opening slider (the section right after the countdown screen). While OPENING_GALLERY is empty the
// section shows the invitation card; as soon as it has photos the slider replaces the card.
// Inauguration photos go in assets/opening/ and are listed here, newest/best first; they show before the
// standard slides. Each item is a path or { src, caption }. Any shape of photo works (portrait or landscape).
window.OPENING_GALLERY = [
  // inauguration reel with original copyright-free music (14 Dec); starts muted, the speaker button turns sound on.
  // poster = shop-front frame; ?v=2 so browsers don't reuse the earlier silent copy. Leads the slider.
  { src: 'assets/opening/06.jpg', video: 'assets/opening/06.mp4?v=2', sound: true },
  { src: 'assets/opening/01.jpg' }, // shop front, Peak Vista Tower
  { src: 'assets/opening/02.jpg' }, // first sale at the counter
  { src: 'assets/opening/03.jpg' }, // handing over the purchase
  { src: 'assets/opening/04.jpg?v=2' }, // family and guests inside the shop (owner's new version, 14 Dec; ?v beats the old cached photo)
  { src: 'assets/opening/05.jpg' }  // kids at the counter by the lit nilavilakku (portrait)
];
// Extra slides that follow the inauguration photos. Empty since 14 Dec 2026: the owner wants only the 4
// inauguration photos in the slider (the store photo and poster were here before; the files are still in assets/).
window.OPENING_SLIDES = [];

window.CATEGORIES = [
  { id: 'fancy ornaments', label: 'Fancy Ornaments', image: U('1762686130435-897de4b26aac', 600), blurb: 'Ornaments for every occasion' },
  { id: 'rental jewellery', label: 'Rental Jewellery', image: U('1748332505463-b2fd1ce28e07', 600), blurb: 'Perfect rental for your big day' },
  { id: 'cosmetics', label: 'Cosmetics', image: U('1522335789203-aabd1fc54bc9', 600), blurb: 'All for your beauty & care' },
  { id: 'gift accessories', label: 'Gifts', image: U('1549465220-1a8b9238cd48', 600), blurb: 'Meaningful gifts for loved ones' },
  { id: 'toys', label: 'Toys', image: U('1596461404969-9ae70f2830c1', 600), blurb: 'Fun toys for all ages' }
];

window.PRODUCTS = [
  // ── RENTAL JEWELLERY ─────────────────────────────
  { id: 'r1', name: 'Royal Bridal Necklace Set', category: 'rental jewellery', price: 6500, perDay: 1500, deposit: 3000, rating: 4.9, reviews: 38, badge: 'Bridal',
    description: 'Grand gold-tone bridal necklace with matching earrings, cleaned and checked before every booking. Ideal for wedding and reception.', image: U('1748332505463-b2fd1ce28e07'), inStock: true },
  { id: 'r2', name: 'Kundan Choker & Earrings', category: 'rental jewellery', price: 4800, perDay: 1100, deposit: 2500, rating: 4.8, reviews: 26, badge: 'Bridal',
    description: 'Statement kundan-style choker with drop earrings. Perfect for engagement and reception looks.', image: U('1742627032795-1dfb552448ce'), inStock: true },
  { id: 'r3', name: 'Stone Studded Party Necklace', category: 'rental jewellery', price: 3800, perDay: 900, deposit: 2000, rating: 4.7, reviews: 19, badge: 'New',
    description: 'Sparkling stone-studded necklace and earring set for receptions and parties. Rent for the day, return after the function.', image: U('1721103418939-5112f0ccfac8'), inStock: true },
  { id: 'r4', name: 'Traditional Beaded Haram', category: 'rental jewellery', price: 3200, perDay: 750, deposit: 1500, rating: 4.8, reviews: 22,
    description: 'Long gold-and-red beaded haram in the classic Kerala style. Pairs beautifully with kasavu and silk sarees.', image: U('1600862754152-80a263dd564f'), inStock: true },
  { id: 'r5', name: 'Bridal Crown & Head Set', category: 'rental jewellery', price: 2800, perDay: 650, deposit: 1500, rating: 4.6, reviews: 14,
    description: 'Ornate gold-tone bridal head piece for a regal finish. Fitted and styled in store before your function.', image: U('1622207691293-5cd80466dab3'), inStock: true },
  { id: 'r6', name: 'Temple Style Bead Necklace', category: 'rental jewellery', price: 2600, perDay: 600, deposit: 1200, rating: 4.7, reviews: 17, badge: 'New',
    description: 'Gold and purple bead necklace with a traditional temple-style look for engagements and festivals.', image: U('1601121141461-9d6647bca1ed'), inStock: true },

  // ── FANCY ORNAMENTS ─────────────────────────────
  { id: 'f1', name: 'Premium Golden Bangles Set', category: 'fancy ornaments', price: 349, rating: 4.8, reviews: 124, badge: 'Bestseller',
    description: 'Elegant set of 12 traditional golden bangles with intricate carvings. Perfect for festive occasions and bridal wear.', image: U('1535632066927-ab7c9ab60908'), inStock: true },
  { id: 'f5', name: 'Designer Jhumka Collection', category: 'fancy ornaments', price: 299, rating: 4.9, reviews: 210, badge: 'Bestseller',
    description: 'Ornate jhumka earrings in gold and antique finishes, light to wear all day. Many more designs in store.', image: U('1762686130435-897de4b26aac'), inStock: true },
  { id: 'f6', name: 'Silver & Gold Drop Earrings', category: 'fancy ornaments', price: 249, rating: 4.6, reviews: 64, badge: 'New',
    description: 'Two-tone drop earrings that go with both ethnic and western outfits.', image: U('1714733831162-0a6e849141be'), inStock: true },
  { id: 'f7', name: 'Colourful Glass Bangle Box', category: 'fancy ornaments', price: 199, rating: 4.7, reviews: 88,
    description: 'Bright glass bangles in many colours and sizes — match them to any saree or churidar.', image: U('1761721133695-e7558dce99c4'), inStock: true },
  { id: 'f2', name: 'Luxury Kada & Bracelet Pair', category: 'fancy ornaments', price: 799, rating: 4.9, reviews: 86,
    description: 'Gold-tone kada and bracelet pair in a gift box, finished to look like real gold.', image: U('1690175867343-2af70ea57537'), inStock: true },
  { id: 'f8', name: 'Gold Hair Clip & Claw Set', category: 'fancy ornaments', price: 179, rating: 4.5, reviews: 51, badge: 'New',
    description: 'Minimal gold hair clip and claw — elegant for office, college or parties.', image: U('1744177762258-c98418b7a4eb'), inStock: true },
  { id: 'f3', name: 'Pearl Embedded Hair Pins (Set of 6)', category: 'fancy ornaments', price: 149, rating: 4.5, reviews: 42,
    description: 'Exquisite pearl and stone-embedded hair pins to add a touch of glamour to your hair styling.', image: U('1576243345690-4e4b79b63288'), inStock: true },
  { id: 'f9', name: 'Hair Accessories Combo', category: 'fancy ornaments', price: 229, rating: 4.6, reviews: 37,
    description: 'Comb, clips and satin scrunchies in one pretty combo — a perfect small gift.', image: U('1774301844178-c9ce96b76d92'), inStock: true },
  { id: 'f4', name: 'Floral Design Clutches', category: 'fancy ornaments', price: 499, rating: 4.6, reviews: 95,
    description: 'Ethnic hand clutch decorated with floral embroidery and gold threadwork. Comes with a detachable chain strap.', image: U('1594223274512-ad4803739b7c'), inStock: true },

  // ── COSMETICS ─────────────────────────────
  { id: 'c1', name: 'Matte Liquid Lipstick Set', category: 'cosmetics', price: 599, rating: 4.7, reviews: 215, badge: 'Bestseller',
    description: 'Set of 4 rich, long-lasting matte liquid lipsticks. Non-drying, smudge-proof, and suitable for all-day wear.', image: U('1522335789203-aabd1fc54bc9'), inStock: true },
  { id: 'c2', name: 'Luxury Eau De Parfum (80ml)', category: 'cosmetics', price: 1299, rating: 4.9, reviews: 142,
    description: 'Fresh floral top notes with a warm sandalwood and vanilla base. A premium signature scent.', image: U('1458538977777-0549b2370168'), inStock: true },
  { id: 'c3', name: 'Pastel Nail Polish Collection (Set of 5)', category: 'cosmetics', price: 299, rating: 4.4, reviews: 73,
    description: 'Vibrant, chip-resistant, fast-drying nail polishes in five pastel colours. Cruelty-free formula.', image: U('1601049541289-9b1b7bbbfe19'), inStock: true },
  { id: 'c4', name: 'Hydrating Face Cream & Serum Combo', category: 'cosmetics', price: 899, rating: 4.8, reviews: 168,
    description: 'Day cream and serum combo that keeps skin soft and hydrated in Kerala weather.', image: U('1601924994987-69e26d50dc26'), inStock: true },

  // ── GIFTS ─────────────────────────────
  { id: 'g1', name: 'Handcrafted Wooden Gift Box', category: 'gift accessories', price: 450, rating: 4.7, reviews: 58,
    description: 'Hand-carved wooden keepsake box — a lasting gift for birthdays and anniversaries.', image: U('1513201099705-a9746e1e201f'), inStock: true },
  { id: 'g2', name: 'Aromatic Scented Candle Gift Set', category: 'gift accessories', price: 399, rating: 4.6, reviews: 47,
    description: 'Scented candles in glass jars, ready to gift. Free gift wrapping in store.', image: U('1612293905607-b003de9e54fb'), inStock: true },
  { id: 'g3', name: 'Crystal Rose Gold Couple Showpiece', category: 'gift accessories', price: 549, rating: 4.8, reviews: 63, badge: 'Bestseller',
    description: 'Rose-gold couple showpiece on a crystal base — a favourite wedding and anniversary gift.', image: U('1549465220-1a8b9238cd48'), inStock: true },
  { id: 'g4', name: 'Golden Frame Decorative Table Clock', category: 'gift accessories', price: 699, rating: 4.5, reviews: 29,
    description: 'Decorative table clock with a golden frame — a classy housewarming gift.', image: U('1509048191080-d2984bad6ae5'), inStock: true },

  // ── TOYS ─────────────────────────────
  { id: 't1', name: 'Super Soft Plush Teddy Bear', category: 'toys', price: 499, rating: 4.9, reviews: 132, badge: 'Bestseller',
    description: 'Huggable, super soft teddy bear with safe stitching — a gift every child loves.', image: U('1602734846297-9299fc2d4703'), inStock: true },
  { id: 't2', name: 'Wooden Shape Sorter Blocks', category: 'toys', price: 349, rating: 4.7, reviews: 76,
    description: 'Colourful wooden shape sorter that builds early learning skills for toddlers.', image: U('1774464593838-85b320eb7453'), inStock: true },
  { id: 't5', name: 'Wooden Alphabet Train', category: 'toys', price: 599, rating: 4.8, reviews: 41, badge: 'New',
    description: 'Pull-along wooden train with alphabet blocks — fun play and early reading together.', image: U('1769072385024-c962e061c523'), inStock: true },
  { id: 't6', name: 'Classic Wooden Train Set', category: 'toys', price: 899, rating: 4.7, reviews: 33,
    description: 'Wooden train and track set for imaginative play. Durable, child-safe finish.', image: U('1596461404969-9ae70f2830c1'), inStock: true },
  { id: 't7', name: 'Wooden Elephant Family', category: 'toys', price: 399, rating: 4.6, reviews: 22, badge: 'New',
    description: 'Set of three smooth wooden elephants — a cute toy and a lovely shelf decoration.', image: U('1703581698778-2224c729135b'), inStock: true },
  { id: 't8', name: 'Building Blocks Basket', category: 'toys', price: 749, rating: 4.8, reviews: 54,
    description: 'Basket full of colourful wooden building blocks for creative stacking and play.', image: U('1777351396220-9a3801de44df'), inStock: true },
  { id: 't9', name: 'Animal Stacking Blocks', category: 'toys', price: 449, rating: 4.7, reviews: 39,
    description: 'Stack-and-learn animal blocks that help little hands with balance and colours.', image: U('1484820540004-14229fe36ca4'), inStock: true },
  { id: 't4', name: 'Premium Family Board Game Set', category: 'toys', price: 649, rating: 4.5, reviews: 27,
    description: 'Classic family board games in one box — fun for game night with everyone.', image: U('1610890716171-6b1bb98ffd09'), inStock: true }
];

// Instagram-style gallery strip
window.GALLERY = [
  U('1762686130435-897de4b26aac', 500), U('1748332505463-b2fd1ce28e07', 500), U('1761721133695-e7558dce99c4', 500),
  U('1600685890506-593fdf55949b', 500), U('1769072385024-c962e061c523', 500), U('1742627032795-1dfb552448ce', 500),
  U('1744177762256-e2594b4894b6', 500), U('1610173826014-d131b02d69ca', 500)
];
