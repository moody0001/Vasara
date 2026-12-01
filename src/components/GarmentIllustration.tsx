import React from "react";
import { Category } from "../types/wardrobe";

interface Props {
  category: Category;
  colorHex: string;
  className?: string;
}

export const GarmentIllustration: React.FC<Props> = ({
  category,
  colorHex,
  className = "w-full h-full",
}) => {
  const stroke = "#181817";
  const detailStroke = "rgba(24,24,23,0.35)";
  const fill = colorHex || "#D9CFC3";

  const renderShape = () => {
    switch (category) {
      case "cap":
        return (
          <g>
            <path d="M22 54 C22 30, 68 28, 70 52 Z" fill={fill} stroke={stroke} strokeWidth="1.4" />
            <path d="M46 31 V52" stroke={detailStroke} strokeWidth="1" />
            <path d="M62 50 C76 50, 86 54, 84 58 C72 59, 54 55, 44 53 Z" fill={fill} stroke={stroke} strokeWidth="1.4" />
          </g>
        );
      case "jewellery":
        return (
          <g>
            <path d="M28 28 C28 54, 72 54, 72 28" fill="none" stroke={stroke} strokeWidth="1.4" />
            <circle cx="50" cy="54" r="5" fill={fill} stroke={stroke} strokeWidth="1.4" />
            <circle cx="34" cy="70" r="4" fill={fill} stroke={stroke} strokeWidth="1.3" />
            <circle cx="66" cy="70" r="4" fill={fill} stroke={stroke} strokeWidth="1.3" />
          </g>
        );
      case "bottom":
        return (
          <g>
            <path
              d="M32 16 H68 L72 86 H53 L50 42 L47 86 H28 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <line x1="32" y1="22" x2="68" y2="22" stroke={detailStroke} strokeWidth="1" />
            <line x1="42" y1="22" x2="40" y2="48" stroke={detailStroke} strokeWidth="1" />
            <line x1="58" y1="22" x2="60" y2="48" stroke={detailStroke} strokeWidth="1" />
          </g>
        );
      case "shoes":
        return (
          <g>
            <path
              d="M18 62 L24 44 L38 40 L52 50 L76 55 C84 56, 86 62, 84 68 H18 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <rect x="17" y="68" width="68" height="6" rx="2" fill="#FFFFFF" stroke={stroke} strokeWidth="1.3" />
          </g>
        );
      case "dupatta":
        return (
          <g>
            <path
              d="M26 20 C38 16, 66 24, 74 36 C78 46, 68 76, 52 84 C42 86, 34 72, 34 54 C34 38, 22 28, 26 20 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.4"
            />
            <path d="M36 28 C48 34, 62 46, 56 76" fill="none" stroke={detailStroke} strokeWidth="1" />
          </g>
        );
      case "bag":
        return (
          <g>
            <path d="M37 36 C37 20, 63 20, 63 36" fill="none" stroke={stroke} strokeWidth="1.5" />
            <rect x="24" y="36" width="52" height="44" rx="3" fill={fill} stroke={stroke} strokeWidth="1.4" />
            <path d="M24 50 H76" stroke={detailStroke} strokeWidth="1" />
          </g>
        );
      case "dress":
        return (
          <g>
            <path
              d="M36 16 L24 26 L21 44 L31 46 L34 36 L25 84 Q50 88 75 84 L66 36 L69 46 L79 44 L76 26 L64 16 Q50 24 36 16 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <line x1="34" y1="42" x2="66" y2="42" stroke={detailStroke} strokeWidth="1" />
          </g>
        );
      case "outerwear":
        return (
          <g>
            <path
              d="M35 18 L18 26 L13 62 L24 64 L30 40 L29 82 L71 82 L70 40 L76 64 L87 62 L82 26 L65 18 L50 48 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <line x1="50" y1="48" x2="50" y2="82" stroke={detailStroke} strokeWidth="1" />
            <circle cx="50" cy="56" r="1.4" fill={stroke} />
            <circle cx="50" cy="68" r="1.4" fill={stroke} />
          </g>
        );
      case "top":
      default:
        return (
          <g>
            <path
              d="M35 20 L18 28 L16 54 L27 56 L31 38 L31 80 H69 V38 L73 56 L84 54 L82 28 L65 20 Q50 28 35 20 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M38 22 Q50 32 62 22" fill="none" stroke={detailStroke} strokeWidth="1" />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {renderShape()}
    </svg>
  );
};
