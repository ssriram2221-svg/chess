import React, { useState, useMemo } from 'react';
import { Chess, Square as ChessSquare, Move } from 'chess.js';
import { Square } from './Square';
import { Piece } from './Piece';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ChessboardProps {
  game: Chess;
  onMove: (move: { from: string; to: string; promotion?: string }) => void;
  isPlayerTurn: boolean;
}

export function Chessboard({ game, onMove, isPlayerTurn }: ChessboardProps) {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [validMoves, setValidMoves] = useState<Move[]>([]);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: string; to: string } | null>(null);

  const board = useMemo(() => game.board(), [game.fen()]);
  const lastMove = useMemo(() => {
    const history = game.history({ verbose: true });
    return history.length > 0 ? history[history.length - 1] : null;
  }, [game.fen()]);

  const handleSquareClick = (square: string) => {
    if (!isPlayerTurn) return;

    const piece = game.get(square as ChessSquare);

    // If a square is already selected
    if (selectedSquare) {
      // If clicking the same square, deselect
      if (selectedSquare === square) {
        setSelectedSquare(null);
        setValidMoves([]);
        return;
      }

      // Check if it's a valid move
      const move = validMoves.find((m) => m.to === square);
      if (move) {
        // Strict validation: double check with a temporary game instance
        try {
          const tempGame = new Chess(game.fen());
          const legalMove = tempGame.move({ from: selectedSquare, to: square, promotion: move.promotion || 'q' });
          
          if (!legalMove) {
            throw new Error("Illegal move detected by strict validator");
          }

          // Check if this move is a promotion
          if (move.promotion) {
            setPendingPromotion({ from: selectedSquare, to: square });
          } else {
            onMove({ from: selectedSquare, to: square });
          }
        } catch (error) {
          console.error("Strict Validation Error:", error);
          // Deselect on invalid move attempt
        }
        
        setSelectedSquare(null);
        setValidMoves([]);
        return;
      }

      // If clicking another piece of the same color, select that instead
      if (piece && piece.color === game.turn()) {
        setSelectedSquare(square);
        const moves = game.moves({ square: square as ChessSquare, verbose: true });
        setValidMoves(moves);
        return;
      }

      // Otherwise deselect
      setSelectedSquare(null);
      setValidMoves([]);
    } else {
      // Select a piece if it's the player's turn and color
      if (piece && piece.color === game.turn()) {
        setSelectedSquare(square);
        const moves = game.moves({ square: square as ChessSquare, verbose: true });
        setValidMoves(moves);
      }
    }
  };

  const renderBoard = () => {
    const squares = [];
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    
    // Chess board is 8x8, rendered from rank 8 down to 1
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const squareName = `${files[j]}${8 - i}`;
        const piece = board[i][j];
        const isDark = (i + j) % 2 === 1;
        const isSelected = selectedSquare === squareName;
        const isValidMove = validMoves.some((m) => m.to === squareName);
        const isLastMove = lastMove && (lastMove.from === squareName || lastMove.to === squareName);

        squares.push(
          <Square
            key={squareName}
            coordinate={squareName}
            isDark={isDark}
            isSelected={isSelected}
            isValidMove={isValidMove}
            isLastMove={!!isLastMove}
            onClick={() => handleSquareClick(squareName)}
          >
            {piece && (
              <Piece 
                type={piece.type} 
                color={piece.color} 
              />
            )}
          </Square>
        );
      }
    }
    return squares;
  };

  const handlePromotion = (piece: string) => {
    if (pendingPromotion) {
      // Strict validation for promotion
      try {
        const tempGame = new Chess(game.fen());
        const legalMove = tempGame.move({ ...pendingPromotion, promotion: piece });
        
        if (legalMove) {
          onMove({ ...pendingPromotion, promotion: piece });
        } else {
          console.error("Illegal promotion attempt");
        }
      } catch (error) {
        console.error("Promotion Validation Error:", error);
      }
      setPendingPromotion(null);
    }
  };

  return (
    <div className="relative w-full max-w-[600px] aspect-square">
      <div className="w-full h-full grid grid-cols-8 border-4 border-[#312e2b] shadow-2xl rounded-sm overflow-hidden">
        {renderBoard()}
      </div>

      <Dialog open={!!pendingPromotion} onOpenChange={() => setPendingPromotion(null)}>
        <DialogContent className="sm:max-w-[300px] bg-[#262421] border-[#312e2b] text-[#ebecd0]">
          <DialogHeader>
            <DialogTitle className="text-center">Promote Pawn</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-4 gap-4 py-4">
            {['q', 'r', 'b', 'n'].map((p) => (
              <button
                key={p}
                onClick={() => handlePromotion(p)}
                className="aspect-square bg-[#312e2b] hover:bg-[#312e2b]/80 rounded-md p-2 transition-colors"
              >
                <Piece type={p} color={game.turn()} />
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
