
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import Square from './components/Square';
import ScoreBoard from './components/ScoreBoard';
import GameControls from './components/GameControls';
import { Player, Scores } from './types';
import { WINNING_LINES, INITIAL_SQUARES } from './constants';

const App: React.FC = () => {
  const [squares, setSquares] = useState<Player[]>(INITIAL_SQUARES as Player[]);
  const [xIsNext, setXIsNext] = useState<boolean>(true);
  const [scores, setScores] = useState<Scores>({ X: 0, O: 0, Draws: 0 });
  const [winner, setWinner] = useState<Player>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [isDraw, setIsDraw] = useState<boolean>(false);

  const calculateWinner = useCallback((currentSquares: Player[]) => {
    for (let i = 0; i < WINNING_LINES.length; i++) {
      const [a, b, c] = WINNING_LINES[i];
      if (currentSquares[a] && currentSquares[a] === currentSquares[b] && currentSquares[a] === currentSquares[c]) {
        return { winner: currentSquares[a], line: [a, b, c] };
      }
    }
    return null;
  }, []);

  const handleClick = (i: number) => {
    if (winner || squares[i]) return;

    const nextSquares = [...squares];
    nextSquares[i] = xIsNext ? 'X' : 'O';
    setSquares(nextSquares);
    setXIsNext(!xIsNext);

    const winInfo = calculateWinner(nextSquares);
    if (winInfo) {
      setWinner(winInfo.winner);
      setWinningLine(winInfo.line);
      setScores(prev => ({ ...prev, [winInfo.winner as 'X' | 'O']: prev[winInfo.winner as 'X' | 'O'] + 1 }));
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: winInfo.winner === 'X' ? ['#f43f5e', '#fb7185'] : ['#0ea5e9', '#38bdf8']
      });
    } else if (nextSquares.every(sq => sq !== null)) {
      setIsDraw(true);
      setScores(prev => ({ ...prev, Draws: prev.Draws + 1 }));
    }
  };

  const handleNewGame = () => {
    setSquares(INITIAL_SQUARES as Player[]);
    setWinner(null);
    setWinningLine(null);
    setIsDraw(false);
    setXIsNext(true);
  };

  const handleResetScores = () => {
    setScores({ X: 0, O: 0, Draws: 0 });
    handleNewGame();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-slate-950 text-white select-none">
      {/* Header */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-10 text-center"
      >
        <h1 className="text-4xl font-bold tracking-tighter bg-gradient-to-r from-rose-500 via-purple-500 to-sky-400 bg-clip-text text-transparent">
          NEON TIC-TAC-TOE
        </h1>
        <p className="text-slate-500 text-sm font-medium tracking-widest mt-2 uppercase">Local Multiplayer</p>
      </motion.div>

      <ScoreBoard scores={scores} currentTurn={xIsNext ? 'X' : 'O'} />

      {/* Main Board Container */}
      <div className="relative w-full max-w-[360px] p-4 glass-card rounded-[2.5rem] shadow-2xl">
        <div className="grid grid-cols-3 gap-3">
          {squares.map((square, i) => (
            <Square
              key={i}
              value={square}
              onClick={() => handleClick(i)}
              isWinningSquare={winningLine?.includes(i) || false}
              disabled={!!winner || isDraw}
            />
          ))}
        </div>

        {/* Overlay Messages */}
        <AnimatePresence>
          {(winner || isDraw) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm rounded-[2.5rem] z-10"
            >
              <h2 className={`text-5xl font-black mb-4 ${winner === 'X' ? 'text-rose-500 neon-glow-x' : winner === 'O' ? 'text-sky-400 neon-glow-o' : 'text-slate-300'}`}>
                {winner ? `${winner} WINS!` : "IT'S A DRAW!"}
              </h2>
              <button
                onClick={handleNewGame}
                className="px-8 py-3 bg-white text-slate-950 rounded-full font-bold text-lg hover:scale-105 transition-transform active:scale-95"
              >
                Play Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <GameControls onNewGame={handleNewGame} onResetScores={handleResetScores} />

      {/* Footer Decoration */}
      <div className="mt-12 flex gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></div>
        <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse delay-75"></div>
        <div className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse delay-150"></div>
      </div>
    </div>
  );
};

export default App;
