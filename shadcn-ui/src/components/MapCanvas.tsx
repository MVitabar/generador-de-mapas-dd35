import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ZoomIn, ZoomOut, RotateCcw, Eye, Grid3X3 } from 'lucide-react';
import { GameState, Token, Room, Wall, initializeFogOfWar } from '@/lib/gameState';

interface MapCanvasProps {
  gameState: GameState;
  updateGameState: (updates: Partial<GameState>) => void;
  userRole: 'dm' | 'player';
}

export const MapCanvas: React.FC<MapCanvasProps> = ({ gameState, updateGameState, userRole }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(true);
  const [showFogOfWar, setShowFogOfWar] = useState(true);
  const [selectedToken, setSelectedToken] = useState<string | null>(null);
  const [draggedToken, setDraggedToken] = useState<Token | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const GRID_SIZE = 16; // Ajustado para coincidir con MapGenerator
  const CANVAS_WIDTH = 1200; // Aumentado de 800 a 1200
  const CANVAS_HEIGHT = 800; // Aumentado de 600 a 800

  // Initialize fog of war if not exists or if dimensions don't match
  useEffect(() => {
    const gridCols = Math.ceil(CANVAS_WIDTH / GRID_SIZE);
    const gridRows = Math.ceil(CANVAS_HEIGHT / GRID_SIZE);
    
    if (!gameState.fogOfWar || 
        gameState.fogOfWar.length === 0 || 
        gameState.fogOfWar[0].length !== gridCols || 
        gameState.fogOfWar.length !== gridRows) {
      
      // Usar la función initializeFogOfWar del módulo gameState
      const fogGrid = initializeFogOfWar(CANVAS_WIDTH, CANVAS_HEIGHT, GRID_SIZE, userRole === 'player');
      updateGameState({ fogOfWar: fogGrid });
    }
  }, [gameState.fogOfWar, updateGameState, userRole]);

  const drawGrid = useCallback((ctx: CanvasRenderingContext2D) => {
    if (!showGrid) return;

    // Líneas de la grilla más finas para el tamaño de celda más pequeño
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.2)';
    ctx.lineWidth = 0.5;

    // Dibujar líneas verticales
    for (let x = 0; x <= CANVAS_WIDTH; x += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }

    // Dibujar líneas horizontales
    for (let y = 0; y <= CANVAS_HEIGHT; y += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    // Añadir líneas de cuadrícula más gruesas cada 4 celdas para mejor orientación
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
    ctx.lineWidth = 1;
    
    for (let x = 0; x <= CANVAS_WIDTH; x += GRID_SIZE * 4) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    
    for (let y = 0; y <= CANVAS_HEIGHT; y += GRID_SIZE * 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }
  }, [showGrid]);

  const drawMap = useCallback((ctx: CanvasRenderingContext2D) => {
    if (gameState.currentMap) {
      ctx.fillStyle = gameState.currentMap.backgroundColor || '#1e293b';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      if (gameState.currentMap.rooms) {
        ctx.fillStyle = '#374151';
        gameState.currentMap.rooms.forEach((room: Room) => {
          ctx.fillRect(room.x, room.y, room.width, room.height);
        });
      }

      if (gameState.currentMap.walls) {
        ctx.strokeStyle = '#6b7280';
        ctx.lineWidth = 3;
        gameState.currentMap.walls.forEach((wall: Wall) => {
          ctx.beginPath();
          ctx.moveTo(wall.x1, wall.y1);
          ctx.lineTo(wall.x2, wall.y2);
          ctx.stroke();
        });
      }
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
  }, [gameState.currentMap]);

  const drawFogOfWar = useCallback((ctx: CanvasRenderingContext2D) => {
    if (!showFogOfWar || !gameState.fogOfWar || userRole === 'dm') return;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    
    for (let row = 0; row < gameState.fogOfWar.length; row++) {
      for (let col = 0; col < gameState.fogOfWar[row].length; col++) {
        if (gameState.fogOfWar[row][col]) {
          ctx.fillRect(
            col * GRID_SIZE,
            row * GRID_SIZE,
            GRID_SIZE,
            GRID_SIZE
          );
        }
      }
    }
  }, [showFogOfWar, gameState.fogOfWar, userRole]);

  const drawTokens = useCallback((ctx: CanvasRenderingContext2D) => {
    // Tamaño base del token (1 celda de la cuadrícula)
    const baseTokenSize = GRID_SIZE * 0.5; // 0.5 celdas (8px con GRID_SIZE=16)
    
    gameState.tokens.forEach((token: Token) => {
      // Si el token tiene un tamaño personalizado, usarlo directamente (en píxeles)
      // Si no, usar el tamaño base
      const tokenSize = token.size !== undefined ? token.size : baseTokenSize;
      
      // Draw token circle
      ctx.beginPath();
      ctx.arc(token.x, token.y, tokenSize, 0, 2 * Math.PI);
      ctx.fillStyle = token.color || '#8b5cf6';
      ctx.fill();
      
      // Draw selection ring
      if (selectedToken === token.id) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Draw token label (solo si el zoom es suficiente)
      if (zoom > 0.5) {
        ctx.fillStyle = 'white';
        ctx.font = `${Math.max(10, 12 * (1/zoom))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(token.name || 'Token', token.x, token.y);

        // Draw HP if available
        if (token.hp !== undefined) {
          ctx.fillStyle = token.hp > 0 ? '#10b981' : '#ef4444';
          ctx.font = `${Math.max(8, 10 * (1/zoom))}px sans-serif`;
          ctx.fillText(`HP: ${token.hp}`, token.x, token.y + (tokenSize * 1.2));
        }
      }
    });
  }, [gameState.tokens, selectedToken, zoom]);

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Apply transformations
    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    // Draw layers
    drawMap(ctx);
    drawGrid(ctx);
    drawTokens(ctx);
    drawFogOfWar(ctx);

    ctx.restore();
  }, [zoom, pan, drawMap, drawGrid, drawTokens, drawFogOfWar]);

  useEffect(() => {
    redrawCanvas();
  }, [redrawCanvas]);

  const handleMouseDown = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left - pan.x) / zoom;
    const y = (e.clientY - rect.top - pan.y) / zoom;

    // Check if clicking on a token
    const clickedToken = gameState.tokens.find((token: Token) => {
      const tokenSize = token.size !== undefined ? token.size : GRID_SIZE * 0.5;
      const distance = Math.sqrt((token.x - x) ** 2 + (token.y - y) ** 2);
      return distance <= tokenSize;
    });

    if (clickedToken) {
      setSelectedToken(clickedToken.id);
      setDraggedToken(clickedToken);
      setDragOffset({
        x: x - clickedToken.x,
        y: y - clickedToken.y
      });
      e.stopPropagation();
    } else {
      setSelectedToken(null);
      setDraggedToken(null);
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (isDragging && !draggedToken) {
      // Only handle view panning here, token dragging is handled by document-level listener
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDraggedToken(null);
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    
    // Ajustar el zoom basado en la dirección del scroll
    const zoomDelta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.min(Math.max(0.1, zoom * zoomDelta), 3);
    
    // Si el zoom no cambia, no hacer nada
    if (newZoom === zoom) return;
    
    // Calcular el punto del mouse relativo al canvas
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // Calcular el desplazamiento para mantener el punto bajo el mouse en la misma posición
    const scale = newZoom / zoom;
    setPan({
      x: mouseX - (mouseX - pan.x) * scale,
      y: mouseY - (mouseY - pan.y) * scale
    });
    
    setZoom(newZoom);
  }, [zoom, pan, canvasRef]);

  // Asegura que el arrastre se detenga si el mouse sale del canvas
  const handleMouseLeave = useCallback(() => {
    if (isDragging) {
      setIsDragging(false);
      setDraggedToken(null);
    }
  }, [isDragging]);

  // Add document-level event listeners for mouse up and mouse move
  useEffect(() => {
    const handleDocumentMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current || !draggedToken) return;
      
      const rect = canvasRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left - pan.x) / zoom;
      const y = (e.clientY - rect.top - pan.y) / zoom;

      const updatedTokens = gameState.tokens.map(token => {
        if (token.id === draggedToken.id) {
          return {
            ...token,
            x: Math.max(0, Math.min(x - dragOffset.x, CANVAS_WIDTH - (token.size || 15))),
            y: Math.max(0, Math.min(y - dragOffset.y, CANVAS_HEIGHT - (token.size || 15)))
          };
        }
        return token;
      });
      
      updateGameState({ tokens: updatedTokens });
    };

    const handleDocumentMouseUp = () => {
      handleMouseUp();
    };

    if (draggedToken) {
      document.addEventListener('mousemove', handleDocumentMouseMove);
      document.addEventListener('mouseup', handleDocumentMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleDocumentMouseMove);
      document.removeEventListener('mouseup', handleDocumentMouseUp);
    };
  }, [draggedToken, dragOffset, zoom, pan, gameState.tokens, updateGameState, handleMouseUp]);

  const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.2, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev / 1.2, 0.3));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.ctrlKey) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = Math.floor((e.clientX - rect.left - pan.x) / (GRID_SIZE * zoom));
      const y = Math.floor((e.clientY - rect.top - pan.y) / (GRID_SIZE * zoom));
      
      if (x >= 0 && y >= 0 && gameState.fogOfWar && gameState.fogOfWar[y] && gameState.fogOfWar[y][x] !== undefined) {
        const newFog = [...gameState.fogOfWar];
        newFog[y][x] = !newFog[y][x];
        updateGameState({ fogOfWar: newFog });
      }
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="p-2 bg-slate-800/50 border-b border-purple-500/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleZoomOut}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-sm font-mono w-12 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <Button size="sm" variant="outline" onClick={handleZoomIn}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={handleResetView}>
              <RotateCcw className="h-4 w-4" />
            </Button>

            <div className="flex items-center gap-2">
              <Switch
                id="grid"
                checked={showGrid}
                onCheckedChange={setShowGrid}
              />
              <Label htmlFor="grid" className="text-sm">
                <Grid3X3 className="h-4 w-4 inline mr-1" />
                Cuadrícula
              </Label>
            </div>

            {userRole === 'dm' && (
              <div className="flex items-center gap-2">
                <Switch
                  id="fog"
                  checked={showFogOfWar}
                  onCheckedChange={setShowFogOfWar}
                />
                <Label htmlFor="fog" className="text-sm">
                  <Eye className="h-4 w-4 inline mr-1" />
                  Niebla de Guerra
                </Label>
              </div>
            )}
          </div>

          {userRole === 'dm' && (
            <div className="text-sm text-slate-400">
              Ctrl + Click para alternar niebla de guerra
            </div>
          )}
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 flex flex-col h-full">
        <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
          <Card className="bg-slate-900/50 border-purple-500/20 w-full h-full">
            <div className="relative w-full h-full overflow-auto">
              <div className="relative" style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT, margin: 'auto' }}>
                <canvas
                  ref={canvasRef}
                  width={CANVAS_WIDTH}
                  height={CANVAS_HEIGHT}
                  className="bg-gray-900 border border-gray-700 absolute top-0 left-0"
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onWheel={handleWheel}
                />
              </div>
            </div>
            <CardContent className="p-2" style={{ imageRendering: 'pixelated' }} />
          </Card>
        </div>
        <div className="p-4 bg-slate-800/50 border-t border-purple-500/20">
          <div className="text-sm">
            <strong>Token Seleccionado:</strong> {gameState.tokens.find((t: Token) => t.id === selectedToken)?.name || 'Sin nombre'}
          </div>
        </div>
      </div>
    </div>
  );
};