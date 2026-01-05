// Game state types
export type GameState = 'idle' | 'playing' | 'gameover'

// Game configuration
export interface GameConfig {
  width: number
  height: number
  // Orbit
  orbitRadius: number
  orbitCenterY: number
  orbRadius: number
  // Rotation
  rotationSpeed: number
  // Obstacles
  obstacleSpeed: number
  obstacleWidth: number
  obstacleHeight: number
  minGap: number
  maxGap: number
  spawnY: number
}

// Obstacle block
export interface ObstacleBlock {
  x: number
  width: number
}

// Obstacle types
export enum ObstacleType {
  SINGLE = 'single',
  DOUBLE = 'double',
  OFFSET_LEFT = 'offset_left',
  OFFSET_RIGHT = 'offset_right',
  NARROW = 'narrow',
  WIDE = 'wide',
}

// Obstacle
export interface Obstacle {
  y: number
  height: number
  blocks: ObstacleBlock[]
  passed: boolean
  type: ObstacleType
}

// Particle
export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  alpha: number
  color: string
}

// Splatter mark
export interface SplatterMark {
  x: number
  y: number
  color: string
  radius: number
  height: number
}

// Complete game state
export interface GameData {
  state: GameState
  config: GameConfig
  angle: number
  targetAngle: number
  angularVelocity: number
  obstacles: Obstacle[]
  particles: Particle[]
  splatterMarks: SplatterMark[]
  score: number
  highScore: number
  nextObstacleIn: number
  deadOrb: number | null
  gameSpeed: number
}
