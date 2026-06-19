"use client";

import { useState, useEffect } from "react";
import ToolLayout from "@/components/ToolLayout";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { 
  RefreshCw, Trophy, Gamepad2, TrendingUp, 
  BarChart2, History, Lightbulb, X as XIcon, Circle, Users
} from "lucide-react";

type Player = "X" | "O" | null;
type GameMode = "pvp" | "ai";
type Difficulty = "easy" | "medium" | "hard" | "expert" | "impossible";

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6]             // diagonals
];

export default function TicTacToePage() {
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState<boolean>(true);
  const [mode, setMode] = useState<GameMode>("ai");
  const [difficulty, setDifficulty] = useState<Difficulty>("hard");
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [recentGames, setRecentGames] = useState<{winner: string, date: Date}[]>([]);
  
  const [playerXName, setPlayerXName] = useState("Player X");
  const [playerOName, setPlayerOName] = useState("Player O");
  
  const [winnerInfo, setWinnerInfo] = useState<{ winner: string; line: number[] } | null>(null);

  // Check winner utility
  const checkWinner = (squares: Player[]) => {
    for (let i = 0; i < WIN_LINES.length; i++) {
      const [a, b, c] = WIN_LINES[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a] as string, line: WIN_LINES[i] };
      }
    }
    if (!squares.includes(null)) return { winner: "draw", line: [] };
    return null;
  };

  // Minimax algorithm for unbeatable AI
  const minimax = (squares: Player[], depth: number, isMaximizing: boolean): number => {
    const result = checkWinner(squares);
    if (result) {
      if (result.winner === "X") return -10 + depth;
      if (result.winner === "O") return 10 - depth;
      return 0; // draw
    }

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < squares.length; i++) {
        if (!squares[i]) {
          squares[i] = "O";
          let score = minimax(squares, depth + 1, false);
          squares[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < squares.length; i++) {
        if (!squares[i]) {
          squares[i] = "X";
          let score = minimax(squares, depth + 1, true);
          squares[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  };

  const getBestMove = (squares: Player[]) => {
    let bestScore = -Infinity;
    let move = -1;
    if (squares.filter(x => x === null).length === 8 && !squares[4]) return 4;

    for (let i = 0; i < squares.length; i++) {
      if (!squares[i]) {
        squares[i] = "O";
        let score = minimax(squares, 0, false);
        squares[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  };

  const getEasyMove = (squares: Player[]) => {
    const available = squares.map((sq, i) => sq === null ? i : null).filter(val => val !== null) as number[];
    if (available.length === 0) return -1;
    return available[Math.floor(Math.random() * available.length)];
  };

  // Handle AI turn
  useEffect(() => {
    if (!isXNext && !winnerInfo && mode === "ai") {
      const timeout = setTimeout(() => {
        const newBoard = [...board];
        
        let chanceOfOptimal = 1;
        switch (difficulty) {
           case "easy": chanceOfOptimal = 0.2; break;
           case "medium": chanceOfOptimal = 0.5; break;
           case "hard": chanceOfOptimal = 0.75; break;
           case "expert": chanceOfOptimal = 0.9; break;
           case "impossible": chanceOfOptimal = 1.0; break;
        }

        const playOptimal = Math.random() <= chanceOfOptimal;
        const move = playOptimal ? getBestMove(newBoard) : getEasyMove(newBoard);
        
        if (move !== -1) {
          newBoard[move] = "O";
          setBoard(newBoard);
          setIsXNext(true);
        }
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [isXNext, board, winnerInfo, mode, difficulty]);

  // Check for winner on board change
  useEffect(() => {
    const result = checkWinner(board);
    if (result && !winnerInfo) {
      setWinnerInfo(result);
      
      setScores(s => {
         const newScores = { ...s };
         if (result.winner === "X") newScores.X += 1;
         else if (result.winner === "O") newScores.O += 1;
         else if (result.winner === "draw") newScores.draws += 1;
         return newScores;
      });

      setRecentGames(prev => [{ winner: result.winner, date: new Date() }, ...prev].slice(0, 5));

      if (result.winner !== "draw") {
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      }
    }
  }, [board, winnerInfo]);

  const handleCellClick = (index: number) => {
    if (winnerInfo) {
      resetBoard();
      return;
    }
    if (board[index]) return; 
    if (!isXNext && mode !== "pvp") return; 

    const newBoard = [...board];
    newBoard[index] = isXNext ? "X" : "O";
    setBoard(newBoard);
    setIsXNext(!isXNext);
  };

  const resetBoard = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinnerInfo(null);
  };

  const changeMode = (newMode: GameMode) => {
    if (mode === newMode) return;
    setMode(newMode);
    resetBoard();
    setScores({ X: 0, O: 0, draws: 0 });
    setRecentGames([]);
  };



  const displayPlayerOName = mode === "pvp" ? (playerOName || "Player O") : "AI";
  const displayPlayerXName = playerXName || "Player X";

  return (
    <ToolLayout
      title="Tic-Tac-Toe"
      description="Play the classic Tic-Tac-Toe game. Challenge a friend locally or test your skills against our AI with adjustable difficulty."
      slug="tic-tac-toe"
      howToUse={[
        "Select your preferred game mode: 2 Players or Vs AI.",
        "Adjust the AI difficulty from Easy to Impossible.",
        "Player 'X' always goes first.",
        "Click or tap an empty square to place your mark.",
        "The first player to get 3 of their marks in a row wins."
      ]}
      features={[
        "Clean Modern Design: A distraction-free UI designed for focus and fun.",
        "Adjustable AI Difficulty: Multiple levels from Easy to Impossible (Minimax).",
        "Detailed Stats: Track your win/loss percentages and match history.",
        "Responsive: Works flawlessly on both desktop and mobile devices."
      ]}
      faqs={[
        {
          question: "How does the Impossible AI work?",
          answer: "At the 'Impossible' difficulty, the AI uses the Minimax algorithm. It looks ahead at all possible future moves to ensure it never makes a mistake."
        }
      ]}
    >
      <div className="w-full flex justify-center py-6 min-h-[800px] text-zinc-800 dark:text-zinc-200">
        
        <div className="w-full max-w-[1100px] flex flex-col lg:flex-row gap-6 px-4">
          
          {/* Left Column: Game Area (Large White Card) */}
          <div className="flex-[1.2] w-full bg-white dark:bg-zinc-900 rounded-[24px] shadow-sm border border-zinc-100 dark:border-zinc-800 p-6 md:p-10 flex flex-col relative overflow-hidden">
             
            <div className="w-full flex justify-between items-start mb-12">
               <div>
                  <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-none mb-2">
                    Tic-Tac-Toe
                  </h1>
                  <p className="text-zinc-500 dark:text-zinc-400 font-medium">Outsmart. Outplay. Win.</p>
               </div>
               
               <button onClick={resetBoard} className="flex items-center gap-2 font-semibold py-2 px-4 rounded-xl transition-colors border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-sm">
                 <RefreshCw className="w-4 h-4" />
                 Restart Game
               </button>
            </div>

            {/* Game Board */}
            <div className="w-full max-w-[420px] mx-auto aspect-square relative mb-12">
               
               <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-3 md:gap-4 z-10">
                 {board.map((cell, i) => (
                   <div 
                     key={i} 
                     className={`flex items-center justify-center cursor-pointer rounded-2xl md:rounded-3xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm transition-all ${!cell && !winnerInfo ? 'hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700' : ''}`}
                     onClick={() => handleCellClick(i)}
                   >
                     <AnimatePresence>
                       {cell === "X" && (
                         <motion.div 
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                         >
                           <XIcon className="w-16 h-16 md:w-24 md:h-24 text-blue-600 dark:text-blue-500" strokeWidth={2.5} />
                         </motion.div>
                       )}
                       {cell === "O" && (
                         <motion.div 
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                         >
                           <Circle className="w-14 h-14 md:w-20 md:h-20 text-rose-500 dark:text-rose-400" strokeWidth={3} />
                         </motion.div>
                       )}
                     </AnimatePresence>
                   </div>
                 ))}
               </div>

               {/* Winning Line Overlay */}
               {winnerInfo && winnerInfo.winner !== "draw" && (
                 <div className="absolute inset-0 pointer-events-none z-20">
                   <svg width="100%" height="100%" className="absolute inset-0 drop-shadow-md">
                      <motion.line 
                        x1={`${(winnerInfo.line[0] % 3) * 33.33 + 16.66}%`}
                        y1={`${Math.floor(winnerInfo.line[0] / 3) * 33.33 + 16.66}%`}
                        x2={`${(winnerInfo.line[2] % 3) * 33.33 + 16.66}%`}
                        y2={`${Math.floor(winnerInfo.line[2] / 3) * 33.33 + 16.66}%`}
                        className={`stroke-[16] md:stroke-[20] stroke-current ${winnerInfo.winner === 'X' ? 'text-blue-500/80' : 'text-rose-500/80'} rounded-full`}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.5, ease: "easeInOut", delay: 0.1 }}
                      />
                   </svg>
                 </div>
               )}
            </div>

            {/* Bottom Info Panels */}
            <div className="w-full flex flex-col md:flex-row gap-4 mt-auto">
               
               {/* Current Turn */}
               <div className="flex-1 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-4 flex items-center gap-4 bg-zinc-50/50 dark:bg-zinc-800/30">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${winnerInfo ? 'border-zinc-200 text-zinc-400' : isXNext ? 'border-blue-500 text-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'border-rose-500 text-rose-500 bg-rose-50 dark:bg-rose-900/20'}`}>
                     {winnerInfo ? <Trophy className="w-5 h-5" /> : isXNext ? <XIcon className="w-6 h-6" strokeWidth={3} /> : <Circle className="w-5 h-5" strokeWidth={3} />}
                  </div>
                  <div>
                     <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-0.5">
                        {winnerInfo ? "Game Over" : "Current Turn"}
                     </div>
                     <div className="font-bold text-lg leading-tight truncate max-w-[200px]">
                        {winnerInfo ? (winnerInfo.winner === "draw" ? "It's a Draw" : `${winnerInfo.winner === "X" ? displayPlayerXName : displayPlayerOName} Wins!`) : (isXNext ? displayPlayerXName : displayPlayerOName)}
                     </div>
                     {!winnerInfo ? (
                       <div className="text-xs text-zinc-500 flex items-center gap-1.5 mt-0.5">
                          <span className={`w-2 h-2 rounded-full ${isXNext ? 'bg-blue-500' : 'bg-rose-500'}`}></span>
                          {isXNext ? "Your turn" : mode === 'pvp' ? "Their turn" : "Thinking..."}
                       </div>
                     ) : (
                       <div className="text-xs text-emerald-600 dark:text-emerald-500 flex items-center gap-1.5 mt-0.5 font-medium animate-pulse">
                          Click the board to play again
                       </div>
                     )}
                  </div>
               </div>

               {/* Tip */}
               <div className="flex-1 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-4 flex items-start gap-3 bg-zinc-50/50 dark:bg-zinc-800/30">
                  <Lightbulb className="w-5 h-5 text-zinc-400 shrink-0 mt-0.5" />
                  <div>
                     <div className="font-bold text-sm mb-1">Tip</div>
                     <div className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        Control the center to increase your chances!
                     </div>
                  </div>
               </div>

            </div>
          </div>

          {/* Right Column: Settings & Stats (Multiple Cards) */}
          <div className="flex-1 w-full max-w-[450px] lg:max-w-none lg:w-[400px] flex flex-col gap-4">
             
             {/* Scoreboard Card */}
             <div className="bg-white dark:bg-zinc-900 rounded-[20px] shadow-sm border border-zinc-100 dark:border-zinc-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                   <Trophy className="w-4 h-4 text-zinc-400" />
                   <h2 className="text-xs font-extrabold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">Scoreboard</h2>
                </div>
                <div className="flex gap-2">
                   <div className="flex-1 flex flex-col items-center justify-center p-3 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50">
                      <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1 truncate w-full text-center">{displayPlayerXName}</span>
                      <span className="text-2xl font-black">{scores.X}</span>
                   </div>
                   <div className="flex-1 flex flex-col items-center justify-center p-3 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">Draws</span>
                      <span className="text-2xl font-black">{scores.draws}</span>
                   </div>
                   <div className="flex-1 flex flex-col items-center justify-center p-3 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50 text-center">
                      <span className="text-[10px] font-bold text-rose-500 dark:text-rose-400 uppercase tracking-wider mb-1 truncate w-full text-center">{displayPlayerOName}</span>
                      <span className="text-2xl font-black">{scores.O}</span>
                   </div>
                </div>
             </div>

             {/* Game Mode Card */}
             <div className="bg-white dark:bg-zinc-900 rounded-[20px] shadow-sm border border-zinc-100 dark:border-zinc-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                   <Gamepad2 className="w-4 h-4 text-zinc-400" />
                   <h2 className="text-xs font-extrabold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">Game Mode</h2>
                </div>
                <div className="flex gap-2">
                   <button 
                     onClick={() => changeMode('pvp')} 
                     className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all border ${mode === 'pvp' ? 'border-blue-500 text-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400'}`}
                   >
                     2 Players
                   </button>
                   <button 
                     onClick={() => changeMode('ai')} 
                     className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all border ${mode === 'ai' ? 'border-blue-500 text-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400'}`}
                   >
                     Vs AI
                   </button>
                </div>
             </div>

             {/* AI Difficulty Card */}
             {mode === "ai" && (
                <div className="bg-white dark:bg-zinc-900 rounded-[20px] shadow-sm border border-zinc-100 dark:border-zinc-800 p-5 animate-in fade-in slide-in-from-top-4">
                   <div className="flex items-center gap-2 mb-4">
                      <TrendingUp className="w-4 h-4 text-zinc-400" />
                      <h2 className="text-xs font-extrabold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">AI Difficulty</h2>
                   </div>
                   <div className="flex w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl overflow-hidden p-1">
                      {(["easy", "medium", "hard", "expert", "impossible"] as Difficulty[]).map(level => (
                         <button 
                           key={level}
                           onClick={() => setDifficulty(level)}
                           className={`flex-1 py-2 text-[10px] sm:text-xs font-bold capitalize transition-all rounded-lg ${difficulty === level ? 'bg-white dark:bg-zinc-700 text-blue-600 shadow-sm border border-zinc-200 dark:border-zinc-600' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'}`}
                         >
                           {level}
                         </button>
                      ))}
                   </div>
                </div>
             )}

             {/* Player Names Card */}
             <div className="bg-white dark:bg-zinc-900 rounded-[20px] shadow-sm border border-zinc-100 dark:border-zinc-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                   <Users className="w-4 h-4 text-zinc-400" />
                   <h2 className="text-xs font-extrabold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">Players</h2>
                </div>
                <div className="flex flex-col gap-3">
                   <div className="flex gap-3">
                      <input 
                         type="text" 
                         value={playerXName}
                         onChange={(e) => setPlayerXName(e.target.value)}
                         maxLength={15}
                         className="flex-1 w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 font-bold text-xs"
                         placeholder="Player X"
                      />
                      <input 
                         type="text" 
                         value={playerOName}
                         onChange={(e) => setPlayerOName(e.target.value)}
                         maxLength={15}
                         disabled={mode !== 'pvp'}
                         className="flex-1 w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 font-bold text-xs disabled:opacity-40"
                         placeholder={mode === 'pvp' ? "Player O" : "AI"}
                      />
                   </div>
                </div>
             </div>



             {/* Recent Games Card */}
             <div className="bg-white dark:bg-zinc-900 rounded-[20px] shadow-sm border border-zinc-100 dark:border-zinc-800 p-5">
                <div className="flex items-center justify-between mb-4">
                   <div className="flex items-center gap-2">
                     <History className="w-4 h-4 text-zinc-400" />
                     <h2 className="text-xs font-extrabold uppercase tracking-widest text-zinc-800 dark:text-zinc-200">Recent Games</h2>
                   </div>
                   <button className="text-xs font-bold border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                     View All
                   </button>
                </div>
                
                {recentGames.length === 0 ? (
                   <div className="py-8 flex flex-col items-center justify-center text-center">
                      <div className="w-10 h-10 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center mb-3">
                         <History className="w-5 h-5 text-zinc-300 dark:text-zinc-600" />
                      </div>
                      <div className="font-bold text-sm mb-1">No games played yet</div>
                      <div className="text-xs text-zinc-500">Your recent games will appear here.</div>
                   </div>
                ) : (
                   <div className="flex flex-col gap-2">
                      {recentGames.map((game, i) => (
                         <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800/50">
                            <span className="text-sm font-semibold">
                               {game.winner === 'draw' ? 'Draw' : `Player ${game.winner} Won`}
                            </span>
                            <span className="text-xs text-zinc-500">{game.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                         </div>
                      ))}
                   </div>
                )}
             </div>

          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
