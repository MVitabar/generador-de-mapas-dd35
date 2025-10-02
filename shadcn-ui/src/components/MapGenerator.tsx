import * as React from 'react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Shuffle, Download, Save } from 'lucide-react';
import { Map as GameMap, Room, Wall, RoomType, RoomFeatureType } from '@/lib/gameState';
import Dungeon from '@mikewesthad/dungeon';

interface MapGeneratorProps {
  onMapGenerated: (map: GameMap) => void;
}

export const MapGenerator: React.FC<MapGeneratorProps> = ({ onMapGenerated }) => {
  const [mapType, setMapType] = useState('dungeon');
  const [mapSize, setMapSize] = useState([20]);
  const [roomCount, setRoomCount] = useState([12]); // Valor por defecto más alto
  const [complexity, setComplexity] = useState([5]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastGenerated, setLastGenerated] = useState<GameMap | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Función para dibujar el mapa
  const drawMap = useCallback(() => {
    if (!lastGenerated || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Limpiar el canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Ajustar la escala para alta resolución
    const scale = window.devicePixelRatio || 1;
    const width = canvas.width / scale;
    const height = canvas.height / scale;
    
    // Dibujar el fondo
    ctx.fillStyle = lastGenerated.backgroundColor || 'rgba(248, 250, 252, 0.3)';
    ctx.fillRect(0, 0, width, height);
    
    // Dibujar habitaciones
    lastGenerated.rooms.forEach(room => {
      // Color de la habitación según el tipo (colores más tenues)
      switch(room.type) {
        case 'start':
          ctx.fillStyle = 'rgba(99, 102, 241, 0.3)'; // Azul suave
          break;
        case 'boss':
          ctx.fillStyle = 'rgba(239, 68, 68, 0.3)'; // Rojo suave
          break;
        case 'treasure':
          ctx.fillStyle = 'rgba(245, 158, 11, 0.3)'; // Ámbar suave
          break;
        default:
          ctx.fillStyle = 'rgba(203, 213, 225, 0.3)'; // Gris muy suave
      }
      
      // Dibujar habitación
      ctx.fillRect(room.x, room.y, room.width, room.height);
      
      // Borde de la habitación (más sutil)
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(room.x, room.y, room.width, room.height);
      
      // Características especiales
      if (room.features) {
        room.features.forEach(feature => {
          switch(feature.type) {
            case 'fountain':
              ctx.fillStyle = 'rgba(56, 189, 248, 0.5)'; // Azul claro suave
              ctx.fillRect(
                feature.x - feature.width/2, 
                feature.y - feature.height/2, 
                feature.width, 
                feature.height
              );
              break;
            case 'chest':
              ctx.fillStyle = 'rgba(217, 119, 6, 0.5)'; // Ámbar suave
              ctx.fillRect(
                feature.x - feature.width/2, 
                feature.y - feature.height/2, 
                feature.width, 
                feature.height
              );
              break;
            case 'enemy':
              ctx.fillStyle = 'rgba(220, 38, 38, 0.5)'; // Rojo suave
              ctx.beginPath();
              ctx.arc(feature.x, feature.y, feature.width/2, 0, Math.PI * 2);
              ctx.fill();
              break;
          }
        });
      }
    });
    
    // Dibujar paredes y puertas
    if (lastGenerated.walls) {
      lastGenerated.walls.forEach(wall => {
        if (wall.isDoor) {
          // Dibujar puerta (más sutil)
          ctx.fillStyle = 'rgba(146, 64, 14, 0.4)';
          ctx.fillRect(wall.x1, wall.y1, wall.x2 - wall.x1, wall.y2 - wall.y1);
        } else {
          // Dibujar pared (más sutil)
          ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(wall.x1, wall.y1);
          ctx.lineTo(wall.x2, wall.y2);
          ctx.stroke();
        }
      });
    }
    
    // Restaurar la transformación
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }, [lastGenerated]);

  // Ajustar tamaño del canvas al montar y redimensionar
  useEffect(() => {
    const resizeCanvas = () => {
      if (!canvasRef.current) return;
      const canvas = canvasRef.current;
      const container = canvas.parentElement;
      if (!container) return;
      
      // Ajustar tamaño del canvas manteniendo relación de aspecto
      const width = Math.min(container.clientWidth, 800);
      const height = 600; // Altura fija
      
      // Ajustar para pantallas de alta resolución
      const scale = window.devicePixelRatio || 1;
      canvas.width = width * scale;
      canvas.height = height * scale;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      
      // Redibujar si hay un mapa generado
      if (lastGenerated) {
        drawMap();
      }
    };
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [lastGenerated, drawMap]);

  const generateDungeonMap = (): GameMap => {
    const GRID_SIZE = 16; // Reducir el tamaño de la celda para mayor detalle
    const CANVAS_WIDTH = 800;
    const CANVAS_HEIGHT = 600;
    
    // Configuración del generador de mazmorras
    const dungeon = new Dungeon({
      width: Math.floor(CANVAS_WIDTH / GRID_SIZE) - 4, // Ajustar al tamaño del canvas con más margen
      height: Math.floor(CANVAS_HEIGHT / GRID_SIZE) - 4,
      rooms: {
        width: { min: 6, max: 20 }, // Aumentar el rango de tamaños
        height: { min: 6, max: 16 }, // Aumentar el rango de tamaños
        maxArea: 200, // Aumentar el área máxima permitida
        maxRooms: Math.min(roomCount[0], 20) // Aumentar el número máximo de habitaciones
      },
      doorPadding: 2 // Aumentar el espacio para las puertas
    });

    // Obtener las habitaciones generadas
    const dungeonRooms = dungeon.rooms;
    const dungeonWalls = dungeon.walls;
    
    // Convertir a formato de nuestro juego
    const rooms: Room[] = [];
    const walls: Wall[] = [];

    // Procesar habitaciones
    dungeonRooms.forEach((dungeonRoom, index) => {
      const room: Room = {
        id: `room_${index}`,
        x: (dungeonRoom.x + 1) * GRID_SIZE, // +1 para el borde
        y: (dungeonRoom.y + 1) * GRID_SIZE, // +1 para el borde
        width: dungeonRoom.width * GRID_SIZE,
        height: dungeonRoom.height * GRID_SIZE,
        type: 'normal',
        centerX: (dungeonRoom.x + 1 + dungeonRoom.width / 2) * GRID_SIZE,
        centerY: (dungeonRoom.y + 1 + dungeonRoom.height / 2) * GRID_SIZE,
        connections: []
      };

      // Asignar tipos especiales a algunas habitaciones
      if (index === 0) {
        room.type = 'start';
        room.features = [{
          type: 'fountain',
          x: room.centerX,
          y: room.centerY,
          width: 16, // Ajustado al nuevo tamaño de grilla
          height: 16 // Ajustado al nuevo tamaño de grilla
        }];
      } else if (index === dungeonRooms.length - 1) {
        room.type = 'boss';
        room.features = [{
          type: 'enemy',
          x: room.centerX,
          y: room.centerY,
          width: 24, // Reducir tamaño del enemigo
          height: 24
        }];
      } else if (Math.random() < 0.2) {
        room.type = 'treasure';
        room.features = [{
          type: 'chest',
          x: room.centerX,
          y: room.centerY,
          width: 16, // Ajustado al nuevo tamaño de grilla
          height: 16 // Ajustado al nuevo tamaño de grilla
        }];
      }

      rooms.push(room);
    });

    // Procesar paredes y puertas
    const tiles = dungeon.getMappedTiles();
    
    // 0 = vacío, 1 = pared, 2 = puerta
    for (let y = 0; y < tiles.length; y++) {
      for (let x = 0; x < tiles[y].length; x++) {
        const cellX = (x + 1) * GRID_SIZE; // +1 para el borde
        const cellY = (y + 1) * GRID_SIZE; // +1 para el borde
        
        if (tiles[y][x] === 1) { // Pared
          walls.push({
            x1: cellX,
            y1: cellY,
            x2: cellX + GRID_SIZE,
            y2: cellY,
            isDoor: false
          });
          walls.push({
            x1: cellX + GRID_SIZE,
            y1: cellY,
            x2: cellX + GRID_SIZE,
            y2: cellY + GRID_SIZE,
            isDoor: false
          });
          walls.push({
            x1: cellX + GRID_SIZE,
            y1: cellY + GRID_SIZE,
            x2: cellX,
            y2: cellY + GRID_SIZE,
            isDoor: false
          });
          walls.push({
            x1: cellX,
            y1: cellY + GRID_SIZE,
            x2: cellX,
            y2: cellY,
            isDoor: false
          });
        } else if (tiles[y][x] === 2) { // Puerta
          walls.push({
            x1: cellX + GRID_SIZE / 2 - 2,
            y1: cellY + GRID_SIZE / 2 - 0.5,
            x2: cellX + GRID_SIZE / 2 + 2,
            y2: cellY + GRID_SIZE / 2 + 0.5,
            isDoor: true
          });
        }
      }
    }

    // Inicializar la niebla de guerra
    const fogOfWar = Array(Math.ceil(CANVAS_HEIGHT / GRID_SIZE))
      .fill(0)
      .map(() => Array(Math.ceil(CANVAS_WIDTH / GRID_SIZE)).fill(true));

    const newMap: GameMap = {
      id: `map_${Date.now()}`,
      type: 'dungeon' as const,
      rooms,
      walls,
      fogOfWar,
      backgroundColor: '#1e293b',
      gridSize: GRID_SIZE,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      metadata: {
        generated: new Date().toISOString(),
        roomCount: rooms.length,
        featureCount: rooms.reduce((count, room) => count + (room.features?.length || 0), 0),
        complexity: complexity[0]
      }
    };

    setLastGenerated(newMap);
    onMapGenerated(newMap);
    return newMap;
  };

  // Ajustar el tamaño del canvas al contenedor
  useEffect(() => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const container = canvas.parentElement;
    
    if (!container) return;
    
    // Establecer el tamaño del canvas al 100% del contenedor
    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = 600 * window.devicePixelRatio; // Altura fija de 600px
      
      // Aplicar estilos para mantener el tamaño visual
      canvas.style.width = '100%';
      canvas.style.height = '600px';
      
      // Volver a dibujar si hay un mapa generado
      if (lastGenerated) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const scale = window.devicePixelRatio || 1;
          ctx.scale(scale, scale);
          drawMap();
        }
      }
    };
    
    // Configurar el observador de redimensionamiento
    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(container);
    
    // Llamar una vez al inicio
    resizeCanvas();
    
    return () => {
      resizeObserver.disconnect();
    };
  }, [lastGenerated, drawMap]);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      generateDungeonMap();
      setIsGenerating(false);
    }, 100);
  };

  // Asegurarse de que el componente devuelva un JSX.Element
  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Generador de Mapas</CardTitle>
            <CardDescription>
              Crea mapas personalizados para tus aventuras
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={isGenerating}>
              <Save className="w-4 h-4 mr-2" />
              Guardar
            </Button>
            <Button variant="outline" size="sm" disabled={isGenerating}>
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="map-type">Tipo de Mapa</Label>
              <Select value={mapType} onValueChange={setMapType}>
                <SelectTrigger id="map-type">
                  <SelectValue placeholder="Seleccionar tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dungeon">Mazmorra</SelectItem>
                  <SelectItem value="city" disabled>Ciudad (próximamente)</SelectItem>
                  <SelectItem value="wilderness" disabled>Naturaleza (próximamente)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="room-count">Habitaciones: {roomCount}</Label>
              <Slider
                id="room-count"
                min={3}
                max={15}
                step={1}
                value={roomCount}
                onValueChange={setRoomCount}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>3</span>
                <span>15</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="complexity">Complejidad: {complexity}</Label>
              <Slider
                id="complexity"
                min={1}
                max={10}
                step={1}
                value={complexity}
                onValueChange={setComplexity}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Simple</span>
                <span>Complejo</span>
              </div>
            </div>
          </div>

          <div className="border rounded-md overflow-hidden">
            <div className="bg-muted/50 p-4 border-b flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-mono">
                  {lastGenerated?.metadata.roomCount || 0} habitaciones
                </Badge>
                <Badge variant="outline" className="font-mono">
                  {lastGenerated?.metadata.featureCount || 0} objetos
                </Badge>
                <Badge variant="outline" className="font-mono">
                  Nivel {lastGenerated?.metadata.complexity || 1}
                </Badge>
              </div>
              <Button onClick={handleGenerate} disabled={isGenerating}>
                <Shuffle className="w-4 h-4 mr-2" />
                {isGenerating ? 'Generando...' : 'Generar Mapa'}
              </Button>
            </div>
            <div className="relative bg-background">
              <canvas
                ref={canvasRef}
                className="w-full h-[600px] bg-[#1e293b]"
                style={{
                  imageRendering: 'pixelated',
                  display: 'block',
                  backgroundColor: '#1e293b'
                }}
              />
              {isGenerating && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                  <div className="text-center p-4 bg-background border rounded-lg shadow-lg">
                    <p className="font-medium">Generando mapa...</p>
                    <p className="text-sm text-muted-foreground mt-1">Por favor espera un momento</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
