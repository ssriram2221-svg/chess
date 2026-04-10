import { useState, useEffect, useCallback, useRef } from 'react';
import { Chess, Move } from 'chess.js';
import { Chessboard } from './components/Chessboard';
import { GameInfo } from './components/GameInfo';
import { getBestMove, getCapturedPieces } from './lib/chess-logic';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { RotateCcw, Swords, Settings2, Trophy, Undo2 } from 'lucide-react';

export default function App() {
  const [game, setGame] = useState(new Chess());
  const [whiteTimer, setWhiteTimer] = useState(600); // 10 minutes
  const [blackTimer, setBlackTimer] = useState(600);
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameOverReason, setGameOverReason] = useState<string | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Handle game over
  useEffect(() => {
    if (game.isGameOver()) {
      setIsGameOver(true);
      if (game.isCheckmate()) setGameOverReason(`Checkmate! ${game.turn() === 'w' ? 'Black' : 'White'} wins.`);
      else if (game.isDraw()) setGameOverReason('Draw!');
      else if (game.isStalemate()) setGameOverReason('Stalemate!');
      else if (game.isThreefoldRepetition()) setGameOverReason('Threefold Repetition!');
      else setGameOverReason('Game Over');
    }
  }, [game.fen()]);

  // Timer logic
  useEffect(() => {
    if (isGameOver) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      if (game.turn() === 'w') {
        setWhiteTimer((prev) => {
          if (prev <= 0) {
            setIsGameOver(true);
            setGameOverReason('Time out! Black wins.');
            return 0;
          }
          return prev - 1;
        });
      } else {
        setBlackTimer((prev) => {
          if (prev <= 0) {
            setIsGameOver(true);
            setGameOverReason('Time out! White wins.');
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [game.turn(), isGameOver]);

  // AI Move logic
  useEffect(() => {
    if (game.turn() === 'b' && !isGameOver && !isAiThinking) {
      setIsAiThinking(true);
      
      const timeout = setTimeout(() => {
        try {
          const bestMove = getBestMove(game, 3);
          if (bestMove) {
            const gameCopy = new Chess(game.fen());
            gameCopy.move(bestMove);
            setGame(gameCopy);
          }
        } catch (error) {
          console.error("AI Move Error:", error);
        } finally {
          setIsAiThinking(false);
        }
      }, 600);

      return () => clearTimeout(timeout);
    }
  }, [game.fen(), isGameOver]);

  const onMove = useCallback((move: { from: string; to: string; promotion?: string }) => {
    if (isGameOver || isAiThinking) return;

    try {
      const gameCopy = new Chess(game.fen());
      const result = gameCopy.move(move);
      
      if (result) {
        // Ensure the move actually changed the FEN to prevent state loops
        if (gameCopy.fen() !== game.fen()) {
          setGame(gameCopy);
        }
      } else {
        console.warn("Move rejected by engine:", move);
      }
    } catch (e) {
      console.error("Critical move validation error:", e);
    }
  }, [game, isGameOver, isAiThinking]);

  const resetGame = () => {
    setGame(new Chess());
    setWhiteTimer(600);
    setBlackTimer(600);
    setIsGameOver(false);
    setGameOverReason(null);
    setIsAiThinking(false);
  };

  const undoMove = () => {
    if (isAiThinking) return;

    const gameCopy = new Chess(game.fen());
    
    // If it's white's turn, we need to undo twice (AI's move and player's move)
    // If it's black's turn (AI is thinking or about to), we undo once
    if (gameCopy.turn() === 'w') {
      gameCopy.undo();
      gameCopy.undo();
    } else {
      gameCopy.undo();
    }

    setGame(gameCopy);
    setIsGameOver(false);
    setGameOverReason(null);
  };

  const captured = getCapturedPieces(game.history({ verbose: true }));

  return (
    <div className="min-h-screen bg-[#262421] text-[#ebecd0] flex flex-col items-center p-4 md:p-8 font-sans">
      {/* Header */}
      <header className="w-full max-w-6xl flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary rounded-lg">
            <Swords className="w-6 h-6 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Grandmaster Chess</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={undoMove} 
            disabled={game.history().length === 0 || isAiThinking}
            className="bg-transparent border-[#312e2b] hover:bg-[#312e2b]"
          >
            <Undo2 className="w-4 h-4 mr-2" />
            Undo
          </Button>
          <Button variant="outline" size="sm" onClick={resetGame} className="bg-transparent border-[#312e2b] hover:bg-[#312e2b]">
            <RotateCcw className="w-4 h-4 mr-2" />
            New Game
          </Button>
          <Button variant="outline" size="icon" className="bg-transparent border-[#312e2b] hover:bg-[#312e2b]">
            <Settings2 className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="w-full max-w-6xl flex flex-col lg:flex-row gap-8 items-start justify-center">
        <div className="flex-1 flex justify-center w-full">
          <Chessboard 
            game={game} 
            onMove={onMove} 
            isPlayerTurn={game.turn() === 'w' && !isGameOver} 
          />
        </div>

        <GameInfo 
          whiteTimer={whiteTimer}
          blackTimer={blackTimer}
          turn={game.turn()}
          history={game.history({ verbose: true })}
          captured={captured}
          gameOver={gameOverReason}
          isAiThinking={isAiThinking}
        />
      </main>

      {/* Game Over Dialog */}
      <Dialog open={isGameOver} onOpenChange={(open) => !open && setIsGameOver(false)}>
        <DialogContent className="sm:max-w-[425px] bg-[#262421] border-[#312e2b] text-[#ebecd0]">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-500" />
              Game Over
            </DialogTitle>
            <DialogDescription className="text-[#ebecd0]/70 text-lg py-4">
              {gameOverReason}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={resetGame} className="w-full">
              Play Again
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="mt-auto pt-8 text-[#ebecd0]/40 text-xs flex items-center gap-4">
        <p>© 2026 Grandmaster Chess Engine</p>
        <div className="w-1 h-1 bg-[#ebecd0]/20 rounded-full" />
        <p>Minimax Depth 3</p>
        <div className="w-1 h-1 bg-[#ebecd0]/20 rounded-full" />
        <p>v1.0.0</p>
      </footer>
    </div>
  );
}
