# 🕹️ Tic-Tac-Toe Modern Web Game

![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![Web Audio API](https://img.shields.io/badge/Web_Audio_API-Synthesizer-orange?style=flat)
![License](https://img.shields.io/badge/License-MIT-green?style=flat)

A feature-rich, high-performance, and responsive Tic-Tac-Toe web application built with vanilla JavaScript, modern CSS animations, procedural Web Audio sound synthesis, intelligent AI opponents (powered by the Minimax algorithm), full theme customization, and persistent player statistics.

---

## ✨ Features

### 🎮 Game Modes & Gameplay
- **Single Player vs AI**: Challenge the computer across 4 distinct difficulty tiers:
  - 🟢 **Easy**: Random casual moves.
  - 🟡 **Medium**: Balanced tactical decisions with occasional defensive blocks.
  - 🔴 **Hard**: Aggressive strategic positioning and win-line prioritization.
  - 🟣 **Impossible (Master)**: Flawless gameplay powered by the **Minimax Algorithm** (unbeatable).
- **Local Multiplayer (Pass & Play)**: Compete head-to-head with customized player names and dynamic turn indicators.
- **Turn History & Undo**: Interactive turn stack allowing players to trace moves.
- **Confirmation Prompts**: Safety dialogs when restarting or returning to the main menu mid-match.

### 🎨 Design & Custom Theming
- **Curated Themes**:
  - ☀️ **Light Theme**: Clean minimalist aesthetic.
  - 🌙 **Dark Theme**: Sleek, high-contrast dark palette.
  - ⚡ **Cyberpunk Neon**: Vibrant glowing cyan & magenta neon accents.
- **Custom Theme Studio**: Full color picker controls allowing players to customize the board background, grid lines, 'X' mark, 'O' mark, and accent highlights in real-time.
- **Micro-Animations**: Fluid CSS transitions, mark drawing SVG animations, victory stroke effects, and reduced-motion accessibility support.

### 🔊 Audio & Haptics
- **Procedural Sound Synthesizer**: Zero external audio dependencies—all sound effects (move clicks, victory chimes, draw alerts, UI interactions) are dynamically synthesized using the **Web Audio API**.
- **Voice Feedback**: Optional speech synthesis announcing game outcomes and turns.
- **Haptic Vibration**: Tactile feedback on supported mobile devices.

### 📊 Save System & Analytics
- **LocalStorage Integration**: Automatically retains user preferences, volume settings, active theme, and match snapshots.
- **Statistics Dashboard**: Real-time tracking of win/loss/draw rates, win streaks, total matches played, and performance ratios categorized by game mode and AI difficulty.

---

## 🚀 Getting Started

No build tools or package managers required. Simply clone and run directly in any modern web browser.

### Quick Start
```bash
# Clone the repository
git clone https://github.com/jigarsonani1012/tic-tac-toe.git

# Navigate to the project directory
cd tic-tac-toe

# Open index.html in your default browser
# (or open using VS Code Live Server)
```

---

## 📁 Project Structure

```text
tic-tac-toe/
├── index.html       # Semantic HTML5 layout, UI views, modals & dialogs
├── style.css        # CSS variables, typography, layouts, theme engine & animations
├── script.js        # Game engine, Minimax AI, audio synth, storage & UI controllers
├── .gitignore       # Git ignore rules for clean repository state
└── README.md        # Project documentation and feature overview
```

---

## 🧠 AI Algorithm Overview

The impossible difficulty uses the **Minimax decision rule** with depth-score evaluation:
$$\text{Score} = \begin{cases} +10 - \text{depth} & \text{if AI wins} \\ -10 + \text{depth} & \text{if Human wins} \\ 0 & \text{if Draw} \end{cases}$$

This guarantees optimal defensive and offensive play, making the AI mathematically impossible to defeat when playing on Master difficulty.

---

## 🛠️ Built With

- **HTML5**: Semantic tags, accessible ARIA roles, and responsive viewport configuration.
- **CSS3 / Modern CSS**: CSS Custom Properties (variables), Flexbox/Grid layouts, glassmorphism UI, and keyframe animations.
- **Vanilla JavaScript (ES6+)**: Pure client-side architecture without heavyweight framework overhead.
- **Web Audio API**: Real-time oscillator nodes and gain controllers for procedural audio.

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.
