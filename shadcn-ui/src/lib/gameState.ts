// Game state management utilities for D&D Map Generator

export interface Token {
  id: string;
  name: string;
  type: 'player' | 'npc' | 'enemy' | 'object';
  x: number;
  y: number;
  size: number;
  color: string;
  hp?: number;
  maxHp?: number;
  ac?: number;
  speed?: number;
  initiative?: number;
  conditions?: string[];
  notes?: string;
}

export interface GameState {
  currentMap: Map | null;
  tokens: Token[];
  initiatives: Initiative[];
  chatMessages: ChatMessage[];
  fogOfWar: boolean[][];
  settings: GameSettings;
}
  
export interface Map {
  id: string;
  type: 'dungeon' | 'city' | 'wilderness';
  rooms: Room[];
  fogOfWar: boolean[][]; // true = celda oculta, false = celda visible
  walls: Wall[];
  backgroundColor: string;
  gridSize: number;
  width: number;
  height: number;
  metadata: {
    generated: string;
    roomCount?: number;
    featureCount?: number;
    complexity: number;
  };
}

export type RoomType = 'normal' | 'start' | 'treasure' | 'boss' | 'empty' | 'building' | 'forest' | 'rock';

export type RoomFeatureType = 'chest' | 'fountain' | 'trap' | 'enemy' | 'altar' | 'bookshelf' | 'alchemy' | 'prison';

export interface RoomFeature {
  type: RoomFeatureType;
  x: number;
  y: number;
  width?: number;
  height?: number;
}

export interface Wall {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  isDoor?: boolean;
  isSecret?: boolean;
}

export interface Room {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: RoomType;
  centerX?: number;
  centerY?: number;
  connections?: string[];
  features?: RoomFeature[];
  color?: string;
  hp?: number;
  maxHp?: number;
  ac?: number;
  speed?: number;
  initiative?: number;
  conditions?: string[];
  notes?: string;
}

export interface Initiative {
  id: string;
  name: string;
  initiative: number;
  hp: number;
  maxHp: number;
  ac: number;
  type: 'player' | 'npc' | 'enemy';
  conditions: string[];
  notes: string;
}

export interface ChatMessage {
    id: number;
    type: 'chat' | 'dice' | 'system' | 'whisper';
    user: string;
    content: string;
    timestamp: string;
    target?: string;
    channel?: 'ic' | 'ooc' | 'dm';
  }
  
  export interface GameSettings {
  gridSize: number;
  showGrid: boolean;
  showFogOfWar: boolean;
  soundEnabled: boolean;
  autoSave: boolean;
  theme: 'dark' | 'light';
}
  
  // Default game state
  export const defaultGameState: GameState = {
    currentMap: null,
    tokens: [],
    initiatives: [],
    chatMessages: [],
    fogOfWar: [],
    settings: {
      gridSize: 40,
      showGrid: true,
      showFogOfWar: true,
      soundEnabled: true,
      autoSave: true,
      theme: 'dark'
    }
  };
  
  // Local storage keys
  export const STORAGE_KEYS = {
    GAME_STATE: 'dnd-game-state',
    SAVED_MAPS: 'dnd-saved-maps',
    ROLL_HISTORY: 'dnd-roll-history',
    USER_SETTINGS: 'dnd-user-settings'
  };
  
  // Utility functions
  export const saveGameState = (gameState: GameState): void => {
    try {
      localStorage.setItem(STORAGE_KEYS.GAME_STATE, JSON.stringify(gameState));
    } catch (error) {
      console.error('Failed to save game state:', error);
    }
  };
  
  export const loadGameState = (): GameState => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.GAME_STATE);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...defaultGameState, ...parsed };
      }
    } catch (error) {
      console.error('Failed to load game state:', error);
    }
    return defaultGameState;
  };
  
  export const generateId = (prefix: string = 'id'): string => {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };
  
  export const snapToGrid = (value: number, gridSize: number): number => {
    return Math.round(value / gridSize) * gridSize;
  };
  
  export const calculateDistance = (
    x1: number, y1: number, 
    x2: number, y2: number, 
    gridSize: number = 40
  ): number => {
    const dx = Math.abs(x2 - x1) / gridSize;
    const dy = Math.abs(y2 - y1) / gridSize;
    return Math.sqrt(dx * dx + dy * dy) * 5; // 5 feet per grid square
  };
  
  export const isPointInRect = (
    px: number, py: number,
    rx: number, ry: number,
    rw: number, rh: number
  ): boolean => {
    return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
  };
  
  export const getTokensInArea = (
    tokens: Token[],
    x: number, y: number,
    width: number, height: number
  ): Token[] => {
    return tokens.filter(token => 
      isPointInRect(token.x, token.y, x, y, width, height)
    );
  };
  
  // Dice rolling utilities
  export interface DiceRoll {
    expression: string;
    rolls: number[];
    modifier: number;
    total: number;
    critical: boolean;
  }
  
  export const rollDice = (sides: number): number => {
    return Math.floor(Math.random() * sides) + 1;
  };
  
  export const parseDiceExpression = (expression: string): {
    count: number;
    sides: number;
    modifier: number;
  } | null => {
    const match = expression.match(/^(\d+)d(\d+)(?:([+-])(\d+))?$/i);
    if (!match) return null;
    
    const count = parseInt(match[1]);
    const sides = parseInt(match[2]);
    const modifierSign = match[3] || '+';
    const modifierValue = parseInt(match[4] || '0');
    const modifier = modifierSign === '-' ? -modifierValue : modifierValue;
    
    return { count, sides, modifier };
  };
  
  export const executeDiceRoll = (expression: string): DiceRoll | null => {
    const parsed = parseDiceExpression(expression);
    if (!parsed) return null;
    
    const rolls = Array(parsed.count).fill(0).map(() => rollDice(parsed.sides));
    const rollSum = rolls.reduce((sum, roll) => sum + roll, 0);
    const total = rollSum + parsed.modifier;
    
    // Check for critical (natural 20 on d20, or max roll on any die)
    const critical = (parsed.sides === 20 && rolls.includes(20)) || 
                    rolls.every(roll => roll === parsed.sides);
    
    return {
      expression: `${parsed.count}d${parsed.sides}${parsed.modifier !== 0 ? (parsed.modifier > 0 ? `+${parsed.modifier}` : `${parsed.modifier}`) : ''}`,
      rolls,
      modifier: parsed.modifier,
      total,
      critical
    };
  };

  // Interface para representar una arista en el grafo de conexiones
  interface Connection {
    from: number;
    to: number;
    distance: number;
  }

  // Configuración de características por tipo de habitación
  const roomFeatures: Record<RoomType, {type: RoomFeatureType; weight: number}[]> = {
    'start': [
      { type: 'fountain', weight: 50 },
      { type: 'bookshelf', weight: 30 },
      { type: 'altar', weight: 20 }
    ],
    'treasure': [
      { type: 'chest', weight: 70 },
      { type: 'trap', weight: 30 }
    ],
    'boss': [
      { type: 'enemy', weight: 80 },
      { type: 'trap', weight: 20 }
    ],
    'normal': [
      { type: 'chest', weight: 30 },
      { type: 'fountain', weight: 20 },
      { type: 'trap', weight: 15 },
      { type: 'enemy', weight: 20 },
      { type: 'bookshelf', weight: 10 },
      { type: 'alchemy', weight: 5 }
    ],
    'empty': [],
    'building': [],
    'forest': [],
    'rock': []
  };

  // Función para generar características de habitación
  const generateRoomFeatures = (room: Room, type: RoomType): RoomFeature[] => {
    const features: RoomFeature[] = [];
    const possibleFeatures = roomFeatures[type] || [];
    
    // Determinar cuántas características agregar (0-2 para habitaciones normales, más para especiales)
    let featureCount = 0;
    if (type === 'boss') featureCount = Math.floor(Math.random() * 2) + 1; // 1-2 características
    else if (type === 'treasure') featureCount = Math.floor(Math.random() * 2) + 1; // 1-2 características
    else if (type === 'start') featureCount = Math.floor(Math.random() * 3); // 0-2 características
    else featureCount = Math.random() > 0.7 ? 1 : 0; // 30% de probabilidad de 1 característica

    for (let i = 0; i < featureCount; i++) {
      const totalWeight = possibleFeatures.reduce((sum, f) => sum + f.weight, 0);
      let random = Math.random() * totalWeight;
      
      for (const feature of possibleFeatures) {
        random -= feature.weight;
        if (random <= 0) {
          // Posición aleatoria dentro de la habitación (con margen)
          const margin = 20;
          const x = room.x + margin + Math.random() * (room.width - 2 * margin);
          const y = room.y + margin + Math.random() * (room.height - 2 * margin);
          
          features.push({
            type: feature.type,
            x,
            y,
            width: 32,
            height: 32
          });
          break;
        }
      }
    }
    
    return features;
  };

  // Función para encontrar el camino más corto entre dos habitaciones
  const findPath = (start: Room, end: Room, grid: boolean[][], pathGridSize: number = 40): {x: number, y: number}[] => {
    // Implementación básica de camino en L
    const path = [];
    const startX = Math.floor(start.centerX! / pathGridSize);
    const startY = Math.floor(start.centerY! / pathGridSize);
    const endX = Math.floor(end.centerX! / pathGridSize);
    const endY = Math.floor(end.centerY! / pathGridSize);

    // Camino horizontal primero, luego vertical
    let x = startX;
    const dirX = startX < endX ? 1 : -1;
    while (x !== endX) {
      path.push({x, y: startY});
      x += dirX;
    }
    
    let y = startY;
    const dirY = startY < endY ? 1 : -1;
    while (y !== endY) {
      path.push({x, y});
      y += dirY;
    }
    path.push({x, y});

    return path;
  };

// Fog of War utilities

export function generateMap(type: 'dungeon' | 'city' | 'wilderness', width: number, height: number, complexity: number = 0.5): Map {
  const id = `map_${Date.now()}`;
  const gridSize = 16; // Tamaño de celda en píxeles
  
  // Inicializar la niebla de guerra
  const fogOfWar = initializeFogOfWar(width, height, gridSize, true);
  
  // Crear una habitación simple por defecto
  const room: Room = {
    id: generateId('room'),
    x: Math.floor(width * 0.25),
    y: Math.floor(height * 0.25),
    width: Math.max(5, Math.floor(width * 0.5)),
    height: Math.max(5, Math.floor(height * 0.5)),
    type: 'normal',
    connections: []
  };
  
  // Calcular el centro de la habitación
  room.centerX = room.x + Math.floor(room.width / 2);
  room.centerY = room.y + Math.floor(room.height / 2);
  
  // Crear el objeto del mapa
  const map: Map = {
    id,
    type,
    rooms: [room],
    walls: [],
    fogOfWar,
    backgroundColor: type === 'dungeon' ? '#1e293b' : 
                    type === 'city' ? '#0f172a' : '#166534',
    gridSize,
    width,
    height,
    metadata: {
      generated: new Date().toISOString(),
      roomCount: 1,
      featureCount: 0,
      complexity: complexity
    }
  };
  
  return map;
}

// Fog of War utilities
export const initializeFogOfWar = (
  width: number,
  height: number,
  gridSize: number = 16, // Valor por defecto para compatibilidad
  initiallyHidden: boolean = true
): boolean[][] => {
  const rows = Math.ceil(height / gridSize);
  const cols = Math.ceil(width / gridSize);
  
  return Array(rows).fill(null).map(() => Array(cols).fill(initiallyHidden));
};
  
  export const revealFogOfWarArea = (
    fogOfWar: boolean[][],
    centerX: number,
    centerY: number,
    radius: number,
    gridSize: number
  ): boolean[][] => {
    const newFog = fogOfWar.map(row => [...row]);
    const gridCenterX = Math.floor(centerX / gridSize);
    const gridCenterY = Math.floor(centerY / gridSize);
    const gridRadius = Math.ceil(radius / gridSize);
    
    for (let y = Math.max(0, gridCenterY - gridRadius); y < Math.min(newFog.length, gridCenterY + gridRadius + 1); y++) {
      for (let x = Math.max(0, gridCenterX - gridRadius); x < Math.min(newFog[y].length, gridCenterX + gridRadius + 1); x++) {
        const distance = Math.sqrt((x - gridCenterX) ** 2 + (y - gridCenterY) ** 2);
        if (distance <= gridRadius) {
          newFog[y][x] = false; // Reveal this cell
        }
      }
    }
    
    return newFog;
  };
  
  // Combat utilities
  export const rollInitiative = (modifier: number = 0): number => {
    return rollDice(20) + modifier;
  };
  
  export const calculateDamage = (expression: string): number => {
    const roll = executeDiceRoll(expression);
    return roll ? roll.total : 0;
  };
  
  export const applyCondition = (token: Token, condition: string): Token => {
    const conditions = token.conditions || [];
    if (!conditions.includes(condition)) {
      return { ...token, conditions: [...conditions, condition] };
    }
    return token;
  };
  
  export const removeCondition = (token: Token, condition: string): Token => {
    const conditions = token.conditions || [];
    return { ...token, conditions: conditions.filter(c => c !== condition) };
  };