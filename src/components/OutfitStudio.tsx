import React, { useState } from "react";
import { Plus, Wand2, BookmarkCheck, Check, X, Upload } from "lucide-react";
import { ALL_PAIRING_CATEGORIES, OCCASIONS } from "../data/seedData";
import {
  BuddyId,
  Category,
  CharacterMood,
  Occasion,
  OutfitFeedback,
  OutfitSelection,
  UserProfile,
  WardrobeItem,
} from "../types/wardrobe";
import { ItemThumbnail } from "./ItemThumbnail";
import { BuddyCompanion } from "./BuddyCompanion";
import { FaceScanOutcome, FullBodyScanOutcome } from "../utils/faceScanner";

interface Props {
  wardrobe: WardrobeItem[];
  collections: string[];
  profile: UserProfile;
  selection: OutfitSelection;
  onSelectSlot: (slot: Category, itemId: string | null) => void;
  occasion: Occasion;
  onChangeOccasion: (occ: Occasion) => void;
  feedback: OutfitFeedback | null;
  mood: CharacterMood;
  lastPickedName: string | null;
  isEvaluating: boolean;
  isAiPairing: boolean;
  aiError: string | null;
  onEvaluatePair: () => void;
  onAiPair: () => void;
  onSaveOutfit: (name: string, collectionName: string) => void;
  onOpenUpload: (defaultCategory?: Category) => void;
  onSelectBuddy: (buddyId: BuddyId) => void;
  onAttachScannedFace: (outcome: FaceScanOutcome) => Promise<void>;
  onApplyFullBodyScan: (outcome: FullBodyScanOutcome) => Promise<void>;
}

export const OutfitStudio: React.FC<Props> = ({
  wardrobe,
  collections,
  profile,
  selection,
  onSelectSlot,
  occasion,
  onChangeOccasion,
  feedback,
  mood,
  lastPickedName,
  isEvaluating,
  isAiPairing,
  aiError,
  onEvaluatePair,
  onAiPair,
  onSaveOutfit,
  onOpenUpload,
  onSelectBuddy,
  onAttachScannedFace,
  onApplyFullBodyScan,
}) => {
  const [activeCategories, setActiveCategories] = useState<Category[]>([
    "cap",
    "jewellery",
    "top",
    "bottom",
    "shoes",
  ]);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [outfitName, setOutfitName] = useState("");
  const [targetCollection, setTargetCollection] = useState(
    collections[0] || "College"
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const activeItems = wardrobe.filter(
    (item) => item.circularStatus !== "sell" && item.circularStatus !== "donate"
  );

  const availableToAdd = ALL_PAIRING_CATEGORIES.filter(
    (c) => !activeCategories.includes(c.id)
  );

  const handleAddCategoryRow = (cat: Category) => {
    setActiveCategories((prev) => [...prev, cat]);
  };

  const handleRemoveCategoryRow = (cat: Category) => {
    setActiveCategories((prev) => prev.filter((c) => c !== cat));
    onSelectSlot(cat, null);
  };

  const selectedCount = Object.values(selection).filter(Boolean).length;

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outfitName.trim() || selectedCount === 0) return;
    onSaveOutfit(outfitName.trim(), targetCollection);
    setSaveModalOpen(false);
    setOutfitName("");
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <section className="space-y-6">
      {/* Editorial Header & Occasion Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#E6E3DD]">
        <div>
          <p className="text-xs font-medium text-[#6B6760] tabular-nums">
            Mix &amp; match freely · {selectedCount} selected
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181817] mt-1">
            Outfit Studio
          </h1>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pastel-scroll pb-1 sm:pb-0">
          {OCCASIONS.map((occ) => {
            const active = occ === occasion;
            return (
              <button
                key={occ}
                type="button"
                onClick={() => onChangeOccasion(occ)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                  active
                    ? "bg-[#181817] text-white"
                    : "bg-[#FFFFFF] text-[#6B6760] border border-[#E6E3DD] hover:bg-[#F1EFE9] hover:text-[#181817]"
                }`}
              >
                {occ}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Pairing Rows (Left) + Stylist & Try-On Character (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-7 space-y-3">
          {activeItems.length === 0 ? (
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-8 sm:p-10 text-center space-y-4">
              <div className="w-11 h-11 rounded-xl bg-[#F1EFE9] text-[#181817] flex items-center justify-center mx-auto">
                <Upload className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="font-serif text-2xl font-semibold text-[#181817]">
                  Your wardrobe is empty
                </h2>
                <p className="text-xs text-[#6B6760] leading-relaxed">
                  Upload photos of your tops, bottoms, dresses, shoes, or accessories to start creating outfits.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenUpload("top")}
                className="studio-cta px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 min-h-[42px]"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Item</span>
              </button>
            </div>
          ) : null}

          {activeCategories.map((cat) => {
            const meta = ALL_PAIRING_CATEGORIES.find((c) => c.id === cat);
            const label = meta?.label || cat;
            const items = activeItems.filter((i) => i.category === cat);
            const selectedId = selection[cat] ?? null;

            return (
              <div
                key={cat}
                className="bg-[#FFFFFF] rounded-xl border border-[#E6E3DD] p-4"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-xs text-[#6B6760] min-w-0">
                    <span className="font-semibold text-[#181817] whitespace-nowrap">
                      {label}
                    </span>
                    {selectedId && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">
                          {items.find((i) => i.id === selectedId)?.name}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenUpload(cat)}
                      className="text-xs font-medium text-[#181817] hover:underline whitespace-nowrap"
                    >
                      + Add
                    </button>
                    {activeCategories.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCategoryRow(cat)}
                        aria-label={`Remove ${label} row`}
                        className="p-1 rounded-lg text-[#6B6760] hover:text-[#181817] hover:bg-[#F1EFE9]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {items.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => onOpenUpload(cat)}
                    className="w-full py-3 px-4 rounded-lg border border-dashed border-[#D4CFC6] text-xs text-[#6B6760] hover:bg-[#F7F6F3] text-left"
                  >
                    No {label.toLowerCase()} added yet — tap to upload
                  </button>
                ) : (
                  <div className="flex items-stretch gap-2.5 overflow-x-auto pastel-scroll pb-1">
                    {items.map((item) => {
                      const isSelected = selectedId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            onSelectSlot(cat, isSelected ? null : item.id)
                          }
                          aria-pressed={isSelected}
                          className={`relative flex flex-col items-center text-left w-28 shrink-0 rounded-xl p-2 transition-colors border ${
                            isSelected
                              ? "bg-[#F7F6F3] border-[#181817] ring-1 ring-[#181817]"
                              : "bg-[#FFFFFF] border-[#E6E3DD] hover:border-[#ABA69D]"
                          }`}
                        >
                          <ItemThumbnail item={item} className="w-16 h-16" />
                          <span className="mt-1.5 text-[11px] font-medium text-[#181817] line-clamp-1 w-full text-center">
                            {item.name}
                          </span>
                          <span className="text-[10px] text-[#6B6760] line-clamp-1">
                            {item.colorName}
                          </span>
                          {isSelected && (
                            <span
                              aria-hidden="true"
                              className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#181817] text-white flex items-center justify-center"
                            >
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Add Category + Action Controls */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {availableToAdd.length > 0 ? (
              <select
                aria-label="Add category row to pair"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    handleAddCategoryRow(e.target.value as Category);
                  }
                }}
                className="px-3.5 py-2 rounded-xl border border-[#E6E3DD] bg-[#FFFFFF] text-xs font-medium text-[#6B6760] min-h-[40px]"
              >
                <option value="">+ Add category row...</option>
                {availableToAdd.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            ) : (
              <span />
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onEvaluatePair}
                disabled={isEvaluating || isAiPairing || selectedCount === 0}
                className="px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC6] hover:bg-[#F1EFE9] text-xs font-semibold text-[#181817] min-h-[42px] disabled:opacity-50"
              >
                {isEvaluating ? "Rating..." : "Rate Outfit"}
              </button>

              <button
                type="button"
                onClick={onAiPair}
                disabled={isAiPairing || isEvaluating || activeItems.length === 0}
                className="studio-cta px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 min-h-[42px] disabled:opacity-50"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>{isAiPairing ? "Pairing..." : "Auto Pair"}</span>
              </button>

              <button
                type="button"
                onClick={() => setSaveModalOpen(true)}
                disabled={selectedCount === 0}
                className="px-4 py-2.5 rounded-xl bg-[#F1EFE9] hover:bg-[#E6E3DD] border border-[#D4CFC6] text-xs font-semibold text-[#181817] flex items-center gap-1.5 min-h-[42px] disabled:opacity-50"
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>{savedNotice ? "Saved" : "Save Look"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Stylist & Personal Character Try-On */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <BuddyCompanion
            profile={profile}
            wardrobe={wardrobe}
            selection={selection}
            mood={mood}
            feedback={feedback}
            occasion={occasion}
            lastPickedName={lastPickedName}
            isEvaluating={isEvaluating || isAiPairing}
            error={aiError}
            onEvaluate={onEvaluatePair}
            onSelectBuddy={onSelectBuddy}
            onAttachScannedFace={onAttachScannedFace}
            onApplyFullBodyScan={onApplyFullBodyScan}
          />
        </div>
      </div>

      {/* Save Outfit Modal */}
      {saveModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Save Outfit to Collection"
          className="fixed inset-0 z-50 bg-[#181817]/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveSubmit}
            className="w-full max-w-md bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#181817]">
                Save Outfit Look
              </h2>
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="text-xs text-[#6B6760] hover:text-[#181817]"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#6B6760] mb-1">
                  Outfit Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={outfitName}
                  onChange={(e) => setOutfitName(e.target.value)}
                  placeholder="e.g. Tailored Campus Look"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4CFC6] bg-[#F7F6F3] text-sm text-[#181817]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6B6760] mb-1">
                  Collection
                </label>
                <select
                  value={targetCollection}
                  onChange={(e) => setTargetCollection(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4CFC6] bg-[#F7F6F3] text-sm text-[#181817]"
                >
                  {collections.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-[#D4CFC6] text-xs font-medium text-[#6B6760]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="studio-cta px-5 py-2.5 rounded-xl text-xs font-semibold"
              >
                Save Look
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};
