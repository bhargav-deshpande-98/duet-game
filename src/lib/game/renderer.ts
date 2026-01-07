import type { GameData, GameConfig, Obstacle, Particle, SplatterMark } from './types'
import { COLORS } from './constants'

// Draw background
export function drawBackground(ctx: CanvasRenderingContext2D, config: GameConfig) {
  ctx.fillStyle = COLORS.background
  ctx.fillRect(0, 0, config.width, config.height)
  
  // Subtle vertical lines
  ctx.strokeStyle = 'rgba(255,255,255,0.03)'
  ctx.lineWidth = 1
  for (let x = 0; x < config.width; x += 40) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, config.height)
    ctx.stroke()
  }
}

// Draw orbit guide
export function drawOrbit(ctx: CanvasRenderingContext2D, config: GameConfig) {
  const centerX = config.width / 2
  const centerY = config.orbitCenterY
  
  // Draw orbit path (subtle)
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(centerX, centerY, config.orbitRadius, 0, Math.PI * 2)
  ctx.stroke()
  
  // Center dot
  ctx.fillStyle = 'rgba(255,255,255,0.3)'
  ctx.beginPath()
  ctx.arc(centerX, centerY, 4, 0, Math.PI * 2)
  ctx.fill()
}

// Draw orbs
export function drawOrbs(
  ctx: CanvasRenderingContext2D,
  angle: number,
  config: GameConfig,
  deadOrb: number | null
): { orb1: { x: number; y: number }; orb2: { x: number; y: number } } {
  const centerX = config.width / 2
  const centerY = config.orbitCenterY
  
  // Calculate orb positions
  const orb1X = centerX + Math.cos(angle) * config.orbitRadius
  const orb1Y = centerY + Math.sin(angle) * config.orbitRadius
  const orb2X = centerX + Math.cos(angle + Math.PI) * config.orbitRadius
  const orb2Y = centerY + Math.sin(angle + Math.PI) * config.orbitRadius
  
  // Draw orb 1 (red) with glow
  if (deadOrb !== 1) {
    ctx.shadowColor = COLORS.orb1
    ctx.shadowBlur = 15
    ctx.fillStyle = COLORS.orb1
    ctx.beginPath()
    ctx.arc(orb1X, orb1Y, config.orbRadius, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
  }
  
  // Draw orb 2 (cyan) with glow
  if (deadOrb !== 2) {
    ctx.shadowColor = COLORS.orb2
    ctx.shadowBlur = 15
    ctx.fillStyle = COLORS.orb2
    ctx.beginPath()
    ctx.arc(orb2X, orb2Y, config.orbRadius, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
  }
  
  return { orb1: { x: orb1X, y: orb1Y }, orb2: { x: orb2X, y: orb2Y } }
}

// Draw obstacle
export function drawObstacle(
  ctx: CanvasRenderingContext2D,
  obstacle: Obstacle,
  _config: GameConfig,
  splatterMarks: SplatterMark[]
) {
  // Draw blocks
  obstacle.blocks.forEach(block => {
    // Main block
    ctx.fillStyle = COLORS.obstacle
    ctx.fillRect(block.x, obstacle.y, block.width, obstacle.height)
    
    // Subtle border
    ctx.strokeStyle = COLORS.obstacleStroke
    ctx.lineWidth = 1
    ctx.strokeRect(block.x, obstacle.y, block.width, obstacle.height)
  })
  
  // Draw splatter marks on this obstacle
  splatterMarks.forEach(mark => {
    if (Math.abs(mark.y - obstacle.y) < 5) {
      ctx.fillStyle = mark.color
      ctx.globalAlpha = 0.8
      ctx.beginPath()
      ctx.arc(mark.x, obstacle.y + obstacle.height / 2, mark.radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    }
  })
}

// Draw particles
export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  particles.forEach(p => {
    ctx.globalAlpha = p.alpha
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.globalAlpha = 1
}

// Draw UI
export function drawUI(
  ctx: CanvasRenderingContext2D,
  score: number,
  highScore: number,
  state: GameData['state'],
  config: GameConfig
) {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  
  // Score
  ctx.font = `bold ${Math.min(config.width * 0.12, 48)}px Arial`
  ctx.fillStyle = 'rgba(255,255,255,0.2)'
  ctx.fillText(score.toString(), config.width / 2, 80)
  
  // High score
  if (highScore > 0) {
    ctx.font = `bold ${Math.min(config.width * 0.035, 14)}px Arial`
    ctx.fillStyle = 'rgba(255,255,255,0.3)'
    ctx.fillText(`BEST: ${highScore}`, config.width / 2, 120)
  }
  
  // Instructions
  if (state === 'idle') {
    ctx.font = `bold ${Math.min(config.width * 0.04, 16)}px Arial`
    ctx.fillStyle = 'rgba(255,255,255,0.7)'
    ctx.fillText('TAP LEFT OR RIGHT TO ROTATE', config.width / 2, config.height - 100)
    
    // Visual hint
    ctx.font = `${Math.min(config.width * 0.035, 14)}px Arial`
    ctx.fillStyle = 'rgba(255,255,255,0.4)'
    ctx.fillText('← Left side: Counter-clockwise', config.width / 2, config.height - 70)
    ctx.fillText('Right side: Clockwise →', config.width / 2, config.height - 50)
  }
  
  // Game over
  if (state === 'gameover') {
    ctx.fillStyle = 'rgba(0,0,0,0.5)'
    ctx.fillRect(0, 0, config.width, config.height)
    
    ctx.font = `bold ${Math.min(config.width * 0.1, 40)}px Arial`
    ctx.fillStyle = '#ff6b6b'
    ctx.fillText('GAME OVER', config.width / 2, config.height / 2 - 30)
    
    ctx.font = `bold ${Math.min(config.width * 0.06, 24)}px Arial`
    ctx.fillStyle = COLORS.scoreText
    ctx.fillText(`SCORE: ${score}`, config.width / 2, config.height / 2 + 20)
    
    ctx.font = `bold ${Math.min(config.width * 0.04, 16)}px Arial`
    ctx.fillStyle = 'rgba(255,255,255,0.7)'
    ctx.fillText('TAP TO RESTART', config.width / 2, config.height / 2 + 70)
  }
}

// Main render function
export function renderGame(ctx: CanvasRenderingContext2D, game: GameData) {
  const { config, state, angle, obstacles, particles, splatterMarks, score, highScore, deadOrb } = game
  
  drawBackground(ctx, config)
  
  // Draw obstacles
  obstacles.forEach(obs => drawObstacle(ctx, obs, config, splatterMarks))
  
  // Draw orbit guide
  drawOrbit(ctx, config)
  
  // Draw orbs
  drawOrbs(ctx, angle, config, deadOrb)
  
  // Draw particles
  drawParticles(ctx, particles)
  
  // Draw UI
  drawUI(ctx, score, highScore, state, config)
}
