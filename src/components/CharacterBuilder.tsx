import React, { useEffect, useState } from "react";
import {
  Camera,
  ImagePlus,
  Trash2,
  ShieldCheck,
  Check,
  Loader2,
  ScanLine,
} from "lucide-react";
import { HAIR_STYLES, INDIAN_SKIN_TONES } from "../data/seedData";
import {
  BodyShape,
  GenderOption,
  HairStyleId,
  IndianSkinToneId,
  Undertone,
  UserProfile,
} from "../types/wardrobe";
import {
  scanAndPrepareFace,
  scanFullBodyToCharacter,
} from "../utils/faceScanner";
import { PersonalAvatarPreview } from "./PersonalAvatarPreview";

interface Props {
  profile: UserProfile;
  isOnboarding: boolean;
  onSaveCharacter: (updated: UserProfile) => Promise<void>;
}

const BODY_SHAPES: BodyShape[] = [
  "Hourglass",
  "Pear",
  "Rectangle",
  "Inverted Triangle",
  "Athletic",
];
const SIZES: UserProfile["size"][] = ["XS", "S", "M", "L", "XL", "XXL"];
const GENDERS: GenderOption[] = ["Woman", "Man", "Non-Binary"];
const UNDERTONES: Undertone[] = ["Warm", "Cool", "Neutral"];

export const CharacterBuilder: React.FC<Props> = ({
  profile,
  isOnboarding,
  onSaveCharacter,
}) => {
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [isScanningBody, setIsScanningBody] = useState(false);
  const [bodyScanNote, setBodyScanNote] = useState<string | null>(null);
  const [bodyScanError, setBodyScanError] = useState<string | null>(null);
  const [showPhotoRef, setShowPhotoRef] = useState(false);

  const [isScanningFace, setIsScanningFace] = useState(false);
  const [faceScanNote, setFaceScanNote] = useState<string | null>(null);
  const [faceError, setFaceError] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handleFullBodyUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBodyScanError(null);
    setBodyScanNote(null);
    setIsScanningBody(true);
    try {
      const outcome = await scanFullBodyToCharacter(file);
      const updatedProfile: UserProfile = {
        ...draft,
        gender: outcome.gender,
        bodyShape: outcome.bodyShape,
        size: outcome.size,
        heightCm: outcome.heightCm,
        weightKg: outcome.weightKg,
        skinToneId: outcome.skinToneId,
        undertone: outcome.undertone,
        hairStyle: outcome.hairStyle,
        hairColorHex: outcome.hairColorHex,
        facePhotoUrl: outcome.croppedFaceUrl ?? draft.facePhotoUrl,
        fullBodyPhotoUrl: outcome.croppedBodyRefUrl,
        faceConsentAccepted: true,
        characterCompleted: true,
      };
      setDraft(updatedProfile);
      setBodyScanNote(outcome.message);
      setShowPhotoRef(true);

      // Persist immediately when editing profile; during onboarding let user review and click Save & Enter
      if (!isOnboarding) {
        await onSaveCharacter(updatedProfile);
      }
    } catch (err: unknown) {
      setBodyScanError(
        err instanceof Error
          ? err.message
          : "Could not scan full-body photo. Please try a standing, well-lit photo."
      );
    } finally {
      setIsScanningBody(false);
    }
  };

  const handleDeleteFullBodyRef = async () => {
    setBodyScanNote(null);
    setBodyScanError(null);
    setShowPhotoRef(false);
    const updated: UserProfile = {
      ...draft,
      fullBodyPhotoUrl: null,
    };
    setDraft(updated);
    if (!isOnboarding) {
      await onSaveCharacter(updated);
    }
  };

  const handleFaceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setFaceError(null);
    setFaceScanNote(null);
    setIsScanningFace(true);
    try {
      const outcome = await scanAndPrepareFace(file);
      setDraft((prev) => ({
        ...prev,
        facePhotoUrl: outcome.croppedFaceUrl,
        faceConsentAccepted: true,
        skinToneId: outcome.skinToneId ?? prev.skinToneId,
        undertone: outcome.undertone ?? prev.undertone,
      }));
      setFaceScanNote(outcome.message);
    } catch (err: unknown) {
      setFaceError(
        err instanceof Error
          ? err.message
          : "Could not scan face from that photo. Please try a clearer portrait."
      );
    } finally {
      setIsScanningFace(false);
    }
  };

  const handleDeleteFace = () => {
    setFaceScanNote(null);
    setFaceError(null);
    setDraft((prev) => ({
      ...prev,
      facePhotoUrl: null,
      faceConsentAccepted: Boolean(prev.fullBodyPhotoUrl),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSavedMsg(false);
    try {
      await onSaveCharacter({
        ...draft,
        characterCompleted: true,
      });
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 2500);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="pb-5 border-b border-[#E6E3DD]">
        <p className="text-xs font-medium text-[#6B6760]">
          {isOnboarding ? "Step 1 · Digital Character Setup" : "Personal Try-On Character"}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181817] mt-1">
          Create Your Digital Character
        </h1>
        <p className="text-xs text-[#6B6760] mt-1.5 max-w-2xl">
          Upload a full-body photo to automatically generate a lifelike try-on character from your proportions and face, or customize your body profile manually below.
        </p>
      </div>

      {/* Full-Body Photo Auto-Character Scanner Card */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#181817] flex items-center gap-2">
              <ScanLine className="w-5 h-5 text-[#181817]" />
              <span>Scan a Full-Body Photo</span>
            </h2>
            <p className="text-xs text-[#6B6760] leading-relaxed">
              Add a full-length picture from your gallery or camera. Vasara scans your silhouette, height, build, skin tone, hair, and face to build your try-on character automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label
              className={`cursor-pointer px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 min-h-[42px] transition-colors ${
                isScanningBody
                  ? "bg-[#F1EFE9] text-[#A29D94] cursor-wait"
                  : "studio-cta"
              }`}
            >
              {isScanningBody ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ImagePlus className="w-4 h-4" />
              )}
              <span>
                {isScanningBody ? "Scanning Full Body..." : "Upload Full-Body Photo"}
              </span>
              <input
                type="file"
                accept="image/*"
                disabled={isScanningBody}
                onChange={handleFullBodyUpload}
                className="sr-only"
              />
            </label>

            <label
              className={`cursor-pointer px-4 py-2.5 rounded-xl border border-[#D4CFC6] bg-[#FFFFFF] hover:bg-[#F1EFE9] text-xs font-semibold text-[#181817] flex items-center gap-2 min-h-[42px] transition-colors ${
                isScanningBody ? "opacity-60 pointer-events-none" : ""
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Take Full Photo</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                disabled={isScanningBody}
                onChange={handleFullBodyUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {isScanningBody && (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-[#F7F6F3] border border-[#E6E3DD] px-4 py-3 text-xs font-medium text-[#181817]">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>
              Scanning your full-body photo to detect proportions, skin tone, hair, and face...
            </span>
          </div>
        )}

        {bodyScanNote && !isScanningBody && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#F7F6F3] border border-[#A7B8A5] px-4 py-3 text-xs font-medium text-[#181817]">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#3F633C] shrink-0" />
              <span>{bodyScanNote}</span>
            </div>
            {isOnboarding && (
              <span className="text-[11px] text-[#6B6760] whitespace-nowrap">
                Review below &amp; click Save
              </span>
            )}
          </div>
        )}

        {bodyScanError && (
          <p role="alert" className="mt-3 text-xs text-[#7D3A30] font-medium">
            {bodyScanError}
          </p>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left: Body, Hair & Undertone Form */}
        <div className="lg:col-span-7 bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#6B6760] mb-1">
                Name
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={draft.displayName}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, displayName: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4CFC6] bg-[#F7F6F3] text-sm text-[#181817]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6B6760] mb-1">
                Gender
              </label>
              <select
                value={draft.gender}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, gender: e.target.value as GenderOption }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4CFC6] bg-[#F7F6F3] text-sm text-[#181817]"
              >
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6B6760] mb-1">
                Clothing Size
              </label>
              <select
                value={draft.size}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    size: e.target.value as UserProfile["size"],
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4CFC6] bg-[#F7F6F3] text-sm text-[#181817]"
              >
                {SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6B6760] mb-1">
                Height (cm)
              </label>
              <input
                type="number"
                min={120}
                max={220}
                value={draft.heightCm}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, heightCm: Number(e.target.value) || 162 }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4CFC6] bg-[#F7F6F3] text-sm text-[#181817] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6B6760] mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                min={30}
                max={250}
                value={draft.weightKg}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, weightKg: Number(e.target.value) || 58 }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4CFC6] bg-[#F7F6F3] text-sm text-[#181817] tabular-nums"
              />
            </div>
          </div>

          {/* Body Shape Picker */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#6B6760]">
              Body Shape
            </span>
            <div className="flex flex-wrap gap-2">
              {BODY_SHAPES.map((shape) => {
                const active = draft.bodyShape === shape;
                return (
                  <button
                    key={shape}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, bodyShape: shape }))}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors min-h-[40px] ${
                      active
                        ? "bg-[#181817] text-white border-[#181817]"
                        : "bg-[#F7F6F3] text-[#6B6760] border-[#E6E3DD] hover:bg-[#EAE7E0] hover:text-[#181817]"
                    }`}
                  >
                    {shape}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hair Style */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#6B6760]">
              Hair Style
            </span>
            <div className="flex flex-wrap gap-2">
              {HAIR_STYLES.map((hs) => {
                const active = (draft.hairStyle || "long-wavy") === hs.id;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({ ...p, hairStyle: hs.id as HairStyleId }))
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors min-h-[36px] ${
                      active
                        ? "bg-[#181817] text-white border-[#181817]"
                        : "bg-[#F7F6F3] text-[#6B6760] border-[#E6E3DD] hover:bg-[#EAE7E0] hover:text-[#181817]"
                    }`}
                  >
                    {hs.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Skin Tone Complexion */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#6B6760]">
              Skin Tone
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {INDIAN_SKIN_TONES.map((tone) => {
                const active = tone.id === draft.skinToneId;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        skinToneId: tone.id as IndianSkinToneId,
                      }))
                    }
                    className={`p-2 rounded-xl border text-center transition-colors ${
                      active
                        ? "border-[#181817] bg-[#F7F6F3] ring-1 ring-[#181817]"
                        : "border-[#E6E3DD] bg-[#FFFFFF]"
                    }`}
                  >
                    <span
                      className="block w-7 h-7 rounded-full mx-auto border border-black/10"
                      style={{ backgroundColor: tone.hex }}
                    />
                    <span className="block text-[10px] text-[#181817] mt-1 leading-tight">
                      {tone.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Undertone */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#6B6760]">
              Undertone
            </span>
            <div className="grid grid-cols-3 gap-2">
              {UNDERTONES.map((u) => {
                const active = draft.undertone === u;
                return (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setDraft((p) => ({ ...p, undertone: u }))}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors min-h-[42px] ${
                      active
                        ? "bg-[#181817] text-white border-[#181817]"
                        : "bg-[#F7F6F3] text-[#6B6760] border-[#E6E3DD] hover:bg-[#EAE7E0] hover:text-[#181817]"
                    }`}
                  >
                    {u}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            {savedMsg && (
              <span className="text-xs font-medium text-[#181817] flex items-center gap-1">
                <Check className="w-4 h-4" />
                <span>Saved</span>
              </span>
            )}
            <button
              type="submit"
              disabled={isSaving}
              className="studio-cta px-6 py-3 rounded-xl text-xs font-semibold min-h-[44px] disabled:opacity-60"
            >
              {isSaving
                ? "Saving..."
                : isOnboarding
                ? "Save & Enter Wardrobe"
                : "Update Profile"}
            </button>
          </div>
        </div>

        {/* Right: Live Character Preview + Optional Photo Reference & Face Scan */}
        <div className="lg:col-span-5 bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-5 sm:p-6 space-y-5">
          <div className="bg-[#F7F6F3] rounded-xl border border-[#E6E3DD] p-4 space-y-3">
            {draft.fullBodyPhotoUrl && (
              <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#E6E3DD]">
                <span className="text-[11px] font-semibold text-[#181817]">
                  {showPhotoRef ? "Side-by-Side Comparison" : "Generated Digital Character"}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPhotoRef((v) => !v)}
                    className="text-[11px] font-medium text-[#181817] hover:underline"
                  >
                    {showPhotoRef ? "Hide Photo" : "Compare Photo"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteFullBodyRef}
                    className="text-[11px] font-medium text-[#7D3A30] hover:underline"
                  >
                    Clear Photo
                  </button>
                </div>
              </div>
            )}

            <div
              className={`grid gap-3 items-center ${
                draft.fullBodyPhotoUrl && showPhotoRef
                  ? "grid-cols-2"
                  : "grid-cols-1"
              }`}
            >
              {draft.fullBodyPhotoUrl && showPhotoRef && (
                <div className="flex flex-col items-center">
                  <img
                    src={draft.fullBodyPhotoUrl}
                    alt="Uploaded full-body reference"
                    className="w-full max-w-[165px] aspect-[15/22] object-cover rounded-lg border border-[#E6E3DD]"
                  />
                  <span className="text-[10px] text-[#6B6760] mt-1">
                    Your Full-Body Photo
                  </span>
                </div>
              )}

              <div className="flex flex-col items-center">
                <PersonalAvatarPreview
                  profile={draft}
                  className={
                    draft.fullBodyPhotoUrl && showPhotoRef
                      ? "w-full max-w-[165px] h-auto"
                      : "w-full max-w-[235px] h-auto"
                  }
                />
                {draft.fullBodyPhotoUrl && showPhotoRef && (
                  <span className="text-[10px] text-[#6B6760] mt-1">
                    Try-On Character
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs text-[#6B6760] text-center tabular-nums">
              {draft.bodyShape} · {draft.size} · {draft.heightCm} cm · {draft.weightKg} kg ·{" "}
              {draft.undertone}
            </p>
          </div>

          {/* Automatic Face Scan & Attachment */}
          <div className="rounded-xl bg-[#F7F6F3] border border-[#E6E3DD] p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#181817] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#181817]" />
                  <span>Close-Up Face Scan</span>
                </h2>
                <p className="text-xs text-[#6B6760] mt-0.5">
                  Want a sharper face portrait? Upload a selfie or close-up photo to update just your face.
                </p>
              </div>
              {draft.facePhotoUrl && (
                <button
                  type="button"
                  onClick={handleDeleteFace}
                  className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#DFB4AC] text-xs font-semibold text-[#7D3A30] hover:bg-[#FDF2F0] flex items-center gap-1 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>

            {isScanningFace && (
              <div className="flex items-center gap-2 rounded-lg bg-[#FFFFFF] border border-[#E6E3DD] px-3 py-2 text-xs font-medium text-[#181817]">
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                <span>Scanning face and matching complexion...</span>
              </div>
            )}

            {faceScanNote && !isScanningFace && (
              <div className="flex items-center gap-2 rounded-lg bg-[#FFFFFF] border border-[#A7B8A5] px-3 py-2 text-xs font-medium text-[#181817]">
                <Check className="w-3.5 h-3.5 text-[#3F633C] shrink-0" />
                <span>{faceScanNote}</span>
              </div>
            )}

            {faceError && (
              <p className="text-xs text-[#7D3A30] font-medium">{faceError}</p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label
                className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer min-h-[40px] transition-colors ${
                  isScanningFace
                    ? "bg-[#FFFFFF]/60 border-[#E6E3DD] text-[#A29D94] cursor-wait"
                    : "bg-[#FFFFFF] border-[#D4CFC6] text-[#181817] hover:bg-[#EAE7E0]"
                }`}
              >
                <ImagePlus className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">
                  {draft.facePhotoUrl ? "Change Face" : "Face from Gallery"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={isScanningFace}
                  onChange={handleFaceUpload}
                  className="sr-only"
                />
              </label>

              <label
                className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer min-h-[40px] transition-colors ${
                  isScanningFace
                    ? "bg-[#FFFFFF]/60 border-[#E6E3DD] text-[#A29D94] cursor-wait"
                    : "bg-[#FFFFFF] border-[#D4CFC6] text-[#181817] hover:bg-[#EAE7E0]"
                }`}
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">Take Selfie</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  disabled={isScanningFace}
                  onChange={handleFaceUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <p className="text-[11px] text-[#6B6760] leading-snug">
              Private to your Google account. Uploading photos consents to storing your character crop for virtual try-on; delete anytime.
            </p>
          </div>
        </div>
      </form>
    </section>
  );
};
