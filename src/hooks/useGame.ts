import { useCallback, useEffect, useRef, useState } from 'react'
import {
  type GameData,
  createGameConfig,
  generateObstacle,
  checkCollision,
  updateParticles,
  createSplatter,
  createSplatterMark,
  renderGame,
  playRotateSound,
  playPassSound,
  playDeathSound,
  initAudio,
  COLORS,
} from '@/lib/game'

// Flutter Bridge type definition
declare global {
  interface Window {
    FlutterBridge?: {
      postMessage: (message: string) => void
    }
  }
}

const STORAGE_KEY = 'duet-highscore'

function loadHighScore(): number {
  try {
    return parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10)
  } catch {
    return 0
  }
}

function saveHighScore(score: number) {
  try {
    localStorage.setItem(STORAGE_KEY, score.toString())
  } catch {
    // Storage not available
  }
}

export function useGame(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const [dimensions, setDimensions] = useState({ width: 360, height: 640 })
  const gameRef = useRef<GameData | null>(null)
  const animationRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number>(0)
  const rotatingRef = useRef({ left: false, right: false })
  
  // Initialize game state
  const initGame = useCallback((width: number, height: number): GameData => {
    const config = createGameConfig(width, height)
    
    return {
      state: 'idle',
      config,
      angle: -Math.PI / 2, // Start with orbs at top and bottom
      targetAngle: -Math.PI / 2,
      angularVelocity: 0,
      obstacles: [],
      particles: [],
      splatterMarks: [],
      score: 0,
      highScore: loadHighScore(),
      nextObstacleIn: config.minGap,
      deadOrb: null,
      gameSpeed: 1,
    }
  }, [])
  
  // Handle pointer down
  const handlePointerDown = useCallback((e: React.PointerEvent | React.TouchEvent | React.MouseEvent) => {
    if (!gameRef.current || !canvasRef.current) return
    const game = gameRef.current
    
    initAudio()
    
    if (game.state === 'gameover') {
      const { width, height } = game.config
      gameRef.current = initGame(width, height)
      return
    }
    
    if (game.state === 'idle') {
      game.state = 'playing'
    }
    
    // Determine if left or right side was tapped
    const rect = canvasRef.current.getBoundingClientRect()
    const clientX = 'clientX' in e ? e.clientX : e.touches?.[0]?.clientX || 0
    const x = clientX - rect.left
    const centerX = game.config.width / 2
    
    if (x < centerX) {
      rotatingRef.current.left = true
    } else {
      rotatingRef.current.right = true
    }
    
    playRotateSound()
  }, [canvasRef, initGame])
  
  // Handle pointer up
  const handlePointerUp = useCallback((e: React.PointerEvent | React.TouchEvent | React.MouseEvent) => {
    if (!gameRef.current || !canvasRef.current) return
    
    const rect = canvasRef.current.getBoundingClientRect()
    const clientX = 'clientX' in e ? e.clientX : (e as React.TouchEvent).changedTouches?.[0]?.clientX || 0
    const x = clientX - rect.left
    const centerX = gameRef.current.config.width / 2
    
    if (x < centerX) {
      rotatingRef.current.left = false
    } else {
      rotatingRef.current.right = false
    }
  }, [canvasRef])
  
  // Handle pointer leave
  const handlePointerLeave = useCallback(() => {
    rotatingRef.current.left = false
    rotatingRef.current.right = false
  }, [])
  
  // Main game loop
  const gameLoop = useCallback((timestamp: number) => {
    if (!gameRef.current || !canvasRef.current) {
      animationRef.current = requestAnimationFrame(gameLoop)
      return
    }
    
    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) {
      animationRef.current = requestAnimationFrame(gameLoop)
      return
    }
    
    const deltaTime = lastTimeRef.current ? timestamp - lastTimeRef.current : 16.67
    lastTimeRef.current = timestamp
    const dt = deltaTime / 16.67
    
    const game = gameRef.current
    const { config } = game
    
    if (game.state === 'playing') {
      // Update rotation based on input
      if (rotatingRef.current.left) {
        game.angle -= config.rotationSpeed * dt
      }
      if (rotatingRef.current.right) {
        game.angle += config.rotationSpeed * dt
      }
      
      // Speed increases over time
      game.gameSpeed = 1 + Math.min(game.score / 50, 0.8)
      
      // Update obstacles
      game.obstacles = game.obstacles.filter(obs => {
        obs.y += config.obstacleSpeed * game.gameSpeed * dt
        
        // Check if passed
        if (!obs.passed && obs.y > config.orbitCenterY + config.orbitRadius + config.orbRadius) {
          obs.passed = true
          game.score += 1
          playPassSound()
          
          // Update high score
          if (game.score > game.highScore) {
            game.highScore = game.score
            saveHighScore(game.score)
          }
        }
        
        return obs.y < config.height + 50
      })
      
      // Generate new obstacles
      game.nextObstacleIn -= config.obstacleSpeed * game.gameSpeed * dt
      if (game.nextObstacleIn <= 0) {
        const newObs = generateObstacle(config.spawnY, config, game.score)
        game.obstacles.push(newObs)
        
        // Vary gap based on difficulty
        const gapVariation = Math.max(config.minGap, config.maxGap - game.score * 3)
        game.nextObstacleIn = config.minGap + Math.random() * (gapVariation - config.minGap)
      }
      
      // Calculate orb positions
      const centerX = config.width / 2
      const centerY = config.orbitCenterY
      const orb1X = centerX + Math.cos(game.angle) * config.orbitRadius
      const orb1Y = centerY + Math.sin(game.angle) * config.orbitRadius
      const orb2X = centerX + Math.cos(game.angle + Math.PI) * config.orbitRadius
      const orb2Y = centerY + Math.sin(game.angle + Math.PI) * config.orbitRadius
      
      // Check collisions
      for (const obs of game.obstacles) {
        // Check orb 1
        const collision1 = checkCollision(orb1X, orb1Y, config.orbRadius, obs)
        if (collision1.hit) {
          game.state = 'gameover'
          game.deadOrb = 1
          game.particles = [...game.particles, ...createSplatter(orb1X, orb1Y, COLORS.orb1)]
          game.splatterMarks.push(createSplatterMark(orb1X, orb1Y, COLORS.orb1, obs.y, obs.height))
          playDeathSound()

          // Notify Flutter app about game end
          if (window.FlutterBridge) {
            window.FlutterBridge.postMessage(JSON.stringify({
              event: 'gameEnd',
              score: game.score,
              highScore: game.highScore
            }))
          }
          break
        }

        // Check orb 2
        const collision2 = checkCollision(orb2X, orb2Y, config.orbRadius, obs)
        if (collision2.hit) {
          game.state = 'gameover'
          game.deadOrb = 2
          game.particles = [...game.particles, ...createSplatter(orb2X, orb2Y, COLORS.orb2)]
          game.splatterMarks.push(createSplatterMark(orb2X, orb2Y, COLORS.orb2, obs.y, obs.height))
          playDeathSound()

          // Notify Flutter app about game end
          if (window.FlutterBridge) {
            window.FlutterBridge.postMessage(JSON.stringify({
              event: 'gameEnd',
              score: game.score,
              highScore: game.highScore
            }))
          }
          break
        }
      }
    }
    
    // Update particles
    game.particles = updateParticles(game.particles, dt)
    
    // Render
    renderGame(ctx, game)
    
    // Continue loop
    animationRef.current = requestAnimationFrame(gameLoop)
  }, [canvasRef])
  
  // Handle resize
  useEffect(() => {
    const updateDimensions = () => {
      const width = Math.min(window.innerWidth, 400)
      const height = Math.min(window.innerHeight, 700)
      setDimensions({ width, height })
    }
    
    updateDimensions()
    window.addEventListener('resize', updateDimensions)
    return () => window.removeEventListener('resize', updateDimensions)
  }, [])
  
  // Initialize game
  useEffect(() => {
    gameRef.current = initGame(dimensions.width, dimensions.height)
  }, [dimensions, initGame])
  
  // Start game loop
  useEffect(() => {
    animationRef.current = requestAnimationFrame(gameLoop)
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [gameLoop])
  
  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault()
        if (gameRef.current?.state === 'idle') gameRef.current.state = 'playing'
        if (gameRef.current?.state === 'gameover') {
          const { width, height } = gameRef.current.config
          gameRef.current = initGame(width, height)
          return
        }
        rotatingRef.current.left = true
        playRotateSound()
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault()
        if (gameRef.current?.state === 'idle') gameRef.current.state = 'playing'
        if (gameRef.current?.state === 'gameover') {
          const { width, height } = gameRef.current.config
          gameRef.current = initGame(width, height)
          return
        }
        rotatingRef.current.right = true
        playRotateSound()
      }
    }
    
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        rotatingRef.current.left = false
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        rotatingRef.current.right = false
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [initGame])
  
  return {
    dimensions,
    handlePointerDown,
    handlePointerUp,
    handlePointerLeave,
  }
}
