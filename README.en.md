[![简体中文](https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-switch-6b7280?style=for-the-badge)](README.md) [![English](https://img.shields.io/badge/English-README-e8542b?style=for-the-badge)](README.en.md)

# Big Belly Simulator

Take a bite. See what's hidden inside. Eat the most calories within the time limit.

Play online: https://sdsds222.github.io/bigbelly-game/

![Big Belly Simulator main menu](pictures/menu-en.png)

A 3D browser eating-challenge game built with Three.js. The food isn't a flat sprite: every bite carves a real chunk out of the dish, so where you bite and how deep you go changes the cross-section and reveals the fillings, fat or bone underneath.

Hunt for fillings, dodge the bones, count your calories and keep your throat load under control. Eating is a skill.

- Download the repo and open `index.html` to play offline in any browser with WebGL 2.
- Mouse and touch controls; switch between Simplified Chinese and English at the bottom-right of the main menu.
- 15 campaign stages plus Endless mode, 57 dishes, 5 restaurants.
- A 4.6-second intro plays on load; click anywhere or press Esc to skip.

## Gameplay

1. Click a plate to pick up the food. Hold right-click (or drag on touch) to rotate it. Scroll or pinch to zoom the held food in and out; the reticle and bite hit area scale with it.
2. Aim the reticle where you want to bite. Left-click for one bite; hold to keep biting. The reticle outline fills with chewing/swallowing progress (orange = chewing, cyan = swallowing); the translucent liquid inside is throat load.
3. A bite only counts after it is chewed and swallowed. You can switch plates or rotate in the meantime, but can't bite again until it's done.
4. Throat load rises with solid food. Near the limit the reticle turns orange/red and you may choke. Tough food makes your teeth ache, spice slows your next bite, and biting into bone only leaves a dent, crumbs and a clonk — no score.
5. Click the glasses to drink. The left glass is bottomless water (24 stomach space per sip, clears load); the right glass is the restaurant special (12 stomach space per sip, limited refills, a small amount of calories).
6. Once you reach the calorie target, tap "Finish" to clear the stage or keep eating for a high score. Time out or a full stomach settles automatically. The results character grows with your cumulative calories; drag to rotate it and tap to change pose.

On your first play, try biting the cheeseburger where the cheese meets the patty.

## Modes

**Campaign**: 5 restaurants × 3 stages = 15 stages (Diner, Tea house, Indian kitchen, Taqueria, Sushi bar). Each stage has a calorie target and countdown, with a stomach capacity of 180. The clock starts when you press Start or pick up your first plate, turns red in the last 10 seconds, and pauses while Help or the main menu is open. Progress is saved per stage in the browser; a replay overwrites that stage's record. Double-click or double-tap the bottom-right corner of the main menu to reveal the Lab button and try all 15 stages without affecting real progress. Clearing stage 15 shows the "10,000 kcal challenge complete!" message, a health reminder and a demo thank-you. "10,000 kcal" is the name of the challenge; the calorie total shows your actual score.

**Endless**: no time limit and no stomach limit. The conveyor keeps bringing food.

- Hunger starts at 100 and drains faster over time (7.1 to 15.8 per second). Every kcal restores 0.72 hunger, up to 21 per bite. At zero the run ends.
- Every 5 plates include one bonus, rotating Watermelon → Caramel flan → Cola. Melon flesh and flan reduce load; Cola clears it instantly. The belt keeps speeding up.
- Every other batch has a limited dish: Roast suckling pig, Cyclops pudding or Black donut burger. A gold outline marks the current plate; switching it, putting it down or rotating the screen won't reset its position.
- Your character's size in Endless depends only on the current run's calories, and the best record is saved in the browser.

## Features

- **Every bite removes real volume**: each dish is a volume field; bite marks, cross-section materials, crumbs and juice are generated on the fly instead of playing a canned animation.
- **Hidden fillings**: salted egg yolk in the pork bun, black sesame in the sesame ball, cheese in the burger and lasagna, hazelnut praline in the matcha mochi, mentaiko mayo in the pork cutlet, salmon mayo in the onigiri... Two servings of the same dish can hide their filling in different places. Digging along a filling usually earns far more calories per unit of stomach space than grazing on the surface.
- **57 dishes**: five restaurants plus conveyor-only specials. Each ingredient has its own calorie, density, hardness, moisture, spiciness and throat-load parameters; chewing and swallowing times come from what you actually bit off.
- **A body that reacts**: stomach capacity, throat load, choking, toothache and spice all affect your pace. The dialogue box shows the character's thoughts and reactions, with heart effects.
- **A results character that grows**: starts from the body size accumulated across previous stages and grows with this run's calories; drag to rotate it and tap to change pose.
- **A burger you can bite**: the main menu is a giant burger with the buttons on different layers; clicking one bites off the button and that part of the burger. You can nibble the top bun to try the food without affecting progress.
- **Original sound**: the five restaurants and the conveyor each have a 32-second original instrumental loop, plus a 41-second diner crowd and crockery ambience. Bite sounds are mixed in real time from the actual ingredients (crispy, tearing or wet); choking, burping and clearing the game each have their own sound. Audio is embedded in the page and works offline.
- **Made to run locally**: models, materials and sound are generated or embedded; no network is needed at runtime.

## Screenshots

![Diner · Cheeseburger](pictures/gameplay-american-burger.png)

![Diner · Berry cake](pictures/gameplay-american-cake.png)

![Bite reticle and throat load](pictures/gameplay-american-cake-bite.png)

![Tea house · Peking duck](pictures/gameplay-chinese-peking-duck.png)

![Taqueria · Beef quesadilla](pictures/gameplay-mexican-beef-quesadilla.png)

![Sushi bar · Salmon nigiri](pictures/gameplay-japanese-salmon-nigiri.png)

![Endless · Roast suckling pig](pictures/endless-roast-suckling-pig.png)

![Endless · Cyclops pudding](pictures/endless-cyclops-pudding.png)

![Main menu in Simplified Chinese](pictures/menu-zh.png)

## Tech

- Three.js r180 / WebGL 2. Food, tableware and restaurant scenes are modelled in code; no external models or textures.
- Each dish uses a 96³ grid (24³ blocks). A bite runs Marching Cubes only on the affected blocks, estimates the volume removed per ingredient from occupancy changes, and uses it for calories, stomach space, throat load and chewing/swallowing times.
- Cross-section materials depend on the ingredient type; a mixed bite yields meat fibres, crumbs or juice drops from what was actually removed. Detached fragments are checked by connectivity. Pieces under 3 cm³ without bone become scraps and score nothing.
- Sound effects are synthesised live with Web Audio. The five restaurants and the conveyor each have one 32-second loop, plus a 41-second ambience. Audio is embedded at build time as data URLs.
- TypeScript strict + Vite 7 for development, esbuild for the build. `build.mjs` outputs a single ~3.6 MB `index.html`.
- Playwright tests cover desktop and touch input, scoring, the 15-stage feasibility simulation, offline audio and layout. Continuous biting on the dev machine at 1440×900 in headless Chrome: 143 FPS average, 95% of frame intervals ≤ 7.1 ms.

Source: `foods.ts` (geometry, materials and parameters for the 57 dishes), `volume.ts` (volume field and bite volume accounting), `surface.ts` (cross-section materials and lighting), `main.ts` (interaction, menus and results), `rules.ts` / `sound.ts` (rules and sound), `figure.ts` / `kitchen.ts` / `lobby.ts` (results character, scene and main-menu taste-test model), `locale.ts` (Chinese and English UI text).

## Running

Download the repo and open `index.html` in the root folder. Single file, works offline.

Development requires Node.js 22.12+:

```sh
npm ci
npm run dev     # Vite dev server
npm run build   # type check + build index.html / dist/index.html
npm test        # rule and browser interaction tests; needs local Chrome
```

Other tests: `node ending.test.mjs` (intro, skip, completion message), `node music.test.mjs` (offline audio, Edge), `node plates.test.mjs`, `node settings.test.mjs`, `node zoom.test.mjs` (wheel/pinch zoom and hit areas). Full rules, numbers and verification notes (Chinese): [docs/GAMEPLAY.zh.md](docs/GAMEPLAY.zh.md).

## Health note and credits

> The eating challenges in this game are fictional. Please do not imitate them. In real life, chew slowly, eat a balanced diet in sensible portions, and take care of yourself.

- The crowd and crockery ambience is adapted from [NYC diner 2](https://freesound.org/people/edlundart/sounds/515719/) by Bard Edlund (edlundart), licensed under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). It was cut, layered, filtered and level-adjusted into a 41-second loop.
- Rendering uses [Three.js](https://threejs.org/) (MIT License); its licence text is embedded in the build output.
- Game design, code, original music and the rest of the content by sdsds222.
- Codex was used to assist with programming during development.
