import React, { useState } from "react";
import {
  ExternalLink,
  Sparkles,
  CalendarDays,
  Compass,
  Eye,
  ImagePlus,
  Camera,
  Loader2,
  CheckCircle2,
  ScanLine,
} from "lucide-react";
import { AFFILIATE_LOOKBOOK } from "../data/seedData";
import {
  GapAnalysisResult,
  OutfitSelection,
  RecommendedPreviewItem,
  UserProfile,
  WardrobeItem,
  WeeklyPlanDay,
} from "../types/wardrobe";
import {
  FaceScanOutcome,
  FullBodyScanOutcome,
  scanAndPrepareFace,
  scanFullBodyToCharacter,
} from "../utils/faceScanner";
import { PersonalAvatarPreview } from "./PersonalAvatarPreview";

interface Props {
  profile: UserProfile;
  wardrobe: WardrobeItem[];
  onLoadPlanLook: (selection: OutfitSelection, occasion: WeeklyPlanDay["occasion"]) => void;
  onAttachScannedFace?: (outcome: FaceScanOutcome) => Promise<void>;
  onApplyFullBodyScan?: (outcome: FullBodyScanOutcome) => Promise<void>;
}

export const GapAndPlannerView: React.FC<Props> = ({
  profile,
  wardrobe,
  onLoadPlanLook,
  onAttachScannedFace,
  onApplyFullBodyScan,
}) => {
  const [gapResult, setGapResult] = useState<GapAnalysisResult | null>(null);
  const [isAnalyzingGap, setIsAnalyzingGap] = useState(false);
  const [gapError, setGapError] = useState<string | null>(null);

  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlanDay[] | null>(null);
  const [planMode, setPlanMode] = useState("Student & Budget College Week");
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const [previewItem, setPreviewItem] = useState<RecommendedPreviewItem | null>(null);
  const [isScanningPhoto, setIsScanningPhoto] = useState(false);
  const [scanStatus, setScanStatus] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const handleQuickFullBodyScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !onApplyFullBodyScan) return;
    setScanError(null);
    setScanStatus(null);
    setIsScanningPhoto(true);
    try {
      const outcome = await scanFullBodyToCharacter(file);
      await onApplyFullBodyScan(outcome);
      setScanStatus(outcome.message);
    } catch (err: unknown) {
      setScanError(
        err instanceof Error
          ? err.message
          : "Could not scan full-body photo. Please try a standing photo."
      );
    } finally {
      setIsScanningPhoto(false);
    }
  };

  const handleQuickFaceScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !onAttachScannedFace) return;
    setScanError(null);
    setScanStatus(null);
    setIsScanningPhoto(true);
    try {
      const outcome = await scanAndPrepareFace(file);
      await onAttachScannedFace(outcome);
      setScanStatus(outcome.message);
    } catch (err: unknown) {
      setScanError(
        err instanceof Error
          ? err.message
          : "Could not scan a clear face from that photo."
      );
    } finally {
      setIsScanningPhoto(false);
    }
  };

  const runGapAnalysis = async () => {
    setIsAnalyzingGap(true);
    setGapError(null);
    try {
      const resp = await fetch("/api/gap-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, wardrobe }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Gap analysis failed");
      setGapResult(data);
    } catch (err: unknown) {
      setGapError(err instanceof Error ? err.message : "Could not analyze wardrobe gaps.");
    } finally {
      setIsAnalyzingGap(false);
    }
  };

  const runWeeklyPlan = async () => {
    if (wardrobe.length === 0) {
      setPlanError("Upload at least 2 clothing pieces to generate a weekly remix plan.");
      return;
    }
    setIsGeneratingPlan(true);
    setPlanError(null);
    try {
      const resp = await fetch("/api/weekly-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, wardrobe, mode: planMode }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Weekly planner failed");
      setWeeklyPlan(data.days || []);
    } catch (err: unknown) {
      setPlanError(err instanceof Error ? err.message : "Could not generate weekly plan.");
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const curatedMatches = AFFILIATE_LOOKBOOK.filter(
    (item) =>
      item.undertones.includes(profile.undertone) ||
      item.bodyShapes.includes(profile.bodyShape)
  );

  const getItemNames = (ids: string[]) =>
    ids
      .map((id) => wardrobe.find((i) => i.id === id)?.name)
      .filter(Boolean);

  const buildSelectionFromIds = (ids: string[]): OutfitSelection => {
    const sel: OutfitSelection = {};
    ids.forEach((id) => {
      const found = wardrobe.find((i) => i.id === id);
      if (found) sel[found.category] = found.id;
    });
    return sel;
  };

  return (
    <section className="space-y-8">
      <div className="pb-5 border-b border-[#E6E3DD]">
        <p className="text-xs font-medium text-[#6B6760]">
          {profile.displayName} · {profile.bodyShape} · {profile.undertone} undertone
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181817] mt-1">
          Explore &amp; Plan
        </h1>
      </div>

      {/* Try Recommended Clothes Directly on Your Body-Shape Character */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Curated Shopping Suggestions */}
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#181817]">
                Recommended for Your Body Shape
              </h2>
              <p className="text-xs text-[#6B6760] mt-1">
                Preview recommended items on your personal silhouette before shopping.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {curatedMatches.map((item) => {
                const isPreviewing = previewItem?.title === item.title;
                return (
                  <article
                    key={item.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between space-y-4 transition-colors ${
                      isPreviewing
                        ? "border-[#181817] bg-[#F7F6F3]"
                        : "border-[#E6E3DD] bg-[#FFFFFF]"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#6B6760] capitalize">
                          {item.category} · {item.brand}
                        </span>
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: item.colorHex }}
                        />
                      </div>
                      <h3 className="text-base font-semibold text-[#181817]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#6B6760]">{item.reason}</p>
                      <p className="text-sm font-semibold text-[#181817] tabular-nums">
                        ₹{item.priceInr.toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewItem({
                            title: item.title,
                            category: item.category,
                            colorHex: item.colorHex,
                          })
                        }
                        className="flex-1 py-2 px-3 rounded-xl bg-[#F7F6F3] border border-[#D4CFC6] hover:bg-[#EAE7E0] text-xs font-semibold text-[#181817] flex items-center justify-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Try on Character</span>
                      </button>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="studio-cta py-2 px-3 rounded-xl text-xs font-semibold flex items-center gap-1"
                      >
                        <span>Shop</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Wardrobe Gap Analysis */}
          <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#181817] flex items-center gap-2">
                  <Compass className="w-5 h-5" />
                  <span>Wardrobe Gap Analysis</span>
                </h2>
                <p className="text-xs text-[#6B6760] mt-1">
                  Identify missing wardrobe staples tailored to your silhouette.
                </p>
              </div>
              <button
                type="button"
                onClick={runGapAnalysis}
                disabled={isAnalyzingGap}
                className="studio-cta px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 min-h-[42px] shrink-0 disabled:opacity-60"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isAnalyzingGap ? "Analyzing..." : "Analyze Gaps"}</span>
              </button>
            </div>

            {gapError && (
              <div className="rounded-xl bg-[#FDF2F0] border border-[#DFB4AC] p-3.5 text-xs text-[#7D3A30]">
                {gapError}
              </div>
            )}

            {gapResult && (
              <div className="space-y-4 pt-2">
                <p className="text-sm text-[#181817] bg-[#F7F6F3] rounded-xl p-4 border border-[#E6E3DD]">
                  {gapResult.summary}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {gapResult.missingEssentials.map((rec, idx) => (
                    <div
                      key={`${rec.itemTitle}-${idx}`}
                      className="rounded-xl border border-[#E6E3DD] bg-[#F7F6F3] p-4 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] text-[#6B6760] capitalize">
                          {rec.category} · {rec.occasion}
                        </span>
                        <h3 className="text-sm font-semibold text-[#181817]">
                          {rec.itemTitle}
                        </h3>
                        <p className="text-xs text-[#6B6760]">{rec.whyNeeded}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewItem({
                              title: rec.itemTitle,
                              category: rec.category,
                              colorHex: rec.colorHex || "#D9CFC3",
                            })
                          }
                          className="flex-1 py-2 rounded-lg bg-[#FFFFFF] border border-[#D4CFC6] text-[11px] font-semibold text-[#181817]"
                        >
                          Try On
                        </button>
                        <a
                          href={rec.retailerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="studio-cta py-2 px-3 rounded-lg text-[11px] font-semibold"
                        >
                          {rec.retailerName}
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Character Try-On */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#181817]">
              Try-On Preview
            </h2>
            {previewItem && (
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="text-xs text-[#181817] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
          <div className="rounded-xl bg-[#F7F6F3] border border-[#E6E3DD] p-4">
            <PersonalAvatarPreview
              profile={profile}
              wardrobe={wardrobe}
              recommendedPreview={previewItem}
              className="w-full max-w-[225px] h-auto mx-auto"
            />
          </div>
          <p className="text-xs text-[#6B6760] text-center">
            {previewItem
              ? `Previewing: ${previewItem.title}`
              : "Select Try on Character on any item to preview on your profile."}
          </p>

          {(onApplyFullBodyScan || onAttachScannedFace) && (
            <div className="rounded-xl border border-[#E6E3DD] bg-[#F7F6F3] p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#181817] flex items-center gap-1">
                  <ScanLine className="w-3.5 h-3.5" />
                  <span>Scan Photo</span>
                </span>
                <span className="text-[11px] text-[#6B6760]">Auto-create look</span>
              </div>

              {onApplyFullBodyScan && (
                <div className="grid grid-cols-2 gap-2">
                  <label
                    className={`cursor-pointer py-2 px-2.5 rounded-lg studio-cta text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[36px] ${
                      isScanningPhoto ? "opacity-60 pointer-events-none" : ""
                    }`}
                  >
                    {isScanningPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5" />
                    )}
                    <span>{isScanningPhoto ? "Scanning..." : "Full Body"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleQuickFullBodyScan}
                      disabled={isScanningPhoto}
                      className="hidden"
                    />
                  </label>

                  <label
                    className={`cursor-pointer py-2 px-2.5 rounded-lg border border-[#D4CFC6] bg-[#FFFFFF] hover:bg-[#EAE7E0] text-xs font-semibold text-[#181817] flex items-center justify-center gap-1.5 min-h-[36px] ${
                      isScanningPhoto ? "opacity-60 pointer-events-none" : ""
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Selfie / Face</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="user"
                      onChange={handleQuickFaceScan}
                      disabled={isScanningPhoto}
                      className="hidden"
                    />
                  </label>
                </div>
              )}

              {!onApplyFullBodyScan && onAttachScannedFace && (
                <div className="grid grid-cols-2 gap-2">
                  <label
                    className={`cursor-pointer py-2 px-2.5 rounded-lg border border-[#D4CFC6] bg-[#FFFFFF] hover:bg-[#EAE7E0] text-xs font-semibold text-[#181817] flex items-center justify-center gap-1.5 min-h-[36px] ${
                      isScanningPhoto ? "opacity-60 pointer-events-none" : ""
                    }`}
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Gallery</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleQuickFaceScan}
                      disabled={isScanningPhoto}
                      className="hidden"
                    />
                  </label>
                  <label
                    className={`cursor-pointer py-2 px-2.5 rounded-lg border border-[#D4CFC6] bg-[#FFFFFF] hover:bg-[#EAE7E0] text-xs font-semibold text-[#181817] flex items-center justify-center gap-1.5 min-h-[36px] ${
                      isScanningPhoto ? "opacity-60 pointer-events-none" : ""
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Selfie</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="user"
                      onChange={handleQuickFaceScan}
                      disabled={isScanningPhoto}
                      className="hidden"
                    />
                  </label>
                </div>
              )}

              {scanStatus && (
                <p className="text-[11px] text-[#355A44] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{scanStatus}</span>
                </p>
              )}
              {scanError && (
                <p role="alert" className="text-[11px] text-[#7D3A30]">
                  {scanError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Weekly Capsule Planner */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#181817] flex items-center gap-2">
              <CalendarDays className="w-5 h-5" />
              <span>Weekly Outfit Planner</span>
            </h2>
            <p className="text-xs text-[#6B6760] mt-1">
              Build a 7-day capsule schedule from items already in your closet.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Weekly plan focus"
              value={planMode}
              onChange={(e) => setPlanMode(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-[#D4CFC6] bg-[#F7F6F3] text-xs font-medium text-[#181817] min-h-[40px]"
            >
              <option value="Student & Budget College Week">Student &amp; Budget College Week</option>
              <option value="Young Professional Office Week">Young Professional Office Week</option>
              <option value="Monsoon Smart Capsule">Monsoon Smart Capsule</option>
            </select>

            <button
              type="button"
              onClick={runWeeklyPlan}
              disabled={isGeneratingPlan}
              className="studio-cta px-4 py-2 rounded-xl text-xs font-semibold min-h-[40px] disabled:opacity-60"
            >
              {isGeneratingPlan ? "Planning..." : "Generate 7-Day Plan"}
            </button>
          </div>
        </div>

        {planError && (
          <div className="rounded-xl bg-[#FDF2F0] border border-[#DFB4AC] p-3.5 text-xs text-[#7D3A30]">
            {planError}
          </div>
        )}

        {weeklyPlan && weeklyPlan.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {weeklyPlan.map((day) => (
              <div
                key={day.day}
                className="rounded-xl border border-[#E6E3DD] bg-[#F7F6F3] p-4 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#6B6760]">
                    {day.day} · {day.occasion}
                  </p>
                  <h3 className="text-base font-semibold text-[#181817]">
                    {day.lookTitle}
                  </h3>
                  <ul className="text-xs text-[#6B6760] space-y-0.5 pt-1">
                    {getItemNames(day.itemIds).map((n, i) => (
                      <li key={i}>· {n}</li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-[#6B6760] italic">{day.stylingTip}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onLoadPlanLook(buildSelectionFromIds(day.itemIds), day.occasion)
                  }
                  className="w-full py-2 rounded-lg bg-[#FFFFFF] border border-[#D4CFC6] hover:bg-[#EAE7E0] text-xs font-semibold text-[#181817]"
                >
                  Open in Studio
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
