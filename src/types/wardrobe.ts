export type Category =
  | "cap"
  | "jewellery"
  | "top"
  | "bottom"
  | "shoes"
  | "dupatta"
  | "bag"
  | "outerwear"
  | "dress";

export type Occasion =
  | "College"
  | "Casual"
  | "Party"
  | "Wedding & Festive"
  | "Office / Formal"
  | "Monsoon";

export type Undertone = "Warm" | "Cool" | "Neutral";
export type BodyShape = "Pear" | "Hourglass" | "Rectangle" | "Inverted Triangle" | "Athletic";
export type GenderOption = "Woman" | "Man" | "Non-Binary";
export type HairStyleId =
  | "long-wavy"
  | "long-straight"
  | "shoulder-bob"
  | "short-crop"
  | "bun-updo"
  | "curly-medium";

export type IndianSkinToneId =
  | "ivory-fair"
  | "wheatish"
  | "golden-olive"
  | "warm-caramel"
  | "rich-chestnut"
  | "deep-espresso";

export interface IndianSkinTone {
  id: IndianSkinToneId;
  label: string;
  hex: string;
  shadowHex: string;
}

export type BuddyId = "mochi" | "cocoa" | "honey" | "pip" | "pebble";

export interface UserProfile {
  uid: string;
  displayName: string;
  gender: GenderOption;
  size: "XS" | "S" | "M" | "L" | "XL" | "XXL";
  bodyShape: BodyShape;
  weightKg: number;
  heightCm: number;
  skinToneId: IndianSkinToneId;
  undertone: Undertone;
  hairStyle?: HairStyleId;
  hairColorHex?: string;
  facePhotoUrl: string | null;
  fullBodyPhotoUrl?: string | null;
  faceConsentAccepted: boolean;
  characterCompleted: boolean;
  buddyId?: BuddyId;
  collections: string[];
}

export interface WardrobeItem {
  id: string;
  ownerId: string;
  name: string;
  category: Category;
  colorName: string;
  colorHex: string;
  imageUrl?: string | null;
  collections: string[];
  isIndianWear: boolean;
  priceInr: number;
  wearCount: number;
  circularStatus: "active" | "sell" | "donate" | "upcycle";
  createdAt?: string;
}

export type CharacterMood =
  | "neutral"
  | "curious"
  | "excited"
  | "thinking"
  | "loving"
  | "happy"
  | "unsure"
  | "shocked";

export type OutfitSelection = Partial<Record<Category, string>>;

export interface OutfitFeedback {
  score: number;
  mood: "loving" | "happy" | "unsure" | "shocked";
  reason: string;
  fixSuggestion: string;
  suggestedCategory?: Category;
  occasion: Occasion;
  isAiPaired?: boolean;
}

export interface SavedOutfit {
  id: string;
  ownerId: string;
  name: string;
  collectionName: string;
  occasion: Occasion;
  itemIds: string[];
  score: number;
  savedAt?: string;
}

export interface GapRecommendation {
  category: Category;
  itemTitle: string;
  whyNeeded: string;
  occasion: string;
  suggestedColour: string;
  colorHex?: string;
  retailerName: string;
  retailerUrl: string;
  estimatedPriceInr: number;
}

export interface GapAnalysisResult {
  summary: string;
  wardrobeHealthNote: string;
  missingEssentials: GapRecommendation[];
  capsuleTips: string[];
}

export interface WeeklyPlanDay {
  day: string;
  occasion: Occasion;
  lookTitle: string;
  itemIds: string[];
  stylingTip: string;
}

export interface RecommendedPreviewItem {
  title: string;
  category: Category;
  colorHex: string;
}
