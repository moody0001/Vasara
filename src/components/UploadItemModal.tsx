import React, { useEffect, useState } from "react";
import { Upload, Sparkles, Scissors, X, Camera, ImagePlus } from "lucide-react";
import { ALL_PAIRING_CATEGORIES } from "../data/seedData";
import { Category, WardrobeItem } from "../types/wardrobe";
import {
  compressImage,
  fileToDataUrl,
  removeImageBackground,
} from "../utils/backgroundRemoval";

interface Props {
  isOpen: boolean;
  ownerId: string;
  defaultCategory?: Category;
  collections: string[];
  onClose: () => void;
  onAddItem: (item: Omit<WardrobeItem, "id" | "createdAt">) => Promise<void>;
}

export const UploadItemModal: React.FC<Props> = ({
  isOpen,
  ownerId,
  defaultCategory = "top",
  collections,
  onClose,
  onAddItem,
}) => {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>(defaultCategory);
  const [colorName, setColorName] = useState("Cream");
  const [colorHex, setColorHex] = useState("#EDE8DF");
  const [priceInr, setPriceInr] = useState("1000");
  const [isIndianWear, setIsIndianWear] = useState(false);
  const [selectedCollections, setSelectedCollections] = useState<string[]>([
    collections[0] || "College",
  ]);

  const [rawDataUrl, setRawDataUrl] = useState<string | null>(null);
  const [cutoutDataUrl, setCutoutDataUrl] = useState<string | null>(null);
  const [useCutout, setUseCutout] = useState(true);
  const [tolerance, setTolerance] = useState(38);
  const [isProcessingBg, setIsProcessingBg] = useState(false);
  const [isAutoTagging, setIsAutoTagging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCategory(defaultCategory);
      setName("");
      setRawDataUrl(null);
      setCutoutDataUrl(null);
      setErrorMsg(null);
      setSelectedCollections([collections[0] || "College"]);
    }
  }, [isOpen, defaultCategory, collections]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setIsProcessingBg(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const compressedRaw = await compressImage(dataUrl, 400, 0.8);
      setRawDataUrl(compressedRaw);
      const cleaned = await removeImageBackground(compressedRaw, tolerance);
      setCutoutDataUrl(cleaned);
      setUseCutout(true);
    } catch {
      setErrorMsg("Could not process image background.");
    } finally {
      setIsProcessingBg(false);
    }
  };

  const handleToleranceChange = async (newTol: number) => {
    setTolerance(newTol);
    if (!rawDataUrl) return;
    setIsProcessingBg(true);
    try {
      const cleaned = await removeImageBackground(rawDataUrl, newTol);
      setCutoutDataUrl(cleaned);
    } finally {
      setIsProcessingBg(false);
    }
  };

  const handleAiAutoTag = async () => {
    const img = rawDataUrl || cutoutDataUrl;
    if (!img) return;
    setIsAutoTagging(true);
    setErrorMsg(null);
    try {
      const resp = await fetch("/api/analyze-garment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: img, mimeType: "image/png" }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Auto-tag failed");
      }
      if (data.name) setName(String(data.name).slice(0, 100));
      if (data.category) setCategory(data.category as Category);
      if (data.colorName) setColorName(String(data.colorName).slice(0, 50));
      if (data.colorHex) setColorHex(String(data.colorHex).slice(0, 16));
      if (typeof data.isIndianWear === "boolean") setIsIndianWear(data.isIndianWear);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not auto-tag item.");
    } finally {
      setIsAutoTagging(false);
    }
  };

  const toggleCollection = (col: string) => {
    setSelectedCollections((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      let finalImage = useCutout && cutoutDataUrl ? cutoutDataUrl : rawDataUrl || null;
      if (finalImage && finalImage.length > 420000) {
        finalImage = await compressImage(finalImage, 300, 0.72);
      }

      await onAddItem({
        ownerId,
        name: name.trim().slice(0, 100),
        category,
        colorName: (colorName.trim() || "Cream").slice(0, 50),
        colorHex: colorHex.slice(0, 16),
        imageUrl: finalImage,
        collections: selectedCollections.length ? selectedCollections.slice(0, 20) : ["College"],
        isIndianWear,
        priceInr: Math.max(0, Math.min(1000000, Number(priceInr) || 0)),
        wearCount: 0,
        circularStatus: "active",
      });
      onClose();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save item.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewImg = useCutout && cutoutDataUrl ? cutoutDataUrl : rawDataUrl;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add Wardrobe Item"
      className="fixed inset-0 z-50 bg-[#181817]/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-5 sm:p-6 shadow-xl my-auto">
        <div className="flex items-center justify-between pb-4 border-b border-[#E6E3DD]">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#181817]">
              Add Item
            </h2>
            <p className="text-xs text-[#6B6760]">
              Upload from gallery or camera with clean background cutout.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close upload dialog"
            className="p-2 rounded-xl hover:bg-[#F1EFE9] text-[#6B6760] min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-5">
              <div className="aspect-square rounded-xl border border-[#E6E3DD] bg-[#F7F6F3] relative overflow-hidden flex items-center justify-center">
                {previewImg ? (
                  <img
                    src={previewImg}
                    alt="Uploaded item preview"
                    className="w-full h-full object-contain p-2"
                  />
                ) : (
                  <div className="text-center p-4 space-y-2">
                    <Upload className="w-5 h-5 text-[#6B6760] mx-auto" />
                    <p className="text-xs text-[#6B6760]">
                      Garment, shoe, or accessory photo
                    </p>
                  </div>
                )}
                {isProcessingBg && (
                  <div className="absolute inset-0 bg-[#FFFFFF]/85 flex items-center justify-center text-xs font-medium text-[#181817]">
                    Processing...
                  </div>
                )}
              </div>
            </div>

            <div className="sm:col-span-7 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className="studio-cta flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer min-h-[44px]">
                  <ImagePlus className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">
                    {rawDataUrl ? "Change Photo" : "Gallery"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                <label className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#F1EFE9] border border-[#D4CFC6] text-xs font-semibold text-[#181817] cursor-pointer min-h-[44px]">
                  <Camera className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">Camera</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>

              {rawDataUrl && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setUseCutout((v) => !v)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 ${
                        useCutout
                          ? "bg-[#F1EFE9] border-[#181817] text-[#181817]"
                          : "bg-[#FFFFFF] border-[#E6E3DD] text-[#6B6760]"
                      }`}
                    >
                      <Scissors className="w-3.5 h-3.5" />
                      <span>{useCutout ? "Cutout Active" : "Original"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleAiAutoTag}
                      disabled={isAutoTagging}
                      className="studio-cta px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 disabled:opacity-60"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isAutoTagging ? "Tagging..." : "Auto-Tag"}</span>
                    </button>
                  </div>

                  {useCutout && (
                    <div>
                      <div className="flex justify-between text-[11px] text-[#6B6760] mb-1">
                        <span>Cutout sensitivity</span>
                        <span className="tabular-nums">{tolerance}</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={85}
                        value={tolerance}
                        onChange={(e) => handleToleranceChange(Number(e.target.value))}
                        className="w-full accent-[#181817]"
                      />
                    </div>
                  )}
                </>
              )}

              {errorMsg && <p className="text-xs text-[#7D3A30]">{errorMsg}</p>}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#6B6760] mb-1">
                Item Name
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tailored Linen Shirt"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4CFC6] bg-[#F7F6F3] text-sm text-[#181817]"
              />
            </div>

            {/* Clean Category Grid Chips (Screenshot 1 Style) */}
            <div>
              <span className="block text-xs font-medium text-[#6B6760] mb-1.5">
                Category
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ALL_PAIRING_CATEGORIES.map((c) => {
                  const active = category === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                        active
                          ? "bg-[#181817] text-white border-[#181817]"
                          : "bg-[#FFFFFF] text-[#6B6760] border-[#D4CFC6] hover:text-[#181817]"
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#6B6760] mb-1">
                  Colour &amp; Swatch
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={colorHex}
                    onChange={(e) => setColorHex(e.target.value)}
                    className="w-10 h-10 rounded-lg border border-[#D4CFC6] cursor-pointer bg-white p-0.5 shrink-0"
                  />
                  <input
                    type="text"
                    maxLength={50}
                    value={colorName}
                    onChange={(e) => setColorName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#D4CFC6] bg-[#F7F6F3] text-sm text-[#181817]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#6B6760] mb-1">
                  Price Paid (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  max={1000000}
                  value={priceInr}
                  onChange={(e) => setPriceInr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4CFC6] bg-[#F7F6F3] text-sm text-[#181817] tabular-nums"
                />
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs font-medium text-[#181817] cursor-pointer">
            <input
              type="checkbox"
              checked={isIndianWear}
              onChange={(e) => setIsIndianWear(e.target.checked)}
              className="w-4 h-4 accent-[#181817] rounded"
            />
            <span>Indian ethnic / fusion wear (Kurta, Saree, Lehenga, Jhumka)</span>
          </label>

          <div>
            <span className="block text-xs font-medium text-[#6B6760] mb-1.5">
              Collections
            </span>
            <div className="flex flex-wrap gap-1.5">
              {collections.map((col) => {
                const active = selectedCollections.includes(col);
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => toggleCollection(col)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? "bg-[#181817] text-white border-[#181817]"
                        : "bg-[#F7F6F3] text-[#6B6760] border-[#E6E3DD] hover:text-[#181817]"
                    }`}
                  >
                    {col}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E6E3DD]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#D4CFC6] text-xs font-medium text-[#6B6760] min-h-[44px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="studio-cta px-5 py-2.5 rounded-xl text-xs font-semibold min-h-[44px] disabled:opacity-60"
            >
              {isSubmitting ? "Saving..." : "Add to Wardrobe"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
