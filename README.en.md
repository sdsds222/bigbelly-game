# Big Belly Simulator · 10,000 kcal Challenge

[简体中文](README.md) · **English**

[Play online](https://sdsds222.github.io/bigbelly-game/) · [Bilibili Toy](https://www.bilibili.com/toy/IEDQmHDBPww2mH9Z/index.html) · [itch.io](https://sdsds222.itch.io/big-belly-simulator) · [Screenshots](pictures/)

**Gameplay video** · [YouTube](https://www.youtube.com/watch?v=GupPLncZ2w4) · [Bilibili](https://www.bilibili.com/video/BV1Sb2mzDELC)

Big Belly Simulator is a 3D strategy game built with Three.js. In the campaign, your goal is to score as many calories as possible before you run out of time or stomach space. Pick up a dish, rotate it, zoom in and take a bite anywhere you like. Each bite carves away part of the model and reveals a fresh cross-section. What you see helps you decide where to bite next, when to switch dishes and how to make the most of your remaining stomach space.

**57 dishes · 5 restaurants · 15 campaign stages · Endless mode**

Play with a mouse or touchscreen in any browser that supports WebGL 2. The game is available in English and Simplified Chinese.

![A cheeseburger and side dishes at the American diner](pictures/gameplay-american-burger.png)

## Where you bite matters

You could work your way through a cheeseburger from the top, or turn it sideways and follow the seam between the patty and the cheese. On a Peking duck, look for crisp skin with a layer of fat underneath. A matcha mochi might hide its hazelnut filling off to one side. Once you spot it, adjust your angle to follow it.

The table shows the calories earned per unit of stomach space in a fixed test sample. Each approach used five bite attempts, excluding drinks. Values are in game kcal/cm³.

| Dish | Bites spread across the surface | Bites targeting a calorie-dense layer |
| --- | ---: | ---: |
| Cheeseburger | 1.81 | 2.86 |
| Matcha mochi | 2.06 | 4.11 |

Following the hazelnut filling nearly doubled the score per unit of stomach space in this sample. But chewing and swallowing take time. **Only bites swallowed before the timer runs out count.** With seconds left, switching to something easier to chew can pay off.

| Before the first bite | After a bite |
| :---: | :---: |
| ![An intact strawberry cake](pictures/gameplay-american-cake.png) | ![The layers exposed by biting into the cake](pictures/gameplay-american-cake-bite.png) |

## Game modes

### Campaign

Visit an American diner, a Chinese tea house, an Indian restaurant, a Mexican cantina and a Japanese izakaya. Each restaurant has three stages. Dishes and ingredient placement stay consistent when you replay a stage, so you can compare different routes through the same meal.

- **Scoring.** Reach the calorie target within the time and stomach limits. Once you reach the target, finish immediately or keep playing for a higher score. The stage ends automatically when time or stomach space runs out.
- **Pacing.** Throat load falls as you rest. If it fills up, you need a drink to continue. Water is unlimited. The house special adds calories but comes in limited servings. Both take up stomach space.
- **Progress.** Your browser saves each cleared stage. The character on the results screen changes shape as your cumulative score rises. Clearing a stage again replaces its previous score.

### Endless

A conveyor belt delivers a steady stream of dishes. There is no time limit or stomach cap. Keep your hunger meter above zero to survive.

Even while you inspect a dish, its plate keeps moving. Once it leaves the screen, you can no longer take another bite. As the belt speeds up, easy sources of calories become scarce. Watch for watermelon, flan and cola to relieve throat load.

| Tea house · Peking duck | Endless · Roast suckling pig |
| :---: | :---: |
| ![Peking duck at the tea house](pictures/gameplay-chinese-peking-duck.png) | ![Roast suckling pig on the conveyor belt](pictures/endless-roast-suckling-pig.png) |

## Controls

| Action | Mouse | Touch |
| --- | --- | --- |
| Pick up a dish, switch plates or drink | Click a plate or cup | Tap a plate or cup |
| Bite once / keep biting | Left-click / hold | Tap / hold |
| Rotate | Right-drag | Drag with one finger |
| Zoom | Scroll | Pinch |
| Put down | Click empty space or press Esc | Tap empty space |

The rim of the mouth cursor tracks chewing and swallowing. The fill level inside shows throat load. After each swallow, floating labels identify the ingredients in that bite. Larger labels indicate a greater share of the volume.

## How it works

The renderer and the scoring system share the same volume data. Each bite updates the visible geometry and measures how much of each ingredient was removed.

1. [foods.ts](foods.ts) generates dish shapes, layers and pockets of filling. It defines ingredient properties such as density, calorie content, hardness and toughness.
2. [volume.ts](volume.ts) represents each dish as a grid of 96³ cells. Resistance along the bite path determines penetration depth. Marching Cubes then rebuilds only the affected blocks of 24³ cells. [surface.ts](surface.ts) shades the exterior and exposed layers.
3. [rules.ts](rules.ts) uses the volume removed from each ingredient to calculate calories, chewing time, swallowing time and throat load. [sound.ts](sound.ts) synthesizes bite, chew and scoring effects with Web Audio.

See the [gameplay and testing notes](docs/GAMEPLAY.zh.md) for stage parameters, ingredient values and test methods (in Chinese).

## Offline play and development

To play offline, download and extract the repository, then open the root `index.html` in a browser. It includes all scripts, styles and audio. No installation or local server is required.

For development, install Node.js 22.12+ and npm. Run these commands from the repository root to start the Vite development server.

```sh
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run build` | Run strict TypeScript checks, then use esbuild to generate `index.html` and `dist/index.html`. |
| `npm test` | Rebuild the game, run rules and bite simulations, then test desktop and emulated touch interactions with Playwright. Requires Google Chrome. |

Edit [game.template](game.template) and [style.css](style.css) for interface changes. The build overwrites both generated HTML files.

## Credits

- Created by **sdsds222** with programming assistance from Codex.
- 3D rendering by [Three.js r180](https://threejs.org/) (MIT).
- Each restaurant and the conveyor belt have an original instrumental track. Restaurant ambience is adapted from [NYC diner 2](https://freesound.org/people/edlundart/sounds/515719/) by Bard Edlund ([CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)).

> Calories, stomach capacity and physical responses are gameplay abstractions. Please do not imitate the eating challenges or use the game for nutritional or medical advice.
