import type { Particle, SplatterMark } from './types'

// Create splatter particles
export function createSplatter(x: number, y: number, color: string): Particle[] {
  const particles: Particle[] = []
  
  for (let i = 0; i < 25; i++) {
    const angle = Math.random() * Math.PI * 2
    const speed = 2 + Math.random() * 6
    
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 3 + Math.random() * 8,
      alpha: 1,
      color,
    })
  }
  
  return particles
}

// Create splatter mark on obstacle
export function createSplatterMark(
  x: number,
  _y: number,
  color: string,
  obstacleY: number,
  obstacleHeight: number
): SplatterMark {
  return {
    x,
    y: obstacleY,
    color,
    radius: 20 + Math.random() * 10,
    height: obstacleHeight,
  }
}

// Update particles
export function updateParticles(particles: Particle[], dt: number): Particle[] {
  return particles
    .map(p => ({
      ...p,
      x: p.x + p.vx * dt,
      y: p.y + p.vy * dt,
      vy: p.vy + 0.15 * dt,
      alpha: p.alpha - 0.02 * dt,
      radius: p.radius * 0.98,
    }))
    .filter(p => p.alpha > 0)
}
