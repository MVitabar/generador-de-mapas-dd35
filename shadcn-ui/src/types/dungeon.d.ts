declare module '@mikewesthad/dungeon' {
  interface Door {
    x: number;
    y: number;
  }

  interface Room {
    x: number;
    y: number;
    width: number;
    height: number;
    left: number;
    right: number;
    top: number;
    bottom: number;
    centerX: number;
    centerY: number;
    doors: Door[];
  }

  interface DungeonOptions {
    width: number;
    height: number;
    rooms?: {
      width: { min: number; max: number; };
      height: { min: number; max: number; };
      maxArea: number;
      maxRooms: number;
    };
    doorPadding?: number;
  }

  class Dungeon {
    constructor(options: DungeonOptions);
    
    width: number;
    height: number;
    rooms: Room[];
    walls: number[][];
    
    drawToHtml(container?: HTMLElement): void;
    getMappedTiles(): number[][];
  }

  export = Dungeon;
}
