import { Room, RoomFeature, RoomType, Wall, Map } from './gameState';
import { generateCaveMap } from './caveGenerator';

// Tipos de características de habitación
type RoomFeatureType = 'chest' | 'fountain' | 'trap' | 'enemy' | 'altar' | 'bookshelf' | 'alchemy' | 'prison';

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

// Interface para representar una arista en el grafo de conexiones
interface Connection {
  from: number;
  to: number;
  distance: number;
  room1: Room;
  room2: Room;
}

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
        } as RoomFeature);
        break;
      }
    }
  }
  
  return features;
};

// Función para encontrar el camino más corto entre dos habitaciones
const findPath = (start: Room, end: Room, grid: boolean[][], gridSize: number): {x: number, y: number}[] => {
  // Implementación básica de camino en L
  const path = [];
  const startX = Math.floor(start.centerX! / gridSize);
  const startY = Math.floor(start.centerY! / gridSize);
  const endX = Math.floor(end.centerX! / gridSize);
  const endY = Math.floor(end.centerY! / gridSize);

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

// Función para verificar si una habitación puede colocarse
const canPlaceRoom = (x: number, y: number, w: number, h: number, grid: boolean[][]): boolean => {
  // Añadir un margen de 1 celda alrededor
  for (let dy = -1; dy < h + 1; dy++) {
    for (let dx = -1; dx < w + 1; dx++) {
      const checkX = x + dx;
      const checkY = y + dy;
      
      if (checkX < 0 || checkY < 0 || 
          checkX + w >= grid[0].length || 
          checkY + h >= grid.length) {
        return false;
      }
      
      if (grid[checkY]?.[checkX]) {
        return false;
      }
    }
  }
  return true;
};

// Función para marcar una habitación como ocupada
const placeRoom = (x: number, y: number, w: number, h: number, grid: boolean[][]) => {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      if (grid[y + dy]?.[x + dx] !== undefined) {
        grid[y + dy][x + dx] = true;
      }
    }
  }
};

// Función para generar un mapa de mazmorra
export const generateDungeonMap = (
  roomCount: number = 12,  // Aumentado de 8 a 12 para aprovechar mejor el espacio
  complexity: number = 5,
  width: number = 1200,     // Aumentado de 800 a 1200
  height: number = 900,     // Aumentado de 600 a 900
  gridSize: number = 40
): Map => {
  const rooms: Room[] = [];
  const walls: Wall[] = [];
  const grid: boolean[][] = Array(Math.ceil(height / gridSize))
    .fill(false)
    .map(() => Array(Math.ceil(width / gridSize)).fill(false));

  // Configuración de tipos de habitación
  const roomTypes = [
    { type: 'start' as RoomType, weight: 5, minSize: 3, maxSize: 5 },
    { type: 'treasure' as RoomType, weight: 15, minSize: 2, maxSize: 4 },
    { type: 'boss' as RoomType, weight: 10, minSize: 5, maxSize: 8 },
    { type: 'normal' as RoomType, weight: 70, minSize: 3, maxSize: 6 }
  ];

  // Función para obtener un tipo de habitación aleatorio basado en pesos
  const getRandomRoomType = (): RoomType => {
    const totalWeight = roomTypes.reduce((sum, type) => sum + type.weight, 0);
    const random = Math.random() * totalWeight;
    let weightSum = 0;

    for (const roomType of roomTypes) {
      weightSum += roomType.weight;
      if (random <= weightSum) {
        return roomType.type;
      }
    }
    return 'normal';
  };

  // Generar habitaciones
  for (let i = 0; i < roomCount; i++) {
    const roomType = i === 0 ? 'start' : 
                   i === roomCount - 1 ? 'boss' : 
                   getRandomRoomType();
    const config = roomTypes.find(rt => rt.type === roomType) || roomTypes[0];
    
    let roomPlaced = false;
    let attempts = 0;
    const maxAttempts = 200; // Aumentar intentos para mejor colocación
    
    while (!roomPlaced && attempts < maxAttempts) {
      // Ajustar tamaño basado en la complejidad
      const sizeModifier = 1 + (complexity / 10);
      const minSize = Math.max(3, Math.floor(config.minSize * (0.8 + Math.random() * 0.4) * sizeModifier));
      const maxSize = Math.max(minSize + 1, Math.floor(config.maxSize * (0.8 + Math.random() * 0.4) * sizeModifier));
      
      const roomWidth = Math.floor(Math.random() * (maxSize - minSize + 1)) + minSize;
      const roomHeight = Math.floor(Math.random() * (maxSize - minSize + 1)) + minSize;
      
      // Intentar colocar la habitación cerca de otras si no es la primera
      let x, y;
      if (rooms.length > 0 && Math.random() > 0.3) { // 70% de probabilidad de colocar cerca
        const otherRoom = rooms[Math.floor(Math.random() * rooms.length)];
        const dirX = Math.random() > 0.5 ? 1 : -1;
        const dirY = Math.random() > 0.5 ? 1 : -1;
        const offsetX = (Math.floor(Math.random() * 5) + 3) * dirX;
        const offsetY = (Math.floor(Math.random() * 5) + 3) * dirY;
        
        const centerX = Math.floor(otherRoom.centerX! / gridSize) + offsetX;
        const centerY = Math.floor(otherRoom.centerY! / gridSize) + offsetY;
        
        x = centerX - Math.floor(roomWidth / 2);
        y = centerY - Math.floor(roomHeight / 2);
      } else {
        x = Math.floor(Math.random() * (grid[0].length - roomWidth));
        y = Math.floor(Math.random() * (grid.length - roomHeight));
      }
      
      // Asegurar que esté dentro de los límites
      x = Math.max(0, Math.min(grid[0].length - roomWidth, x));
      y = Math.max(0, Math.min(grid.length - roomHeight, y));
      
      if (canPlaceRoom(x, y, roomWidth, roomHeight, grid)) {
        const pixelX = x * gridSize;
        const pixelY = y * gridSize;
        const pixelWidth = roomWidth * gridSize;
        const pixelHeight = roomHeight * gridSize;
        
        const room: Room = {
          id: `room_${i}`,
          x: pixelX,
          y: pixelY,
          width: pixelWidth,
          height: pixelHeight,
          type: roomType,
          centerX: pixelX + pixelWidth / 2,
          centerY: pixelY + pixelHeight / 2,
          connections: []
        };
        
        // Añadir características según el tipo de habitación
        room.features = generateRoomFeatures(room, roomType);
        
        // Añadir paredes de la habitación
        walls.push(
          { x1: pixelX, y1: pixelY, x2: pixelX + pixelWidth, y2: pixelY, isDoor: false }, // Top
          { x1: pixelX + pixelWidth, y1: pixelY, x2: pixelX + pixelWidth, y2: pixelY + pixelHeight, isDoor: false }, // Right
          { x1: pixelX + pixelWidth, y1: pixelY + pixelHeight, x2: pixelX, y2: pixelY + pixelHeight, isDoor: false }, // Bottom
          { x1: pixelX, y1: pixelY + pixelHeight, x2: pixelX, y2: pixelY, isDoor: false } // Left
        );
        
        rooms.push(room);
        placeRoom(x, y, roomWidth, roomHeight, grid);
        roomPlaced = true;
      }
      
      attempts++;
    }
  }

  // Conectar habitaciones usando un árbol de expansión mínima (MST)
  if (rooms.length > 1) {
    // Calcular todas las conexiones posibles entre habitaciones
    const connections: Connection[] = [];
    for (let i = 0; i < rooms.length; i++) {
      for (let j = i + 1; j < rooms.length; j++) {
        const room1 = rooms[i];
        const room2 = rooms[j];
        const dx = room1.centerX! - room2.centerX!;
        const dy = room1.centerY! - room2.centerY!;
        const distance = Math.sqrt(dx * dx + dy * dy);
        connections.push({ from: i, to: j, distance, room1, room2 });
      }
    }
    
    // Ordenar conexiones por distancia (más cortas primero)
    connections.sort((a, b) => a.distance - b.distance);
    
    // Algoritmo de Kruskal para MST
    const parent: number[] = [];
    for (let i = 0; i < rooms.length; i++) {
      parent[i] = i;
    }
    
    const find = (u: number): number => {
      return parent[u] === u ? u : (parent[u] = find(parent[u]));
    };
    
    const mst: Connection[] = [];
    for (const conn of connections) {
      const u = find(conn.from);
      const v = find(conn.to);
      
      if (u !== v) {
        mst.push(conn);
        parent[u] = v;
      }
      
      // Detener cuando todas las habitaciones estén conectadas
      if (mst.length === rooms.length - 1) break;
    }
    
    // Añadir algunas conexiones adicionales basadas en la complejidad
    const extraConnections = Math.min(
      Math.floor(complexity / 2), // Más complejidad = más conexiones
      connections.length - mst.length
    );
    
    const usedConnections = new Set(mst.map(c => `${c.from},${c.to}`));
    let added = 0;
    for (const conn of connections) {
      const key = `${conn.from},${conn.to}`;
      if (!usedConnections.has(key) && Math.random() < 0.3) {
        mst.push(conn);
        usedConnections.add(key);
        added++;
        if (added >= extraConnections) break;
      }
    }
    
    // Crear pasillos para las conexiones
    for (const conn of mst) {
      const { room1, room2 } = conn;
      
      // Encontrar camino entre habitaciones
      const path = findPath(room1, room2, grid, gridSize);
      
      // Crear pasillos
      for (let i = 0; i < path.length - 1; i++) {
        const p1 = path[i];
        const p2 = path[i + 1];
        
        // Convertir de coordenadas de grid a píxeles
        const x1 = p1.x * gridSize + gridSize / 2;
        const y1 = p1.y * gridSize + gridSize / 2;
        const x2 = p2.x * gridSize + gridSize / 2;
        const y2 = p2.y * gridSize + gridSize / 2;
        
        // Añadir paredes laterales para los pasillos (opcional, para hacerlos más anchos)
        const corridorWidth = 1; // Ancho del pasillo en celdas
        const offset = Math.floor(corridorWidth / 2) * gridSize;
        
        if (x1 === x2) { // Pasillo vertical
          walls.push(
            { x1: x1 - offset, y1: Math.min(y1, y2), x2: x1 - offset, y2: Math.max(y1, y2), isDoor: false },
            { x1: x1 + offset, y1: Math.min(y1, y2), x2: x1 + offset, y2: Math.max(y1, y2), isDoor: false }
          );
        } else { // Pasillo horizontal
          walls.push(
            { x1: Math.min(x1, x2), y1: y1 - offset, x2: Math.max(x1, x2), y2: y1 - offset, isDoor: false },
            { x1: Math.min(x1, x2), y1: y1 + offset, x2: Math.max(x1, x2), y2: y1 + offset, isDoor: false }
          );
        }
        
        // Añadir puertas en las intersecciones con habitaciones
        if (i === 0) {
          walls.push({
            x1: x1 - 5, y1: y1 - 2, x2: x1 + 5, y2: y1 + 2, isDoor: true
          });
        }
        if (i === path.length - 2) {
          walls.push({
            x1: x2 - 5, y1: y2 - 2, x2: x2 + 5, y2: y2 + 2, isDoor: true
          });
        }
      }
      
      // Registrar la conexión en ambas habitaciones
      if (!room1.connections) room1.connections = [];
      if (!room2.connections) room2.connections = [];
      
      if (!room1.connections.includes(room2.id)) {
        room1.connections.push(room2.id);
      }
      if (!room2.connections.includes(room1.id)) {
        room2.connections.push(room1.id);
      }
    }
  }

  // Inicializar la niebla de guerra
  const fogOfWar = Array(Math.ceil(height / gridSize))
    .fill(null)
    .map(() => Array(Math.ceil(width / gridSize)).fill(true));

  return {
    id: `dungeon_${Date.now()}`,
    type: 'dungeon',
    rooms,
    walls,
    fogOfWar,  // Agregado
    backgroundColor: '#1e293b',
    gridSize,
    width,
    height,
    metadata: {
      generated: new Date().toISOString(),
      roomCount: rooms.length,
      featureCount: rooms.reduce((count, room) => count + (room.features?.length || 0), 0),
      complexity
    }
  };
};

// Función para generar un mapa de ciudad
export const generateCityMap = (
  buildingCount: number = 25,  // Aumentado de 15 a 25 para aprovechar mejor el espacio
  complexity: number = 5,
  width: number = 1200,         // Aumentado de 800 a 1200
  height: number = 900,         // Aumentado de 600 a 900
  gridSize: number = 40
): Map => {
  const buildings: Room[] = [];
  const cityWalls: Wall[] = [];
  const grid: boolean[][] = Array(Math.ceil(height / gridSize))
    .fill(false)
    .map(() => Array(Math.ceil(width / gridSize)).fill(false));
  
  // Generar calles principales
  const mainStreetWidth = 3; // Ancho en celdas
  const streetSpacing = 5 + Math.floor(10 / (complexity * 0.5)); // Más complejidad = calles más cercanas
  
  // Calles verticales
  for (let x = streetSpacing; x < grid[0].length - streetSpacing; x += streetSpacing) {
    for (let y = 0; y < grid.length; y++) {
      for (let w = -Math.floor(mainStreetWidth/2); w <= Math.ceil(mainStreetWidth/2); w++) {
        if (x + w >= 0 && x + w < grid[0].length) {
          grid[y][x + w] = true;
        }
      }
    }
  }
  
  // Calles horizontales
  for (let y = streetSpacing; y < grid.length - streetSpacing; y += streetSpacing) {
    for (let x = 0; x < grid[0].length; x++) {
      for (let h = -Math.floor(mainStreetWidth/2); h <= Math.ceil(mainStreetWidth/2); h++) {
        if (y + h >= 0 && y + h < grid.length) {
          grid[y + h][x] = true;
        }
      }
    }
  }
  
  // Generar edificios
  for (let i = 0; i < buildingCount; i++) {
    const buildingTypes = [
      { type: 'house' as RoomType, min: 2, max: 4, weight: 60 },
      { type: 'shop' as RoomType, min: 3, max: 5, weight: 20 },
      { type: 'tavern' as RoomType, min: 4, max: 6, weight: 10 },
      { type: 'temple' as RoomType, min: 5, max: 8, weight: 5 },
      { type: 'castle' as RoomType, min: 8, max: 12, weight: 5 }
    ];
    
    const totalWeight = buildingTypes.reduce((sum, b) => sum + b.weight, 0);
    let random = Math.random() * totalWeight;
    let buildingType = buildingTypes[0];
    
    for (const type of buildingTypes) {
      random -= type.weight;
      if (random <= 0) {
        buildingType = type;
        break;
      }
    }
    
    const width = Math.floor(Math.random() * (buildingType.max - buildingType.min + 1)) + buildingType.min;
    const height = Math.floor(Math.random() * (buildingType.max - buildingType.min + 1)) + buildingType.min;
    
    let placed = false;
    let attempts = 0;
    
    while (!placed && attempts < 50) {
      const x = Math.floor(Math.random() * (grid[0].length - width - 2)) + 1;
      const y = Math.floor(Math.random() * (grid.length - height - 2)) + 1;
      
      // Verificar si el área está libre
      let canPlace = true;
      for (let dy = -1; dy <= height; dy++) {
        for (let dx = -1; dx <= width; dx++) {
          const checkX = x + dx;
          const checkY = y + dy;
          
          if (checkX < 0 || checkY < 0 || checkX >= grid[0].length || checkY >= grid.length || grid[checkY][checkX]) {
            canPlace = false;
            break;
          }
        }
        if (!canPlace) break;
      }
      
      if (canPlace) {
        // Marcar el área como ocupada
        for (let dy = 0; dy < height; dy++) {
          for (let dx = 0; dx < width; dx++) {
            grid[y + dy][x + dx] = true;
          }
        }
        
        // Añadir edificio
        buildings.push({
          id: `building_${i}`,
          x: x * gridSize,
          y: y * gridSize,
          width: width * gridSize,
          height: height * gridSize,
          type: buildingType.type,
          centerX: (x + width/2) * gridSize,
          centerY: (y + height/2) * gridSize,
          features: []
        });
        
        // Añadir puerta
        const side = Math.floor(Math.random() * 4);
        let doorX = 0, doorY = 0;
        
        switch (side) {
          case 0: // Arriba
            doorX = x + Math.floor(width / 2);
            doorY = y;
            break;
          case 1: // Derecha
            doorX = x + width - 1;
            doorY = y + Math.floor(height / 2);
            break;
          case 2: // Abajo
            doorX = x + Math.floor(width / 2);
            doorY = y + height - 1;
            break;
          case 3: // Izquierda
            doorX = x;
            doorY = y + Math.floor(height / 2);
            break;
        }
        
        cityWalls.push({
          x1: doorX * gridSize - 5,
          y1: doorY * gridSize - 2,
          x2: doorX * gridSize + 5,
          y2: doorY * gridSize + 2,
          isDoor: true
        });
        
        placed = true;
      }
      
      attempts++;
    }
  }
  
  // Inicializar la niebla de guerra
  const fogOfWar = Array(Math.ceil(height / gridSize))
    .fill(null)
    .map(() => Array(Math.ceil(width / gridSize)).fill(true));

  return {
    id: `city_${Date.now()}`,
    type: 'city',
    rooms: buildings,
    walls: cityWalls,
    fogOfWar,  // Agregado
    backgroundColor: '#0f172a',
    gridSize,
    width,
    height,
    metadata: {
      generated: new Date().toISOString(),
      roomCount: buildings.length,
      featureCount: buildings.length,
      complexity
    }
  };
};

// Función para generar un mapa de naturaleza
export const generateWildernessMap = (
  featureCount: number = 50,  // Aumentado de 30 a 50 para aprovechar mejor el espacio
  complexity: number = 5,
  width: number = 1200,        // Aumentado de 800 a 1200
  height: number = 900,        // Aumentado de 600 a 900
  gridSize: number = 40
): Map => {
  const features: Room[] = [];
  const naturalWalls: Wall[] = [];
  
  // Generar características naturales
  const featureTypes = [
    { type: 'forest' as RoomType, minSize: 2, maxSize: 8, weight: 50 },
    { type: 'rock' as RoomType, minSize: 1, maxSize: 4, weight: 30 },
    { type: 'lake' as RoomType, minSize: 3, maxSize: 10, weight: 20 }
  ];
  
  for (let i = 0; i < featureCount; i++) {
    const totalWeight = featureTypes.reduce((sum, f) => sum + f.weight, 0);
    let random = Math.random() * totalWeight;
    let featureType = featureTypes[0];
    
    for (const type of featureTypes) {
      random -= type.weight;
      if (random <= 0) {
        featureType = type;
        break;
      }
    }
    
    const size = Math.floor(Math.random() * (featureType.maxSize - featureType.minSize + 1)) + featureType.minSize;
    const width = size * (0.8 + Math.random() * 0.4) * gridSize;
    const height = size * (0.8 + Math.random() * 0.4) * gridSize;
    
    const x = Math.random() * (width - width * 0.2) + width * 0.1;
    const y = Math.random() * (height - height * 0.2) + height * 0.1;
    
    features.push({
      id: `${featureType.type}_${i}`,
      x,
      y,
      width,
      height,
      type: featureType.type,
      centerX: x + width / 2,
      centerY: y + height / 2
    });
  }
  
  // Generar senderos naturales
  const trailCount = Math.floor(complexity * 0.8);
  for (let i = 0; i < trailCount && features.length > 1; i++) {
    const from = features[Math.floor(Math.random() * features.length)];
    const to = features[Math.floor(Math.random() * features.length)];
    
    if (from !== to) {
      const path: {x: number, y: number}[] = [];
      const currentX = from.centerX!;
      const currentY = from.centerY!;
      
      // Crear un camino con curvas suaves
      const steps = 5 + Math.floor(Math.random() * 10);
      const stepX = (to.centerX! - from.centerX!) / steps;
      const stepY = (to.centerY! - from.centerY!) / steps;
      
      for (let s = 0; s <= steps; s++) {
        const offsetX = (Math.random() - 0.5) * 30;
        const offsetY = (Math.random() - 0.5) * 30;
        
        path.push({
          x: from.centerX! + stepX * s + offsetX,
          y: from.centerY! + stepY * s + offsetY
        });
        
        // Añadir puntos intermedios para curvas más suaves
        if (s < steps) {
          path.push({
            x: from.centerX! + stepX * (s + 0.5) + offsetX * 0.7,
            y: from.centerY! + stepY * (s + 0.5) + offsetY * 0.7
          });
        }
      }
      
      // Crear el sendero
      for (let p = 0; p < path.length - 1; p++) {
        naturalWalls.push({
          x1: path[p].x,
          y1: path[p].y,
          x2: path[p + 1].x,
          y2: path[p + 1].y,
          isDoor: false
        });
      }
    }
  }
  
  // Inicializar la niebla de guerra
  const fogOfWar = Array(Math.ceil(height / gridSize))
    .fill(null)
    .map(() => Array(Math.ceil(width / gridSize)).fill(true));

  return {
    id: `wilderness_${Date.now()}`,
    type: 'wilderness',
    rooms: features,
    walls: naturalWalls,
    fogOfWar,  // Agregado
    backgroundColor: '#166534',
    gridSize,
    width,
    height,
    metadata: {
      generated: new Date().toISOString(),
      featureCount: features.length,
      complexity
    }
  };
};

// Función principal para generar cualquier tipo de mapa
export const generateMap = (
  type: 'dungeon' | 'city' | 'wilderness' | 'cave',
  options: {
    roomCount?: number;
    complexity?: number;
    width?: number;
    height?: number;
    gridSize?: number;
  } = {}
): Map => {
  const {
    roomCount = type === 'city' ? 15 : type === 'wilderness' ? 30 : 8,
    complexity = 5,
    width = 800,
    height = 600,
    gridSize = 40
  } = options;

  switch (type) {
    case 'dungeon':
      return generateDungeonMap(roomCount, complexity, width, height, gridSize);
    case 'city':
      return generateCityMap(roomCount, complexity, width, height, gridSize);
    case 'cave':
      return generateCaveMap(width, height, gridSize, complexity);
    case 'wilderness':
    default:
      return generateWildernessMap(roomCount, complexity, width, height, gridSize);
  }
};
