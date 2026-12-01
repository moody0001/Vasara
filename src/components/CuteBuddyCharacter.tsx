import React, { useId } from "react";
import { BuddyId, CharacterMood } from "../types/wardrobe";

interface Props {
  buddyId?: BuddyId;
  mood: CharacterMood;
  className?: string;
}

/**
 * 5 refined editorial fashion-stylist studio portraits (Mochi, Cocoa, Honey, Pip, Pebble)
 * rendered with crisp 1.5px architectural linework and 8 subtle reactive expressions.
 */
export const CuteBuddyCharacter: React.FC<Props> = ({
  buddyId = "mochi",
  mood,
  className = "w-36 h-36",
}) => {
  const uid = useId().replace(/:/g, "");
  const ink = "#181817";

  const renderEyes = (y = 84) => {
    if (mood === "loving") {
      return (
        <g>
          <path d={`M71 ${y + 1} Q76 ${y - 4.5} 81 ${y + 1}`} fill="none" stroke={ink} strokeWidth="1.9" strokeLinecap="round" />
          <path d={`M99 ${y + 1} Q104 ${y - 4.5} 109 ${y + 1}`} fill="none" stroke={ink} strokeWidth="1.9" strokeLinecap="round" />
          {/* Poised approving brows */}
          <path d={`M69 ${y - 9} Q76 ${y - 12} 82 ${y - 9}`} fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
          <path d={`M98 ${y - 9} Q104 ${y - 12} 111 ${y - 9}`} fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
        </g>
      );
    }

    if (mood === "happy") {
      return (
        <g>
          <path d={`M71 ${y} Q76 ${y - 4} 81 ${y}`} fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          <path d={`M99 ${y} Q104 ${y - 4} 109 ${y}`} fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          <path d={`M70 ${y - 8} Q76 ${y - 10} 82 ${y - 8}`} fill="none" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
          <path d={`M98 ${y - 8} Q104 ${y - 10} 110 ${y - 8}`} fill="none" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
    }

    if (mood === "excited") {
      return (
        <g>
          <circle cx="76" cy={y} r="2.8" fill={ink} />
          <circle cx="75.2" cy={y - 0.9} r="0.8" fill="#FFFFFF" />
          <circle cx="104" cy={y} r="2.8" fill={ink} />
          <circle cx="103.2" cy={y - 0.9} r="0.8" fill="#FFFFFF" />
          <path d={`M69 ${y - 9} Q76 ${y - 12} 82 ${y - 9}`} fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
          <path d={`M98 ${y - 9} Q104 ${y - 12} 111 ${y - 9}`} fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
        </g>
      );
    }

    if (mood === "shocked") {
      return (
        <g>
          <circle cx="76" cy={y} r="3.2" fill="#FFFFFF" stroke={ink} strokeWidth="1.6" />
          <circle cx="76" cy={y} r="1.4" fill={ink} />
          <circle cx="104" cy={y} r="3.2" fill="#FFFFFF" stroke={ink} strokeWidth="1.6" />
          <circle cx="104" cy={y} r="1.4" fill={ink} />
          <path d={`M69 ${y - 10} Q76 ${y - 14} 82 ${y - 10}`} fill="none" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
          <path d={`M98 ${y - 10} Q104 ${y - 14} 111 ${y - 10}`} fill="none" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    }

    if (mood === "thinking") {
      return (
        <g>
          <circle cx="77" cy={y - 1} r="2.3" fill={ink} />
          <circle cx="105" cy={y - 1} r="2.3" fill={ink} />
          <path d={`M70 ${y - 8} L82 ${y - 9}`} fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
          <path d={`M98 ${y - 10} Q104 ${y - 13} 110 ${y - 9}`} fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
        </g>
      );
    }

    if (mood === "curious") {
      return (
        <g>
          <circle cx="76" cy={y} r="2.5" fill={ink} />
          <circle cx="104" cy={y} r="2.5" fill={ink} />
          <path d={`M70 ${y - 7} Q76 ${y - 8} 82 ${y - 7}`} fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
          <path d={`M98 ${y - 10} Q104 ${y - 13} 110 ${y - 9}`} fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
        </g>
      );
    }

    if (mood === "unsure") {
      return (
        <g>
          <circle cx="76" cy={y} r="2.2" fill={ink} />
          <circle cx="104" cy={y} r="2.2" fill={ink} />
          <path d={`M70 ${y - 8} L82 ${y - 6.5}`} fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
          <path d={`M98 ${y - 6.5} L110 ${y - 9}`} fill="none" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
        </g>
      );
    }

    // neutral
    return (
      <g>
        <circle cx="76" cy={y} r="2.4" fill={ink} />
        <circle cx="104" cy={y} r="2.4" fill={ink} />
        <path d={`M70 ${y - 7.5} Q76 ${y - 9.5} 82 ${y - 7.5}`} fill="none" stroke={ink} strokeWidth="1.25" strokeLinecap="round" />
        <path d={`M98 ${y - 7.5} Q104 ${y - 9.5} 110 ${y - 7.5}`} fill="none" stroke={ink} strokeWidth="1.25" strokeLinecap="round" />
      </g>
    );
  };

  const renderMouth = (y = 104) => {
    if (mood === "loving" || mood === "happy" || mood === "excited") {
      return (
        <path
          d={`M83 ${y - 1} Q90 ${y + 5.5} 97 ${y - 1}`}
          fill="none"
          stroke="#7A4B44"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      );
    }
    if (mood === "shocked") {
      return (
        <ellipse
          cx="90"
          cy={y + 1}
          rx="3"
          ry="3.6"
          fill="#D5B4AE"
          stroke={ink}
          strokeWidth="1.4"
        />
      );
    }
    if (mood === "unsure") {
      return (
        <path
          d={`M84 ${y + 1} Q90 ${y - 2} 96 ${y + 1}`}
          fill="none"
          stroke={ink}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      );
    }
    if (mood === "curious" || mood === "thinking") {
      return (
        <line
          x1="85"
          y1={y}
          x2="95"
          y2={y - 0.5}
          stroke={ink}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      );
    }
    return (
      <path
        d={`M84 ${y} Q90 ${y + 3} 96 ${y}`}
        fill="none"
        stroke="#7A4B44"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    );
  };

  const headTilt =
    mood === "unsure"
      ? "rotate(-3 90 90)"
      : mood === "curious" || mood === "thinking"
      ? "rotate(2.5 90 90)"
      : undefined;

  const skinMap: Record<BuddyId, { skin: string; shade: string; outfit: string; bg: string }> = {
    mochi: { skin: "#F3D7C7", shade: "#E1BDAA", outfit: "#181817", bg: "#EEF1F5" },
    cocoa: { skin: "#C89069", shade: "#AA724D", outfit: "#7C5E49", bg: "#F4EFEA" },
    honey: { skin: "#E5B998", shade: "#CD9B77", outfit: "#D9AC73", bg: "#F6F1E7" },
    pip: { skin: "#ECCBB7", shade: "#D4AE98", outfit: "#627361", bg: "#EDF1EC" },
    pebble: { skin: "#A36B4B", shade: "#855235", outfit: "#9E6B63", bg: "#F4ECEA" },
  };

  const palette = skinMap[buddyId] || skinMap.mochi;

  return (
    <svg
      viewBox="0 0 180 180"
      className={className}
      aria-label={`${buddyId} studio stylist feeling ${mood}`}
    >
      <defs>
        <clipPath id={`frame_${uid}`}>
          <circle cx="90" cy="90" r="84" />
        </clipPath>
      </defs>

      <g clipPath={`url(#frame_${uid})`}>
        {/* Clean editorial backdrop */}
        <circle cx="90" cy="90" r="84" fill={palette.bg} />

        <g transform={headTilt}>
          {/* Tailored Shoulders & Garment */}
          <path
            d="M36 178 C40 142, 62 128, 90 128 C118 128, 140 142, 144 178 Z"
            fill={palette.outfit}
            stroke={ink}
            strokeWidth="1.5"
          />

          {/* Collar / Lapel Detail */}
          {buddyId === "mochi" && (
            <path d="M76 129 L90 144 L104 129" fill="#FFFFFF" stroke={ink} strokeWidth="1.4" />
          )}
          {buddyId === "cocoa" && (
            <path d="M72 130 L84 152 L90 138 L96 152 L108 130" fill="none" stroke="#FFFFFF" strokeWidth="1.4" />
          )}
          {buddyId === "honey" && (
            <path d="M76 128 Q90 138 104 128" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
          )}
          {buddyId === "pip" && (
            <path d="M75 129 L90 156 L105 129" fill="#FFFFFF" stroke={ink} strokeWidth="1.3" />
          )}
          {buddyId === "pebble" && (
            <path d="M74 130 Q90 142 106 130 L102 152 Q90 158 78 152 Z" fill="#F7F6F3" stroke={ink} strokeWidth="1.3" />
          )}

          {/* Neck */}
          <rect x="81" y="108" width="18" height="24" rx="7" fill={palette.shade} stroke={ink} strokeWidth="1.4" />

          {/* Hair Back */}
          {buddyId === "mochi" && (
            <path d="M56 80 C54 108, 60 122, 69 124 H111 C120 122, 126 108, 124 80 C122 46, 58 46, 56 80 Z" fill="#1F1E1C" />
          )}
          {buddyId === "cocoa" && (
            <path d="M55 82 C52 105, 62 122, 70 122 H110 C118 122, 128 105, 125 82 C122 46, 58 46, 55 82 Z" fill="#2E231D" />
          )}
          {buddyId === "honey" && (
            <g>
              <circle cx="90" cy="40" r="14" fill="#25211E" stroke={ink} strokeWidth="1.4" />
              <circle cx="59" cy="92" r="4.5" fill="none" stroke="#D9AC73" strokeWidth="2" />
              <circle cx="121" cy="92" r="4.5" fill="none" stroke="#D9AC73" strokeWidth="2" />
            </g>
          )}
          {buddyId === "pip" && (
            <path d="M57 86 C56 116, 62 132, 68 134 H112 C118 132, 124 116, 123 86 C122 46, 58 46, 57 86 Z" fill="#3A2D25" />
          )}
          {buddyId === "pebble" && (
            <g>
              <ellipse cx="116" cy="52" rx="12" ry="18" transform="rotate(24 116 52)" fill="#1D1B1A" />
              <path d="M58 80 C56 96, 62 114, 70 116 H110 C118 114, 124 96, 122 80 C120 46, 60 46, 58 80 Z" fill="#1D1B1A" />
            </g>
          )}

          {/* Face Contour */}
          <ellipse cx="90" cy="84" rx="28" ry="32" fill={palette.skin} stroke={ink} strokeWidth="1.5" />

          {/* Subtle nose line */}
          <path d="M90 84 L88.5 93 L91.5 93.5" fill="none" stroke={palette.shade} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />

          {/* Hair Front */}
          {buddyId === "mochi" && (
            <path d="M62 76 C64 52, 116 52, 118 76 C106 60, 74 60, 62 76 Z" fill="#1F1E1C" />
          )}
          {buddyId === "cocoa" && (
            <g>
              <path d="M62 76 C66 54, 114 54, 118 76 C105 63, 75 63, 62 76 Z" fill="#2E231D" />
              <ellipse cx="92" cy="48" rx="30" ry="12" transform="rotate(-10 92 48)" fill="#5C4438" stroke={ink} strokeWidth="1.4" />
            </g>
          )}
          {buddyId === "honey" && (
            <path d="M62 77 C62 49, 118 49, 118 77 C106 58, 90 60, 90 60 C90 60, 74 58, 62 77 Z" fill="#25211E" />
          )}
          {buddyId === "pip" && (
            <path d="M62 78 C64 50, 116 50, 118 78 C108 62, 92 58, 88 64 C80 58, 68 64, 62 78 Z" fill="#3A2D25" />
          )}
          {buddyId === "pebble" && (
            <path d="M62 76 C64 50, 116 50, 118 76 C106 60, 74 60, 62 76 Z" fill="#1D1B1A" />
          )}

          {/* Expressive Facial Reaction */}
          {renderEyes(84)}
          {renderMouth(104)}
        </g>
      </g>
    </svg>
  );
};
