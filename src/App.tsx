import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { Sparkles, Shirt, UserCheck, Compass, Palette, Plus } from "lucide-react";
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from "./firebase";
import {
  BUDDY_CHARACTERS,
  createInitialUserProfile,
  DEFAULT_COLLECTIONS,
} from "./data/seedData";
import {
  BuddyId,
  Category,
  CharacterMood,
  Occasion,
  OutfitFeedback,
  OutfitSelection,
  SavedOutfit,
  UserProfile,
  WardrobeItem,
} from "./types/wardrobe";
import { LoginView } from "./components/LoginView";
import { CharacterBuilder } from "./components/CharacterBuilder";
import { OutfitStudio } from "./components/OutfitStudio";
import { WardrobeView } from "./components/WardrobeView";
import { GapAndPlannerView } from "./components/GapAndPlannerView";
import { ProfileAndPrivacyView } from "./components/ProfileAndPrivacyView";
import { UploadItemModal } from "./components/UploadItemModal";
import { FaceScanOutcome, FullBodyScanOutcome } from "./utils/faceScanner";

type ActiveTab = "studio" | "wardrobe" | "character" | "explore" | "profile";

export default function App() {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [savedOutfits, setSavedOutfits] = useState<SavedOutfit[]>([]);

  const [activeTab, setActiveTab] = useState<ActiveTab>("studio");
  const [selection, setSelection] = useState<OutfitSelection>({});
  const [occasion, setOccasion] = useState<Occasion>("College");
  const [feedback, setFeedback] = useState<OutfitFeedback | null>(null);
  const [mood, setMood] = useState<CharacterMood>("neutral");
  const [lastPickedName, setLastPickedName] = useState<string | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isAiPairing, setIsAiPairing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadCategory, setUploadCategory] = useState<Category>("top");

  // 1. Auth Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setProfile(null);
        setWardrobe([]);
        setSavedOutfits([]);
        setAuthReady(true);
        return;
      }

      const userPath = `users/${user.uid}`;
      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          const initial = createInitialUserProfile(user.uid, user.displayName);
          await setDoc(userRef, {
            ...initial,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, userPath);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  // 2. Real-time Firestore Subscriptions (only when authenticated)
  useEffect(() => {
    if (!authUser) return;
    const uid = authUser.uid;

    const userRef = doc(db, "users", uid);
    const unsubProfile = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setProfile({
            uid: d.uid,
            displayName: d.displayName,
            gender: d.gender,
            size: d.size,
            bodyShape: d.bodyShape,
            weightKg: d.weightKg,
            heightCm: d.heightCm,
            skinToneId: d.skinToneId,
            undertone: d.undertone,
            hairStyle: d.hairStyle || undefined,
            hairColorHex: d.hairColorHex || undefined,
            facePhotoUrl: d.facePhotoUrl ?? null,
            fullBodyPhotoUrl: d.fullBodyPhotoUrl ?? null,
            faceConsentAccepted: Boolean(d.faceConsentAccepted),
            characterCompleted: Boolean(d.characterCompleted),
            buddyId: (d.buddyId as BuddyId) || "mochi",
            collections: Array.isArray(d.collections)
              ? d.collections
              : DEFAULT_COLLECTIONS,
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const wardrobePath = `users/${uid}/wardrobe`;
    const wardrobeQuery = query(
      collection(db, wardrobePath),
      where("ownerId", "==", uid)
    );
    const unsubWardrobe = onSnapshot(
      wardrobeQuery,
      (snap) => {
        const list: WardrobeItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: data.ownerId,
            name: data.name,
            category: data.category,
            colorName: data.colorName,
            colorHex: data.colorHex,
            imageUrl: data.imageUrl ?? null,
            collections: Array.isArray(data.collections) ? data.collections : [],
            isIndianWear: Boolean(data.isIndianWear),
            priceInr: Number(data.priceInr) || 0,
            wearCount: Number(data.wearCount) || 0,
            circularStatus: data.circularStatus || "active",
          };
        });
        setWardrobe(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, wardrobePath)
    );

    const outfitsPath = `users/${uid}/savedOutfits`;
    const outfitsQuery = query(
      collection(db, outfitsPath),
      where("ownerId", "==", uid)
    );
    const unsubOutfits = onSnapshot(
      outfitsQuery,
      (snap) => {
        const list: SavedOutfit[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: data.ownerId,
            name: data.name,
            collectionName: data.collectionName,
            occasion: data.occasion,
            itemIds: Array.isArray(data.itemIds) ? data.itemIds : [],
            score: Number(data.score) || 8,
          };
        });
        setSavedOutfits(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, outfitsPath)
    );

    return () => {
      unsubProfile();
      unsubWardrobe();
      unsubOutfits();
    };
  }, [authUser]);

  const handleGoogleLogin = async () => {
    setLoginLoading(true);
    setLoginError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      setLoginError(
        err instanceof Error ? err.message : "Could not sign in with Google."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setFeedback(null);
    setMood("neutral");
    setSelection({});
  };

  const handleSaveCharacter = async (updated: UserProfile) => {
    if (!authUser) return;
    const path = `users/${authUser.uid}`;
    try {
      await updateDoc(doc(db, "users", authUser.uid), {
        displayName: updated.displayName.trim().slice(0, 80) || "Style Explorer",
        gender: updated.gender,
        size: updated.size,
        bodyShape: updated.bodyShape,
        weightKg: Math.max(30, Math.min(250, Number(updated.weightKg) || 58)),
        heightCm: Math.max(120, Math.min(220, Number(updated.heightCm) || 163)),
        skinToneId: updated.skinToneId,
        undertone: updated.undertone,
        hairStyle: updated.hairStyle || "long-wavy",
        hairColorHex: updated.hairColorHex || "#1E1916",
        facePhotoUrl: updated.facePhotoUrl ?? null,
        fullBodyPhotoUrl: updated.fullBodyPhotoUrl ?? null,
        faceConsentAccepted: Boolean(updated.faceConsentAccepted),
        characterCompleted: true,
        buddyId: updated.buddyId || profile?.buddyId || "mochi",
        collections: updated.collections.slice(0, 30),
        updatedAt: serverTimestamp(),
      });
      if (!profile?.characterCompleted) {
        setActiveTab("studio");
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleSelectBuddy = async (buddyId: BuddyId) => {
    if (!authUser || !profile) return;
    setProfile((prev) => (prev ? { ...prev, buddyId } : prev));
    const path = `users/${authUser.uid}`;
    try {
      await updateDoc(doc(db, "users", authUser.uid), {
        buddyId,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleAttachScannedFace = async (outcome: FaceScanOutcome) => {
    if (!authUser || !profile) return;
    const nextSkinToneId = outcome.skinToneId ?? profile.skinToneId;
    const nextUndertone = outcome.undertone ?? profile.undertone;
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            facePhotoUrl: outcome.croppedFaceUrl,
            faceConsentAccepted: true,
            skinToneId: nextSkinToneId,
            undertone: nextUndertone,
          }
        : prev
    );
    const path = `users/${authUser.uid}`;
    try {
      await updateDoc(doc(db, "users", authUser.uid), {
        facePhotoUrl: outcome.croppedFaceUrl,
        faceConsentAccepted: true,
        skinToneId: nextSkinToneId,
        undertone: nextUndertone,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleApplyFullBodyScan = async (outcome: FullBodyScanOutcome) => {
    if (!authUser || !profile) return;
    const nextFace = outcome.croppedFaceUrl ?? profile.facePhotoUrl;
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            gender: outcome.gender,
            bodyShape: outcome.bodyShape,
            size: outcome.size,
            heightCm: outcome.heightCm,
            weightKg: outcome.weightKg,
            skinToneId: outcome.skinToneId,
            undertone: outcome.undertone,
            hairStyle: outcome.hairStyle,
            hairColorHex: outcome.hairColorHex,
            facePhotoUrl: nextFace,
            fullBodyPhotoUrl: outcome.croppedBodyRefUrl,
            faceConsentAccepted: true,
            characterCompleted: true,
          }
        : prev
    );
    const path = `users/${authUser.uid}`;
    try {
      await updateDoc(doc(db, "users", authUser.uid), {
        gender: outcome.gender,
        bodyShape: outcome.bodyShape,
        size: outcome.size,
        heightCm: outcome.heightCm,
        weightKg: outcome.weightKg,
        skinToneId: outcome.skinToneId,
        undertone: outcome.undertone,
        hairStyle: outcome.hairStyle,
        hairColorHex: outcome.hairColorHex,
        facePhotoUrl: nextFace ?? null,
        fullBodyPhotoUrl: outcome.croppedBodyRefUrl,
        faceConsentAccepted: true,
        characterCompleted: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleAddWardrobeItem = async (
    itemData: Omit<WardrobeItem, "id" | "createdAt">
  ) => {
    if (!authUser) return;
    const id = `item_${Date.now()}`;
    const path = `users/${authUser.uid}/wardrobe/${id}`;
    try {
      await setDoc(doc(db, "users", authUser.uid, "wardrobe", id), {
        ...itemData,
        ownerId: authUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSelection((prev) => ({ ...prev, [itemData.category]: id }));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handleLogWear = async (id: string) => {
    if (!authUser) return;
    const target = wardrobe.find((i) => i.id === id);
    if (!target) return;
    const path = `users/${authUser.uid}/wardrobe/${id}`;
    try {
      await updateDoc(doc(db, "users", authUser.uid, "wardrobe", id), {
        wearCount: Math.min(10000, target.wearCount + 1),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleUpdateCircularStatus = async (
    id: string,
    status: "active" | "sell" | "donate" | "upcycle"
  ) => {
    if (!authUser) return;
    const target = wardrobe.find((i) => i.id === id);
    if (!target) return;
    const nextStatus = target.circularStatus === status ? "active" : status;
    const path = `users/${authUser.uid}/wardrobe/${id}`;
    try {
      await updateDoc(doc(db, "users", authUser.uid, "wardrobe", id), {
        circularStatus: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!authUser) return;
    const path = `users/${authUser.uid}/wardrobe/${id}`;
    try {
      await deleteDoc(doc(db, "users", authUser.uid, "wardrobe", id));
      setSelection((prev) => {
        const next = { ...prev };
        (Object.keys(next) as Category[]).forEach((k) => {
          if (next[k] === id) delete next[k];
        });
        return next;
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleCreateCollection = async (colName: string) => {
    if (!authUser || !profile) return;
    if (profile.collections.includes(colName)) return;
    const nextCols = [...profile.collections, colName].slice(0, 30);
    const path = `users/${authUser.uid}`;
    try {
      await updateDoc(doc(db, "users", authUser.uid), {
        collections: nextCols,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleSelectSlot = (slot: Category, itemId: string | null) => {
    const nextSel: OutfitSelection = { ...selection };
    if (itemId) {
      nextSel[slot] = itemId;
    } else {
      delete nextSel[slot];
    }
    setSelection(nextSel);
    setFeedback(null);
    setAiError(null);

    const count = Object.values(nextSel).filter(Boolean).length;
    if (itemId) {
      const picked = wardrobe.find((i) => i.id === itemId);
      setLastPickedName(picked?.name || null);
      setMood(count >= 2 ? "excited" : "curious");
    } else {
      setLastPickedName(null);
      setMood(count >= 2 ? "excited" : count === 1 ? "curious" : "neutral");
    }
  };

  const evaluateOutfit = async (
    targetSelection: OutfitSelection,
    targetOccasion: Occasion
  ) => {
    if (!profile) return;
    setIsEvaluating(true);
    setMood("thinking");
    setAiError(null);
    try {
      const resolvedItems: Record<string, WardrobeItem | null> = {};
      (Object.keys(targetSelection) as Category[]).forEach((slot) => {
        const id = targetSelection[slot];
        resolvedItems[slot] = id ? wardrobe.find((i) => i.id === id) || null : null;
      });

      const activeBuddy =
        BUDDY_CHARACTERS.find((b) => b.id === (profile.buddyId || "mochi")) ||
        BUDDY_CHARACTERS[0];

      const resp = await fetch("/api/evaluate-outfit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occasion: targetOccasion,
          profile,
          items: resolvedItems,
          buddy: activeBuddy,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Could not evaluate outfit.");

      const nextMood: OutfitFeedback["mood"] =
        data.mood === "loving" ||
        data.mood === "happy" ||
        data.mood === "unsure" ||
        data.mood === "shocked"
          ? data.mood
          : data.score >= 9
          ? "loving"
          : data.score >= 7
          ? "happy"
          : data.score >= 5
          ? "unsure"
          : "shocked";

      setFeedback({
        score: data.score,
        mood: nextMood,
        reason: data.reason,
        fixSuggestion: data.fixSuggestion,
        suggestedCategory: data.suggestedCategory,
        occasion: targetOccasion,
        isAiPaired: false,
      });
      setMood(nextMood);
    } catch (err: unknown) {
      setMood("neutral");
      setAiError(err instanceof Error ? err.message : "Evaluation failed.");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleAiPair = async () => {
    if (!profile || wardrobe.length === 0) return;
    setIsAiPairing(true);
    setMood("thinking");
    setAiError(null);
    try {
      const activeWardrobe = wardrobe.filter(
        (i) => i.circularStatus !== "sell" && i.circularStatus !== "donate"
      );
      const activeBuddy =
        BUDDY_CHARACTERS.find((b) => b.id === (profile.buddyId || "mochi")) ||
        BUDDY_CHARACTERS[0];

      const resp = await fetch("/api/ai-pair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occasion,
          profile,
          wardrobe: activeWardrobe,
          buddy: activeBuddy,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "AI pairing failed.");

      const nextSel: OutfitSelection = {};
      (data.selectedItemIds || []).forEach((id: string) => {
        const found = activeWardrobe.find((i) => i.id === id);
        if (found) nextSel[found.category] = found.id;
      });
      setSelection(nextSel);

      const nextScore = data.score || 9;
      const nextMood: "loving" | "happy" = nextScore >= 9 ? "loving" : "happy";

      setFeedback({
        score: nextScore,
        mood: nextMood,
        reason: data.reason || "Paired neatly for your profile and occasion.",
        fixSuggestion: data.fixSuggestion || "Add or swap any piece freely.",
        occasion,
        isAiPaired: true,
      });
      setMood(nextMood);
    } catch (err: unknown) {
      setMood("neutral");
      setAiError(err instanceof Error ? err.message : "Could not AI pair.");
    } finally {
      setIsAiPairing(false);
    }
  };

  const handleSaveOutfit = async (name: string, collectionName: string) => {
    if (!authUser) return;
    const itemIds = Object.values(selection).filter(Boolean) as string[];
    if (itemIds.length === 0) return;
    const id = `outfit_${Date.now()}`;
    const path = `users/${authUser.uid}/savedOutfits/${id}`;
    try {
      await setDoc(doc(db, "users", authUser.uid, "savedOutfits", id), {
        ownerId: authUser.uid,
        name: name.slice(0, 100),
        collectionName: collectionName.slice(0, 60),
        occasion,
        itemIds: itemIds.slice(0, 15),
        score: feedback?.score ?? 8,
        createdAt: serverTimestamp(),
      });
      for (const itemId of itemIds) {
        await handleLogWear(itemId);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const handleLoadSavedOutfit = (outfit: SavedOutfit) => {
    const sel: OutfitSelection = {};
    outfit.itemIds.forEach((id) => {
      const found = wardrobe.find((i) => i.id === id);
      if (found) sel[found.category] = found.id;
    });
    setSelection(sel);
    setOccasion(outfit.occasion);
    setActiveTab("studio");
  };

  const handleDeleteFacePhoto = async () => {
    if (!authUser) return;
    const path = `users/${authUser.uid}`;
    try {
      await updateDoc(doc(db, "users", authUser.uid), {
        facePhotoUrl: null,
        fullBodyPhotoUrl: null,
        faceConsentAccepted: false,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleDeleteAllClothes = async () => {
    if (!authUser) return;
    const batch = writeBatch(db);
    wardrobe.forEach((item) => {
      batch.delete(doc(db, "users", authUser.uid, "wardrobe", item.id));
    });
    savedOutfits.forEach((outfit) => {
      batch.delete(doc(db, "users", authUser.uid, "savedOutfits", outfit.id));
    });
    try {
      await batch.commit();
      setSelection({});
      setFeedback(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${authUser.uid}/wardrobe`);
    }
  };

  const handleDeleteAccount = async () => {
    if (!authUser) return;
    await handleDeleteAllClothes();
    try {
      await deleteDoc(doc(db, "users", authUser.uid));
      await signOut(auth);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${authUser.uid}`);
    }
  };

  // Loading state while checking Google Auth
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F7F6F3] flex items-center justify-center">
        <p className="font-serif text-2xl text-[#181817]">Loading Vasara...</p>
      </div>
    );
  }

  // First Screen: Google Login
  if (!authUser) {
    return (
      <LoginView
        onGoogleLogin={handleGoogleLogin}
        isLoading={loginLoading}
        error={loginError}
      />
    );
  }

  // Waiting for initial profile snapshot
  if (!profile) {
    return (
      <div className="min-h-screen bg-[#F7F6F3] flex items-center justify-center">
        <p className="font-serif text-2xl text-[#181817]">Preparing your wardrobe...</p>
      </div>
    );
  }

  // Second Screen (for new users): Body-Shape Character Development
  if (!profile.characterCompleted) {
    return (
      <div className="min-h-screen bg-[#F7F6F3] text-[#181817]">
        <header className="bg-[#FFFFFF] border-b border-[#E6E3DD]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
            <span className="font-serif text-2xl font-semibold tracking-tight text-[#181817]">
              Vasara
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-xs font-medium text-[#6B6760] hover:text-[#181817]"
            >
              Sign Out
            </button>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <CharacterBuilder
            profile={profile}
            isOnboarding={true}
            onSaveCharacter={handleSaveCharacter}
          />
        </main>
      </div>
    );
  }

  const NAV_ITEMS: Array<{
    id: ActiveTab;
    label: string;
    mobileLabel: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: "studio", label: "Outfit Studio", mobileLabel: "Studio", icon: Sparkles },
    { id: "wardrobe", label: "Wardrobe", mobileLabel: "Closet", icon: Shirt },
    { id: "character", label: "Body Profile", mobileLabel: "Profile", icon: UserCheck },
    { id: "explore", label: "Explore", mobileLabel: "Explore", icon: Compass },
    { id: "profile", label: "Privacy", mobileLabel: "Privacy", icon: Palette },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F3] text-[#181817] pb-16 md:pb-0">
      <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E6E3DD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab("studio")}
            className="font-serif text-2xl sm:text-[26px] font-semibold tracking-tight text-[#181817] whitespace-nowrap shrink-0"
          >
            Vasara
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6B6760]"
          >
            {NAV_ITEMS.map((nav) => {
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveTab(nav.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? "text-[#181817] border-[#181817]"
                      : "border-transparent hover:text-[#181817]"
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setUploadCategory("top");
                setUploadOpen(true);
              }}
              className="studio-cta px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[38px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === "studio" && (
          <OutfitStudio
            wardrobe={wardrobe}
            collections={profile.collections}
            profile={profile}
            selection={selection}
            onSelectSlot={handleSelectSlot}
            occasion={occasion}
            onChangeOccasion={(occ) => {
              setOccasion(occ);
              if (feedback) evaluateOutfit(selection, occ);
            }}
            feedback={feedback}
            mood={mood}
            lastPickedName={lastPickedName}
            isEvaluating={isEvaluating}
            isAiPairing={isAiPairing}
            aiError={aiError}
            onEvaluatePair={() => evaluateOutfit(selection, occasion)}
            onAiPair={handleAiPair}
            onSaveOutfit={handleSaveOutfit}
            onOpenUpload={(cat) => {
              setUploadCategory(cat || "top");
              setUploadOpen(true);
            }}
            onSelectBuddy={handleSelectBuddy}
            onAttachScannedFace={handleAttachScannedFace}
            onApplyFullBodyScan={handleApplyFullBodyScan}
          />
        )}

        {activeTab === "wardrobe" && (
          <WardrobeView
            wardrobe={wardrobe}
            collections={profile.collections}
            savedOutfits={savedOutfits}
            onCreateCollection={handleCreateCollection}
            onLogWear={handleLogWear}
            onUpdateCircularStatus={handleUpdateCircularStatus}
            onDeleteItem={handleDeleteItem}
            onOpenUpload={() => {
              setUploadCategory("top");
              setUploadOpen(true);
            }}
            onLoadSavedOutfit={handleLoadSavedOutfit}
          />
        )}

        {activeTab === "character" && (
          <CharacterBuilder
            profile={profile}
            isOnboarding={false}
            onSaveCharacter={handleSaveCharacter}
          />
        )}

        {activeTab === "explore" && (
          <GapAndPlannerView
            profile={profile}
            wardrobe={wardrobe}
            onLoadPlanLook={(sel, occ) => {
              setSelection(sel);
              setOccasion(occ);
              setActiveTab("studio");
            }}
            onAttachScannedFace={handleAttachScannedFace}
            onApplyFullBodyScan={handleApplyFullBodyScan}
          />
        )}

        {activeTab === "profile" && (
          <ProfileAndPrivacyView
            profile={profile}
            userEmail={authUser.email}
            onDeleteFacePhoto={handleDeleteFacePhoto}
            onDeleteAllClothes={handleDeleteAllClothes}
            onDeleteAccount={handleDeleteAccount}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      <footer className="border-t border-[#E6E3DD] bg-[#F7F6F3] py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B6760]">
          <p>Vasara — Digital Wardrobe</p>
          <div className="flex items-center gap-4">
            <a
              href="/api/download-zip"
              download="vasara-digital-wardrobe.zip"
              className="hover:text-[#181817] hover:underline font-medium"
            >
              Download Project ZIP
            </a>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className="hover:text-[#181817] hover:underline"
            >
              Colours, Privacy &amp; Sign Out
            </button>
          </div>
        </div>
      </footer>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#E6E3DD] grid grid-cols-5 h-14"
      >
        {NAV_ITEMS.map((nav) => {
          const Icon = nav.icon;
          const active = activeTab === nav.id;
          return (
            <button
              key={nav.id}
              type="button"
              onClick={() => setActiveTab(nav.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                active ? "text-[#181817]" : "text-[#6B6760]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{nav.mobileLabel}</span>
            </button>
          );
        })}
      </nav>

      <UploadItemModal
        isOpen={uploadOpen}
        ownerId={authUser.uid}
        defaultCategory={uploadCategory}
        collections={profile.collections}
        onClose={() => setUploadOpen(false)}
        onAddItem={handleAddWardrobeItem}
      />
    </div>
  );
}
