import { INDIAN_SKIN_TONES } from "../data/seedData";
import {
  BodyShape,
  GenderOption,
  HairStyleId,
  IndianSkinToneId,
  Undertone,
  UserProfile,
} from "../types/wardrobe";
import {
  compressImage,
  cropBodyReferenceFromBox,
  cropFaceFromBox,
  fileToDataUrl,
} from "./backgroundRemoval";

export interface FaceScanOutcome {
  croppedFaceUrl: string;
  skinToneId?: IndianSkinToneId;
  undertone?: Undertone;
  faceDetected: boolean;
  message: string;
}

export interface FullBodyScanOutcome {
  gender: GenderOption;
  bodyShape: BodyShape;
  size: UserProfile["size"];
  heightCm: number;
  weightKg: number;
  skinToneId: IndianSkinToneId;
  undertone: Undertone;
  hairStyle: HairStyleId;
  hairColorHex: string;
  croppedFaceUrl: string | null;
  croppedBodyRefUrl: string;
  message: string;
}

const VALID_SKIN_TONES = new Set(INDIAN_SKIN_TONES.map((t) => t.id));
const VALID_GENDERS = new Set<GenderOption>(["Woman", "Man", "Non-Binary"]);
const VALID_BODY_SHAPES = new Set<BodyShape>([
  "Hourglass",
  "Pear",
  "Rectangle",
  "Inverted Triangle",
  "Athletic",
]);
const VALID_SIZES = new Set<UserProfile["size"]>(["XS", "S", "M", "L", "XL", "XXL"]);
const VALID_HAIR_STYLES = new Set<HairStyleId>([
  "long-wavy",
  "long-straight",
  "shoulder-bob",
  "short-crop",
  "bun-updo",
  "curly-medium",
]);

/**
 * Reads an uploaded photo (gallery or camera), calls /api/scan-face to detect
 * the user's face bounding box & skin tone/undertone, crops tightly around the face,
 * and returns the cropped portrait ready to attach to the human character.
 */
export async function scanAndPrepareFace(file: File): Promise<FaceScanOutcome> {
  const raw = await fileToDataUrl(file);
  const scanPayload = await compressImage(raw, 720, 0.85);

  const resp = await fetch("/api/scan-face", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      imageBase64: scanPayload,
      mimeType: "image/jpeg",
    }),
  });

  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || "Could not scan face photo.");
  }

  if (!data.faceDetected) {
    throw new Error(
      data.message ||
        "No clear face detected in this photo. Please try a front-facing, well-lit photo."
    );
  }

  const croppedFaceUrl = await cropFaceFromBox(scanPayload, data.box2d);

  const skinToneId = VALID_SKIN_TONES.has(data.estimatedSkinToneId)
    ? (data.estimatedSkinToneId as IndianSkinToneId)
    : undefined;

  const undertone: Undertone | undefined =
    data.estimatedUndertone === "Warm" ||
    data.estimatedUndertone === "Cool" ||
    data.estimatedUndertone === "Neutral"
      ? data.estimatedUndertone
      : undefined;

  return {
    croppedFaceUrl,
    skinToneId,
    undertone,
    faceDetected: true,
    message: data.message || "Face scanned and attached to your character.",
  };
}

/**
 * Reads a full-body photo, sends it to /api/scan-full-body to extract proportions,
 * body shape, height, weight, size, skin tone, undertone, hair style & color, plus face box,
 * and returns everything needed to create the lifelike human try-on character.
 */
export async function scanFullBodyToCharacter(
  file: File
): Promise<FullBodyScanOutcome> {
  const raw = await fileToDataUrl(file);
  const scanPayload = await compressImage(raw, 960, 0.85);

  const resp = await fetch("/api/scan-full-body", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      imageBase64: scanPayload,
      mimeType: "image/jpeg",
    }),
  });

  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error || "Could not scan full-body photo.");
  }

  if (!data.personDetected) {
    throw new Error(
      data.message ||
        "Could not detect a full person clearly in this photo. Please try a well-lit standing photo."
    );
  }

  let croppedFaceUrl: string | null = null;
  const hasFaceBox =
    data.faceVisible &&
    Array.isArray(data.faceBox2d) &&
    data.faceBox2d.length === 4 &&
    data.faceBox2d[2] > data.faceBox2d[0] &&
    data.faceBox2d[3] > data.faceBox2d[1];

  if (hasFaceBox) {
    croppedFaceUrl = await cropFaceFromBox(scanPayload, data.faceBox2d);
  }

  const croppedBodyRefUrl = await cropBodyReferenceFromBox(scanPayload, data.bodyBox2d);

  const gender: GenderOption = VALID_GENDERS.has(data.gender)
    ? data.gender
    : "Woman";
  const bodyShape: BodyShape = VALID_BODY_SHAPES.has(data.bodyShape)
    ? data.bodyShape
    : "Hourglass";
  const size: UserProfile["size"] = VALID_SIZES.has(data.size) ? data.size : "M";
  const heightCm = Math.max(
    140,
    Math.min(205, Math.round(Number(data.estimatedHeightCm) || 165))
  );
  const weightKg = Math.max(
    40,
    Math.min(145, Math.round(Number(data.estimatedWeightKg) || 60))
  );
  const skinToneId: IndianSkinToneId = VALID_SKIN_TONES.has(
    data.estimatedSkinToneId
  )
    ? (data.estimatedSkinToneId as IndianSkinToneId)
    : "golden-olive";
  const undertone: Undertone =
    data.estimatedUndertone === "Warm" ||
    data.estimatedUndertone === "Cool" ||
    data.estimatedUndertone === "Neutral"
      ? data.estimatedUndertone
      : "Neutral";
  const hairStyle: HairStyleId = VALID_HAIR_STYLES.has(data.hairStyle)
    ? data.hairStyle
    : gender === "Man"
    ? "short-crop"
    : "long-wavy";
  const hairColorHex =
    typeof data.hairColorHex === "string" &&
    /^#[0-9A-Fa-f]{3,8}$/.test(data.hairColorHex.trim())
      ? data.hairColorHex.trim()
      : "#1E1916";

  return {
    gender,
    bodyShape,
    size,
    heightCm,
    weightKg,
    skinToneId,
    undertone,
    hairStyle,
    hairColorHex,
    croppedFaceUrl,
    croppedBodyRefUrl,
    message:
      data.message ||
      `Created your ${bodyShape} (${size}, ${heightCm} cm) digital character from your photo.`,
  };
}
