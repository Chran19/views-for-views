"use client";

import React, { useState, useEffect, useRef } from "react";
import ToolLayout from "@/components/ToolLayout";

// Standard Boggle Dice
const DICE = [
  "AAEEGN", "ABBJOO", "ACHOPS", "AFFKPS",
  "AOOTTW", "CIMOTU", "DEILRX", "DELRVY",
  "DISTTY", "EEGHNW", "EEINSU", "EHRTVW",
  "EIOSST", "ELRTTY", "HIMNQU", "HLNNRZ"
];

// A large, hardcoded 0-cost offline dictionary (Common words + tech)
const COMMON_WORDS_STRING = "THE AND THAT HAVE FOR NOT WITH YOU THIS BUT HIS THEY HER SHE WILL ONE ALL WOULD THERE THEIR WHAT OUT ABOUT WHO GET WHICH WHEN MAKE CAN LIKE TIME JUST HIM KNOW TAKE PEOPLE INTO YEAR YOUR GOOD SOME COULD THEM SEE OTHER THAN THEN NOW LOOK ONLY COME ITS OVER THINK ALSO BACK AFTER USE TWO HOW OUR WORK FIRST WELL WAY EVEN NEW WANT BECAUSE ANY THESE GIVE DAY MOST ARE WAS WERE BEEN BEING HAS HAD DOES DID DONE SAY SAID SAYS WENT GONE MAKES MADE KNOWS KNEW KNOWN THINKS THOUGHT TAKES TOOK TAKEN SEES SAW SEEN COMES CAME WANTS WANTED LOOKS LOOKED USES USED FIND FINDS FOUND GIVES GAVE GIVEN TELL TELLS TOLD WORKS WORKED MAY SHOULD CALL CALLS CALLED TRY TRIES TRIED ASK ASKS ASKED NEED NEEDS NEEDED FEEL FEELS FELT BECOME BECOMES BECAME LEAVE LEAVES LEFT PUT PUTS MEAN MEANS MEANT KEEP KEEPS KEPT LET LETS BEGIN BEGINS BEGAN BEGUN SEEM SEEMS SEEMED HELP HELPS HELPED TALK TALKS TALKED TURN TURNS TURNED START STARTS STARTED MIGHT SHOW SHOWS SHOWED HEAR HEARS HEARD PLAY PLAYS PLAYED RUN RUNS RAN MOVE MOVES MOVED LIKES LIKED LIVE LIVES LIVED BELIEVE BELIEVES BELIEVED HOLD HOLDS HELD BRING BRINGS BROUGHT HAPPEN HAPPENS HAPPENED WRITE WRITES WROTE WRITTEN PROVIDE PROVIDES PROVIDED SIT SITS SAT STAND STANDS STOOD LOSE LOSES LOST PAY PAYS PAID MEET MEETS MET INCLUDE INCLUDES INCLUDED CONTINUE CONTINUES CONTINUED SET SETS LEARN LEARNS LEARNED CHANGE CHANGES CHANGED LEAD LEADS LED UNDERSTAND UNDERSTANDS UNDERSTOOD WATCH WATCHES WATCHED FOLLOW FOLLOWS FOLLOWED STOP STOPS STOPPED CREATE CREATES CREATED SPEAK SPEAKS SPOKE SPOKEN READ READS ALLOW ALLOWS ALLOWED ADD ADDS ADDED SPEND SPENDS SPENT GROW GROWS GREW GROWN OPEN OPENS OPENED WALK WALKS WALKED WIN WINS WON OFFER OFFERS OFFERED REMEMBER REMEMBERS REMEMBERED LOVE LOVES LOVED CONSIDER CONSIDERS CONSIDERED APPEAR APPEARS APPEARED BUY BUYS BOUGHT WAIT WAITS WAITED SERVE SERVES SERVED DIE DIES DIED SEND SENDS SENT EXPECT EXPECTS EXPECTED BUILD BUILDS BUILT STAY STAYS STAYED FALL FALLS FELL FALLEN CUT CUTS REACH REACHES REACHED KILL KILLS KILLED REMAIN REMAINS REMAINED SUGGEST SUGGESTS SUGGESTED RAISE RAISES RAISED PASS PASSES PASSED SELL SELLS SOLD REQUIRE REQUIRES REQUIRED REPORT REPORTS REPORTED DECIDE DECIDES DECIDED PULL PULLS PULLED RETURN RETURNS RETURNED EXPLAIN EXPLAINS EXPLAINED HOPE HOPES HOPED DEVELOP DEVELOPS DEVELOPED CARRY CARRIES CARRIED BREAK BREAKS BROKE BROKEN RECEIVE RECEIVES RECEIVED AGREE AGREES AGREED SUPPORT SUPPORTS SUPPORTED HIT HITS PRODUCE PRODUCES PRODUCED EAT EATS ATE EATEN COVER COVERS COVERED CATCH CATCHES CAUGHT DRAW DRAWS DREW DRAWN CHOOSE CHOOSES CHOSE CHOSEN MAN MEN WOMAN WOMEN CHILD CHILDREN MOTHER FATHER PARENT SISTER BROTHER DAUGHTER SON WIFE HUSBAND FAMILY FRIEND NEIGHBOR BOY GIRL PERSON PEOPLE GUY BIRD CAT DOG HORSE COW PIG SHEEP CHICKEN FISH ANIMAL TREE PLANT FLOWER GRASS LEAF SUN MOON STAR SKY RAIN SNOW WIND CLOUD WEATHER WATER FIRE EARTH WORLD PLANET SPACE MOUNTAIN RIVER LAKE OCEAN SEA BEACH ISLAND FOREST CITY TOWN VILLAGE COUNTRY STATE ROAD STREET HOUSE BUILDING ROOM WALL FLOOR CEILING DOOR WINDOW BED CHAIR TABLE CAR BUS TRAIN PLANE BOAT SHIP BICYCLE SCHOOL TEACHER STUDENT CLASS BOOK PEN PENCIL PAPER DESK COMPUTER PHONE SCREEN CAMERA PICTURE MOVIE MUSIC SONG ART GAME SPORT TEAM BALL GOAL POINT SCORE TIME MINUTE HOUR DAY WEEK MONTH MORNING AFTERNOON EVENING NIGHT TODAY TOMORROW YESTERDAY SPRING SUMMER AUTUMN WINTER MONEY PRICE COST TAX JOB WORKER DOCTOR NURSE POLICE LAWYER JUDGE COURT LAW CRIME HOSPITAL MEDICINE DISEASE HEALTH BODY HEAD FACE EYE EAR NOSE MOUTH TOOTH HAIR HAND ARM LEG FOOT HEART BLOOD BONE MIND IDEA REASON SENSE FEELING EMOTION HATE ANGER FEAR JOY SORROW TRUTH LIE FACT FICTION STORY HISTORY NEWS EVENT PROBLEM SOLUTION QUESTION ANSWER RESULT CAUSE EFFECT PURPOSE WAY METHOD SYSTEM FORM SHAPE SIZE COLOR RED GREEN BLUE YELLOW BLACK WHITE BROWN ORANGE PINK PURPLE GRAY TALL SHORT BIG SMALL LARGE HUGE TINY HEAVY LIGHT LONG WIDE NARROW THICK THIN HIGH DEEP FLAT ROUND SQUARE HOT COLD WARM COOL DRY WET CLEAN DIRTY FAST QUICK SLOW LOUD QUIET HARD SOFT SOLID LIQUID GAS SWEET SOUR BITTER SALTY EXCELLENT POOR BEAUTIFUL UGLY HAPPY SAD ANGRY CALM TIRED AWAKE STRONG WEAK BRAVE CLEVER STUPID WISE FOOLISH RICH CHEAP EXPENSIVE FREE BUSY LAZY CAREFUL CARELESS SAFE DANGEROUS EASY DIFFICULT SIMPLE COMPLEX CLEAR DARK BRIGHT DIM FULL EMPTY CLOSED TRUE FALSE RIGHT WRONG REAL FAKE NATURAL ARTIFICIAL EXACT APPROXIMATE SAME DIFFERENT SIMILAR EXACTLY ALMOST VERY QUITE RATHER SOMEWHAT MUCH MANY FEW LITTLE ENOUGH NONE SOME EVERY EACH BOTH NEITHER EITHER ALWAYS NEVER SOMETIMES OFTEN RARELY USUALLY SELDOM SOON LATE EARLY HERE THERE WHERE EVERYWHERE NOWHERE SOMEWHERE ANYWHERE DOWN OUT OVER UNDER ABOVE BELOW FRONT BACK LEFT RIGHT NEAR FAR BEFORE DURING SINCE UNTIL WHILE ALTHOUGH THOUGH UNLESS YET WITHOUT AMONG BETWEEN BEYOND FROM INTO OFF TOWARD UPON WITHIN THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN ELEVEN TWELVE THIRTY FORTY FIFTY SIXTY SEVENTY EIGHTY NINETY HUNDRED THOUSAND MILLION BILLION FIRST SECOND THIRD FOURTH FIFTH LAST NEXT REACT NODE CODE DEV HTML CSS WEB APP API DATA USER TECH TEST RUN BUG FIX GIT";
const DICTIONARY = new Set(COMMON_WORDS_STRING.split(' '));

const GRID_SIZE = 4;
const GAME_DURATION = 60; // 60 seconds

type Cell = { r: number, c: number };

export default function BoggleGame() {
  const [gameState, setGameState] = useState<"start" | "playing" | "gameover">("start");
  const [grid, setGrid] = useState<string[][]>([]);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [selectedCells, setSelectedCells] = useState<Cell[]>([]);
  const [foundWords, setFoundWords] = useState<Set<string>>(new Set());
  const [score, setScore] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState<{text: string, type: 'error'|'success'|null}>({text: "", type: null});

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startNewGame = () => {
    // Generate Grid
    let letters = [...DICE];
    // Shuffle dice
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }

    const newGrid: string[][] = [];
    let diceIndex = 0;
    for (let r = 0; r < GRID_SIZE; r++) {
      const row = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        const die = letters[diceIndex++];
        const letter = die[Math.floor(Math.random() * die.length)];
        // Handle Qu
        row.push(letter === 'Q' ? 'QU' : letter);
      }
      newGrid.push(row);
    }

    setGrid(newGrid);
    setTimeLeft(GAME_DURATION);
    setFoundWords(new Set());
    setScore(0);
    setSelectedCells([]);
    setMessage({text: "", type: null});
    setGameState("playing");
  };

  useEffect(() => {
    if (gameState === "playing") {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            setGameState("gameover");
            clearInterval(timerRef.current as NodeJS.Timeout);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState]);

  const isAdjacent = (c1: Cell, c2: Cell) => {
    const dr = Math.abs(c1.r - c2.r);
    const dc = Math.abs(c1.c - c2.c);
    return dr <= 1 && dc <= 1 && !(dr === 0 && dc === 0);
  };

  const handlePointerDown = (r: number, c: number) => {
    if (gameState !== "playing") return;
    setIsDragging(true);
    setSelectedCells([{ r, c }]);
    setMessage({text: "", type: null});
  };

  // Pointer enter is no longer needed; handled globally via document.elementFromPoint during onPointerMove on the grid.

  const handlePointerUp = () => {
    if (!isDragging || gameState !== "playing") return;
    setIsDragging(false);

    if (selectedCells.length < 3) {
      setSelectedCells([]);
      setMessage({text: "Word must be at least 3 letters", type: "error"});
      return;
    }

    const word = selectedCells.map(cell => grid[cell.r][cell.c]).join('');
    
    if (foundWords.has(word)) {
      setMessage({text: "Already found!", type: "error"});
    } else if (DICTIONARY.has(word)) {
      // Calculate score (simple: length - 2)
      const wordScore = Math.max(1, word.length - 2);
      setScore(prev => prev + wordScore);
      setFoundWords(prev => new Set(prev).add(word));
      setMessage({text: `+${wordScore} pts`, type: "success"});
    } else {
      setMessage({text: "Not in dictionary", type: "error"});
    }

    setSelectedCells([]);
  };

  // Global mouse up to catch dragging outside the grid
  useEffect(() => {
    const handleGlobalUp = () => {
      if (isDragging) handlePointerUp();
    };
    window.addEventListener("pointerup", handleGlobalUp);
    return () => window.removeEventListener("pointerup", handleGlobalUp);
  }, [isDragging, selectedCells]);

  const currentWord = selectedCells.map(cell => grid[cell.r][cell.c]).join('');

  return (
    <ToolLayout
      title="Word Grid"
      description="Connect adjacent letters to find words before the time runs out!"
      slug="boggle"
      howToUse={[
        "Click or touch and drag across adjacent letters to form a word.",
        "Words must be at least 3 letters long.",
        "You cannot use the same letter cube twice in a single word."
      ]}
      features={[
        "Interactive swipe/drag selection",
        "Score calculation based on word length",
        "Real-time validation"
      ]}
      faqs={[
        { question: "How do you play the Word Grid (Boggle clone) online?", answer: "Our Word Grid game is inspired by classic games like Boggle. You are presented with a 4x4 grid of randomized letters. You must connect adjacent letters (up, down, left, right, or diagonally) to spell valid English words before the 60-second timer runs out." },
        { question: "How do I select the letters to form words?", answer: "The game features intuitive swipe-and-drag controls. Click (or touch) the first letter, hold it down, and drag your cursor across adjacent letters to form a word. Once you release the click, the game instantly validates your word." },
        { question: "What are the rules for creating valid words?", answer: "Words must be at least 3 letters long to be accepted. Furthermore, you can only connect to adjacent letter cubes, and you cannot use the exact same letter cube twice within a single word." },
        { question: "How does the scoring system work?", answer: "In our Word Grid game, longer words are heavily rewarded. A basic 3-letter word is worth 1 point. However, every additional letter increases the score exponentially. Finding long, complex words is the key to dominating the scoreboard." },
        { question: "Is there a specific dictionary used?", answer: "Yes, to keep the game fast and fully functional completely offline or purely client-side, we use a highly curated, tech-focused dictionary. You'll want to look for words related to web development, coding, and general technology." }
      ]}
    >
      <div className="flex flex-col md:flex-row gap-8 max-w-4xl mx-auto">
        
        {/* Game Area */}
        <div className="flex-1 flex flex-col items-center">
          
          <div className="w-full flex justify-between bg-surface border border-border p-4 rounded-2xl shadow-sm mb-6">
            <div className="text-center">
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Score</div>
              <div className="text-3xl font-black text-primary">{score}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Time</div>
              <div className={`text-3xl font-black ${timeLeft <= 10 ? 'text-destructive animate-pulse' : 'text-foreground'}`}>
                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
              </div>
            </div>
          </div>

          <div className="relative p-2 bg-foreground rounded-2xl shadow-xl w-full max-w-[350px] aspect-square touch-none">
            {gameState === "playing" ? (
              <div 
                className="grid grid-cols-4 grid-rows-4 gap-2 w-full h-full"
                onPointerMove={(e) => {
                  if (!isDragging || gameState !== "playing") return;
                  const el = document.elementFromPoint(e.clientX, e.clientY);
                  if (!el) return;
                  
                  const rStr = el.getAttribute('data-r');
                  const cStr = el.getAttribute('data-c');
                  if (rStr !== null && cStr !== null) {
                    const r = parseInt(rStr, 10);
                    const c = parseInt(cStr, 10);
                    
                    const isSelected = selectedCells.some(cell => cell.r === r && cell.c === c);
                    if (isSelected) {
                      if (selectedCells.length > 1) {
                        const prevCell = selectedCells[selectedCells.length - 2];
                        if (prevCell.r === r && prevCell.c === c) {
                          setSelectedCells(prev => prev.slice(0, -1));
                        }
                      }
                      return;
                    }
                    
                    const lastCell = selectedCells[selectedCells.length - 1];
                    if (isAdjacent(lastCell, { r, c })) {
                      setSelectedCells(prev => [...prev, { r, c }]);
                    }
                  }
                }}
              >
                {grid.map((row, r) => (
                  row.map((letter, c) => {
                    const isSelected = selectedCells.some(cell => cell.r === r && cell.c === c);
                    return (
                      <div
                        key={`${r}-${c}`}
                        data-r={r}
                        data-c={c}
                        onPointerDown={(e) => { e.preventDefault(); handlePointerDown(r, c); }}
                        className={`w-full h-full rounded-xl flex items-center justify-center text-3xl font-black uppercase transition-colors select-none cursor-pointer
                          ${isSelected ? 'bg-primary text-white shadow-inner scale-95' : 'bg-surface text-foreground shadow-sm hover:bg-muted'}`}
                      >
                        {letter}
                      </div>
                    );
                  })
                ))}
              </div>
            ) : (
              <div className="absolute inset-0 bg-surface rounded-2xl flex flex-col items-center justify-center p-6 text-center">
                {gameState === "start" ? (
                  <>
                    <h3 className="text-3xl font-black mb-4">Word Grid</h3>
                    <button onClick={startNewGame} className="w-full px-8 py-4 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-colors">
                      Start Game (60s)
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="text-3xl font-black mb-2 text-primary">Time's Up!</h3>
                    <p className="text-xl mb-6">Final Score: <span className="font-bold">{score}</span></p>
                    <button onClick={startNewGame} className="w-full px-8 py-4 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl transition-colors">
                      Play Again
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {gameState === "playing" && (
            <div className="mt-6 h-12 flex flex-col items-center justify-center">
              <div className="text-2xl font-black tracking-widest text-primary uppercase">
                {currentWord || " "}
              </div>
              {message.text && (
                <div className={`text-sm font-bold mt-1 ${message.type === 'error' ? 'text-destructive' : 'text-success'}`}>
                  {message.text}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Found Words List */}
        <div className="w-full md:w-64 flex flex-col bg-surface border border-border rounded-2xl shadow-sm overflow-hidden h-[400px]">
          <div className="p-4 border-b border-border bg-muted/30">
            <h3 className="font-bold text-center uppercase tracking-wider text-sm text-muted-foreground">Found Words ({foundWords.size})</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <ul className="flex flex-col gap-2">
              {Array.from(foundWords).reverse().map((word, i) => (
                <li key={i} className="flex justify-between items-center text-sm">
                  <span className="font-bold uppercase">{word}</span>
                  <span className="text-muted-foreground font-mono bg-muted px-2 py-0.5 rounded text-xs">
                    +{Math.max(1, word.length - 2)}
                  </span>
                </li>
              ))}
              {foundWords.size === 0 && (
                <li className="text-center text-muted-foreground text-sm italic mt-4">No words found yet.</li>
              )}
            </ul>
          </div>
        </div>

      </div>
    </ToolLayout>
  );
}
