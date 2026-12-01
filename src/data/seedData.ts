import {
  BuddyId,
  Category,
  HairStyleId,
  IndianSkinTone,
  Occasion,
  Undertone,
  UserProfile,
} from "../types/wardrobe";

export const HAIR_STYLES: Array<{ id: HairStyleId; label: string }> = [
  { id: "long-wavy", label: "Long Wavy" },
  { id: "long-straight", label: "Long Straight" },
  { id: "shoulder-bob", label: "Shoulder Bob" },
  { id: "curly-medium", label: "Curly Medium" },
  { id: "bun-updo", label: "Bun / Updo" },
  { id: "short-crop", label: "Short Crop" },
];

export interface BuddyCharacterMeta {
  id: BuddyId;
  name: string;
  species: string;
  vibe: string;
  accentHex: string;
  voiceHint: string;
}

export const BUDDY_CHARACTERS: BuddyCharacterMeta[] = [
  {
    id: "mochi",
    name: "Mochi",
    species: "Minimalist",
    vibe: "Clean silhouettes & tonal balance",
    accentHex: "#B5C3D3",
    voiceHint: "poised, minimal, notices tonal harmony, clean lines, and subtle jewellery",
  },
  {
    id: "cocoa",
    name: "Cocoa",
    species: "Classic",
    vibe: "Tailored layers & earth tones",
    accentHex: "#8C6F5A",
    voiceHint: "refined, classic, values balanced layering, proportions, and timeless tailoring",
  },
  {
    id: "honey",
    name: "Honey",
    species: "Chic",
    vibe: "Modern smart-casual & warm accents",
    accentHex: "#D9AC73",
    voiceHint: "sharp, modern, loves confident contrasts, campus polish, and warm gold accents",
  },
  {
    id: "pip",
    name: "Pip",
    species: "Detail Pro",
    vibe: "Crisp footwear & proportions",
    accentHex: "#A7B8A5",
    voiceHint: "observant, direct, gently flags footwear or formality mismatches",
  },
  {
    id: "pebble",
    name: "Pebble",
    species: "Occasion",
    vibe: "Festive polish & draped elegance",
    accentHex: "#D5B4AE",
    voiceHint: "elegant, thoughtful, focuses on occasion fit and effortless balance",
  },
];

export const OCCASIONS: Occasion[] = [
  "College",
  "Casual",
  "Party",
  "Wedding & Festive",
  "Office / Formal",
  "Monsoon",
];

export const ALL_PAIRING_CATEGORIES: Array<{
  id: Category;
  label: string;
}> = [
  { id: "cap", label: "Cap / Headwear" },
  { id: "jewellery", label: "Jewellery" },
  { id: "top", label: "Top / Kurta" },
  { id: "outerwear", label: "Outerwear / Layer" },
  { id: "dress", label: "Dress / Saree" },
  { id: "bottom", label: "Bottom / Lehenga" },
  { id: "dupatta", label: "Dupatta / Drape" },
  { id: "shoes", label: "Shoes" },
  { id: "bag", label: "Bag" },
];

export const DEFAULT_COLLECTIONS: string[] = [
  "College",
  "Casual",
  "Summer",
  "Monsoon",
  "Winter",
  "Festive & Indian Wear",
  "Jewellery",
];

export function createInitialUserProfile(
  uid: string,
  displayName?: string | null
): UserProfile {
  return {
    uid,
    displayName: displayName?.trim() || "Style Explorer",
    gender: "Woman",
    size: "M",
    bodyShape: "Hourglass",
    weightKg: 58,
    heightCm: 163,
    skinToneId: "golden-olive",
    undertone: "Neutral",
    hairStyle: "long-wavy",
    hairColorHex: "#1E1916",
    facePhotoUrl: null,
    fullBodyPhotoUrl: null,
    faceConsentAccepted: false,
    characterCompleted: false,
    buddyId: "mochi",
    collections: DEFAULT_COLLECTIONS,
  };
}

export const INDIAN_SKIN_TONES: IndianSkinTone[] = [
  { id: "ivory-fair", label: "Porcelain / Fair", hex: "#F3D6C6", shadowHex: "#DFB8A4" },
  { id: "wheatish", label: "Light Wheatish", hex: "#E5BA9B", shadowHex: "#CE9D7B" },
  { id: "golden-olive", label: "Golden Wheatish", hex: "#D6A17B", shadowHex: "#BC845D" },
  { id: "warm-caramel", label: "Warm Caramel", hex: "#BA815B", shadowHex: "#9E6642" },
  { id: "rich-chestnut", label: "Rich Chestnut", hex: "#945D3E", shadowHex: "#79472C" },
  { id: "deep-espresso", label: "Deep Espresso", hex: "#6B402A", shadowHex: "#522E1C" },
];

export interface UndertoneGuide {
  undertone: Undertone;
  veinHint: string;
  metalChoice: string;
  summary: string;
  bestColours: Array<{ name: string; hex: string; note: string }>;
  avoidNote: string;
}

export const UNDERTONE_GUIDES: Record<Undertone, UndertoneGuide> = {
  Warm: {
    undertone: "Warm",
    veinHint: "Greenish veins · Golden/olive glow in sunlight",
    metalChoice: "Antique Gold, Rose Gold, Brass",
    summary:
      "Warm undertones glow in sun-baked peach, honey amber, terracotta rose, warm sandstone, and cream.",
    bestColours: [
      { name: "Apricot Cream", hex: "#EBC1A5", note: "Brightens golden & caramel skin effortlessly" },
      { name: "Honey Amber", hex: "#E5B982", note: "Radiant shade for festive & campus kurtas" },
      { name: "Terracotta Peach", hex: "#D17B5C", note: "Rich warm contrast without overpowering" },
      { name: "Blush Petal", hex: "#E6B5A3", note: "Soft everyday staple for tops & dupattas" },
      { name: "Sand Linen", hex: "#EAD0B4", note: "Warmer and softer than stark optical white" },
      { name: "Cocoa Chestnut", hex: "#875044", note: "Grounding anchor for trousers & bags" },
    ],
    avoidNote: "Very icy neon blues or stark grey-whites can look ashy; lean toward apricot cream or warm sand.",
  },
  Cool: {
    undertone: "Cool",
    veinHint: "Bluish-purple veins · Rosy or cool-olive cast",
    metalChoice: "Silver, Oxidised Silver, Platinum, Pearl",
    summary:
      "Cool undertones shine in dusty rosewood, mauve blush, soft plum-cocoa, and cool sand.",
    bestColours: [
      { name: "Rosewood Blush", hex: "#E6B5A3", note: "Flatters rosy & cool complexions" },
      { name: "Dusty Rosewood", hex: "#B96E60", note: "Balanced muted rose for structured tops" },
      { name: "Deep Rose Cocoa", hex: "#78463F", note: "Rich grounding neutral for bottoms & blazers" },
      { name: "Cool Sand", hex: "#EAD0B4", note: "Clean daytime pairing with silver jewellery" },
      { name: "Dusty Lavender", hex: "#D2C4DF", note: "Soft pastel accent for festive & party looks" },
      { name: "Pearl Silver", hex: "#E5E6EC", note: "Ideal with oxidised jhumkas & chokers" },
    ],
    avoidNote: "Very brassy orange-yellows can compete with cool undertones; lean toward dusty rosewood or cocoa.",
  },
  Neutral: {
    undertone: "Neutral",
    veinHint: "Mix of blue and green veins · Suits both gold & silver",
    metalChoice: "Champagne Gold, Pearl, Brushed Silver",
    summary:
      "Neutral undertones look balanced in warm peach-sand, dusty rose, honey taupe, and soft espresso.",
    bestColours: [
      { name: "Peach Sand", hex: "#EAC2A1", note: "Universally flattering studio & college neutral" },
      { name: "Blush Clay", hex: "#C47B61", note: "Warm-neutral balance for everyday wear" },
      { name: "Camel Taupe", hex: "#B88A6B", note: "Elevated base for trousers, bags & flats" },
      { name: "Sandstone Cream", hex: "#EAD0B4", note: "Soft neutral for Chikankari & shirts" },
      { name: "Honey Caramel", hex: "#B87542", note: "Rich accent for festive drapes & layering" },
      { name: "Espresso Cocoa", hex: "#674A3B", note: "Timeless anchor for formal outfits" },
    ],
    avoidNote: "Almost every warm pastel & rosewood neutral works cleanly—balance warm tops with cocoa bottoms.",
  },
};

export const AFFILIATE_LOOKBOOK: Array<{
  id: string;
  title: string;
  brand: string;
  retailer: string;
  url: string;
  priceInr: number;
  undertones: Undertone[];
  bodyShapes: string[];
  category: Category;
  colorHex: string;
  reason: string;
}> = [
  {
    id: "aff-1",
    title: "Apricot Peach Cotton Kurta",
    brand: "Fabindia",
    retailer: "Fabindia",
    url: "https://www.fabindia.com/search?q=peach+cotton+kurta",
    priceInr: 2299,
    undertones: ["Warm", "Neutral"],
    bodyShapes: ["Hourglass", "Pear", "Rectangle"],
    category: "top",
    colorHex: "#EAC2A1",
    reason: "Soft apricot-peach illuminates warm complexions effortlessly.",
  },
  {
    id: "aff-2",
    title: "Rosewood Tailored Pleated Trousers",
    brand: "Myntra",
    retailer: "Myntra",
    url: "https://www.myntra.com/pastel-trousers",
    priceInr: 1899,
    undertones: ["Cool", "Neutral"],
    bodyShapes: ["Hourglass", "Pear", "Inverted Triangle"],
    category: "bottom",
    colorHex: "#B96E60",
    reason: "High-waisted pleats elongate legs in dusty rosewood.",
  },
  {
    id: "aff-3",
    title: "Sandstone & Gold Minimalist Flats",
    brand: "Nykaa Fashion",
    retailer: "Nykaa Fashion",
    url: "https://www.nykaafashion.com/catalogsearch/result/?q=beige+flats",
    priceInr: 2450,
    undertones: ["Warm", "Neutral", "Cool"],
    bodyShapes: ["Hourglass", "Pear", "Rectangle", "Inverted Triangle", "Athletic"],
    category: "shoes",
    colorHex: "#EAD0B4",
    reason: "Bridges daily college outfits and festive looks.",
  },
  {
    id: "aff-4",
    title: "Honey Camel Linen Overshirt",
    brand: "Ajio",
    retailer: "Ajio",
    url: "https://www.ajio.com/search/?text=beige+linen+shirt",
    priceInr: 1499,
    undertones: ["Warm", "Cool", "Neutral"],
    bodyShapes: ["Rectangle", "Athletic", "Inverted Triangle", "Hourglass"],
    category: "outerwear",
    colorHex: "#E5B982",
    reason: "Breathable layering in warm honey-sand for any gender.",
  },
];
