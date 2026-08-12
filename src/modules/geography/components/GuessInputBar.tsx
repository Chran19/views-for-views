"use client";

import React, { useState, useRef, useEffect } from "react";
import { GeographicEntity } from "../types";
import { getFuzzySuggestions } from "../engine/answerMatcher";
import { Search, Send, MapPin } from "lucide-react";

interface GuessInputBarProps {
  entities: GeographicEntity[];
  onGuessSubmit: (guessText: string, matchedEntity?: GeographicEntity) => void;
  disabled?: boolean;
  placeholder?: string;
  autoFocus?: boolean;
}

export default function GuessInputBar({
  entities,
  onGuessSubmit,
  disabled = false,
  placeholder = "Type your guess (e.g., France, Japan, Texas)...",
  autoFocus = true,
}: GuessInputBarProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLUListElement>(null);

  const suggestions = React.useMemo(() => {
    return getFuzzySuggestions(query, entities, 6);
  }, [query, entities]);

  useEffect(() => {
    if (query.trim().length > 0 && suggestions.length > 0) {
      setIsOpen(true);
      setSelectedIndex(0);
    } else {
      setIsOpen(false);
      setSelectedIndex(-1);
    }
  }, [query, suggestions]);

  useEffect(() => {
    if (autoFocus && inputRef.current && !disabled) {
      inputRef.current.focus();
    }
  }, [autoFocus, disabled]);

  const handleSubmit = (entityToSubmit?: GeographicEntity) => {
    if (disabled) return;

    if (entityToSubmit) {
      onGuessSubmit(entityToSubmit.name, entityToSubmit);
      setQuery("");
      setIsOpen(false);
      return;
    }

    if (selectedIndex >= 0 && suggestions[selectedIndex]) {
      const selected = suggestions[selectedIndex];
      onGuessSubmit(selected.name, selected);
      setQuery("");
      setIsOpen(false);
      return;
    }

    if (query.trim().length > 0) {
      onGuessSubmit(query.trim(), suggestions[0]);
      setQuery("");
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className="relative flex items-center">
        <div className="pointer-events-none absolute left-4 flex items-center text-muted-foreground">
          <Search className="h-5 w-5" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) setIsOpen(true);
          }}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          spellCheck="false"
          className="h-14 w-full rounded-2xl border-2 border-border/80 bg-surface/90 pl-12 pr-28 text-base font-medium text-foreground placeholder:text-muted-foreground shadow-xl backdrop-blur-xl transition-all focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 disabled:opacity-50"
        />
        <button
          type="button"
          onClick={() => handleSubmit()}
          disabled={disabled || query.trim().length === 0}
          className="absolute right-2 flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-all hover:opacity-90 hover:scale-[1.02] active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
        >
          <span>Guess</span>
          <Send className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Autocomplete Suggestions Dropdown */}
      {isOpen && suggestions.length > 0 && (
        <ul
          ref={dropdownRef}
          className="absolute bottom-full mb-2 z-50 max-h-64 w-full overflow-y-auto rounded-2xl border border-border bg-surface/95 p-2 shadow-2xl backdrop-blur-2xl animate-in fade-in slide-in-from-bottom-2 duration-150"
        >
          {suggestions.map((entity, index) => {
            const isSelected = index === selectedIndex;
            return (
              <li
                key={entity.id}
                onClick={() => handleSubmit(entity)}
                onMouseEnter={() => setSelectedIndex(index)}
                className={`flex cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                  isSelected
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{entity.flagEmoji}</span>
                  <span>{entity.name}</span>
                </div>
                <div className="flex items-center gap-2 text-xs opacity-75">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{entity.continent || entity.subregion}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
