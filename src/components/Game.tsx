import { useRef, useEffect } from 'react'
import { useGame } from '@/hooks/useGame'

export function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { dimensions, handlePointerDown, handlePointerUp, handlePointerLeave } = useGame(canvasRef)
  
  // Prevent default touch behaviors
  useEffect(() => {
    const preventDefault = (e: TouchEvent) => {
      e.preventDefault()
    }
    
    document.addEventListener('touchstart', preventDefault, { passive: false })
    document.addEventListener('touchmove', preventDefault, { passive: false })
    
    return () => {
      document.removeEventListener('touchstart', preventDefault)
      document.removeEventListener('touchmove', preventDefault)
    }
  }, [])
  
  return (
    <div className="game-container w-full h-full flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="game-canvas touch-none select-none rounded-lg shadow-2xl cursor-pointer"
        onMouseDown={handlePointerDown}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerLeave}
        onTouchStart={(e) => { e.preventDefault(); handlePointerDown(e); }}
        onTouchEnd={(e) => { e.preventDefault(); handlePointerUp(e); }}
        style={{
          maxWidth: '100%',
          maxHeight: '100%',
          touchAction: 'none',
        }}
      />
    </div>
  )
}

export default Game
