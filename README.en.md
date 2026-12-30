[![简体中文](https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-switch-6b7280?style=for-the-badge)](README.md) [![English](https://img.shields.io/badge/English-README-e8542b?style=for-the-badge)](README.en.md)

# Big Belly Simulator

Take a bite. See what's hidden inside. Eat the most calories within the time limit.

Play online: https://sdsds222.github.io/bigbelly-game/

itch.io: https://sdsds222.itch.io/big-belly-simulator

GitHub: https://github.com/sdsds222/bigbelly-game

![Big Belly Simulator main menu](pictures/menu-en.png)

A 3D eating game built with Three.js. Every bite carves a real chunk out of the food, so where you bite and how deep you go changes the cross-section and reveals fillings, fat or bone.

## Gameplay

- Click a plate to pick up the food. Hold right-click or drag to rotate; scroll or pinch to zoom in on the held food.
- Left-click to bite, hold to keep biting. Only what you chew and swallow counts.
- A full throat load makes you choke — drink some water. Tough food hurts your teeth, spice slows your next bite, and bones score nothing.
- Once you reach the calorie target you can finish; time or a full stomach settles automatically. Your results character grows with your cumulative calories.

![Diner · Cheeseburger](pictures/gameplay-american-burger.png)

## Modes

- **Campaign**: 15 stages across 5 restaurants, each with a calorie target and time limit. Clear stage 15 to see the "10,000 kcal challenge complete!" message.
- **Endless**: a conveyor keeps bringing dishes while your hunger drains and the belt speeds up.

## Features

- 57 dishes across 5 restaurants; every ingredient has its own calories, hardness, moisture, spice and throat load.
- Hidden fillings: salted egg yolk in the pork bun, black sesame in the sesame ball, cheese in the burger and lasagna, hazelnut praline in the matcha mochi, mentaiko mayo in the pork cutlet... Digging along a filling pays off.
- **Real-time Marching Cubes bites**: each bite rebuilds the bitten volume with Marching Cubes, generating the bite mark, cross-section, crumbs and juice on the fly — no canned animation.
- Original music and real-time sound effects; mouse and touch support; switch between English and Simplified Chinese in the main menu.
- A 4.6-second intro plays on load; click anywhere or press Esc to skip.

![Tea house · Peking duck](pictures/gameplay-chinese-peking-duck.png)

![Endless · Roast suckling pig](pictures/endless-roast-suckling-pig.png)

More screenshots in `pictures/`.

## Tech

Three.js r180 + WebGL 2, TypeScript (strict), Vite for development, esbuild bundling everything into a single ~3.6 MB `index.html` that works offline.

Food tearing is rendered with Marching Cubes in real time: each dish is a 96³ volume field, and each bite rebuilds only the affected blocks so the bite mark and cross-section update immediately. Bite volume, calories, throat load and chewing/swallowing times all come from the ingredients actually bitten off. Music and sound effects are embedded at build time; effects are synthesised live with Web Audio. Tests use Playwright.

## Running

Download the repo and open `index.html` to play offline in a browser with WebGL 2.

Development requires Node.js 22.12+:

```sh
npm ci
npm run dev     # dev server
npm run build   # type check + build index.html
npm test        # rule and browser interaction tests
```

Full rules, numbers and verification notes (Chinese): [docs/GAMEPLAY.zh.md](docs/GAMEPLAY.zh.md).

## Notes

The eating challenges in this game are fictional. Please do not imitate them. In real life, chew slowly, eat a balanced diet in sensible portions, and take care of yourself.

Crowd and crockery ambience from Bard Edlund's [NYC diner 2](https://freesound.org/people/edlundart/sounds/515719/) (CC0); rendering uses [Three.js](https://threejs.org/) (MIT).

Created by sdsds222. Codex assisted with programming during development.
