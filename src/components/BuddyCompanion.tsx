import React, { useState } from "react";
import {
  RefreshCw,
  ArrowRight,
  Star,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  ImagePlus,
  Camera,
  Loader2,
  ScanLine,
} from "lucide-react";
import { BUDDY_CHARACTERS } from "../data/seedData";
import {
  BuddyId,
  CharacterMood,
  Occasion,
  OutfitFeedback,
  OutfitSelection,
  UserProfile,
  WardrobeItem,
} from "../types/wardrobe";
import {
  FaceScanOutcome,
  FullBodyScanOutcome,
  scanAndPrepareFace,
  scanFullBodyToCharacter,
} from "../utils/faceScanner";
import { CuteBuddyCharacter } from "./CuteBuddyCharacter";
import { PersonalAvatarPreview } from "./PersonalAvatarPreview";

interface Props {
  profile: UserProfile;
  wardrobe: WardrobeItem[];
  selection: OutfitSelection;
  mood: CharacterMood;
  feedback: OutfitFeedback | null;
  occasion: Occasion;
  lastPickedName: string | null;
  isEvaluating: boolean;
  error: string | null;
  onEvaluate: () => void;
  onSelectBuddy: (buddyId: BuddyId) => void;
  onAttachScannedFace?: (outcome: FaceScanOutcome) => Promise<void>;
  onApplyFullBodyScan?: (outcome: FullBodyScanOutcome) => Promise<void>;
}

export const BuddyCompanion: React.FC<Props> = ({
  profile,
  wardrobe,
  selection,
  mood,
  feedback,
  occasion,
  lastPickedName,
  isEvaluating,
  error,
  onEvaluate,
  onSelectBuddy,
  onAttachScannedFace,
  onApplyFullBodyScan,
}) => {
  const [rightTab, setRightTab] = useState<"avatar" | "buddy">("avatar");
  const [isScanningPhoto, setIsScanningPhoto] = useState(false);
  const [scanStatus, setScanStatus] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const activeBuddyId: BuddyId = profile.buddyId || "mochi";
  const activeBuddy =
    BUDDY_CHARACTERS.find((b) => b.id === activeBuddyId) || BUDDY_CHARACTERS[0];
  const selectedCount = Object.values(selection).filter(Boolean).length;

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
          : "Could not scan full-body photo. Please try a standing, well-lit photo."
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
          : "Could not detect a face clearly. Please try a well-lit front photo."
      );
    } finally {
      setIsScanningPhoto(false);
    }
  };

  const renderMoodBadge = () => {
    if (isEvaluating || mood === "thinking") {
      return (
        <div className="absolute -top-1.5 -right-1.5 bg-[#FFFFFF] border border-[#E6E3DD] rounded-full p-1.5 shadow-xs">
          <RefreshCw className="w-3.5 h-3.5 text-[#181817] animate-spin" />
        </div>
      );
    }
    if (mood === "loving" || mood === "happy") {
      return (
        <div
          className="absolute -top-1.5 -right-1.5 bg-[#181817] text-white rounded-full p-1.5 shadow-xs"
          title="Strong pairing"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
        </div>
      );
    }
    if (mood === "excited") {
      return (
        <div
          className="absolute -top-1.5 -right-1.5 bg-[#FFFFFF] border border-[#D4CFC6] text-[#181817] rounded-full p-1.5 shadow-xs"
          title="Ready to rate"
        >
          <Sparkles className="w-3.5 h-3.5" />
        </div>
      );
    }
    if (mood === "unsure") {
      return (
        <div
          className="absolute -top-1.5 -right-1.5 bg-[#FFFFFF] border border-[#D9AC73] text-[#7A5424] rounded-full p-1.5 shadow-xs"
          title="Needs minor adjustment"
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </div>
      );
    }
    if (mood === "shocked") {
      return (
        <div
          className="absolute -top-1.5 -right-1.5 bg-[#FDF2F0] border border-[#DFB4AC] text-[#7D3A30] rounded-full p-1.5 shadow-xs"
          title="Styling mismatch"
        >
          <AlertCircle className="w-3.5 h-3.5" />
        </div>
      );
    }
    return null;
  };

  const getReactionCopy = () => {
    if (isEvaluating || mood === "thinking") {
      return `${activeBuddy.name} is reviewing proportions and colour balance for ${occasion}.`;
    }
    if (feedback) {
      if (feedback.score >= 9) {
        return `${activeBuddy.name} rates this ${feedback.score}/10 — balanced silhouette and colour harmony.`;
      }
      if (feedback.score >= 7) {
        return `${activeBuddy.name} rates this ${feedback.score}/10 — well put together for ${occasion}.`;
      }
      if (feedback.score >= 5) {
        return `${activeBuddy.name} rates this ${feedback.score}/10 — one swap will elevate the look.`;
      }
      return `${activeBuddy.name} rates this ${feedback.score}/10 — try rebalancing the tones or footwear.`;
    }
    if (mood === "excited" && selectedCount >= 2) {
      return lastPickedName
        ? `${lastPickedName} added (${selectedCount} pieces). Select Rate Outfit for feedback.`
        : `${selectedCount} pieces selected. Tap Rate Outfit for a style score.`;
    }
    if (mood === "curious" && lastPickedName) {
      return `${lastPickedName} selected. Add more pieces or tap Rate Outfit.`;
    }
    return `Select pieces on the left to preview on your character or get a rating from ${activeBuddy.name}.`;
  };

  const filledStars = feedback
    ? Math.max(1, Math.min(5, Math.round(feedback.score / 2)))
    : 0;

  return (
    <aside
      aria-label="Personal Character Try-On and Styling Advisor"
      className="bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-5 sm:p-6 space-y-5"
    >
      {/* Segmented Toggle: My Character vs Style Advisor */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F1EFE9] border border-[#E6E3DD]">
        <button
          type="button"
          onClick={() => setRightTab("avatar")}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
            rightTab === "avatar"
              ? "bg-[#FFFFFF] text-[#181817] shadow-2xs"
              : "text-[#6B6760] hover:text-[#181817]"
          }`}
        >
          My Character
        </button>
        <button
          type="button"
          onClick={() => setRightTab("buddy")}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
            rightTab === "buddy"
              ? "bg-[#FFFFFF] text-[#181817] shadow-2xs"
              : "text-[#6B6760] hover:text-[#181817]"
          }`}
        >
          Stylist ({activeBuddy.name})
        </button>
      </div>

      {rightTab === "avatar" ? (
        <div className="space-y-4">
          {/* Realistic Human Try-On Preview */}
          <div className="rounded-xl bg-[#F7F6F3] border border-[#E6E3DD] p-4 flex flex-col items-center">
            <PersonalAvatarPreview
              profile={profile}
              wardrobe={wardrobe}
              selection={selection}
              className="w-full max-w-[235px] h-auto"
            />
          </div>

          <p className="text-xs text-[#6B6760] text-center">
            {profile.displayName} · {profile.bodyShape} · {profile.undertone} undertone
            {profile.facePhotoUrl ? " · Face attached" : ""}
          </p>

          {/* One-Tap Full-Body Character Scan OR Face Scan */}
          {(onApplyFullBodyScan || onAttachScannedFace) && (
            <div className="rounded-xl border border-[#E6E3DD] bg-[#F7F6F3] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#181817] flex items-center gap-1.5">
                  <ScanLine className="w-3.5 h-3.5" />
                  <span>Scan Yourself</span>
                </span>
                <span className="text-[11px] text-[#6B6760]">
                  Full body or face photo
                </span>
              </div>

              {onApplyFullBodyScan && (
                <div className="grid grid-cols-2 gap-2">
                  <label
                    className={`cursor-pointer py-2 px-2.5 rounded-lg studio-cta text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[38px] ${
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
                    className={`cursor-pointer py-2 px-2.5 rounded-lg border border-[#D4CFC6] bg-[#FFFFFF] hover:bg-[#EAE7E0] text-xs font-semibold text-[#181817] flex items-center justify-center gap-1.5 min-h-[38px] ${
                      isScanningPhoto ? "opacity-60 pointer-events-none" : ""
                    }`}
                  >
                    {isScanningPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Camera className="w-3.5 h-3.5" />
                    )}
                    <span>{isScanningPhoto ? "Scanning..." : "Full Photo Cam"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleQuickFullBodyScan}
                      disabled={isScanningPhoto}
                      className="hidden"
                    />
                  </label>
                </div>
              )}

              {onAttachScannedFace && (
                <div className="grid grid-cols-2 gap-2">
                  <label
                    className={`cursor-pointer py-1.5 px-2.5 rounded-lg border border-[#D4CFC6] bg-[#FFFFFF] hover:bg-[#EAE7E0] text-[11px] font-medium text-[#181817] flex items-center justify-center gap-1.5 min-h-[34px] ${
                      isScanningPhoto ? "opacity-60 pointer-events-none" : ""
                    }`}
                  >
                    <ImagePlus className="w-3 h-3" />
                    <span>Face Only (Gallery)</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleQuickFaceScan}
                      disabled={isScanningPhoto}
                      className="hidden"
                    />
                  </label>

                  <label
                    className={`cursor-pointer py-1.5 px-2.5 rounded-lg border border-[#D4CFC6] bg-[#FFFFFF] hover:bg-[#EAE7E0] text-[11px] font-medium text-[#181817] flex items-center justify-center gap-1.5 min-h-[34px] ${
                      isScanningPhoto ? "opacity-60 pointer-events-none" : ""
                    }`}
                  >
                    <Camera className="w-3 h-3" />
                    <span>Take Selfie</span>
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

          {/* Compact Live Stylist Reaction & Rating Strip */}
          <div className="pt-3 border-t border-[#E6E3DD] space-y-3">
            <div className="flex items-start gap-3">
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-xl border border-[#E6E3DD] bg-[#F7F6F3] p-1 flex items-center justify-center">
                  <CuteBuddyCharacter
                    buddyId={activeBuddyId}
                    mood={mood}
                    className="w-full h-full"
                  />
                </div>
                {renderMoodBadge()}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#181817]">
                    {activeBuddy.name} · {activeBuddy.vibe}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRightTab("buddy")}
                    className="text-[11px] font-medium text-[#6B6760] hover:text-[#181817] hover:underline shrink-0"
                  >
                    Switch Stylist
                  </button>
                </div>
                <p className="text-xs text-[#6B6760] leading-relaxed">
                  {getReactionCopy()}
                </p>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-[#FDF2F0] border border-[#DFB4AC] p-3 text-xs text-[#7D3A30]"
              >
                {error}
              </div>
            )}

            {feedback && (
              <div className="rounded-xl bg-[#F7F6F3] border border-[#E6E3DD] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-2xl font-semibold text-[#181817] tabular-nums">
                      {feedback.score}/10
                    </span>
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${filledStars} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((starIdx) => (
                        <Star
                          key={starIdx}
                          className={`w-3.5 h-3.5 ${
                            starIdx <= filledStars
                              ? "text-[#181817] fill-[#181817]"
                              : "text-[#D4CFC6]"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onEvaluate}
                    disabled={isEvaluating}
                    className="text-xs font-semibold text-[#181817] hover:underline"
                  >
                    Re-rate
                  </button>
                </div>
                <p className="text-xs text-[#181817] leading-relaxed">
                  {feedback.reason}
                </p>
                <div className="pt-1.5 border-t border-[#E6E3DD] flex items-start gap-1.5 text-[11px] text-[#6B6760]">
                  <ArrowRight className="w-3 h-3 mt-0.5 text-[#181817] shrink-0" />
                  <span>
                    <strong className="font-semibold text-[#181817]">Note:</strong>{" "}
                    {feedback.fixSuggestion}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* 5-Stylist Persona Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#6B6760]">
              <span className="font-semibold text-[#181817]">Style Advisor</span>
              <span>{activeBuddy.species}</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {BUDDY_CHARACTERS.map((buddy) => {
                const selected = buddy.id === activeBuddyId;
                return (
                  <button
                    key={buddy.id}
                    type="button"
                    onClick={() => onSelectBuddy(buddy.id)}
                    aria-pressed={selected}
                    title={`${buddy.name} · ${buddy.vibe}`}
                    className={`flex flex-col items-center p-1.5 rounded-xl border transition-colors ${
                      selected
                        ? "bg-[#F7F6F3] border-[#181817] ring-1 ring-[#181817]"
                        : "bg-[#FFFFFF] border-[#E6E3DD] hover:bg-[#F7F6F3]"
                    }`}
                  >
                    <CuteBuddyCharacter
                      buddyId={buddy.id}
                      mood={selected ? mood : "neutral"}
                      className="w-10 h-10"
                    />
                    <span className="text-[11px] font-medium text-[#181817] mt-1 truncate w-full text-center">
                      {buddy.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Stylist Portrait & Reaction */}
          <div className="flex flex-col items-center text-center pt-1">
            <div className="relative">
              <div
                className={`w-36 h-36 rounded-2xl border bg-[#F7F6F3] p-2 flex items-center justify-center transition-transform duration-150 ${
                  mood === "loving" || mood === "happy" || mood === "excited"
                    ? "border-[#181817]"
                    : mood === "unsure" || mood === "shocked"
                    ? "border-[#DFB4AC]"
                    : "border-[#E6E3DD]"
                }`}
              >
                <CuteBuddyCharacter
                  buddyId={activeBuddyId}
                  mood={mood}
                  className="w-full h-full"
                />
              </div>
              {renderMoodBadge()}
            </div>

            <p className="text-xs font-medium text-[#6B6760] mt-2.5">
              {activeBuddy.name} · {activeBuddy.vibe}
            </p>

            <div className="w-full rounded-xl bg-[#F7F6F3] border border-[#E6E3DD] px-4 py-3 text-xs text-[#181817] mt-3 leading-relaxed">
              {getReactionCopy()}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-[#FDF2F0] border border-[#DFB4AC] p-3.5 text-xs text-[#7D3A30]"
            >
              {error}
            </div>
          )}

          {feedback ? (
            <div className="space-y-3 pt-3 border-t border-[#E6E3DD]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-[#6B6760]">
                    {feedback.occasion} ·{" "}
                    {feedback.isAiPaired ? "Auto paired" : "Manual pair"}
                  </span>
                  <div className="flex items-center gap-2.5 mt-0.5">
                    <span className="font-serif text-4xl font-semibold text-[#181817] tabular-nums">
                      {feedback.score}/10
                    </span>
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${filledStars} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((starIdx) => (
                        <Star
                          key={starIdx}
                          className={`w-4 h-4 ${
                            starIdx <= filledStars
                              ? "text-[#181817] fill-[#181817]"
                              : "text-[#D4CFC6]"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onEvaluate}
                  disabled={isEvaluating}
                  className="text-xs font-semibold text-[#181817] hover:underline py-1 shrink-0"
                >
                  Re-rate
                </button>
              </div>

              <div className="rounded-xl bg-[#F7F6F3] border border-[#E6E3DD] p-4 space-y-2.5">
                <p className="text-sm text-[#181817] leading-relaxed">
                  {feedback.reason}
                </p>
                <div className="pt-2 border-t border-[#E6E3DD] flex items-start gap-2 text-xs text-[#6B6760]">
                  <ArrowRight className="w-3.5 h-3.5 mt-0.5 text-[#181817] shrink-0" />
                  <span>
                    <strong className="font-semibold text-[#181817]">
                      Styling Note:
                    </strong>{" "}
                    {feedback.fixSuggestion}
                  </span>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </aside>
  );
};
