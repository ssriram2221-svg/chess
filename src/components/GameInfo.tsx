import React from 'react';
import { Move } from 'chess.js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Timer, History, Trophy, Swords } from 'lucide-react';
import { Piece } from './Piece';

interface GameInfoProps {
  whiteTimer: number;
  blackTimer: number;
  turn: 'w' | 'b';
  history: Move[];
  captured: { w: string[]; b: string[] };
  gameOver: string | null;
  isAiThinking?: boolean;
}

export function GameInfo({
  whiteTimer,
  blackTimer,
  turn,
  history,
  captured,
  gameOver,
  isAiThinking,
}: GameInfoProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderCaptured = (pieces: string[], color: 'w' | 'b') => {
    return (
      <div className="flex flex-wrap gap-1 min-h-[40px] items-center">
        {pieces.map((type, i) => (
          <div key={i} className="w-6 h-6 opacity-80">
            <Piece type={type} color={color} />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4 w-full lg:w-80">
      {/* Black Player Info */}
      <Card className={turn === 'b' ? "border-primary ring-1 ring-primary" : ""}>
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white font-bold">
              AI
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold text-sm">Stockfish (Minimax)</p>
                {isAiThinking && (
                  <Badge variant="secondary" className="text-[10px] h-4 px-1 animate-pulse">
                    Thinking...
                  </Badge>
                )}
              </div>
              {renderCaptured(captured.b, 'b')}
            </div>
          </div>
          <div className="text-2xl font-mono font-bold">
            {formatTime(blackTimer)}
          </div>
        </CardContent>
      </Card>

      {/* Move History */}
      <Card className="flex-1 min-h-[300px] flex flex-col">
        <CardHeader className="py-3 px-4 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <History className="w-4 h-4" />
            Move History
          </CardTitle>
          <Badge variant="outline" className="font-mono">
            {Math.ceil(history.length / 2)} Rounds
          </Badge>
        </CardHeader>
        <Separator />
        <CardContent className="p-0 flex-1 overflow-hidden">
          <ScrollArea className="h-[300px] p-4">
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {Array.from({ length: Math.ceil(history.length / 2) }).map((_, i) => (
                <React.Fragment key={i}>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground w-4">{i + 1}.</span>
                    <span className="font-medium bg-muted px-2 py-0.5 rounded">
                      {history[i * 2]?.san}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    {history[i * 2 + 1] && (
                      <span className="font-medium bg-muted px-2 py-0.5 rounded">
                        {history[i * 2 + 1].san}
                      </span>
                    )}
                  </div>
                </React.Fragment>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* White Player Info */}
      <Card className={turn === 'w' ? "border-primary ring-1 ring-primary" : ""}>
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white border-2 border-black rounded-full flex items-center justify-center font-bold">
              U
            </div>
            <div>
              <p className="font-semibold text-sm">You</p>
              {renderCaptured(captured.w, 'w')}
            </div>
          </div>
          <div className="text-2xl font-mono font-bold">
            {formatTime(whiteTimer)}
          </div>
        </CardContent>
      </Card>

      {gameOver && (
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="p-4 flex items-center gap-3">
            <Trophy className="w-6 h-6" />
            <div>
              <p className="font-bold">Game Over</p>
              <p className="text-xs opacity-90">{gameOver}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
