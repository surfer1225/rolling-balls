export interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  lane: number;
  velocityX: number;
}

export interface GameObjectProps {
  ctx: CanvasRenderingContext2D;
  object: GameObject;
}