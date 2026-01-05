import type { GameConfig, Obstacle, ObstacleBlock } from './types'
import { ObstacleType } from './types'

// Generate an obstacle
export function generateObstacle(y: number, config: GameConfig, score: number): Obstacle {
  const centerX = config.width / 2
  
  // Determine obstacle type based on score
  let types: ObstacleType[] = [ObstacleType.SINGLE]
  if (score > 3) types.push(ObstacleType.OFFSET_LEFT, ObstacleType.OFFSET_RIGHT)
  if (score > 6) types.push(ObstacleType.DOUBLE)
  if (score > 10) types.push(ObstacleType.NARROW)
  if (score > 15) types.push(ObstacleType.WIDE)
  
  const type = types[Math.floor(Math.random() * types.length)]
  
  // Gap size varies with difficulty
  const baseGapSize = config.orbitRadius * 2 + config.orbRadius * 3
  let gapSize = baseGapSize
  
  if (type === ObstacleType.NARROW) {
    gapSize = baseGapSize * 0.85
  } else if (type === ObstacleType.WIDE) {
    gapSize = baseGapSize * 1.3
  }
  
  const blocks: ObstacleBlock[] = []
  
  switch (type) {
    case ObstacleType.SINGLE: {
      const gapX = centerX + (Math.random() - 0.5) * 60
      blocks.push({ x: 0, width: gapX - gapSize / 2 })
      blocks.push({ x: gapX + gapSize / 2, width: config.width - (gapX + gapSize / 2) })
      break
    }
    
    case ObstacleType.OFFSET_LEFT: {
      const gapX = centerX - config.orbitRadius - 20
      blocks.push({ x: 0, width: gapX - gapSize / 2 })
      blocks.push({ x: gapX + gapSize / 2, width: config.width - (gapX + gapSize / 2) })
      break
    }
    
    case ObstacleType.OFFSET_RIGHT: {
      const gapX = centerX + config.orbitRadius + 20
      blocks.push({ x: 0, width: gapX - gapSize / 2 })
      blocks.push({ x: gapX + gapSize / 2, width: config.width - (gapX + gapSize / 2) })
      break
    }
    
    case ObstacleType.DOUBLE: {
      const gap1X = centerX - 50
      const gap2X = centerX + 50
      const smallGap = gapSize * 0.7
      blocks.push({ x: 0, width: gap1X - smallGap / 2 })
      blocks.push({
        x: gap1X + smallGap / 2,
        width: (gap2X - smallGap / 2) - (gap1X + smallGap / 2),
      })
      blocks.push({ x: gap2X + smallGap / 2, width: config.width - (gap2X + smallGap / 2) })
      break
    }
    
    case ObstacleType.NARROW:
    case ObstacleType.WIDE: {
      const gapX = centerX + (Math.random() - 0.5) * 40
      blocks.push({ x: 0, width: gapX - gapSize / 2 })
      blocks.push({ x: gapX + gapSize / 2, width: config.width - (gapX + gapSize / 2) })
      break
    }
  }
  
  // Filter out zero/negative width blocks
  const validBlocks = blocks.filter(b => b.width > 0 && b.x >= 0)
  
  return {
    y,
    height: config.obstacleHeight,
    blocks: validBlocks,
    passed: false,
    type,
  }
}

// Check collision between orb and obstacle
export function checkCollision(
  orbX: number,
  orbY: number,
  orbRadius: number,
  obstacle: Obstacle
): { hit: boolean; x?: number; y?: number } {
  for (const block of obstacle.blocks) {
    const blockLeft = block.x
    const blockRight = block.x + block.width
    const blockTop = obstacle.y
    const blockBottom = obstacle.y + obstacle.height
    
    // Find closest point on rectangle to circle
    const closestX = Math.max(blockLeft, Math.min(orbX, blockRight))
    const closestY = Math.max(blockTop, Math.min(orbY, blockBottom))
    
    // Calculate distance
    const distX = orbX - closestX
    const distY = orbY - closestY
    const distance = Math.sqrt(distX * distX + distY * distY)
    
    if (distance < orbRadius) {
      return { hit: true, x: closestX, y: closestY }
    }
  }
  return { hit: false }
}
