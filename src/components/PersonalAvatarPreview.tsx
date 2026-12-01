import React, { useId } from "react";
import { INDIAN_SKIN_TONES } from "../data/seedData";
import {
  OutfitSelection,
  RecommendedPreviewItem,
  UserProfile,
  WardrobeItem,
} from "../types/wardrobe";

interface Props {
  profile: UserProfile;
  wardrobe?: WardrobeItem[];
  selection?: OutfitSelection;
  recommendedPreview?: RecommendedPreviewItem | null;
  className?: string;
}

export const PersonalAvatarPreview: React.FC<Props> = ({
  profile,
  wardrobe = [],
  selection = {},
  recommendedPreview = null,
  className = "w-full max-w-[250px] h-auto mx-auto",
}) => {
  const uid = useId().replace(/:/g, "");
  const skinTone =
    INDIAN_SKIN_TONES.find((s) => s.id === profile.skinToneId) ||
    INDIAN_SKIN_TONES[2];
  const activeHairStyle =
    profile.hairStyle ||
    (profile.gender === "Man"
      ? "short-crop"
      : profile.gender === "Non-Binary"
      ? "shoulder-bob"
      : "long-wavy");
  const hairColor = profile.hairColorHex || "#221D1A";

  const resolveItem = (cat: keyof OutfitSelection) => {
    const id = selection[cat];
    return id ? wardrobe.find((i) => i.id === id) : undefined;
  };

  const capItem = resolveItem("cap");
  const jewelleryItem = resolveItem("jewellery");
  const topItem = resolveItem("top");
  const outerwearItem = resolveItem("outerwear");
  const dressItem = resolveItem("dress");
  const bottomItem = resolveItem("bottom");
  const shoesItem = resolveItem("shoes");
  const dupattaItem = resolveItem("dupatta");
  const bagItem = resolveItem("bag");

  const recCat = recommendedPreview?.category;
  const activeTopTitle = (
    (recCat === "top" || recCat === "dress"
      ? recommendedPreview?.title
      : dressItem?.name || topItem?.name) || ""
  ).toLowerCase();

  const isKurta = /kurta|tunic|anarkali/.test(activeTopTitle);
  const isDress = Boolean(dressItem || recCat === "dress");

  const topFill =
    recCat === "top" || recCat === "dress"
      ? recommendedPreview!.colorHex
      : dressItem?.colorHex || topItem?.colorHex || "#EAE5DD";
  const bottomFill =
    recCat === "bottom"
      ? recommendedPreview!.colorHex
      : dressItem?.colorHex || bottomItem?.colorHex || "#32302E";
  const shoeFill =
    recCat === "shoes"
      ? recommendedPreview!.colorHex
      : shoesItem?.colorHex || "#242220";
  const outerwearFill =
    recCat === "outerwear"
      ? recommendedPreview!.colorHex
      : outerwearItem?.colorHex || null;
  const capFill =
    recCat === "cap"
      ? recommendedPreview!.colorHex
      : capItem?.colorHex || null;
  const jewFill =
    recCat === "jewellery"
      ? recommendedPreview!.colorHex
      : jewelleryItem?.colorHex || null;
  const dupattaFill =
    recCat === "dupatta"
      ? recommendedPreview!.colorHex
      : dupattaItem?.colorHex || null;

  // Body scaling calibrated from user's height, weight, gender, and body shape
  const weightScale = Math.max(
    0.85,
    Math.min(1.24, 0.85 + (profile.weightKg - 45) * 0.0082)
  );
  const heightScale = Math.max(
    0.94,
    Math.min(1.06, 0.94 + (profile.heightCm - 150) * 0.0028)
  );

  let shoulderHalf = (profile.gender === "Man" ? 36 : 31) * weightScale;
  let bustOrChestHalf = (profile.gender === "Man" ? 31 : 27) * weightScale;
  let waistHalf = (profile.gender === "Man" ? 25 : 20.5) * weightScale;
  let hipHalf = (profile.gender === "Man" ? 28 : 30.5) * weightScale;

  if (profile.bodyShape === "Pear") {
    shoulderHalf *= 0.91;
    bustOrChestHalf *= 0.93;
    waistHalf *= 0.96;
    hipHalf *= 1.14;
  } else if (profile.bodyShape === "Inverted Triangle") {
    shoulderHalf *= 1.13;
    bustOrChestHalf *= 1.08;
    hipHalf *= 0.9;
  } else if (profile.bodyShape === "Rectangle") {
    waistHalf = shoulderHalf * 0.87;
    hipHalf = shoulderHalf * 0.97;
  } else if (profile.bodyShape === "Athletic") {
    shoulderHalf *= 1.07;
    waistHalf = shoulderHalf * 0.82;
    hipHalf *= 0.95;
  }

  const cx = 140;
  const contourStroke = "rgba(24,24,23,0.45)";
  const garmentStroke = "#1C1B1A";
  const seamStroke = "rgba(24,24,23,0.22)";

  // Vertical anatomical landmarks (7.5-head fashion human scale inside 280x460)
  const headCenterY = 66;
  const neckTopY = 92;
  const shoulderY = 126;
  const chestY = 152;
  const waistY = 194;
  const hipY = 226;
  const crotchY = 248;
  const kneeY = Math.round(326 * heightScale);
  const ankleY = Math.round(410 * heightScale);
  const shoeBottomY = ankleY + 22;

  const thighOuter = Math.max(20, hipHalf * 0.92);
  const kneeOuter = 13.5 * Math.sqrt(weightScale);
  const calfOuter = 15.5 * Math.sqrt(weightScale);
  const ankleOuter = 7.5;

  const armElbowXOffset = shoulderHalf + 11;
  const armWristXOffset = hipHalf + 12;

  return (
    <svg
      viewBox="0 0 280 460"
      className={`${className} select-none`}
      aria-label="Realistic human body-shape try-on preview"
    >
      <defs>
        {/* 3D Human Skin Gradient */}
        <linearGradient id={`skinGrad_${uid}`} x1="0" y1="0" x2="1" y2="0.15">
          <stop offset="0%" stopColor={skinTone.shadowHex} />
          <stop offset="32%" stopColor={skinTone.hex} />
          <stop offset="72%" stopColor={skinTone.hex} />
          <stop offset="100%" stopColor={skinTone.shadowHex} />
        </linearGradient>

        {/* Neck under-chin anatomical shadow */}
        <linearGradient id={`neckShade_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skinTone.shadowHex} />
          <stop offset="55%" stopColor={skinTone.hex} />
          <stop offset="100%" stopColor={skinTone.hex} />
        </linearGradient>

        {/* Subtle 3D Garment Lighting */}
        <linearGradient id={`fabricShade_${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.10" />
          <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="72%" stopColor="#000000" stopOpacity="0.0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.14" />
        </linearGradient>

        {/* Soft Studio Ground Shadow */}
        <radialGradient id={`floorShadow_${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#181817" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#181817" stopOpacity="0" />
        </radialGradient>

        {/* Anatomical Human Jaw/Head Clip for Attached Face Photo */}
        <clipPath id={`humanHeadClip_${uid}`}>
          <path
            d={`M${cx - 21} 58 C${cx - 22} 35, ${cx + 22} 35, ${cx + 21} 58 C${cx + 21} 74, ${cx + 15} 87, ${cx} 93 C${cx - 15} 87, ${cx - 21} 74, ${cx - 21} 58 Z`}
          />
        </clipPath>
      </defs>

      {/* Studio Floor Shadow */}
      <ellipse
        cx={cx}
        cy={shoeBottomY + 4}
        rx="66"
        ry="10"
        fill={`url(#floorShadow_${uid})`}
      />

      {/* Back Hair Layer (Dynamic Volume & Style) */}
      {activeHairStyle === "long-wavy" && (
        <path
          d={`M${cx - 26} 60 C${cx - 34} 84, ${cx - 35} 118, ${cx - 26} 138 C${cx - 18} 142, ${cx - 12} 136, ${cx - 10} 126 H${cx + 10} C${cx + 12} 136, ${cx + 18} 142, ${cx + 26} 138 C${cx + 35} 118, ${cx + 34} 84, ${cx + 26} 60 C${cx + 23} 32, ${cx - 23} 32, ${cx - 26} 60 Z`}
          fill={hairColor}
        />
      )}
      {activeHairStyle === "long-straight" && (
        <path
          d={`M${cx - 25} 58 L${cx - 28} 138 Q${cx - 18} 140 ${cx - 11} 132 V124 H${cx + 11} V132 Q${cx + 18} 140 ${cx + 28} 138 L${cx + 25} 58 C${cx + 22} 32, ${cx - 22} 32, ${cx - 25} 58 Z`}
          fill={hairColor}
        />
      )}
      {activeHairStyle === "shoulder-bob" && (
        <path
          d={`M${cx - 25} 60 C${cx - 30} 82, ${cx - 29} 106, ${cx - 21} 112 H${cx + 21} C${cx + 29} 106, ${cx + 30} 82, ${cx + 25} 60 C${cx + 22} 33, ${cx - 22} 33, ${cx - 25} 60 Z`}
          fill={hairColor}
        />
      )}
      {activeHairStyle === "curly-medium" && (
        <path
          d={`M${cx - 28} 56 C${cx - 36} 66, ${cx - 36} 84, ${cx - 30} 96 C${cx - 34} 106, ${cx - 27} 118, ${cx - 18} 116 H${cx + 18} C${cx + 27} 118, ${cx + 34} 106, ${cx + 30} 96 C${cx + 36} 84, ${cx + 36} 66, ${cx + 28} 56 C${cx + 26} 30, ${cx - 26} 30, ${cx - 28} 56 Z`}
          fill={hairColor}
        />
      )}
      {activeHairStyle === "bun-updo" && (
        <g>
          <circle cx={cx} cy="30" r="13" fill={hairColor} />
          <path
            d={`M${cx - 23} 56 C${cx - 24} 34, ${cx + 24} 34, ${cx + 23} 56 C${cx + 22} 72, ${cx - 22} 72, ${cx - 23} 56 Z`}
            fill={hairColor}
          />
        </g>
      )}
      {activeHairStyle === "short-crop" && (
        <path
          d={`M${cx - 22.5} 58 C${cx - 24} 33, ${cx + 24} 33, ${cx + 22.5} 58 Z`}
          fill={hairColor}
        />
      )}

      {/* Realistic Anatomical Legs (Thigh -> Knee -> Calf -> Ankle) */}
      {/* Left Leg */}
      <path
        d={`M${cx - thighOuter} ${crotchY - 8}
           C${cx - thighOuter - 1} ${crotchY + 34}, ${cx - kneeOuter - 3} ${kneeY - 22}, ${cx - kneeOuter} ${kneeY}
           C${cx - calfOuter - 2} ${kneeY + 26}, ${cx - calfOuter} ${kneeY + 48}, ${cx - ankleOuter - 3} ${ankleY}
           H${cx - 4}
           C${cx - 2} ${kneeY + 46}, ${cx - 2} ${kneeY + 18}, ${cx - 4} ${kneeY}
           C${cx - 3} ${crotchY + 28}, ${cx - 2} ${crotchY + 6}, ${cx - 2} ${crotchY} Z`}
        fill={`url(#skinGrad_${uid})`}
      />
      {/* Right Leg */}
      <path
        d={`M${cx + thighOuter} ${crotchY - 8}
           C${cx + thighOuter + 1} ${crotchY + 34}, ${cx + kneeOuter + 3} ${kneeY - 22}, ${cx + kneeOuter} ${kneeY}
           C${cx + calfOuter + 2} ${kneeY + 26}, ${cx + calfOuter} ${kneeY + 48}, ${cx + ankleOuter + 3} ${ankleY}
           H${cx + 4}
           C${cx + 2} ${kneeY + 46}, ${cx + 2} ${kneeY + 18}, ${cx + 4} ${kneeY}
           C${cx + 3} ${crotchY + 28}, ${cx + 2} ${crotchY + 6}, ${cx + 2} ${crotchY} Z`}
        fill={`url(#skinGrad_${uid})`}
      />
      {/* Subtle Knee Contours */}
      <path
        d={`M${cx - kneeOuter + 3} ${kneeY + 2} Q${cx - (kneeOuter + 2) / 2} ${kneeY + 5} ${cx - 6} ${kneeY + 2}`}
        fill="none"
        stroke={skinTone.shadowHex}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d={`M${cx + 6} ${kneeY + 2} Q${cx + (kneeOuter + 2) / 2} ${kneeY + 5} ${cx + kneeOuter - 3} ${kneeY + 2}`}
        fill="none"
        stroke={skinTone.shadowHex}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Realistic Anatomical Arms + Elbows + Forearms + Relaxed Hands */}
      {/* Left Arm */}
      <path
        d={`M${cx - shoulderHalf + 3} ${shoulderY + 2}
           C${cx - shoulderHalf - 7} ${shoulderY + 16}, ${cx - armElbowXOffset - 2} ${waistY - 12}, ${cx - armElbowXOffset} ${waistY}
           C${cx - armElbowXOffset - 1} ${waistY + 18}, ${cx - armWristXOffset - 4} ${hipY + 18}, ${cx - armWristXOffset} ${hipY + 28}
           L${cx - armWristXOffset - 2} ${hipY + 42}
           C${cx - armWristXOffset - 1} ${hipY + 47}, ${cx - armWristXOffset + 6} ${hipY + 47}, ${cx - armWristXOffset + 7} ${hipY + 38}
           L${cx - armWristXOffset + 7} ${hipY + 26}
           C${cx - armElbowXOffset + 8} ${waistY + 16}, ${cx - armElbowXOffset + 9} ${waistY + 4}, ${cx - shoulderHalf + 6} ${chestY + 2} Z`}
        fill={`url(#skinGrad_${uid})`}
        stroke={contourStroke}
        strokeWidth="0.8"
      />
      {/* Right Arm */}
      <path
        d={`M${cx + shoulderHalf - 3} ${shoulderY + 2}
           C${cx + shoulderHalf + 7} ${shoulderY + 16}, ${cx + armElbowXOffset + 2} ${waistY - 12}, ${cx + armElbowXOffset} ${waistY}
           C${cx + armElbowXOffset + 1} ${waistY + 18}, ${cx + armWristXOffset + 4} ${hipY + 18}, ${cx + armWristXOffset} ${hipY + 28}
           L${cx + armWristXOffset + 2} ${hipY + 42}
           C${cx + armWristXOffset + 1} ${hipY + 47}, ${cx + armWristXOffset - 6} ${hipY + 47}, ${cx + armWristXOffset - 7} ${hipY + 38}
           L${cx + armWristXOffset - 7} ${hipY + 26}
           C${cx + armElbowXOffset - 8} ${waistY + 16}, ${cx + armElbowXOffset - 9} ${waistY + 4}, ${cx + shoulderHalf - 6} ${chestY + 2} Z`}
        fill={`url(#skinGrad_${uid})`}
        stroke={contourStroke}
        strokeWidth="0.8"
      />

      {/* Anatomical Neck, Trapezius & Collarbone Chest Skin Base */}
      <path
        d={`M${cx - 8} ${neckTopY}
           L${cx - 9} ${neckTopY + 18}
           C${cx - 12} ${shoulderY - 10}, ${cx - shoulderHalf + 4} ${shoulderY - 3}, ${cx - shoulderHalf} ${shoulderY + 4}
           L${cx - bustOrChestHalf} ${chestY}
           H${cx + bustOrChestHalf}
           L${cx + shoulderHalf} ${shoulderY + 4}
           C${cx + shoulderHalf - 4} ${shoulderY - 3}, ${cx + 12} ${shoulderY - 10}, ${cx + 9} ${neckTopY + 18}
           L${cx + 8} ${neckTopY} Z`}
        fill={`url(#neckShade_${uid})`}
      />
      {/* Natural Clavicle / Collarbone Definition */}
      <path
        d={`M${cx - 20} ${shoulderY + 4} Q${cx - 8} ${shoulderY + 9} ${cx - 2} ${shoulderY + 7}`}
        fill="none"
        stroke={skinTone.shadowHex}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d={`M${cx + 20} ${shoulderY + 4} Q${cx + 8} ${shoulderY + 9} ${cx + 2} ${shoulderY + 7}`}
        fill="none"
        stroke={skinTone.shadowHex}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.75"
      />

      {/* Shoes (Tailored Silhouette at Ankles) */}
      <path
        d={`M${cx - ankleOuter - 4} ${ankleY - 2} H${cx - 4} L${cx - 3} ${shoeBottomY - 2} Q${cx - 12} ${shoeBottomY + 2} ${cx - 22} ${shoeBottomY - 3} Z`}
        fill={shoeFill}
        stroke={garmentStroke}
        strokeWidth="1.2"
      />
      <path
        d={`M${cx + 4} ${ankleY - 2} H${cx + ankleOuter + 4} L${cx + 22} ${shoeBottomY - 3} Q${cx + 12} ${shoeBottomY + 2} ${cx + 3} ${shoeBottomY - 2} Z`}
        fill={shoeFill}
        stroke={garmentStroke}
        strokeWidth="1.2"
      />

      {/* Garments Draping Naturally on Human Contours */}
      {isDress ? (
        <g>
          {/* Tailored Fitted Bodice + Flowing Dress Skirt */}
          <path
            d={`M${cx - 12} ${shoulderY - 4}
               L${cx - shoulderHalf} ${shoulderY + 3}
               L${cx - shoulderHalf - 11} ${chestY + 14}
               L${cx - shoulderHalf + 1} ${chestY + 18}
               L${cx - bustOrChestHalf} ${chestY}
               C${cx - waistHalf - 1} ${waistY - 12}, ${cx - waistHalf} ${waistY - 4}, ${cx - waistHalf} ${waistY}
               C${cx - hipHalf - 8} ${hipY + 20}, ${cx - hipHalf - 18} ${kneeY + 16}, ${cx - hipHalf - 20} ${kneeY + 34}
               Q${cx} ${kneeY + 46} ${cx + hipHalf + 20} ${kneeY + 34}
               C${cx + hipHalf + 18} ${kneeY + 16}, ${cx + hipHalf + 8} ${hipY + 20}, ${cx + waistHalf} ${waistY}
               C${cx + waistHalf} ${waistY - 4}, ${cx + waistHalf + 1} ${waistY - 12}, ${cx + bustOrChestHalf} ${chestY}
               L${cx + shoulderHalf - 1} ${chestY + 18}
               L${cx + shoulderHalf + 11} ${chestY + 14}
               L${cx + shoulderHalf} ${shoulderY + 3}
               L${cx + 12} ${shoulderY - 4}
               Q${cx} ${shoulderY + 11} ${cx - 12} ${shoulderY - 4} Z`}
            fill={topFill}
            stroke={garmentStroke}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d={`M${cx - 12} ${shoulderY - 4} L${cx - shoulderHalf} ${shoulderY + 3} L${cx - bustOrChestHalf} ${chestY} L${cx - waistHalf} ${waistY} L${cx - hipHalf - 20} ${kneeY + 34} Q${cx} ${kneeY + 46} ${cx + hipHalf + 20} ${kneeY + 34} L${cx + waistHalf} ${waistY} L${cx + bustOrChestHalf} ${chestY} L${cx + shoulderHalf} ${shoulderY + 3} L${cx + 12} ${shoulderY - 4} Q${cx} ${shoulderY + 11} ${cx - 12} ${shoulderY - 4} Z`}
            fill={`url(#fabricShade_${uid})`}
            pointerEvents="none"
          />
          {/* Waist seam & skirt drape lines */}
          <path d={`M${cx - waistHalf} ${waistY} Q${cx} ${waistY + 4} ${cx + waistHalf} ${waistY}`} fill="none" stroke={seamStroke} strokeWidth="1" />
          <path d={`M${cx - waistHalf * 0.45} ${waistY + 8} Q${cx - hipHalf * 0.55} ${hipY + 45} ${cx - hipHalf * 0.75} ${kneeY + 32}`} fill="none" stroke={seamStroke} strokeWidth="0.9" />
          <path d={`M${cx + waistHalf * 0.45} ${waistY + 8} Q${cx + hipHalf * 0.55} ${hipY + 45} ${cx + hipHalf * 0.75} ${kneeY + 32}`} fill="none" stroke={seamStroke} strokeWidth="0.9" />
        </g>
      ) : (
        <>
          {/* Bottoms (High-Waisted Tailored Trousers / Skirt) */}
          <g>
            <path
              d={`M${cx - waistHalf} ${waistY - 2}
                 H${cx + waistHalf}
                 C${cx + hipHalf + 2} ${hipY - 8}, ${cx + hipHalf + 3} ${hipY + 6}, ${cx + thighOuter + 2} ${crotchY}
                 L${cx + ankleOuter + 6} ${ankleY + 2}
                 H${cx + 3}
                 L${cx} ${crotchY + 6}
                 L${cx - 3} ${ankleY + 2}
                 H${cx - ankleOuter - 6}
                 L${cx - thighOuter - 2} ${crotchY}
                 C${cx - hipHalf - 3} ${hipY + 6}, ${cx - hipHalf - 2} ${hipY - 8}, ${cx - waistHalf} ${waistY - 2} Z`}
              fill={bottomFill}
              stroke={garmentStroke}
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {/* Waistband & Pleat Creases */}
            <path d={`M${cx - waistHalf} ${waistY + 6} Q${cx} ${waistY + 8} ${cx + waistHalf} ${waistY + 6}`} fill="none" stroke={seamStroke} strokeWidth="1" />
            <line x1={cx - waistHalf * 0.52} y1={waistY + 10} x2={cx - (ankleOuter + 8) * 0.65} y2={ankleY - 8} stroke={seamStroke} strokeWidth="0.9" />
            <line x1={cx + waistHalf * 0.52} y1={waistY + 10} x2={cx + (ankleOuter + 8) * 0.65} y2={ankleY - 8} stroke={seamStroke} strokeWidth="0.9" />
          </g>

          {/* Top / Kurta */}
          <g>
            <path
              d={
                isKurta
                  ? `M${cx - 12} ${shoulderY - 4}
                     L${cx - shoulderHalf} ${shoulderY + 3}
                     L${cx - armElbowXOffset - 2} ${waistY + 8}
                     L${cx - armElbowXOffset + 8} ${waistY + 10}
                     L${cx - bustOrChestHalf} ${chestY + 2}
                     L${cx - waistHalf - 1} ${waistY}
                     L${cx - hipHalf - 4} ${kneeY - 8}
                     Q${cx} ${kneeY - 3} ${cx + hipHalf + 4} ${kneeY - 8}
                     L${cx + waistHalf + 1} ${waistY}
                     L${cx + bustOrChestHalf} ${chestY + 2}
                     L${cx + armElbowXOffset - 8} ${waistY + 10}
                     L${cx + armElbowXOffset + 2} ${waistY + 8}
                     L${cx + shoulderHalf} ${shoulderY + 3}
                     L${cx + 12} ${shoulderY - 4}
                     L${cx} ${shoulderY + 16} Z`
                  : `M${cx - 12} ${shoulderY - 4}
                     L${cx - shoulderHalf} ${shoulderY + 3}
                     L${cx - shoulderHalf - 12} ${chestY + 14}
                     L${cx - shoulderHalf + 1} ${chestY + 18}
                     L${cx - bustOrChestHalf} ${chestY + 2}
                     C${cx - waistHalf - 1} ${waistY - 12}, ${cx - waistHalf - 2} ${waistY - 2}, ${cx - waistHalf - 2} ${waistY + 4}
                     Q${cx} ${waistY + 9} ${cx + waistHalf + 2} ${waistY + 4}
                     C${cx + waistHalf + 2} ${waistY - 2}, ${cx + waistHalf + 1} ${waistY - 12}, ${cx + bustOrChestHalf} ${chestY + 2}
                     L${cx + shoulderHalf - 1} ${chestY + 18}
                     L${cx + shoulderHalf + 12} ${chestY + 14}
                     L${cx + shoulderHalf} ${shoulderY + 3}
                     L${cx + 12} ${shoulderY - 4}
                     Q${cx} ${shoulderY + 12} ${cx - 12} ${shoulderY - 4} Z`
              }
              fill={topFill}
              stroke={garmentStroke}
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {isKurta && (
              <line x1={cx} y1={shoulderY + 16} x2={cx} y2={chestY + 24} stroke={seamStroke} strokeWidth="1.2" />
            )}
          </g>
        </>
      )}

      {/* Optional Tailored Outerwear / Blazer */}
      {outerwearFill && (
        <g>
          <path
            d={`M${cx - 14} ${shoulderY - 4}
               L${cx - shoulderHalf - 2} ${shoulderY + 3}
               L${cx - armWristXOffset - 2} ${hipY + 12}
               L${cx - armWristXOffset + 7} ${hipY + 14}
               L${cx - bustOrChestHalf} ${chestY + 6}
               L${cx - waistHalf - 4} ${hipY + 10}
               H${cx - 4}
               V${shoulderY + 20}
               M${cx + 14} ${shoulderY - 4}
               L${cx + shoulderHalf + 2} ${shoulderY + 3}
               L${cx + armWristXOffset + 2} ${hipY + 12}
               L${cx + armWristXOffset - 7} ${hipY + 14}
               L${cx + bustOrChestHalf} ${chestY + 6}
               L${cx + waistHalf + 4} ${hipY + 10}
               H${cx + 4}
               V${shoulderY + 20}`}
            fill={outerwearFill}
            fillOpacity="0.95"
            stroke={garmentStroke}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Blazer Lapels */}
          <path d={`M${cx - 14} ${shoulderY - 2} L${cx - 4} ${chestY + 8} L${cx - 12} ${chestY + 6}`} fill="none" stroke={seamStroke} strokeWidth="1" />
          <path d={`M${cx + 14} ${shoulderY - 2} L${cx + 4} ${chestY + 8} L${cx + 12} ${chestY + 6}`} fill="none" stroke={seamStroke} strokeWidth="1" />
        </g>
      )}

      {/* Optional Dupatta Drape */}
      {dupattaFill && (
        <path
          d={`M${cx - shoulderHalf + 4} ${shoulderY + 4} C${cx - 10} ${waistY - 12}, ${cx + 18} ${hipY}, ${cx + hipHalf + 12} ${kneeY - 28} L${cx + hipHalf - 4} ${kneeY - 20} C${cx + 4} ${hipY + 6}, ${cx - 22} ${waistY - 4}, ${cx - shoulderHalf - 4} ${shoulderY + 14} Z`}
          fill={dupattaFill}
          fillOpacity="0.88"
          stroke={garmentStroke}
          strokeWidth="1.15"
        />
      )}

      {/* Optional Structured Tote / Bag */}
      {bagItem && (
        <g>
          <path
            d={`M${cx + armWristXOffset} ${hipY + 26} V${hipY + 46}`}
            stroke={garmentStroke}
            strokeWidth="1.4"
          />
          <rect
            x={cx + armWristXOffset - 10}
            y={hipY + 46}
            width="22"
            height="25"
            rx="2"
            fill={bagItem.colorHex}
            stroke={garmentStroke}
            strokeWidth="1.25"
          />
        </g>
      )}

      {/* Ears */}
      <ellipse cx={cx - 21} cy={headCenterY + 3} rx="3" ry="5.5" fill={skinTone.shadowHex} />
      <ellipse cx={cx + 21} cy={headCenterY + 3} rx="3" ry="5.5" fill={skinTone.shadowHex} />

      {/* Realistic Human Head & Jawline */}
      <path
        d={`M${cx - 21} 58 C${cx - 22} 35, ${cx + 22} 35, ${cx + 21} 58 C${cx + 21} 74, ${cx + 15} 87, ${cx} 93 C${cx - 15} 87, ${cx - 21} 74, ${cx - 21} 58 Z`}
        fill={`url(#skinGrad_${uid})`}
        stroke={contourStroke}
        strokeWidth="1.1"
      />

      {/* Scanned Real Face Photo OR Lifelike Illustrated Human Face */}
      {profile.facePhotoUrl ? (
        <g>
          <image
            href={profile.facePhotoUrl}
            x={cx - 22}
            y="36"
            width="44"
            height="58"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#humanHeadClip_${uid})`}
          />
          {/* Subtle jawline contour shadow to blend cropped portrait with neck */}
          <path
            d={`M${cx - 21} 58 C${cx - 22} 35, ${cx + 22} 35, ${cx + 21} 58 C${cx + 21} 74, ${cx + 15} 87, ${cx} 93 C${cx - 15} 87, ${cx - 21} 74, ${cx - 21} 58 Z`}
            fill="none"
            stroke={skinTone.shadowHex}
            strokeWidth="1.4"
            opacity="0.7"
          />
          {/* Soft temple hairline edge so attached portrait blends naturally into hair */}
          <path
            d={`M${cx - 21} 54 C${cx - 21} 35, ${cx + 21} 35, ${cx + 21} 54 C${cx + 18} 43, ${cx + 8} 40, ${cx} 41 C${cx - 8} 40, ${cx - 18} 43, ${cx - 21} 54 Z`}
            fill={hairColor}
            opacity="0.88"
          />
        </g>
      ) : (
        <g>
          {/* Realistic Front Hairline */}
          {activeHairStyle === "short-crop" ? (
            <path
              d={`M${cx - 21} 57 C${cx - 22} 32, ${cx + 22} 32, ${cx + 21} 57 C${cx + 16} 44, ${cx - 16} 44, ${cx - 21} 57 Z`}
              fill={hairColor}
            />
          ) : (
            <path
              d={`M${cx - 21} 58 C${cx - 21} 33, ${cx + 21} 33, ${cx + 21} 58 C${cx + 14} 42, ${cx + 2} 41, ${cx} 45 C${cx - 2} 41, ${cx - 14} 42, ${cx - 21} 58 Z`}
              fill={hairColor}
            />
          )}

          {/* Natural Almond Eyes & Brows */}
          <path d={`M${cx - 13} 60 Q${cx - 8} 57.5 ${cx - 4} 60`} fill="none" stroke="#221D1A" strokeWidth="1.1" strokeLinecap="round" />
          <path d={`M${cx + 4} 60 Q${cx + 8} 57.5 ${cx + 13} 60`} fill="none" stroke="#221D1A" strokeWidth="1.1" strokeLinecap="round" />
          <ellipse cx={cx - 8.5} cy="64.5" rx="3" ry="1.8" fill="#FFFFFF" />
          <circle cx={cx - 8.5} cy="64.5" r="1.4" fill="#241D1A" />
          <ellipse cx={cx + 8.5} cy="64.5" rx="3" ry="1.8" fill="#FFFFFF" />
          <circle cx={cx + 8.5} cy="64.5" r="1.4" fill="#241D1A" />

          {/* Subtle Nose Bridge & Tip */}
          <path
            d={`M${cx} 63 L${cx - 1.2} 72 Q${cx} 73.5 ${cx + 1.5} 72`}
            fill="none"
            stroke={skinTone.shadowHex}
            strokeWidth="1.1"
            strokeLinecap="round"
          />

          {/* Natural Contoured Lips */}
          <path
            d={`M${cx - 5.5} 80 Q${cx} 78.5 ${cx + 5.5} 80 Q${cx} 83.2 ${cx - 5.5} 80 Z`}
            fill="#A66A62"
            opacity="0.82"
          />
          <path
            d={`M${cx - 5.5} 80 Q${cx} 81 ${cx + 5.5} 80`}
            fill="none"
            stroke="#6E403A"
            strokeWidth="0.9"
          />
        </g>
      )}

      {/* Jewellery (Earrings & Necklace resting on collarbones) */}
      {jewFill && (
        <g>
          <circle cx={cx - 21} cy="73" r="2.6" fill={jewFill} stroke={garmentStroke} strokeWidth="0.9" />
          <circle cx={cx + 21} cy="73" r="2.6" fill={jewFill} stroke={garmentStroke} strokeWidth="0.9" />
          <path
            d={`M${cx - 10} ${shoulderY - 2} Q${cx} ${shoulderY + 8} ${cx + 10} ${shoulderY - 2}`}
            fill="none"
            stroke={jewFill}
            strokeWidth="1.8"
          />
        </g>
      )}

      {/* Cap / Headwear */}
      {capFill && (
        <g>
          <path
            d={`M${cx - 22} 50 C${cx - 20} 30, ${cx + 20} 30, ${cx + 22} 50 Z`}
            fill={capFill}
            stroke={garmentStroke}
            strokeWidth="1.25"
          />
          <path
            d={`M${cx - 27} 51 Q${cx} 56 ${cx + 27} 51`}
            fill="none"
            stroke={garmentStroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
};
