export type Category = 'fancy ornaments' | 'cosmetics' | 'gift accessories' | 'toys' | 'rental jewellery';
export type Choice = Category | ''; // '' is everything
// What a WhatsApp message needs to know about a piece or a set.
export type Askable = { name: string; category: Category; rent?: boolean };
export type Piece = Askable & { id: string; description: string; image: string; wide?: boolean };
export type BridalSet = Askable & { id: string; description: string; chip: string };

// The shop's own pieces (owner's photos, 21 Dec 2026): public/assets/shop/<id>.webp. No prices anywhere;
// photos are cropped so that price tags do not show.
// wide: a landscape photo. rent: the owner sells this piece and also rents it out.
export const PIECES = ([
  { id: "strands", name: "Five Strand Ball Chain Haram", category: "fancy ornaments", rent: true,
    description: "Five rows of gold-tone beads between two filigree side pieces. Wear it alone or with a short necklace." },
  { id: "palakka", name: "Green Palakka Necklace", category: "fancy ornaments", rent: true,
    description: "Kerala-style palakka necklace with green leaves, small ruby-red flowers and a round green pendant." },
  { id: "mint-haram", name: "Mint Stone Haram", category: "fancy ornaments", rent: true,
    description: "Mint green drops set in sparkling white stones, with a round pendant." },
  { id: "mango", name: "Mango Haram with Jhumkas", category: "fancy ornaments", rent: true,
    description: "Long mango-pattern haram with a round pendant, shown with shorter necklaces and jhumka earrings." },
  { id: "bridal-long", name: "Bridal Long Haram Set", category: "fancy ornaments", rent: true,
    description: "Broad layered haram with a beaded fall, shown with shorter necklaces and matching earrings." },
  { id: "blue-set", name: "Royal Blue Stone Set", category: "fancy ornaments", rent: true,
    description: "Deep blue stones and pearl drops on an antique gold-tone finish." },
  { id: "bangles", name: "Heart Cut Bangles", category: "fancy ornaments", rent: true,
    description: "Matte gold-tone bangles with small heart cut-outs and flower work." },
  { id: "ruby-earring", name: "Ruby Drop Earrings", category: "fancy ornaments", rent: true,
    description: "Open filigree earrings with ruby-red stones and a small drop." },
  { id: "bangles-wide", name: "Broad Bangle Set", category: "fancy ornaments", rent: true,
    description: "Broad gold-tone bangles with fine dot and leaf work." },
  { id: "ruby-pendant", name: "Ruby Pendant Necklace", category: "fancy ornaments", rent: true,
    description: "Filigree pendant with ruby-red stones on a flower chain." },
  { id: "blue-stone", name: "Blue Stone Set with Earrings", category: "fancy ornaments", rent: true,
    description: "Round deep blue stones ringed in white, with earrings to match." },
  { id: "mint-choker", name: "Mint Stone Choker", category: "fancy ornaments", rent: true,
    description: "Close-fitting choker with pale mint stones and gold-tone beads, with earrings." },
  { id: "ruby-flower", name: "Ruby Flower Necklace", category: "fancy ornaments", rent: true,
    description: "A row of small flowers in ruby and green tones, with jhumka earrings." },
  { id: "heart-haram", name: "Heart Pendant Haram Set", category: "fancy ornaments", rent: true,
    description: "Long haram worn with a heart pendant chain and a short necklace, with matching earrings." },
  { id: "stone-bangles", name: "Colour Stone Bangles", category: "fancy ornaments", rent: true,
    description: "Slim stone bangles in many colours, to match your saree or churidar." },
  { id: "clutches", name: "Beaded Clutch", category: "fancy ornaments", wide: true,
    description: "Hard-case clutches covered in white and gold-tone beads, for weddings and parties." },
  { id: "nail-polish", name: "Nail Polish", category: "cosmetics", wide: true,
    description: "Many shades on the shelf. Send us a photo of the colour you want." },
  { id: "beauty-shelf", name: "Makeup and Skin Care", category: "cosmetics",
    description: "Foundation, creams, face wash and more. Tell us what you use and we will check the shelf." },
  { id: "foundation", name: "Maybelline Fit Me Foundation", category: "cosmetics",
    description: "Matte and poreless foundation tube. Tell us your shade number and we will check the shelf. Insight make-up is here too." },
  { id: "bb-cream", name: "Blue Heaven BB Cream", category: "cosmetics",
    description: "BB cream for an instant make-up glow, with Vitamin C and niacinamide." },
  { id: "creams", name: "Creams and Lotions", category: "cosmetics", wide: true,
    description: "Creams, gels and lotions for daily care." },
  { id: "teddies", name: "Friends Forever Teddies", category: "gift accessories", wide: true,
    description: "Soft teddies holding a heart, in red and pink." },
  { id: "iris-pot", name: "Iris Flower Pot", category: "gift accessories",
    description: "Artificial iris in a white pot, for a table or shelf." },
  { id: "daisy-pot", name: "Pink Daisy Pot", category: "gift accessories",
    description: "Artificial pink daisies in a small white pot." },
  { id: "plush", name: "Birthday Plush Toys", category: "toys", wide: true,
    description: "Soft teddies and an elephant, ready for a birthday." },
  { id: "vintage-car", name: "Vintage Model Car", category: "toys", wide: true,
    description: "Old-style model car in deep maroon." },
  { id: "green-jeep", name: "Green Off-road Model", category: "toys", wide: true,
    description: "Model off-roader with a roof rack and spare wheel." },
  { id: "grey-car", name: "Grey Model Car", category: "toys", wide: true,
    description: "Model car with fine detail, one of many colours on the shelf." },
  { id: "police-bike", name: "Police Bike", category: "toys", wide: true,
    description: "Large toy police motorbike." },
] as const satisfies readonly Omit<Piece, 'image'>[]).map((p) => ({ ...p, image: `assets/shop/${p.id}.webp` }));
export type PieceId = typeof PIECES[number]['id']; // a wrong id in POSTERS or RAIL stops the build

// Example bridal sets shown on the model in "Try the look".
export const SETS: BridalSet[] = [
  { id: "kundan", name: "Kundan Choker & Earrings", category: 'rental jewellery', chip: "#0d5a48",
    description: "Statement kundan-style choker with drop earrings. Perfect for engagement and reception looks." },
  { id: "haram", name: "Traditional Beaded Haram", category: 'rental jewellery', chip: "#0b5a57",
    description: "Long gold-and-red beaded haram in the classic Kerala style. Pairs beautifully with kasavu and silk sarees." },
  { id: "royal", name: "Royal Bridal Necklace Set", category: 'rental jewellery', chip: "#a3174d",
    description: "Grand gold-tone bridal necklace with matching earrings, cleaned and checked before every booking. Ideal for wedding and reception." },
  { id: "stone", name: "Stone Studded Party Necklace", category: 'rental jewellery', chip: "#33105c",
    description: "Sparkling stone-studded necklace and earring set for receptions and parties. Rent for the day, return after the function." },
];

export const byId = Object.fromEntries(PIECES.map((p) => [p.id, p])) as Record<PieceId, Piece>;

// "Pick a set": title on the card, piece, card colour.
export const POSTERS: [title: string, id: PieceId, colour: string][] = [['Layered haram', 'strands', '#00403d'], ['Green palakka', 'palakka', '#0a6b50'], ['Bridal haram', 'bridal-long', '#a50f39'], ['Blue stone set', 'blue-set', '#1b2f8f'],
  ['Gold bangles', 'bangles', '#c2185b'], ['Mint stone haram', 'mint-haram', '#1f7a74'], ['Ruby earrings', 'ruby-earring', '#d2401b'], ['Mango haram', 'mango', '#43208a']];

// "On the display": the order on the rail.
export const RAIL = (['palakka', 'bangles', 'teddies', 'blue-stone', 'beauty-shelf', 'vintage-car', 'mint-choker', 'iris-pot', 'foundation', 'strands', 'ruby-earring', 'clutches', 'plush', 'ruby-flower', 'nail-polish', 'blue-set',
  'green-jeep', 'bangles-wide', 'heart-haram', 'mint-haram', 'bb-cream', 'daisy-pot', 'bridal-long', 'creams', 'stone-bangles', 'police-bike', 'ruby-pendant', 'mango', 'grey-car'] satisfies PieceId[]).map((id) => byId[id]);

export const CHIPS: [choice: Choice, name: string][] = [['', 'Everything'], ['rental jewellery', 'Bridal on rent'], ['fancy ornaments', 'Fancy ornaments'], ['cosmetics', 'Cosmetics'], ['gift accessories', 'Gifts'], ['toys', 'Toys']];
