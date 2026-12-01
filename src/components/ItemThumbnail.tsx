import React, { useState } from "react";
import { WardrobeItem } from "../types/wardrobe";
import { GarmentIllustration } from "./GarmentIllustration";

interface Props {
  item: WardrobeItem;
  className?: string;
}

export const ItemThumbnail: React.FC<Props> = ({ item, className = "w-16 h-16" }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (item.imageUrl && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden rounded-lg bg-[#F7F6F3] flex items-center justify-center ${className}`}
      >
        <img
          src={item.imageUrl}
          alt={item.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain p-1.5 mix-blend-multiply"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-[#F7F6F3] flex items-center justify-center p-2 ${className}`}
    >
      <GarmentIllustration
        category={item.category}
        colorHex={item.colorHex}
        className="w-full h-full"
      />
    </div>
  );
};
