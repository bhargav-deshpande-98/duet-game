import type { GameConfig } from './types'

// Create game configuration based on screen size
export const createGameConfig = (width: number, height: number): GameConfig => {
  const scale = Math.min(width / 400, height / 700)
  
  return {
    width,
    height,
    // Orbit
    orbitRadius: 50 * scale,
    orbitCenterY: height * 0.75,
    orbRadius: 12 * scale,
    // Rotation
    rotationSpeed: 0.08,
    // Obstacles
    obstacleSpeed: 2.5 * scale,
    obstacleWidth: 70 * scale,
    obstacleHeight: 20 * scale,
    minGap: 140 * scale,
    maxGap: 220 * scale,
    spawnY: -50,
  }
}

// Colors
export const COLORS = {
  background: '#1a1a2e',
  orb1: '#ff6b6b', // Red
  orb2: '#4ecdc4', // Cyan/Teal
  obstacle: '#e8e8e8',
  obstacleStroke: '#cccccc',
  splatter: '#ff6b6b',
  scoreText: '#ffffff',
  trail: 'rgba(255,255,255,0.1)',
}
