import React, { useState } from "react";
import { Plus, Trash2, FolderPlus, Repeat, Tag } from "lucide-react";
import { ALL_PAIRING_CATEGORIES } from "../data/seedData";
import { Category, SavedOutfit, WardrobeItem } from "../types/wardrobe";
import { ItemThumbnail } from "./ItemThumbnail";

interface Props {
  wardrobe: WardrobeItem[];
  collections: string[];
  savedOutfits: SavedOutfit[];
  onCreateCollection: (name: string) => void;
  onLogWear: (id: string) => void;
  onUpdateCircularStatus: (
    id: string,
    status: "active" | "sell" | "donate" | "upcycle"
  ) => void;
  onDeleteItem: (id: string) => void;
  onOpenUpload: () => void;
  onLoadSavedOutfit: (outfit: SavedOutfit) => void;
}

const OVERVIEW_TILES: Array<{
  id: Category;
  label: string;
  bgClass: string;
  image: string;
}> = [
  {
    id: "top",
    label: "TOPS",
    bgClass: "bg-[#B5C3D3]",
    image: "/src/assets/images/category_tops_studio_1796136766803.jpg",
  },
  {
    id: "bottom",
    label: "BOTTOMS",
    bgClass: "bg-[#A7B8A5]",
    image: "/src/assets/images/category_bottoms_studio_1796136767040.jpg",
  },
  {
    id: "dress",
    label: "DRESSES",
    bgClass: "bg-[#D5B4AE]",
    image: "/src/assets/images/category_dresses_studio_1796136767604.jpg",
  },
  {
    id: "outerwear",
    label: "OUTERWEAR",
    bgClass: "bg-[#D9AC73]",
    image: "/src/assets/images/category_outerwear_studio_1796136768101.jpg",
  },
];

const COLOUR_FILTERS = [
  { id: "all", label: "All", hex: "" },
  { id: "black", label: "Black", hex: "#181817" },
  { id: "ivory", label: "Cream", hex: "#EDE8DF" },
  { id: "beige", label: "Camel", hex: "#C8A682" },
  { id: "sage", label: "Sage", hex: "#8FA38D" },
  { id: "blue", label: "Slate", hex: "#6F859E" },
  { id: "terracotta", label: "Rust", hex: "#B25B4A" },
];

export const WardrobeView: React.FC<Props> = ({
  wardrobe,
  collections,
  savedOutfits,
  onCreateCollection,
  onLogWear,
  onUpdateCircularStatus,
  onDeleteItem,
  onOpenUpload,
  onLoadSavedOutfit,
}) => {
  const [viewMode, setViewMode] = useState<"items" | "outfits">("items");
  const [selectedCollection, setSelectedCollection] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<"all" | Category>("all");
  const [selectedColorFilter, setSelectedColorFilter] = useState<string>("all");
  const [showUnusedOnly, setShowUnusedOnly] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [showNewColInput, setShowNewColInput] = useState(false);

  const filteredItems = wardrobe.filter((item) => {
    if (selectedCollection !== "All" && !item.collections.includes(selectedCollection)) {
      return false;
    }
    if (selectedCategory !== "all" && item.category !== selectedCategory) {
      return false;
    }
    if (showUnusedOnly && item.wearCount > 1) {
      return false;
    }
    if (selectedColorFilter !== "all") {
      const lower = `${item.colorName} ${item.name}`.toLowerCase();
      if (selectedColorFilter === "ivory" && !/(cream|white|ivory|off-white|sand|ecru)/.test(lower)) {
        return false;
      }
      if (selectedColorFilter === "beige" && !/(beige|camel|tan|peach|khaki|taupe|apricot)/.test(lower)) {
        return false;
      }
      if (selectedColorFilter === "sage" && !/(sage|green|olive|mint)/.test(lower)) {
        return false;
      }
      if (selectedColorFilter === "blue" && !/(blue|navy|denim|slate)/.test(lower)) {
        return false;
      }
      if (selectedColorFilter === "terracotta" && !/(rust|red|rose|terracotta|burgundy|pink|maroon)/.test(lower)) {
        return false;
      }
      if (selectedColorFilter === "black" && !/(black|charcoal|dark|espresso)/.test(lower)) {
        return false;
      }
    }
    return true;
  });

  const unusedCount = wardrobe.filter((i) => i.wearCount === 0).length;
  const totalValue = wardrobe.reduce((sum, i) => sum + (i.priceInr || 0), 0);

  const handleAddCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCollectionName.trim()) return;
    onCreateCollection(newCollectionName.trim());
    setSelectedCollection(newCollectionName.trim());
    setNewCollectionName("");
    setShowNewColInput(false);
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#E6E3DD]">
        <div>
          <p className="text-xs font-medium text-[#6B6760] tabular-nums">
            {wardrobe.length} items · ₹{totalValue.toLocaleString("en-IN")} total ·{" "}
            {unusedCount} unworn
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181817] mt-1">
            Digital Wardrobe
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {wardrobe.length > 0 && (
            <button
              type="button"
              onClick={() => setShowUnusedOnly((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors min-h-[40px] ${
                showUnusedOnly
                  ? "bg-[#181817] border-[#181817] text-white"
                  : "bg-[#FFFFFF] border-[#E6E3DD] text-[#6B6760] hover:bg-[#F1EFE9] hover:text-[#181817]"
              }`}
            >
              {showUnusedOnly ? "Showing Unworn" : `Unworn (${unusedCount})`}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowNewColInput((v) => !v)}
            className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#E6E3DD] hover:bg-[#F1EFE9] text-xs font-medium text-[#181817] flex items-center gap-1.5 min-h-[40px]"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>New Collection</span>
          </button>

          <button
            type="button"
            onClick={onOpenUpload}
            className="studio-cta px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 min-h-[40px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Category Overview Tiles (4 Clean Studio Category Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {OVERVIEW_TILES.map((tile) => {
          const count = wardrobe.filter((i) => i.category === tile.id).length;
          const active = selectedCategory === tile.id;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => {
                setViewMode("items");
                setSelectedCategory((prev) => (prev === tile.id ? "all" : tile.id));
              }}
              className={`rounded-2xl p-4 flex flex-col items-center justify-center gap-2.5 transition-all text-white ${tile.bgClass} ${
                active ? "ring-2 ring-[#181817] ring-offset-2 ring-offset-[#F7F6F3]" : "hover:opacity-95"
              }`}
            >
              <span className="text-xs font-semibold tracking-wider text-white">
                {tile.label}
              </span>
              <div className="w-20 h-20 rounded-full bg-[#FFFFFF] overflow-hidden flex items-center justify-center p-1.5 shadow-2xs">
                <img
                  src={tile.image}
                  alt={tile.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="text-xs font-semibold text-white tabular-nums">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {showNewColInput && (
        <form
          onSubmit={handleAddCollection}
          className="bg-[#FFFFFF] rounded-xl border border-[#E6E3DD] p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-lg"
        >
          <input
            type="text"
            required
            maxLength={40}
            value={newCollectionName}
            onChange={(e) => setNewCollectionName(e.target.value)}
            placeholder="Collection name (e.g. Travel, Workwear)..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D4CFC6] bg-[#F7F6F3] text-sm text-[#181817]"
          />
          <button
            type="submit"
            className="studio-cta px-4 py-2.5 rounded-xl text-xs font-semibold min-h-[40px]"
          >
            Create
          </button>
        </form>
      )}

      {/* Items | Outfits Underlined Tabs */}
      <div className="flex items-center justify-between border-b border-[#E6E3DD]">
        <div className="flex items-center gap-8">
          <button
            type="button"
            onClick={() => setViewMode("items")}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
              viewMode === "items"
                ? "border-[#181817] text-[#181817]"
                : "border-transparent text-[#6B6760] hover:text-[#181817]"
            }`}
          >
            Items ({wardrobe.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode("outfits")}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
              viewMode === "outfits"
                ? "border-[#181817] text-[#181817]"
                : "border-transparent text-[#6B6760] hover:text-[#181817]"
            }`}
          >
            Outfits ({savedOutfits.length})
          </button>
        </div>

        {/* Minimal Colour Filter Swatches */}
        {viewMode === "items" && (
          <div className="hidden md:flex items-center gap-2 pb-2">
            <span className="text-xs text-[#6B6760] mr-1">Filter:</span>
            {COLOUR_FILTERS.map((cf) => {
              const active = selectedColorFilter === cf.id;
              return (
                <button
                  key={cf.id}
                  type="button"
                  onClick={() => setSelectedColorFilter(cf.id)}
                  title={cf.label}
                  aria-label={`Filter by ${cf.label}`}
                  className={`flex items-center justify-center rounded-full transition-transform ${
                    cf.id === "all"
                      ? `px-2.5 py-1 text-[11px] font-medium border ${
                          active
                            ? "bg-[#181817] text-white border-[#181817]"
                            : "bg-[#FFFFFF] text-[#6B6760] border-[#E6E3DD]"
                        }`
                      : `w-5 h-5 border ${
                          active
                            ? "ring-2 ring-[#181817] ring-offset-1 border-[#181817]"
                            : "border-black/15"
                        }`
                  }`}
                  style={cf.hex ? { backgroundColor: cf.hex } : undefined}
                >
                  {cf.id === "all" ? "All" : null}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {viewMode === "items" ? (
        <>
          {/* Category + Collection Filter Bars */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto pastel-scroll pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border whitespace-nowrap shrink-0 ${
                  selectedCategory === "all"
                    ? "bg-[#181817] text-white border-[#181817]"
                    : "bg-[#FFFFFF] border-[#E6E3DD] text-[#6B6760] hover:text-[#181817]"
                }`}
              >
                All Categories
              </button>
              {ALL_PAIRING_CATEGORIES.map((tab) => {
                const active = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedCategory(tab.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-[#181817] text-white border-[#181817]"
                        : "bg-[#FFFFFF] border-[#E6E3DD] text-[#6B6760] hover:text-[#181817]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pastel-scroll pb-1">
              {["All", ...collections].map((col) => {
                const active = selectedCollection === col;
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setSelectedCollection(col)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-[#E6E3DD] text-[#181817]"
                        : "text-[#6B6760] hover:text-[#181817]"
                    }`}
                  >
                    {col}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-Column Catalog Grid */}
          {filteredItems.length === 0 ? (
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-10 text-center space-y-3">
              <p className="text-lg font-medium text-[#181817]">
                {wardrobe.length === 0
                  ? "Your wardrobe is empty."
                  : "No items match this filter."}
              </p>
              <p className="text-xs text-[#6B6760] max-w-md mx-auto">
                {wardrobe.length === 0
                  ? "Upload photos of your clothes, shoes, and accessories to build your digital closet."
                  : "Reset your category or colour filters, or add a new item."}
              </p>
              <button
                type="button"
                onClick={onOpenUpload}
                className="studio-cta px-5 py-2.5 rounded-xl text-xs font-semibold"
              >
                + Upload Item
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {/* First Grid Slot: Clean '+' Tile */}
              <button
                type="button"
                onClick={onOpenUpload}
                className="bg-[#FFFFFF] rounded-xl border border-dashed border-[#D4CFC6] hover:border-[#181817] hover:bg-[#F1EFE9]/60 p-4 flex flex-col items-center justify-center min-h-[240px] gap-2 text-[#6B6760] hover:text-[#181817] transition-colors"
              >
                <Plus className="w-6 h-6" />
                <span className="text-xs font-medium">Add Item</span>
              </button>

              {filteredItems.map((item) => {
                const cpw =
                  item.wearCount > 0
                    ? Math.round(item.priceInr / item.wearCount)
                    : item.priceInr;
                const isUnused = item.wearCount === 0;

                return (
                  <article
                    key={item.id}
                    className="bg-[#FFFFFF] rounded-xl border border-[#E6E3DD] p-3.5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-square rounded-lg bg-[#F7F6F3] flex items-center justify-center p-2 relative">
                        <ItemThumbnail item={item} className="w-full h-full" />
                        <span
                          className="w-3 h-3 rounded-full border border-black/15 absolute top-2 right-2"
                          style={{ backgroundColor: item.colorHex }}
                          title={item.colorName}
                        />
                      </div>

                      <div className="mt-3 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] text-[#6B6760] capitalize">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.colorName}</span>
                        </div>

                        <h3 className="text-sm font-semibold text-[#181817] leading-snug line-clamp-1">
                          {item.name}
                        </h3>

                        <p className="text-xs text-[#6B6760] tabular-nums">
                          ₹{item.priceInr.toLocaleString("en-IN")} · {item.wearCount}× ·{" "}
                          {isUnused ? "Unworn" : `₹${cpw}/wear`}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#F1EFE9] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onLogWear(item.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#F7F6F3] hover:bg-[#EAE7E0] text-[#181817] text-[11px] font-medium flex items-center gap-1"
                        >
                          <Repeat className="w-3 h-3" />
                          <span>+1 Wear</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="p-1.5 rounded-lg text-[#6B6760] hover:text-[#7D3A30] hover:bg-[#FDF2F0]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.wearCount <= 1 && (
                        <div className="flex items-center justify-between gap-1 text-[10px]">
                          <span className="text-[#6B6760] flex items-center gap-1">
                            <Tag className="w-3 h-3" />
                            <span>
                              {item.circularStatus !== "active"
                                ? item.circularStatus
                                : "Status:"}
                            </span>
                          </span>
                          <div className="flex items-center gap-1">
                            {(["sell", "donate", "upcycle"] as const).map((status) => (
                              <button
                                key={status}
                                type="button"
                                onClick={() => onUpdateCircularStatus(item.id, status)}
                                className={`px-1.5 py-0.5 rounded capitalize ${
                                  item.circularStatus === status
                                    ? "bg-[#181817] text-white font-medium"
                                    : "bg-[#F7F6F3] text-[#6B6760] hover:bg-[#E6E3DD]"
                                }`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : savedOutfits.length === 0 ? (
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-10 text-center space-y-2">
          <p className="text-base font-medium text-[#181817]">No saved outfits yet</p>
          <p className="text-xs text-[#6B6760]">
            Combine items in Outfit Studio and click Save Look to store them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedOutfits.map((outfit) => (
            <div
              key={outfit.id}
              className="bg-[#FFFFFF] rounded-xl border border-[#E6E3DD] p-4 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-xs text-[#6B6760] tabular-nums">
                  {outfit.collectionName} · {outfit.occasion} · {outfit.score}/10
                </p>
                <h3 className="text-base font-semibold text-[#181817] truncate mt-0.5">
                  {outfit.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onLoadSavedOutfit(outfit)}
                className="px-3.5 py-2 rounded-lg bg-[#F1EFE9] hover:bg-[#E6E3DD] text-xs font-semibold text-[#181817] whitespace-nowrap shrink-0"
              >
                Open Look
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
