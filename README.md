[![简体中文](https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-README-e8542b?style=for-the-badge)](README.md) [![English](https://img.shields.io/badge/English-switch-6b7280?style=for-the-badge)](README.en.md)

# 大胃袋模拟器

一口咬开，看看里面藏着什么；在限定时间内，把热量吃到最高。

在线游玩：https://sdsds222.github.io/bigbelly-game/

itch：https://sdsds222.itch.io/big-belly-simulator

GitHub：https://github.com/sdsds222/bigbelly-game

![大胃袋模拟器主菜单](pictures/menu-zh.png)

一款用 Three.js 做的 3D 进食挑战游戏。每咬一口都会真实挖掉食物的体积，从哪里下口、咬多深，断面就会露出不同的夹心、肥肉或骨头。

## 玩法

- 点击餐盘拿起食物，右键拖动或触屏拖动旋转，滚轮或双指捏合缩放观察。
- 左键点击下口，按住连续咬。嚼完咽下才计分，只有吞下去的才算数。
- 食道负荷满了会噎住，记得喝水；太硬的食物会牙疼，辣的会拖慢下一口，咬到骨头不计分。
- 达到目标热量后可以结算；时间到或胃满会自动结算。结算小人会随累计热量变胖。

![美式快餐 · 芝士汉堡](pictures/gameplay-american-burger.png)

## 模式

- **闯关**：5 家餐厅共 15 关，每关有目标热量和限时。第 15 关达标后会显示「万卡挑战成功！」。
- **无尽**：回转传送带不断上菜，饥饿值持续下降，传送带会越转越快。

## 特色

- 57 道菜、5 家餐厅；每种食材有各自的热量、硬度、水分、辣度和食道负荷。
- 隐藏夹心：鲜肉包的咸蛋黄、麻团的黑芝麻、汉堡和千层面的芝士、大福的榛果酱、猪排的明太子蛋黄酱……沿馅深挖更划算。
- **Marching Cubes 实时撕咬**：每口都按 Marching Cubes 重建被咬开的食物体积，缺口、断面、碎屑和汁滴即时生成，不是播放固定动画。
- 原创配乐与实时合成音效；支持鼠标和触屏，主菜单可切换简体中文 / English。
- 打开后有 4.6 秒片头，点击任意位置或按 Esc 可跳过。

![中式茶楼 · 京味烤鸭](pictures/gameplay-chinese-peking-duck.png)

![无尽模式 · 脆皮烤乳猪](pictures/endless-roast-suckling-pig.png)

更多截图见 `pictures/`。

## 技术

Three.js r180 + WebGL 2，TypeScript（strict），Vite 开发，esbuild 打包成单个约 3.6 MB 的 `index.html`，离线可玩。

食物撕咬效果使用 Marching Cubes 实时重建：每道菜由 96³ 体积场构成，咬到哪块就只重建哪块的网格，缺口和断面随之变化。咬下的体积、热量、食道负荷与咀嚼 / 吞咽时间都按实际咬到的材料计算。配乐与音效随构建内嵌，音效由 Web Audio 实时合成。测试使用 Playwright。

## 运行

下载仓库后双击 `index.html` 即可离线游玩，需要支持 WebGL 2 的浏览器。

开发需要 Node.js 22.12 以上：

```sh
npm ci
npm run dev     # 开发服务器
npm run build   # 类型检查 + 构建 index.html
npm test        # 规则与浏览器交互测试
```

完整规则、数值和验证记录见 [docs/GAMEPLAY.zh.md](docs/GAMEPLAY.zh.md)。

## 说明

游戏中的进食挑战纯属虚构，请勿模仿。现实中请细嚼慢咽，均衡饮食，适量进食。

环境声来自 Bard Edlund 的 [NYC diner 2](https://freesound.org/people/edlundart/sounds/515719/)（CC0）；渲染使用 [Three.js](https://threejs.org/)（MIT）。

作者 sdsds222。开发过程中使用了 Codex 辅助编程。
