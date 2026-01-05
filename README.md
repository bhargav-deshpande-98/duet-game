# Duet

A mobile-first clone of the popular "Duet" game built with React, TypeScript, and HTML5 Canvas. Two orbs orbit around a center point, and you must rotate them to avoid descending obstacles.

## Game Mechanics

- **Two orbs** (red and cyan) are connected on opposite sides of a circle
- **Tap left side** → Both orbs rotate counter-clockwise
- **Tap right side** → Both orbs rotate clockwise
- **Avoid obstacles** descending from the top
- **Death** → Orb hits an obstacle, creating a splatter effect

## Obstacle Types

| Type | Description |
|------|-------------|
| **Single** | One gap, centered or slightly offset |
| **Offset Left** | Gap positioned to the left |
| **Offset Right** | Gap positioned to the right |
| **Double** | Two smaller gaps |
| **Narrow** | Smaller gap, requires precision |
| **Wide** | Larger gap, easier to pass |

## Features

- 🔴🔵 **Dual orb** control system
- 🎯 **Precision rotation** mechanics
- 📈 **Progressive difficulty** (speed increases, obstacles get harder)
- 💥 **Splatter effect** when you die (iconic Duet feature!)
- ✨ **Particle effects** on death
- 🔊 **Sound effects**
- 📱 **Mobile-optimized** touch controls
- ⌨️ **Keyboard support** (Arrow keys or A/D)
- 🏆 **High score** persistence

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- HTML5 Canvas
- Web Audio API

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Controls

| Platform | Left Rotation | Right Rotation |
|----------|---------------|----------------|
| **Mobile** | Tap left side | Tap right side |
| **Desktop** | ← Arrow or A | → Arrow or D |

## Project Structure

```
src/
├── components/     # React components
│   ├── Game.tsx   # Main game component
│   └── ui/        # UI components
├── hooks/         # Custom React hooks
│   └── useGame.ts # Game logic hook
├── lib/           # Utilities and helpers
│   ├── game/      # Game engine modules
│   └── utils.ts   # General utilities
├── pages/         # Page components
└── App.tsx        # Root component
```

## License

MIT
