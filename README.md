# CatMatch — Real-time Cat Matching

This is the frontend implementation of **CatMatch**, a retro-brutalist real-time multiplayer cat-swiping matching game.

## 📂 Project Structure

```text
cat/
├── client/                  # React + TypeScript + Vite + Tailwind CSS v4
│   ├── src/
│   │   ├── components/      # Stateless presentation components
│   │   ├── pages/           # Lobby, WaitingRoom, Swipe, Results, Leaderboard
│   │   ├── store/           # Zustand slices (user, room, swipe, result)
│   │   ├── types/           # TS definitions
│   │   ├── utils/           # Mock data and helpers
│   │   ├── App.tsx          # Screen view router
│   │   └── index.css        # Tailwind v4 configuration + Neo-Brutalist utility classes
│   └── package.json
└── README.md
```

## 🚀 How to Run the Frontend Preview

We have built a fully interactive mockup system into the Zustand state stores. You can click through the entire game loop—creating rooms, waiting for simulated players to mark ready, swiping on the card stack (with drag support or keybinds), seeing live activity logs, and inspecting AI-generated compatibility results.

1. Navigate to the client folder:
   ```bash
   cd client
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
3. Open the server link in your browser (usually `http://localhost:5173`).

## 🎮 Game Controls (Swipe Screen)
- **Drag gestures**: Drag cards left to skip, right to like, or up to super-like (Framer Motion).
- **Keyboard shortcuts**: 
  - `A`: Skip / Nope
  - `S`: Super Like
  - `D`: Like / Yes
