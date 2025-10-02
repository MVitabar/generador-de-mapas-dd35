import { createNoise2D } from 'simplex-noise';
import { Room, Wall, Map } from './gameState';
import { generateId } from './gameState';

// Configuración de la cueva
interface CaveConfig {
  width: number;
  height: number;
  gridSize: number;
  scale: number;
  threshold: number;
  iterations: number;
  smoothPasses: number;
  minCaveSize: number;
}

// Genera un mapa de ruido 2D
const generateNoiseMap = (width: number, height: number, scale: number, seed: string): number[][] => {
  const noise2D = createNoise2D(() => Math.random());
  const noiseMap: number[][] = [];
  
  for (let y = 0; y < height; y++) {
    noiseMap[y] = [];
    for (let x = 0; x < width; x++) {
      // Usar el ruido de Perlin para generar valores entre -1 y 1
      const nx = x / width - 0.5;
      const ny = y / height - 0.5;
      const value = noise2D(nx * scale, ny * scale);
      // Normalizar a 0-1
      noiseMap[y][x] = (value + 1) * 0.5;
    }
  }
  
  return noiseMap;
};

// Aplica el algoritmo de autómata celular para suavizar el mapa
const smoothCaveMap = (map: boolean[][], passes: number = 1): boolean[][] => {
  const width = map[0].length;
  const height = map.length;
  let currentMap = JSON.parse(JSON.stringify(map));
  
  for (let p = 0; p < passes; p++) {
    const newMap = JSON.parse(JSON.stringify(currentMap));
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        // Contar vecinos de pared
        let wallCount = 0;
        for (let ny = -1; ny <= 1; ny++) {
          for (let nx = -1; nx <= 1; nx++) {
            if (y + ny < 0 || y + ny >= height || x + nx < 0 || x + nx >= width) {
              wallCount++;
            } else if (currentMap[y + ny][x + nx]) {
              wallCount++;
            }
          }
        }
        
        // Reglas del autómata celular
        if (currentMap[y][x]) {
          // Si es pared y tiene menos de 4 vecinos de pared, se convierte en suelo
          newMap[y][x] = wallCount >= 4;
        } else {
          // Si es suelo y tiene más de 4 vecinos de pared, se convierte en pared
          newMap[y][x] = wallCount > 4;
        }
      }
    }
    
    // Actualizar el mapa actual para la siguiente iteración
    currentMap = newMap;
  }
  
  return currentMap;
};

// Encuentra regiones de suelo en el mapa
const findFloorRegions = (map: boolean[][]): {x: number, y: number}[][] => {
  const width = map[0].length;
  const height = map.length;
  const visited: boolean[][] = Array(height).fill(0).map(() => Array(width).fill(false));
  const regions: {x: number, y: number}[][] = [];
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!map[y][x] && !visited[y][x]) {
        const region: {x: number, y: number}[] = [];
        const queue: {x: number, y: number}[] = [{x, y}];
        visited[y][x] = true;
        
        while (queue.length > 0) {
          const cell = queue.shift()!;
          region.push(cell);
          
          // Revisar celdas adyacentes
          const directions = [
            {dx: 0, dy: -1}, // Arriba
            {dx: 1, dy: 0},  // Derecha
            {dx: 0, dy: 1},  // Abajo
            {dx: -1, dy: 0}  // Izquierda
          ];
          
          for (const dir of directions) {
            const nx = cell.x + dir.dx;
            const ny = cell.y + dir.dy;
            
            if (nx >= 0 && nx < width && ny >= 0 && ny < height && 
                !map[ny][nx] && !visited[ny][nx]) {
              visited[ny][nx] = true;
              queue.push({x: nx, y: ny});
            }
          }
        }
        
        regions.push(region);
      }
    }
  }
  
  return regions;
};

// Conecta regiones con pasillos
const connectRegions = (
  map: boolean[][], 
  regions: {x: number, y: number}[][],
  gridSize: number
): void => {
  if (regions.length <= 1) return;
  
  // Ordenar regiones por tamaño (de mayor a menor)
  regions.sort((a, b) => b.length - a.length);
  
  // La región principal es la más grande
  const mainRegion = regions[0];
  
  // Conectar las demás regiones a la principal
  for (let i = 1; i < regions.length; i++) {
    const region = regions[i];
    
    // Encontrar los puntos más cercanos entre las regiones
    let minDist = Infinity;
    let bestA = {x: 0, y: 0};
    let bestB = {x: 0, y: 0};
    
    for (const cellA of mainRegion) {
      for (const cellB of region) {
        const dx = cellA.x - cellB.x;
        const dy = cellA.y - cellB.y;
        const dist = dx * dx + dy * dy;
        
        if (dist < minDist) {
          minDist = dist;
          bestA = cellA;
          bestB = cellB;
        }
      }
    }
    
    // Crear un pasillo entre los puntos
    createTunnel(map, bestA.x, bestA.y, bestB.x, bestB.y, gridSize);
    
    // Añadir esta región a la principal para la próxima iteración
    mainRegion.push(...region);
  }
};

// Crea un túnel entre dos puntos
const createTunnel = (
  map: boolean[][], 
  x1: number, y1: number, 
  x2: number, y2: number,
  gridSize: number
): void => {
  // Crear un pasillo con el algoritmo de Bresenham
  let x = x1;
  let y = y1;
  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);
  const sx = (x1 < x2) ? 1 : -1;
  const sy = (y1 < y2) ? 1 : -1;
  let err = dx - dy;
  
  while (true) {
    // Hacer el túnel un poco más ancho
    for (let ny = -1; ny <= 1; ny++) {
      for (let nx = -1; nx <= 1; nx++) {
        if (y + ny >= 0 && y + ny < map.length && 
            x + nx >= 0 && x + nx < map[0].length) {
          map[y + ny][x + nx] = false; // false = suelo
        }
      }
    }
    
    if (x === x2 && y === y2) break;
    
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
  }
};

// Función principal para generar un mapa de cueva
export const generateCaveMap = (
  width: number = 1200,
  height: number = 900,
  gridSize: number = 40,
  complexity: number = 5
): Map => {
  // Ajustar parámetros según la complejidad
  const scale = 10 + (complexity * 2);
  const threshold = 0.4 + (complexity * 0.02);
  const smoothPasses = 3 + Math.floor(complexity / 2);
  const minCaveSize = Math.max(10, 50 - (complexity * 2));
  
  // Calcular dimensiones de la cuadrícula
  const gridWidth = Math.ceil(width / gridSize);
  const gridHeight = Math.ceil(height / gridSize);
  
  // Generar mapa de ruido
  const noiseMap = generateNoiseMap(gridWidth, gridHeight, scale, 'cave_seed');
  
  // Convertir a booleano usando el umbral
  let caveMap: boolean[][] = [];
  for (let y = 0; y < gridHeight; y++) {
    caveMap[y] = [];
    for (let x = 0; x < gridWidth; x++) {
      caveMap[y][x] = noiseMap[y][x] > threshold;
    }
  }
  
  // Suavizar el mapa
  caveMap = smoothCaveMap(caveMap, smoothPasses);
  
  // Encontrar regiones de suelo
  const floorRegions = findFloorRegions(caveMap);
  
  // Filtrar regiones muy pequeñas
  const validRegions = floorRegions.filter(region => region.length >= minCaveSize);
  
  // Si no hay regiones válidas, generar un mapa de respaldo
  if (validRegions.length === 0) {
    // Generar una habitación central simple como respaldo
    const centerX = Math.floor(gridWidth / 2);
    const centerY = Math.floor(gridHeight / 2);
    const roomSize = Math.min(10, Math.floor(gridWidth / 4), Math.floor(gridHeight / 4));
    
    for (let y = centerY - roomSize; y <= centerY + roomSize; y++) {
      for (let x = centerX - roomSize; x <= centerX + roomSize; x++) {
        if (y >= 0 && y < gridHeight && x >= 0 && x < gridWidth) {
          caveMap[y][x] = false;
        }
      }
    }
    
    // Añadir una región válida
    validRegions.push([{x: centerX, y: centerY}]);
  }
  
  // Conectar regiones con pasillos
  connectRegions(caveMap, [...validRegions], gridSize);
  
  // Convertir el mapa de cueva a habitaciones y paredes
  const rooms: Room[] = [];
  const walls: Wall[] = [];
  
  // Crear habitaciones para cada región de suelo
  validRegions.forEach((region, index) => {
    if (region.length === 0) return;
    
    // Calcular los límites de la región
    let minX = region[0].x;
    let minY = region[0].y;
    let maxX = region[0].x;
    let maxY = region[0].y;
    
    for (const cell of region) {
      minX = Math.min(minX, cell.x);
      minY = Math.min(minY, cell.y);
      maxX = Math.max(maxX, cell.x);
      maxY = Math.max(maxY, cell.y);
    }
    
    // Crear una habitación que cubra la región
    const room: Room = {
      id: `cave_room_${index}`,
      x: minX * gridSize,
      y: minY * gridSize,
      width: (maxX - minX + 1) * gridSize,
      height: (maxY - minY + 1) * gridSize,
      type: 'normal',
      centerX: (minX + (maxX - minX) / 2) * gridSize,
      centerY: (minY + (maxY - minY) / 2) * gridSize
    };
    
    rooms.push(room);
  });
  
  // Crear paredes alrededor de las celdas de suelo
  const directions = [
    {dx: -1, dy: -1}, {dx: 0, dy: -1}, {dx: 1, dy: -1},
    {dx: -1, dy: 0},                    {dx: 1, dy: 0},
    {dx: -1, dy: 1},  {dx: 0, dy: 1},  {dx: 1, dy: 1}
  ];
  
  for (let y = 0; y < gridHeight; y++) {
    for (let x = 0; x < gridWidth; x++) {
      if (!caveMap[y][x]) { // Si es suelo
        // Verificar si hay una pared adyacente
        for (const dir of directions) {
          const nx = x + dir.dx;
          const ny = y + dir.dy;
          
          if (nx >= 0 && nx < gridWidth && ny >= 0 && ny < gridHeight && caveMap[ny][nx]) {
            // Crear una pared en la posición (nx, ny)
            walls.push({
              x1: nx * gridSize,
              y1: ny * gridSize,
              x2: (nx + 1) * gridSize,
              y2: (ny + 1) * gridSize,
              isDoor: false,
              isSecret: false
            });
          }
        }
      }
    }
  }
  
  // Crear el mapa final
  const caveMapData: Map = {
    id: `cave_${Date.now()}`,
    type: 'dungeon', // Usamos 'dungeon' como tipo temporal para evitar errores de tipo
    rooms,
    walls,
    fogOfWar: [], // Se inicializará más tarde
    backgroundColor: '#1e293b',
    gridSize,
    width,
    height,
    metadata: {
      generated: new Date().toISOString(),
      roomCount: rooms.length,
      complexity
    }
  };
  
  // Inicializar la niebla de guerra
  const fogGrid: boolean[][] = Array(Math.ceil(height / gridSize))
    .fill(0)
    .map(() => Array(Math.ceil(width / gridSize)).fill(true));
  caveMapData.fogOfWar = fogGrid;
  
  return caveMapData;
};

export default generateCaveMap;
