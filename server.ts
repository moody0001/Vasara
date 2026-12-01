import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const STYLIST_SYSTEM_PROMPT =
  "You are a warm, friendly, practical digital wardrobe styling buddy. You give concise, honest feedback on colour harmony, occasion dress codes, skin undertones, and body-shape balance.";

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  // Serve downloadable project ZIP archive
  app.get(["/vasara-digital-wardrobe.zip", "/api/download-zip"], (_req, res) => {
    const zipCandidates = [
      path.resolve(__dirname, "public", "vasara-digital-wardrobe.zip"),
      path.resolve(__dirname, "dist", "vasara-digital-wardrobe.zip"),
    ];
    const zipPath = zipCandidates.find((p) => fs.existsSync(p));
    if (!zipPath) {
      res.status(404).json({ error: "ZIP archive not found." });
      return;
    }
    res.download(zipPath, "vasara-digital-wardrobe.zip");
  });

  // 1. Evaluate any user-selected outfit combination (flexible categories)
  app.post("/api/evaluate-outfit", async (req, res) => {
    try {
      const { occasion, profile, items, buddy } = req.body;
      const ai = getAiClient();

      const buddyName = buddy?.name || "Mochi";
      const buddyVoice =
        buddy?.voiceHint ||
        "sweet, affectionate, notices soft colour harmony and delicate jewellery";

      const itemSummary = Object.entries(items || {})
        .filter(([, val]) => Boolean(val))
        .map(([slot, val]) => {
          const item = val as { name: string; colorName: string; isIndianWear?: boolean };
          return `${slot}: ${item.name} (${item.colorName}${item.isIndianWear ? ", Indian wear" : ""})`;
        })
        .join("\n");

      const prompt = `You are "${buddyName}", a fashion stylist advisor whose aesthetic focus is: ${buddyVoice}.
Evaluate and react to this manually paired outfit.
Occasion: ${occasion}
User Profile: Gender=${profile?.gender}, Body Shape=${profile?.bodyShape}, Size=${profile?.size}, Skin Undertone=${profile?.undertone}
Selected Items:
${itemSummary || "No items selected yet"}

Give an honest score from 1 to 10 (9-10 = cohesive editorial harmony, 7-8 = polished & balanced, 5-6 = mixed or slightly off-occasion, 1-4 = tonal/formality mismatch).
Set mood to "loving" (9-10), "happy" (7-8), "unsure" (5-6), or "shocked" (1-4).
Write a poised, insightful 1-sentence stylist critique (max 24 words) and a concrete 1-sentence styling note (max 18 words).`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: STYLIST_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              mood: { type: Type.STRING },
              reason: { type: Type.STRING },
              fixSuggestion: { type: Type.STRING },
              suggestedCategory: { type: Type.STRING },
            },
            required: ["score", "mood", "reason", "fixSuggestion"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      const score = Math.max(1, Math.min(10, Number(parsed.score) || 7));
      const mood =
        score >= 9
          ? "loving"
          : score >= 7
          ? "happy"
          : score >= 5
          ? "unsure"
          : "shocked";

      res.json({
        score,
        mood,
        reason: parsed.reason || "Lovely balanced combination for this occasion.",
        fixSuggestion: parsed.fixSuggestion || "Swap accessories to elevate the contrast.",
        suggestedCategory: parsed.suggestedCategory || "shoes",
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to evaluate outfit";
      console.error("evaluate-outfit error:", err);
      res.status(500).json({ error: message });
    }
  });

  // 2. AI Pair flexible outfit from user's uploaded wardrobe
  app.post("/api/ai-pair", async (req, res) => {
    try {
      const { occasion, profile, wardrobe, buddy } = req.body;
      const ai = getAiClient();

      const buddyName = buddy?.name || "Mochi";
      const buddyVoice =
        buddy?.voiceHint ||
        "sweet, affectionate, notices soft colour harmony and delicate jewellery";

      const compactWardrobe = (wardrobe || []).map((item: {
        id: string;
        name: string;
        category: string;
        colorName: string;
        isIndianWear: boolean;
      }) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        colorName: item.colorName,
        isIndianWear: item.isIndianWear,
      }));

      const prompt = `You are "${buddyName}", a fashion stylist advisor whose aesthetic focus is: ${buddyVoice}.
Pick the best outfit combination from this user's digital wardrobe for "${occasion}".
User Profile: Gender=${profile?.gender}, Body Shape=${profile?.bodyShape}, Size=${profile?.size}, Skin Undertone=${profile?.undertone}

Available Wardrobe Items (JSON):
${JSON.stringify(compactWardrobe)}

Rules:
- Select valid item IDs from the wardrobe above matching their respective categories. Only pick categories present in the wardrobe (e.g. top+bottom+shoes, or dress+shoes+jewellery, plus cap/outerwear/dupatta/bag if fitting).
- Return an array of selected item IDs in "selectedItemIds", plus a poised 1-line styling note tailored to their undertone or occasion, a practical fix/finishing tip, and a score from 8 to 10.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: STYLIST_SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              selectedItemIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              score: { type: Type.INTEGER },
              oneLineReason: { type: Type.STRING },
              fixSuggestion: { type: Type.STRING },
            },
            required: ["selectedItemIds", "score", "oneLineReason", "fixSuggestion"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      const score = Math.max(8, Math.min(10, Number(parsed.score) || 9));
      res.json({
        selectedItemIds: parsed.selectedItemIds || [],
        score,
        mood: score >= 9 ? "loving" : "happy",
        reason: parsed.oneLineReason,
        fixSuggestion: parsed.fixSuggestion,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to generate AI pair";
      console.error("ai-pair error:", err);
      res.status(500).json({ error: message });
    }
  });

  // 3. Analyze uploaded garment image (Gemini Vision)
  app.post("/api/analyze-garment", async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body;
      if (!imageBase64) {
        res.status(400).json({ error: "Missing image data" });
        return;
      }
      const ai = getAiClient();
      const base64Clean = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType || "image/png",
                data: base64Clean,
              },
            },
            {
              text: "Identify this clothing, footwear, cap, or jewellery item for a digital wardrobe. Return a clean short name, category (one of: cap, jewellery, top, bottom, shoes, dupatta, bag, outerwear, dress), primary colour name, hex colour code, and whether it is Indian ethnic/fusion wear.",
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              category: { type: Type.STRING },
              colorName: { type: Type.STRING },
              colorHex: { type: Type.STRING },
              isIndianWear: { type: Type.BOOLEAN },
            },
            required: ["name", "category", "colorName", "colorHex", "isIndianWear"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to analyze garment image";
      console.error("analyze-garment error:", err);
      res.status(500).json({ error: message });
    }
  });

  // 3b. Scan user photo to detect face bounding box, skin tone & undertone for automatic attachment
  app.post("/api/scan-face", async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body;
      if (!imageBase64) {
        res.status(400).json({ error: "imageBase64 is required" });
        return;
      }

      const ai = getAiClient();
      const base64Clean = String(imageBase64).replace(/^data:image\/\w+;base64,/, "");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType || "image/jpeg",
                data: base64Clean,
              },
            },
            {
              text: `Scan this portrait photo to attach the user's face onto a realistic human virtual try-on body.
1. Detect if a clear human face is visible ("faceDetected": true/false).
2. Return "box2d" as [ymin, xmin, ymax, xmax] in normalized 0..1000 coordinates tightly framing ONLY the person's face (forehead hairline to chin, left cheek/ear edge to right cheek/ear edge).
3. Estimate the closest skin tone ID from: "ivory-fair", "wheatish", "golden-olive", "warm-caramel", "rich-chestnut", "deep-espresso".
4. Estimate skin undertone from: "Warm", "Cool", "Neutral".
5. Return a short 1-sentence message (e.g., "Face scanned and matched to Golden Wheatish (Warm undertone).").`,
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              faceDetected: { type: Type.BOOLEAN },
              box2d: {
                type: Type.ARRAY,
                items: { type: Type.INTEGER },
              },
              estimatedSkinToneId: { type: Type.STRING },
              estimatedUndertone: { type: Type.STRING },
              message: { type: Type.STRING },
            },
            required: [
              "faceDetected",
              "box2d",
              "estimatedSkinToneId",
              "estimatedUndertone",
              "message",
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to scan face photo";
      console.error("scan-face error:", err);
      res.status(500).json({ error: message });
    }
  });

  // 3c. Scan full-body user photo to automatically create a tailored human-like digital character
  app.post("/api/scan-full-body", async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body;
      if (!imageBase64) {
        res.status(400).json({ error: "imageBase64 is required" });
        return;
      }

      const ai = getAiClient();
      const base64Clean = String(imageBase64).replace(/^data:image\/\w+;base64,/, "");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType || "image/jpeg",
                data: base64Clean,
              },
            },
            {
              text: `Analyze this full-body or three-quarter photo of a person to automatically build their realistic human-like virtual try-on character.
Return structured JSON:
1. "personDetected": true if a person's body is clearly visible, else false.
2. "faceVisible": true if the person's face is clear enough to crop onto the character head, else false.
3. "faceBox2d": [ymin, xmin, ymax, xmax] in normalized 0..1000 framing ONLY the face (forehead hairline to chin), or [0,0,0,0] if faceVisible is false.
4. "bodyBox2d": [ymin, xmin, ymax, xmax] in normalized 0..1000 framing the whole person head-to-toe cleanly.
5. "gender": best match from "Woman", "Man", "Non-Binary".
6. "bodyShape": best match from "Hourglass", "Pear", "Rectangle", "Inverted Triangle", "Athletic".
7. "size": estimated standard clothing size from "XS", "S", "M", "L", "XL", "XXL".
8. "estimatedHeightCm": realistic integer height in cm (140..205).
9. "estimatedWeightKg": realistic integer weight in kg (40..140).
10. "estimatedSkinToneId": closest from "ivory-fair", "wheatish", "golden-olive", "warm-caramel", "rich-chestnut", "deep-espresso".
11. "estimatedUndertone": closest from "Warm", "Cool", "Neutral".
12. "hairStyle": closest from "long-wavy", "long-straight", "shoulder-bob", "short-crop", "bun-updo", "curly-medium".
13. "hairColorHex": hex color code matching their hair (e.g. "#1B1715", "#3B261A", "#613E28", "#9C744F").
14. "message": concise 1-sentence summary describing the generated character (e.g., "Created your Hourglass (M, ~165 cm) character with golden wheatish tone and long wavy dark hair.").`,
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              personDetected: { type: Type.BOOLEAN },
              faceVisible: { type: Type.BOOLEAN },
              faceBox2d: {
                type: Type.ARRAY,
                items: { type: Type.INTEGER },
              },
              bodyBox2d: {
                type: Type.ARRAY,
                items: { type: Type.INTEGER },
              },
              gender: { type: Type.STRING },
              bodyShape: { type: Type.STRING },
              size: { type: Type.STRING },
              estimatedHeightCm: { type: Type.INTEGER },
              estimatedWeightKg: { type: Type.INTEGER },
              estimatedSkinToneId: { type: Type.STRING },
              estimatedUndertone: { type: Type.STRING },
              hairStyle: { type: Type.STRING },
              hairColorHex: { type: Type.STRING },
              message: { type: Type.STRING },
            },
            required: [
              "personDetected",
              "faceVisible",
              "faceBox2d",
              "bodyBox2d",
              "gender",
              "bodyShape",
              "size",
              "estimatedHeightCm",
              "estimatedWeightKg",
              "estimatedSkinToneId",
              "estimatedUndertone",
              "hairStyle",
              "hairColorHex",
              "message",
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to scan full-body photo";
      console.error("scan-full-body error:", err);
      res.status(500).json({ error: message });
    }
  });

  // 4. Wardrobe Gap Analysis + Tailored Shopping Links
  app.post("/api/gap-analysis", async (req, res) => {
    try {
      const { profile, wardrobe } = req.body;
      const ai = getAiClient();

      const summaryList = (wardrobe || []).map((i: {
        name: string;
        category: string;
        colorName: string;
        collections: string[];
      }) => `${i.category}: ${i.name} (${i.colorName}, collections: ${i.collections.join("/")})`);

      const prompt = `Perform a Wardrobe Gap Analysis.
Profile: Gender=${profile?.gender}, Body Shape=${profile?.bodyShape}, Size=${profile?.size}, Skin Undertone=${profile?.undertone}
Current Wardrobe:
${summaryList.length ? summaryList.join("\n") : "Wardrobe is currently blank."}

Identify 3 foundational missing wardrobe essentials tailored to their body shape and ${profile?.undertone} undertone.
Return category (one of: cap, jewellery, top, bottom, shoes, dupatta, bag, outerwear, dress), itemTitle, whyNeeded, occasion, suggestedColour, colorHex, retailerName (Myntra, Ajio, Fabindia, or Nykaa Fashion), searchQuery, and estimatedPriceInr.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              wardrobeHealthNote: { type: Type.STRING },
              missingEssentials: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    itemTitle: { type: Type.STRING },
                    whyNeeded: { type: Type.STRING },
                    occasion: { type: Type.STRING },
                    suggestedColour: { type: Type.STRING },
                    colorHex: { type: Type.STRING },
                    retailerName: { type: Type.STRING },
                    searchQuery: { type: Type.STRING },
                    estimatedPriceInr: { type: Type.INTEGER },
                  },
                  required: [
                    "category",
                    "itemTitle",
                    "whyNeeded",
                    "occasion",
                    "suggestedColour",
                    "colorHex",
                    "retailerName",
                    "searchQuery",
                    "estimatedPriceInr",
                  ],
                },
              },
              capsuleTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["summary", "wardrobeHealthNote", "missingEssentials", "capsuleTips"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      const missingEssentials = (parsed.missingEssentials || []).map((item: {
        retailerName: string;
        searchQuery: string;
        category: string;
        itemTitle: string;
        whyNeeded: string;
        occasion: string;
        suggestedColour: string;
        colorHex: string;
        estimatedPriceInr: number;
      }) => {
        const q = encodeURIComponent(item.searchQuery || item.itemTitle);
        const retailer = (item.retailerName || "Myntra").toLowerCase();
        let retailerUrl = `https://www.myntra.com/${q}`;
        if (retailer.includes("ajio")) {
          retailerUrl = `https://www.ajio.com/search/?text=${q}`;
        } else if (retailer.includes("fabindia")) {
          retailerUrl = `https://www.fabindia.com/search?q=${q}`;
        } else if (retailer.includes("nykaa")) {
          retailerUrl = `https://www.nykaafashion.com/catalogsearch/result/?q=${q}`;
        }
        return {
          ...item,
          retailerUrl,
        };
      });

      res.json({
        summary: parsed.summary,
        wardrobeHealthNote: parsed.wardrobeHealthNote,
        missingEssentials,
        capsuleTips: parsed.capsuleTips || [],
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to analyze wardrobe gaps";
      console.error("gap-analysis error:", err);
      res.status(500).json({ error: message });
    }
  });

  // 5. Weekly Capsule Planner (Mon-Sun)
  app.post("/api/weekly-plan", async (req, res) => {
    try {
      const { profile, wardrobe, mode } = req.body;
      const ai = getAiClient();

      const compactWardrobe = (wardrobe || []).map((item: {
        id: string;
        name: string;
        category: string;
        colorName: string;
      }) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        colorName: item.colorName,
      }));

      const prompt = `Create a 7-day Student & Budget Weekly Outfit Plan (Mon through Sun) remixing items from the user's own wardrobe.
Mode: ${mode || "Student & Budget College Week"}
User Undertone: ${profile?.undertone}

Wardrobe Items:
${JSON.stringify(compactWardrobe)}

Return 7 days (Mon..Sun) with valid itemIds arrays from the wardrobe above.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING },
                occasion: { type: Type.STRING },
                lookTitle: { type: Type.STRING },
                itemIds: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                stylingTip: { type: Type.STRING },
              },
              required: ["day", "occasion", "lookTitle", "itemIds", "stylingTip"],
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "[]").trim());
      res.json({ days: parsed });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to generate weekly plan";
      console.error("weekly-plan error:", err);
      res.status(500).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Vasara Digital Wardrobe server running at http://localhost:${PORT}`);
  });
}

startServer();
