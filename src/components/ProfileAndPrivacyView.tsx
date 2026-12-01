import React, { useState } from "react";
import { Shield, Trash2, Palette, Download } from "lucide-react";
import { UNDERTONE_GUIDES } from "../data/seedData";
import { UserProfile } from "../types/wardrobe";

interface Props {
  profile: UserProfile;
  userEmail?: string | null;
  onDeleteFacePhoto: () => Promise<void>;
  onDeleteAllClothes: () => Promise<void>;
  onDeleteAccount: () => Promise<void>;
  onSignOut: () => void;
}

export const ProfileAndPrivacyView: React.FC<Props> = ({
  profile,
  userEmail,
  onDeleteFacePhoto,
  onDeleteAllClothes,
  onDeleteAccount,
  onSignOut,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const guide = UNDERTONE_GUIDES[profile.undertone];

  return (
    <section className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6E3DD]">
        <div>
          <p className="text-xs font-medium text-[#6B6760]">
            {profile.displayName} {userEmail ? `· ${userEmail}` : ""}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#181817] mt-1">
            Colour Guide &amp; Privacy
          </h1>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="px-4 py-2 rounded-xl bg-[#FFFFFF] border border-[#D4CFC6] text-xs font-semibold text-[#181817] hover:bg-[#F1EFE9] self-start sm:self-auto"
        >
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Undertone Colour Guide */}
        <div className="lg:col-span-7 bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#181817] flex items-center gap-2">
              <Palette className="w-5 h-5" />
              <span>Palette for {guide.undertone} Undertone</span>
            </h2>
            <p className="text-xs text-[#6B6760] mt-1">
              {guide.veinHint} · Metals: {guide.metalChoice}
            </p>
          </div>

          <p className="text-sm text-[#181817] leading-relaxed">{guide.summary}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {guide.bestColours.map((col) => (
              <div
                key={col.name}
                className="flex items-center gap-3 p-3 rounded-xl bg-[#F7F6F3] border border-[#E6E3DD]"
              >
                <span
                  className="w-9 h-9 rounded-lg border border-black/10 shrink-0"
                  style={{ backgroundColor: col.hex }}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#181817]">{col.name}</p>
                  <p className="text-[11px] text-[#6B6760] leading-snug mt-0.5">
                    {col.note}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-[#6B6760] pt-1">
            <strong className="text-[#181817]">Styling note:</strong> {guide.avoidNote}
          </p>
        </div>

        {/* Privacy Policy & Data Deletion */}
        <div className="lg:col-span-5 bg-[#FFFFFF] rounded-2xl border border-[#E6E3DD] p-5 sm:p-6 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-[#181817] flex items-center gap-2">
            <Shield className="w-5 h-5" />
            <span>Privacy &amp; Data Controls</span>
          </h2>

          <div className="text-xs text-[#6B6760] space-y-2 leading-relaxed">
            <p>
              <strong className="text-[#181817]">Stored data:</strong> Your Google account UID, body proportions, wardrobe photos, and optional face photo.
            </p>
            <p>
              <strong className="text-[#181817]">Access control:</strong> Private to your signed-in Google account via strict Firestore user rules.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <a
              href="/api/download-zip"
              download="vasara-digital-wardrobe.zip"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F6F3] border border-[#D4CFC6] text-xs font-semibold text-[#181817] hover:bg-[#EAE7E0] flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Project ZIP</span>
            </a>

            {(profile.facePhotoUrl || profile.fullBodyPhotoUrl) && (
              <button
                type="button"
                onClick={onDeleteFacePhoto}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#DFB4AC] text-xs font-semibold text-[#7D3A30] hover:bg-[#FDF2F0] flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Face &amp; Body Photos</span>
              </button>
            )}

            <button
              type="button"
              onClick={onDeleteAllClothes}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC6] text-xs font-medium text-[#181817] hover:bg-[#F7F6F3]"
            >
              Clear All Wardrobe Items
            </button>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#DFB4AC] text-xs font-semibold text-[#7D3A30] hover:bg-[#FDF2F0]"
              >
                Delete My Account &amp; Data
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await onDeleteAccount();
                    setConfirmDelete(false);
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#7D3A30] text-white text-xs font-semibold"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D4CFC6] text-xs text-[#6B6760]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
