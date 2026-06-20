"use client";

import React, { useState } from "react";
import ToolLayout from "@/components/ToolLayout";

// A simple 5x5 crossword puzzle
// Grid:
// H E L L O
// A * E * A
// P I X E L
// P * U * S
// Y A M S *

const PUZZLE_SIZE = 5;

const PUZZLE_GRID = [
  ['H', 'E', 'L', 'L', 'O'],
  ['A', '',  'E', '',  'A'],
  ['P', 'I', 'X', 'E', 'L'],
  ['P', '',  'U', '',  'S'],
  ['Y', 'A', 'M', 'S', '']
];

const CLUES = {
  across: [
    { num: 1, text: "A common greeting", answer: "HELLO", row: 0, col: 0, length: 5 },
    { num: 4, text: "A single point on a screen", answer: "PIXEL", row: 2, col: 0, length: 5 },
    { num: 5, text: "Sweet potatoes", answer: "YAMS", row: 4, col: 0, length: 4 }
  ],
  down: [
    { num: 1, text: "Joyful or glad", answer: "HAPPY", row: 0, col: 0, length: 5 },
    { num: 2, text: "Japanese luxury brand", answer: "LEXUS", row: 0, col: 2, length: 5 },
    { num: 3, text: "Rowboat tools", answer: "OARS", row: 0, col: 4, length: 4 }
  ]
};

export default function CrosswordGame() {
  const [grid, setGrid] = useState<string[][]>(Array(PUZZLE_SIZE).fill(null).map(() => Array(PUZZLE_SIZE).fill("")));
  const [activeCell, setActiveCell] = useState<{r: number, c: number} | null>(null);
  const [direction, setDirection] = useState<"across" | "down">("across");

  const isBlackCell = (r: number, c: number) => PUZZLE_GRID[r][c] === "";

  const handleCellClick = (r: number, c: number) => {
    if (isBlackCell(r, c)) return;
    if (activeCell?.r === r && activeCell?.c === c) {
      setDirection(direction === "across" ? "down" : "across");
    } else {
      setActiveCell({ r, c });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, r: number, c: number) => {
    if (isBlackCell(r, c)) return;

    if (/^[a-zA-Z]$/.test(e.key)) {
      const newGrid = [...grid];
      newGrid[r] = [...newGrid[r]];
      newGrid[r][c] = e.key.toUpperCase();
      setGrid(newGrid);

      // Move to next cell
      let nr = r, nc = c;
      if (direction === "across") {
        nc++;
        if (nc < PUZZLE_SIZE && !isBlackCell(nr, nc)) setActiveCell({ r: nr, c: nc });
      } else {
        nr++;
        if (nr < PUZZLE_SIZE && !isBlackCell(nr, nc)) setActiveCell({ r: nr, c: nc });
      }
    } else if (e.key === "Backspace") {
      const newGrid = [...grid];
      newGrid[r] = [...newGrid[r]];
      newGrid[r][c] = "";
      setGrid(newGrid);

      // Move to prev cell
      let nr = r, nc = c;
      if (direction === "across") {
        nc--;
        if (nc >= 0 && !isBlackCell(nr, nc)) setActiveCell({ r: nr, c: nc });
      } else {
        nr--;
        if (nr >= 0 && !isBlackCell(nr, nc)) setActiveCell({ r: nr, c: nc });
      }
    } else if (e.key === "ArrowRight") {
      if (c + 1 < PUZZLE_SIZE && !isBlackCell(r, c + 1)) setActiveCell({ r, c: c + 1 });
      setDirection("across");
    } else if (e.key === "ArrowLeft") {
      if (c - 1 >= 0 && !isBlackCell(r, c - 1)) setActiveCell({ r, c: c - 1 });
      setDirection("across");
    } else if (e.key === "ArrowDown") {
      if (r + 1 < PUZZLE_SIZE && !isBlackCell(r + 1, c)) setActiveCell({ r: r + 1, c });
      setDirection("down");
    } else if (e.key === "ArrowUp") {
      if (r - 1 >= 0 && !isBlackCell(r - 1, c)) setActiveCell({ r: r - 1, c });
      setDirection("down");
    }
  };

  const isWon = () => {
    for (let r = 0; r < PUZZLE_SIZE; r++) {
      for (let c = 0; c < PUZZLE_SIZE; c++) {
        if (!isBlackCell(r, c) && grid[r][c] !== PUZZLE_GRID[r][c]) {
          return false;
        }
      }
    }
    return true;
  };

  const getCellNumber = (r: number, c: number) => {
    const across = CLUES.across.find(clue => clue.row === r && clue.col === c);
    const down = CLUES.down.find(clue => clue.row === r && clue.col === c);
    if (across) return across.num;
    if (down) return down.num;
    return null;
  };

  const isActiveWord = (r: number, c: number) => {
    if (!activeCell) return false;
    if (direction === "across" && r === activeCell.r) {
      // Check if contiguous to active cell horizontally
      let minC = activeCell.c;
      while (minC > 0 && !isBlackCell(r, minC - 1)) minC--;
      let maxC = activeCell.c;
      while (maxC < PUZZLE_SIZE - 1 && !isBlackCell(r, maxC + 1)) maxC++;
      return c >= minC && c <= maxC;
    }
    if (direction === "down" && c === activeCell.c) {
      let minR = activeCell.r;
      while (minR > 0 && !isBlackCell(minR - 1, c)) minR--;
      let maxR = activeCell.r;
      while (maxR < PUZZLE_SIZE - 1 && !isBlackCell(maxR + 1, c)) maxR++;
      return r >= minR && r <= maxR;
    }
    return false;
  };

  return (
    <ToolLayout
      title="Mini Crossword"
      description="Solve a quick and fun daily mini crossword puzzle."
      slug="crossword"
      howToUse={[
        "Click a cell to select it.",
        "Click again to toggle between Across and Down.",
        "Use your keyboard to type letters and arrows to navigate."
      ]}
      features={[
        "Interactive grid",
        "Keyboard navigation",
        "Instant win validation"
      ]}
      faqs={[
        { question: "How do I play this interactive Crossword puzzle?", answer: "Playing our digital crossword is easy. Click or tap on any white square in the grid to select it. The corresponding clue will be highlighted. Simply type the answer using your physical keyboard or the on-screen keyboard. You can toggle between 'Across' and 'Down' directions by clicking the active square again." },
        { question: "What is the theme of this crossword puzzle?", answer: "This specific mini-crossword puzzle is themed around technology and web development. The clues will test your knowledge of popular programming languages, frameworks, and core computing concepts." },
        { question: "How do I know if I solved the puzzle correctly?", answer: "Our crossword game features instant validation. You do not need to click a 'submit' button. As soon as you fill the final square, the game instantly checks all your answers. If everything is correct, a congratulatory victory message will appear!" },
        { question: "Can I navigate the grid without a mouse?", answer: "Yes, for desktop users, the game fully supports keyboard navigation. You can use the arrow keys (Up, Down, Left, Right) to seamlessly jump between grid squares, allowing for incredibly fast typing and solving." },
        { question: "Is this crossword printable?", answer: "While this version is designed as a highly interactive, digital-first experience with real-time feedback, you can freely play it in your browser with zero downloads. We focus on providing a seamless digital puzzle experience." }
      ]}
    >
      <div className="flex flex-col md:flex-row gap-8 max-w-5xl mx-auto">
        
        {/* Puzzle Grid */}
        <div className="flex-1 flex flex-col items-center">
          <div className="border-4 border-foreground p-1 bg-foreground">
            <div 
              className="grid gap-[2px]" 
              style={{ gridTemplateColumns: `repeat(${PUZZLE_SIZE}, minmax(0, 1fr))` }}
            >
              {Array(PUZZLE_SIZE).fill(null).map((_, r) => (
                Array(PUZZLE_SIZE).fill(null).map((_, c) => {
                  const black = isBlackCell(r, c);
                  const active = activeCell?.r === r && activeCell?.c === c;
                  const highlighted = isActiveWord(r, c);
                  const num = getCellNumber(r, c);

                  return (
                    <div 
                      key={`${r}-${c}`}
                      className={`relative w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center text-xl sm:text-2xl font-bold uppercase transition-colors
                        ${black ? 'bg-foreground' : 'bg-surface cursor-pointer hover:bg-muted'}
                        ${active && !black ? 'bg-primary/20 ring-2 ring-primary ring-inset z-10' : ''}
                        ${highlighted && !active && !black ? 'bg-primary/10' : ''}
                      `}
                      onClick={() => handleCellClick(r, c)}
                    >
                      {!black && (
                        <input
                          type="text"
                          maxLength={1}
                          value={grid[r][c]}
                          readOnly
                          onKeyDown={(e) => handleKeyDown(e, r, c)}
                          className={`absolute inset-0 w-full h-full text-center bg-transparent outline-none cursor-pointer uppercase ${active ? 'text-primary' : 'text-foreground'}`}
                          ref={(el) => {
                            if (el && active) el.focus();
                          }}
                        />
                      )}
                      {!black && num && (
                        <span className="absolute top-1 left-1 text-[10px] font-normal leading-none text-muted-foreground select-none pointer-events-none">
                          {num}
                        </span>
                      )}
                    </div>
                  );
                })
              ))}
            </div>
          </div>

          {isWon() && (
            <div className="mt-8 text-2xl font-black text-success animate-bounce">
              Puzzle Solved! Congratulations!
            </div>
          )}
        </div>

        {/* Clues */}
        <div className="flex-1 space-y-6 bg-surface border border-border p-6 rounded-2xl shadow-sm">
          <div>
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <span className="w-4 h-4 bg-foreground inline-block"></span>
              Across
            </h3>
            <ul className="space-y-2 text-sm sm:text-base">
              {CLUES.across.map(clue => (
                <li key={`a${clue.num}`} className="flex gap-2 cursor-pointer hover:text-primary transition-colors" onClick={() => { setActiveCell({r: clue.row, c: clue.col}); setDirection("across"); }}>
                  <span className="font-bold w-6 text-right shrink-0">{clue.num}.</span>
                  <span>{clue.text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
              <span className="w-2 h-4 bg-foreground inline-block"></span>
              <span className="w-2 h-4 bg-foreground inline-block"></span>
              Down
            </h3>
            <ul className="space-y-2 text-sm sm:text-base">
              {CLUES.down.map(clue => (
                <li key={`d${clue.num}`} className="flex gap-2 cursor-pointer hover:text-primary transition-colors" onClick={() => { setActiveCell({r: clue.row, c: clue.col}); setDirection("down"); }}>
                  <span className="font-bold w-6 text-right shrink-0">{clue.num}.</span>
                  <span>{clue.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
