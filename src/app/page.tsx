"use client";

import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import {
  tools,
  categories,
  CATEGORY_ICONS,
  CATEGORY_COLORS,
  type ToolCategory,
  type Tool,
} from "@/lib/tools";
import {
  Wrench,
  Gamepad2,
  Layers,
  Sparkles,
  Search,
  Check,
  Star,
  ArrowRight,
  Compass,
  Zap,
  Puzzle,
  BookOpen,
  PartyPopper,
} from "lucide-react";

type MainTab = "All" | "Tools" | "Games";

type GameSubtype =
  | "All Games"
  | "Geography & Maps"
  | "Arcade & Action"
  | "Puzzle & Logic"
  | "Word & Trivia"
  | "Party & Casual";

const GAME_SUBTYPES_MAP: Record<string, GameSubtype> = {
  // Geography & Maps
  geography: "Geography & Maps",
  countries: "Geography & Maps",
  "us-states": "Geography & Maps",
  "india-states": "Geography & Maps",

  // Arcade & Action
  snake: "Arcade & Action",
  tetris: "Arcade & Action",
  breakout: "Arcade & Action",
  pong: "Arcade & Action",
  "flappy-bird": "Arcade & Action",
  "space-invaders": "Arcade & Action",
  asteroids: "Arcade & Action",
  "whack-a-mole": "Arcade & Action",
  "dinosaur-run": "Arcade & Action",

  // Word & Trivia
  wordle: "Word & Trivia",
  hangman: "Word & Trivia",
  crossword: "Word & Trivia",
  "trivia-quiz": "Word & Trivia",
  anagram: "Word & Trivia",
  boggle: "Word & Trivia",
  spellbee: "Word & Trivia",

  // Puzzle & Logic
  "2048-game": "Puzzle & Logic",
  "tic-tac-toe": "Puzzle & Logic",
  "tower-of-hanoi": "Puzzle & Logic",
  "color-sort": "Puzzle & Logic",
  connections: "Puzzle & Logic",
  "memory-match": "Puzzle & Logic",

  // Party & Casual
  "truth-or-dare": "Party & Casual",
  "would-you-rather": "Party & Casual",
  "reaction-darts": "Party & Casual",
  "idle-clicker": "Party & Casual",
  "typing-speed-test": "Party & Casual",
};

const GAME_SUBTYPE_ICONS: Record<GameSubtype, React.ReactNode> = {
  "All Games": <Gamepad2 className="h-4 w-4" />,
  "Geography & Maps": <Compass className="h-4 w-4" />,
  "Arcade & Action": <Zap className="h-4 w-4" />,
  "Puzzle & Logic": <Puzzle className="h-4 w-4" />,
  "Word & Trivia": <BookOpen className="h-4 w-4" />,
  "Party & Casual": <Sparkles className="h-4 w-4" />,
};

const GAME_SUBTYPE_COLORS: Record<GameSubtype, { text: string; bg: string }> = {
  "All Games": { text: "text-amber-900 dark:text-amber-300", bg: "bg-amber-900/10 dark:bg-amber-400/10" },
  "Geography & Maps": { text: "text-emerald-800 dark:text-emerald-400", bg: "bg-emerald-800/10 dark:bg-emerald-400/10" },
  "Arcade & Action": { text: "text-rose-900 dark:text-rose-300", bg: "bg-rose-900/10 dark:bg-rose-400/10" },
  "Puzzle & Logic": { text: "text-purple-900 dark:text-purple-300", bg: "bg-purple-900/10 dark:bg-purple-400/10" },
  "Word & Trivia": { text: "text-amber-800 dark:text-amber-400", bg: "bg-amber-800/10 dark:bg-amber-400/10" },
  "Party & Casual": { text: "text-red-900 dark:text-red-300", bg: "bg-red-900/10 dark:bg-red-400/10" },
};

function getToolColor(tool: Tool): { text: string; bg: string } {
  if (tool.category === "Games") {
    const subtype = GAME_SUBTYPES_MAP[tool.slug];
    if (subtype && GAME_SUBTYPE_COLORS[subtype]) {
      return GAME_SUBTYPE_COLORS[subtype];
    }
    return CATEGORY_COLORS["Games"];
  }
  return CATEGORY_COLORS[tool.category] ?? { text: "text-primary", bg: "bg-primary/10" };
}

const TOOL_CATEGORIES: ToolCategory[] = [
  "Developer Tools",
  "Text Tools",
  "Calculator Tools",
  "Generator Tools",
  "Converter Tools",
  "Utility Tools",
  "Image Tools",
  "Time Tools",
  "Financial Tools",
  "Design Tools",
  "Fun Tools",
];

const GAME_SUBTYPES_LIST: GameSubtype[] = [
  "All Games",
  "Geography & Maps",
  "Arcade & Action",
  "Puzzle & Logic",
  "Word & Trivia",
  "Party & Casual",
];

interface HoverConfig {
  gradient: string;
  cardHover: string;
  textColor: string;
  chars: string[];
  iconBgActive: string;
  iconTextActive: string;
  iconShadow: string;
  starColor: string;
  starBg: string;
  linkColor: string;
}

function getHoverConfig(tool: Tool): HoverConfig {
  // Check if games subtype
  if (tool.category === "Games") {
    const subtype = GAME_SUBTYPES_MAP[tool.slug] || "Arcade & Action";
    switch (subtype) {
      case "Geography & Maps":
        return {
          gradient: "from-emerald-500/10 via-teal-500/5 to-sky-500/10",
          cardHover: "hover:border-emerald-500/40 hover:shadow-[0_8px_30px_rgba(16,185,129,0.15)]",
          textColor: "text-emerald-500/25",
          chars: ["N", "S", "E", "W", "°", "′", "″", "▲", "▼"],
          iconBgActive: "group-hover:bg-emerald-600",
          iconTextActive: "group-hover:text-white",
          iconShadow: "group-hover:shadow-[0_4px_12px_rgba(16,185,129,0.3)]",
          starColor: "group-hover:text-emerald-500",
          starBg: "group-hover:fill-emerald-500/20",
          linkColor: "text-emerald-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
        };
      case "Arcade & Action":
        return {
          gradient: "from-red-500/10 via-orange-500/5 to-yellow-500/10",
          cardHover: "hover:border-red-500/40 hover:shadow-[0_8px_30px_rgba(239,68,68,0.15)]",
          textColor: "text-red-500/25",
          chars: ["*", "o", "x", "v", "+1", "*", "o", "x", "v"],
          iconBgActive: "group-hover:bg-red-600",
          iconTextActive: "group-hover:text-white",
          iconShadow: "group-hover:shadow-[0_4px_12px_rgba(239,68,68,0.3)]",
          starColor: "group-hover:text-red-500",
          starBg: "group-hover:fill-red-500/20",
          linkColor: "text-red-500 group-hover:text-red-600 dark:group-hover:text-red-400"
        };
      case "Puzzle & Logic":
        return {
          gradient: "from-violet-500/10 via-indigo-500/5 to-purple-500/10",
          cardHover: "hover:border-violet-500/40 hover:shadow-[0_8px_30px_rgba(139,92,246,0.15)]",
          textColor: "text-violet-500/25",
          chars: ["?", "!", "+", "=", "x", "o", "1", "0", "+"],
          iconBgActive: "group-hover:bg-violet-600",
          iconTextActive: "group-hover:text-white",
          iconShadow: "group-hover:shadow-[0_4px_12px_rgba(139,92,246,0.3)]",
          starColor: "group-hover:text-violet-500",
          starBg: "group-hover:fill-violet-500/20",
          linkColor: "text-violet-500 group-hover:text-violet-600 dark:group-hover:text-violet-400"
        };
      case "Word & Trivia":
        return {
          gradient: "from-amber-500/10 via-yellow-500/5 to-orange-500/10",
          cardHover: "hover:border-amber-500/40 hover:shadow-[0_8px_30px_rgba(245,158,11,0.15)]",
          textColor: "text-amber-500/25",
          chars: ["?", "!", "A", "B", "C", "W", "O", "R", "D"],
          iconBgActive: "group-hover:bg-amber-600",
          iconTextActive: "group-hover:text-white",
          iconShadow: "group-hover:shadow-[0_4px_12px_rgba(245,158,11,0.3)]",
          starColor: "group-hover:text-amber-500",
          starBg: "group-hover:fill-amber-500/20",
          linkColor: "text-amber-500 group-hover:text-amber-600 dark:group-hover:text-amber-400"
        };
      case "Party & Casual":
      default:
        return {
          gradient: "from-pink-500/10 via-rose-500/5 to-red-500/10",
          cardHover: "hover:border-pink-500/40 hover:shadow-[0_8px_30px_rgba(236,72,153,0.15)]",
          textColor: "text-pink-500/25",
          chars: ["+", "o", "x", "v", "!", "?", "x", "o", "+"],
          iconBgActive: "group-hover:bg-pink-600",
          iconTextActive: "group-hover:text-white",
          iconShadow: "group-hover:shadow-[0_4px_12px_rgba(236,72,153,0.3)]",
          starColor: "group-hover:text-pink-500",
          starBg: "group-hover:fill-pink-500/20",
          linkColor: "text-pink-500 group-hover:text-pink-600 dark:group-hover:text-pink-400"
        };
    }
  }

  // Handle standard categories
  switch (tool.category) {
    case "Text Tools":
      return {
        gradient: "from-slate-700/10 via-stone-600/5 to-amber-800/10",
        cardHover: "hover:border-slate-600/40 hover:shadow-[0_8px_30px_rgba(71,85,105,0.12)]",
        textColor: "text-slate-600/20",
        chars: ["A", "B", "C", "E", "x", "k", "q", "j", "z"],
        iconBgActive: "group-hover:bg-slate-700",
        iconTextActive: "group-hover:text-white",
        iconShadow: "group-hover:shadow-[0_4px_12px_rgba(51,65,85,0.25)]",
        starColor: "group-hover:text-slate-700 dark:group-hover:text-slate-300",
        starBg: "group-hover:fill-slate-700/20",
        linkColor: "text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white"
      };
    case "Developer Tools":
      return {
        gradient: "from-cyan-500/10 via-blue-500/5 to-indigo-500/10",
        cardHover: "hover:border-cyan-500/40 hover:shadow-[0_8px_30px_rgba(6,182,212,0.15)]",
        textColor: "text-cyan-500/25",
        chars: ["{", "}", "[", "]", "<", ">", ";", "/", "*"],
        iconBgActive: "group-hover:bg-cyan-600",
        iconTextActive: "group-hover:text-white",
        iconShadow: "group-hover:shadow-[0_4px_12px_rgba(6,182,212,0.3)]",
        starColor: "group-hover:text-cyan-500",
        starBg: "group-hover:fill-cyan-500/20",
        linkColor: "text-cyan-500 group-hover:text-cyan-600 dark:group-hover:text-cyan-400"
      };
    case "Calculator Tools":
      return {
        gradient: "from-emerald-800/10 via-teal-800/5 to-amber-800/10",
        cardHover: "hover:border-emerald-800/40 hover:shadow-[0_8px_30px_rgba(27,77,62,0.15)]",
        textColor: "text-emerald-800/20 dark:text-emerald-400/20",
        chars: ["%", "+", "=", "+", "*", "7", "9", "/", "$"],
        iconBgActive: "group-hover:bg-emerald-800",
        iconTextActive: "group-hover:text-white",
        iconShadow: "group-hover:shadow-[0_4px_12px_rgba(27,77,62,0.3)]",
        starColor: "group-hover:text-emerald-800 dark:group-hover:text-emerald-400",
        starBg: "group-hover:fill-emerald-800/20",
        linkColor: "text-emerald-800 dark:text-emerald-400 group-hover:text-emerald-900 dark:group-hover:text-emerald-300"
      };
    case "Generator Tools":
      return {
        gradient: "from-violet-500/10 via-fuchsia-500/5 to-pink-500/10",
        cardHover: "hover:border-violet-500/40 hover:shadow-[0_8px_30px_rgba(139,92,246,0.15)]",
        textColor: "text-violet-500/25",
        chars: ["0", "1", "A", "F", "x", "#", "*", "?", "!"],
        iconBgActive: "group-hover:bg-violet-600",
        iconTextActive: "group-hover:text-white",
        iconShadow: "group-hover:shadow-[0_4px_12px_rgba(139,92,246,0.3)]",
        starColor: "group-hover:text-violet-500",
        starBg: "group-hover:fill-violet-500/20",
        linkColor: "text-violet-500 group-hover:text-violet-600 dark:group-hover:text-violet-400"
      };
    case "Converter Tools":
      return {
        gradient: "from-amber-500/10 via-orange-500/5 to-red-500/10",
        cardHover: "hover:border-amber-500/40 hover:shadow-[0_8px_30px_rgba(245,158,11,0.15)]",
        textColor: "text-amber-500/25",
        chars: ["a", "b", "0", "1", "A", "B", "x", "y", "z"],
        iconBgActive: "group-hover:bg-amber-600",
        iconTextActive: "group-hover:text-white",
        iconShadow: "group-hover:shadow-[0_4px_12px_rgba(245,158,11,0.3)]",
        starColor: "group-hover:text-amber-500",
        starBg: "group-hover:fill-amber-500/20",
        linkColor: "text-amber-500 group-hover:text-amber-600 dark:group-hover:text-amber-400"
      };
    case "Utility Tools":
      return {
        gradient: "from-teal-500/10 via-cyan-500/5 to-blue-500/10",
        cardHover: "hover:border-teal-500/40 hover:shadow-[0_8px_30px_rgba(20,184,166,0.15)]",
        textColor: "text-teal-500/25",
        chars: ["#", "*", "?", "!", "+", "-", "=", "o", "x"],
        iconBgActive: "group-hover:bg-teal-600",
        iconTextActive: "group-hover:text-white",
        iconShadow: "group-hover:shadow-[0_4px_12px_rgba(20,184,166,0.3)]",
        starColor: "group-hover:text-teal-500",
        starBg: "group-hover:fill-teal-500/20",
        linkColor: "text-teal-500 group-hover:text-teal-600 dark:group-hover:text-teal-400"
      };
    case "Time Tools":
      return {
        gradient: "from-fuchsia-500/10 via-rose-500/5 to-pink-500/10",
        cardHover: "hover:border-fuchsia-500/40 hover:shadow-[0_8px_30px_rgba(217,70,239,0.15)]",
        textColor: "text-fuchsia-500/25",
        chars: ["12", "3", "6", "9", ":", "min", "sec", "h", "s"],
        iconBgActive: "group-hover:bg-fuchsia-600",
        iconTextActive: "group-hover:text-white",
        iconShadow: "group-hover:shadow-[0_4px_12px_rgba(217,70,239,0.3)]",
        starColor: "group-hover:text-fuchsia-500",
        starBg: "group-hover:fill-fuchsia-500/20",
        linkColor: "text-fuchsia-500 group-hover:text-fuchsia-600 dark:group-hover:text-fuchsia-400"
      };
    case "Image Tools":
    case "Design Tools":
      return {
        gradient: "from-rose-500/10 via-indigo-500/5 to-violet-500/10",
        cardHover: "hover:border-rose-500/40 hover:shadow-[0_8px_30px_rgba(244,63,94,0.15)]",
        textColor: "text-rose-500/25",
        chars: ["o", "x", "+", "-", "*", "o", "x", "+", "-"],
        iconBgActive: "group-hover:bg-rose-600",
        iconTextActive: "group-hover:text-white",
        iconShadow: "group-hover:shadow-[0_4px_12px_rgba(244,63,94,0.3)]",
        starColor: "group-hover:text-rose-500",
        starBg: "group-hover:fill-rose-500/20",
        linkColor: "text-rose-500 group-hover:text-rose-600 dark:group-hover:text-rose-400"
      };
    case "Financial Tools":
      return {
        gradient: "from-amber-800/10 via-emerald-800/5 to-stone-700/10",
        cardHover: "hover:border-amber-800/40 hover:shadow-[0_8px_30px_rgba(154,123,62,0.15)]",
        textColor: "text-amber-800/20 dark:text-amber-400/20",
        chars: ["$", "7", "9", "%", "+", "-", "=", "7", "9"],
        iconBgActive: "group-hover:bg-amber-800",
        iconTextActive: "group-hover:text-white",
        iconShadow: "group-hover:shadow-[0_4px_12px_rgba(154,123,62,0.3)]",
        starColor: "group-hover:text-amber-800 dark:group-hover:text-amber-400",
        starBg: "group-hover:fill-amber-800/20",
        linkColor: "text-amber-800 dark:text-amber-400 group-hover:text-amber-900 dark:group-hover:text-amber-300"
      };
    case "Fun Tools":
    default:
      return {
        gradient: "from-pink-500/10 via-rose-500/5 to-purple-500/10",
        cardHover: "hover:border-pink-500/40 hover:shadow-[0_8px_30px_rgba(236,72,153,0.15)]",
        textColor: "text-pink-500/25",
        chars: ["*", "o", "x", "v", "!", "?", "o", "x", "*"],
        iconBgActive: "group-hover:bg-pink-600",
        iconTextActive: "group-hover:text-white",
        iconShadow: "group-hover:shadow-[0_4px_12px_rgba(236,72,153,0.3)]",
        starColor: "group-hover:text-pink-500",
        starBg: "group-hover:fill-pink-500/20",
        linkColor: "text-pink-500 group-hover:text-pink-600 dark:group-hover:text-pink-400"
      };
  }
}

function ToolCard({
  tool,
  isFavorite,
  onToggleFavorite,
}: {
  tool: Tool;
  isFavorite: boolean;
  onToggleFavorite: (slug: string, e: React.MouseEvent) => void;
}) {
  const hoverConfig = getHoverConfig(tool);
  const hasHoverEffect =
    tool.category === "Text Tools" ||
    tool.category === "Calculator Tools" ||
    tool.category === "Financial Tools";

  return (
    <div
      className={`group relative flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 ${
        hasHoverEffect
          ? hoverConfig.cardHover
          : "hover:border-border-hover hover:bg-card-hover hover:shadow-md"
      }`}
    >
      {/* 1. Sibling Link Overlay (fixes nested interactive browser click bugs) */}
      <Link
        href={`/${tool.slug}`}
        className="absolute inset-0 z-0 rounded-2xl"
      />

      {/* 2. Background Gradient Overlay */}
      {hasHoverEffect && (
        <div className={`absolute inset-0 bg-gradient-to-br ${hoverConfig.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl overflow-hidden`} />
      )}

      {/* 3. Floating Elements */}
      {hasHoverEffect && (
        <div className="absolute inset-0 pointer-events-none overflow-visible opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <span className={`absolute text-6xl font-extrabold ${hoverConfig.textColor} select-none animate-drift-slow`} style={{ top: "5%", left: "12%" }}>{hoverConfig.chars[0]}</span>
          <span className={`absolute text-4xl font-bold ${hoverConfig.textColor} select-none animate-drift-fast`} style={{ top: "70%", left: "40%", animationDelay: "1s" }}>{hoverConfig.chars[1]}</span>
          <span className={`absolute text-5xl font-extrabold ${hoverConfig.textColor} select-none animate-drift-slow`} style={{ top: "40%", left: "70%", animationDelay: "0.5s" }}>{hoverConfig.chars[2]}</span>
          <span className={`absolute text-4xl font-bold ${hoverConfig.textColor} select-none animate-drift-fast`} style={{ top: "25%", left: "50%", animationDelay: "2s" }}>{hoverConfig.chars[3]}</span>
          <span className={`absolute text-3xl font-medium ${hoverConfig.textColor} select-none animate-drift-slow`} style={{ top: "5%", left: "60%", animationDelay: "1.2s" }}>{hoverConfig.chars[4]}</span>
          <span className={`absolute text-2xl font-semibold ${hoverConfig.textColor} select-none animate-drift-fast`} style={{ top: "20%", left: "80%", animationDelay: "3s" }}>{hoverConfig.chars[5]}</span>
          <span className={`absolute text-3xl font-medium ${hoverConfig.textColor} select-none animate-drift-slow`} style={{ top: "60%", left: "85%", animationDelay: "0.8s" }}>{hoverConfig.chars[6]}</span>
          <span className={`absolute text-2xl font-bold ${hoverConfig.textColor} select-none animate-drift-fast`} style={{ top: "80%", left: "55%", animationDelay: "2.2s" }}>{hoverConfig.chars[7]}</span>
          <span className={`absolute text-3xl font-semibold ${hoverConfig.textColor} select-none animate-drift-slow`} style={{ top: "50%", left: "62%", animationDelay: "1.7s" }}>{hoverConfig.chars[8]}</span>
        </div>
      )}

      {/* 4. Star Highlight Button (Absolute sibling with pointer-events-auto and high z-index) */}
      <button
        onClick={(e) => onToggleFavorite(tool.slug, e)}
        className="absolute right-4 top-4 z-20 rounded-full p-2 text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50 pointer-events-auto"
        title={isFavorite ? "Remove from favorites" : "Add to favorites"}
      >
        <Star
          className={`h-5 w-5 transition-all duration-300 ${
            isFavorite
              ? "fill-primary text-primary scale-110"
              : hasHoverEffect
              ? `text-muted-foreground ${hoverConfig.starColor} ${hoverConfig.starBg} group-hover:scale-110`
              : "scale-100 hover:scale-110"
          }`}
        />
      </button>

      {/* 5. Non-Interactive Card Content wrapper (Clicks fall through to Link overlay) */}
      <div className="flex flex-col h-full pointer-events-none relative z-10">
        {/* Icon Section */}
        <div className="mb-3 flex items-center gap-3 pr-8">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl transition-all duration-300 ${
              getToolColor(tool).bg
            } ${getToolColor(tool).text} ${
              hasHoverEffect
                ? `group-hover:scale-110 ${hoverConfig.iconBgActive} ${hoverConfig.iconTextActive} ${hoverConfig.iconShadow}`
                : ""
            }`}
          >
            {tool.icon}
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground line-clamp-1">
              {tool.name}
            </h2>
            <span className={`text-xs font-medium ${getToolColor(tool).text} opacity-80`}>
              {tool.category === "Games" && GAME_SUBTYPES_MAP[tool.slug]
                ? GAME_SUBTYPES_MAP[tool.slug]
                : tool.category}
            </span>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground flex-grow mb-4">
          {tool.shortDescription}
        </p>
        
        {/* Link Action */}
        <div
          className={`mt-auto flex items-center text-sm font-semibold transition-all duration-300 ${
            hasHoverEffect
              ? hoverConfig.linkColor
              : `${getToolColor(tool).text}`
          } group-hover:gap-2`}
        >
          <span>{tool.category === "Games" ? "Play Game" : "Use Tool"}</span>
          <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [mainTab, setMainTab] = useState<MainTab>("All");
  const [activeToolCategory, setActiveToolCategory] = useState<ToolCategory | "All">("All");
  const [activeGameSubtype, setActiveGameSubtype] = useState<GameSubtype>("All Games");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const saved = localStorage.getItem("kaizer_favorites");
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (e) { }
    }
  }, []);

  const toggleFavorite = (slug: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    let newFavs;
    if (favorites.includes(slug)) {
      newFavs = favorites.filter((f) => f !== slug);
    } else {
      newFavs = [...favorites, slug];
    }
    setFavorites(newFavs);
    localStorage.setItem("kaizer_favorites", JSON.stringify(newFavs));
  };

  // Pre-calculate counts
  const totalToolsCount = useMemo(
    () => tools.filter((t) => t.category !== "Games").length,
    []
  );
  const totalGamesCount = useMemo(
    () => tools.filter((t) => t.category === "Games").length,
    []
  );

  // Filter tools based on mainTab, activeToolCategory, activeGameSubtype, and search
  const filtered = useMemo(() => {
    const list = tools.filter((tool) => {
      const isGame = tool.category === "Games";

      // 1. Search Query Filter
      const matchesSearch =
        search === "" ||
        tool.name.toLowerCase().includes(search.toLowerCase()) ||
        tool.description.toLowerCase().includes(search.toLowerCase()) ||
        tool.keywords.some((k) => k.toLowerCase().includes(search.toLowerCase()));

      if (!matchesSearch) return false;

      // 2. Main Tab Filter
      if (mainTab === "Tools" && isGame) return false;
      if (mainTab === "Games" && !isGame) return false;

      // 3. Subcategory Filter
      if (mainTab === "Tools") {
        if (activeToolCategory !== "All" && tool.category !== activeToolCategory) {
          return false;
        }
      } else if (mainTab === "Games") {
        if (activeGameSubtype !== "All Games") {
          const subtype = GAME_SUBTYPES_MAP[tool.slug] || "Arcade & Action";
          if (subtype !== activeGameSubtype) return false;
        }
      } else if (mainTab === "All") {
        if (activeToolCategory !== "All" && tool.category !== activeToolCategory) {
          return false;
        }
      }

      return true;
    });

    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [search, mainTab, activeToolCategory, activeGameSubtype]);

  const favoriteTools = useMemo(
    () => tools.filter((t) => favorites.includes(t.slug)).sort((a, b) => a.name.localeCompare(b.name)),
    [favorites]
  );

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6">
      {/* Hero Header */}
      <section className="mb-10 text-center">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-4 font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Curated Online Tools &{" "}
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              Classic Games
            </span>
          </h1>
          <p className="mb-8 text-base text-muted-foreground sm:text-lg">
            No signup. No downloads. 100+ utilities and interactive games crafted to run instantaneously in your browser.
          </p>

          {/* Search Box */}
          <div className="relative mx-auto max-w-xl">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder={
                mainTab === "Games"
                  ? "Search games (e.g. Geography, Snake, Wordle, 2048)..."
                  : mainTab === "Tools"
                    ? "Search tools (e.g. JSON, Password, Calculator, Base64)..."
                    : "Search 100+ tools and games..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-input-border bg-input py-3.5 pl-12 pr-4 text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-shadow"
              id="tool-search"
            />
          </div>
        </div>
      </section>

      {/* 1. Primary Top-Level Type Filter (All / Tools / Games) */}
      <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => {
            setMainTab("All");
            setActiveToolCategory("All");
            setActiveGameSubtype("All Games");
          }}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${mainTab === "All"
              ? "bg-primary text-primary-foreground shadow-md scale-105"
              : "border border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
        >
          <Layers className="h-4 w-4" />
          <span>All Items</span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${mainTab === "All" ? "bg-white/20" : "bg-primary/10 text-primary"
            }`}>
            {tools.length}
          </span>
        </button>

        <button
          onClick={() => {
            setMainTab("Tools");
            setActiveToolCategory("All");
          }}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${mainTab === "Tools"
              ? "bg-primary text-primary-foreground shadow-md scale-105"
              : "border border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
        >
          <Wrench className="h-4 w-4" />
          <span>Tools</span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${mainTab === "Tools" ? "bg-white/20" : "bg-primary/10 text-primary"
            }`}>
            {totalToolsCount}
          </span>
        </button>

        <button
          onClick={() => {
            setMainTab("Games");
            setActiveGameSubtype("All Games");
          }}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${mainTab === "Games"
              ? "bg-primary text-primary-foreground shadow-md scale-105"
              : "border border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
        >
          <Gamepad2 className="h-4 w-4" />
          <span>Games</span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${mainTab === "Games" ? "bg-white/20" : "bg-primary/10 text-primary"
            }`}>
            {totalGamesCount}
          </span>
        </button>
      </div>

      {/* 2. Dynamic Subcategory Filter Pills */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
        {mainTab === "Games" ? (
          // Games Subtype Filter Pills
          GAME_SUBTYPES_LIST.map((subtype) => {
            const count =
              subtype === "All Games"
                ? totalGamesCount
                : tools.filter(
                  (t) =>
                    t.category === "Games" &&
                    GAME_SUBTYPES_MAP[t.slug] === subtype
                ).length;

            return (
              <button
                key={subtype}
                onClick={() => setActiveGameSubtype(subtype)}
                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${activeGameSubtype === subtype
                    ? "bg-primary text-primary-foreground shadow-sm scale-105"
                    : "border border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
              >
                {GAME_SUBTYPE_ICONS[subtype]}
                <span>{subtype}</span>
                <span className="opacity-70 text-[10px]">({count})</span>
              </button>
            );
          })
        ) : mainTab === "Tools" ? (
          // Tools Categories Filter Pills
          <>
            <button
              onClick={() => setActiveToolCategory("All")}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${activeToolCategory === "All"
                  ? "bg-primary text-primary-foreground shadow-sm scale-105"
                  : "border border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
            >
              <span>All Tools ({totalToolsCount})</span>
            </button>
            {TOOL_CATEGORIES.map((cat) => {
              const count = tools.filter((t) => t.category === cat).length;
              if (count === 0) return null;

              return (
                <button
                  key={cat}
                  onClick={() => setActiveToolCategory(cat)}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${activeToolCategory === cat
                      ? "bg-primary text-primary-foreground shadow-sm scale-105"
                      : "border border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                >
                  <span className="text-sm">{CATEGORY_ICONS[cat]}</span>
                  <span>{cat}</span>
                  <span className="opacity-70 text-[10px]">({count})</span>
                </button>
              );
            })}
          </>
        ) : (
          // "All" Tab Category Quick Filter Pills
          <>
            <button
              onClick={() => setActiveToolCategory("All")}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${activeToolCategory === "All"
                  ? "bg-primary text-primary-foreground shadow-sm scale-105"
                  : "border border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
            >
              <span>All Categories ({tools.length})</span>
            </button>
            {categories.map((cat) => {
              const count = tools.filter((t) => t.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveToolCategory(cat)}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${activeToolCategory === cat
                      ? "bg-primary text-primary-foreground shadow-sm scale-105"
                      : "border border-border bg-surface text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                >
                  <span className="text-sm">{CATEGORY_ICONS[cat]}</span>
                  <span>{cat}</span>
                  <span className="opacity-70 text-[10px]">({count})</span>
                </button>
              );
            })}
          </>
        )}
      </div>

      {/* Favorites Section */}
      {isClient &&
        favoriteTools.length > 0 &&
        mainTab === "All" &&
        activeToolCategory === "All" &&
        search === "" && (
          <div className="mb-12">
            <div className="mb-4 flex items-center gap-2">
              <Star className="h-5 w-5 fill-primary text-primary" />
              <h2 className="text-xl font-bold text-foreground">Your Favorites</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {favoriteTools.map((tool) => (
                <ToolCard
                  key={`fav-${tool.slug}`}
                  tool={tool}
                  isFavorite={true}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
            <div className="my-8 border-b border-border/50" />
          </div>
        )}

      {/* Header with Active Filter Title & Results Count */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-foreground">
            {search !== ""
              ? "Search Results"
              : mainTab === "Games"
                ? activeGameSubtype
                : mainTab === "Tools"
                  ? activeToolCategory === "All"
                    ? "All Tools"
                    : activeToolCategory
                  : activeToolCategory === "All"
                    ? "All Tools & Games"
                    : activeToolCategory}
          </h2>
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
            {filtered.length}
          </span>
        </div>
      </div>

      {/* Grid of Tools and Games */}
      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <ToolCard
              key={tool.slug}
              tool={tool}
              isFavorite={favorites.includes(tool.slug)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border py-20 text-center">
          <p className="text-lg font-medium text-foreground">No items found</p>
          <p className="text-sm text-muted-foreground mt-1">
            Try adjusting your search query or category filter.
          </p>
        </div>
      )}

      {/* SEO Content */}
      <section className="mt-16 rounded-2xl border border-border bg-card p-6 sm:p-10">
        <div className="mx-auto max-w-4xl space-y-8">
          <div>
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground">
              Your Ultimate Suite of Free Online Tools & Browser Games
            </h2>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Welcome to Kaizer, the internet&apos;s most comprehensive and privacy-focused collection of free online utilities and interactive browser games. Whether you are a software developer looking to format JSON, a student needing a scientific calculator, or looking to test your geography skills on an interactive world map, Kaizer provides an elegant, blazing-fast solution directly in your browser.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            <div>
              <h3 className="mb-3 text-xl font-bold text-foreground">
                Privacy-First, Client-Side Processing
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Unlike traditional websites that upload your sensitive data to remote servers, Kaizer is built on a modern architecture that processes everything <strong>locally on your device</strong>. When you use our Password Generator, Image Compressor, or Code Formatters, your data never leaves your browser.
              </p>
            </div>
            <div>
              <h3 className="mb-3 text-xl font-bold text-foreground">
                Tools for Every Profession
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                We have meticulously categorized our utilities to help you find exactly what you need instantly. Our <strong>Developer Tools</strong> include encoders, formatters, and minifiers. Our <strong>Text Tools</strong> offer advanced string manipulation and analysis.
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-xl font-bold text-foreground">
              Take a Break with Interactive Browser Games
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Productivity is important, but so is taking a well-deserved break. Kaizer includes a curated selection of arcade, puzzle, geography, and word games. From the Geography Map Quiz and Wordle to Tetris, 2048, and Snake, our games run seamlessly in your browser with no downloads required.
            </p>
          </div>

          <div className="rounded-xl bg-primary/5 border border-primary/20 p-6 mt-4">
            <h3 className="mb-2 text-lg font-bold text-foreground">
              100% Free, Forever
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Kaizer is entirely free to use. There are no hidden subscription fees, no premium tiers, and no mandatory account registrations.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
