# Changelog

所有值得关注的公开变化记录在这里。公共包通过 Git tag 发布；生产环境请固定具体版本，不要依赖 `main`。

## 3.10.1 (Unreleased)

- 修复星座粒子的 sRGB 配色、头冠星芒法线、眼部星芒半径和多种子缓存。支持零尺寸挂载、释放采样缓存和幂等销毁。
- 从公共入口导出 `ZODIAC_CONSTELLATION_MAPS`、`createStarRandom` 和 `ZODIAC_POINT_FRAGMENT_SHADER`。增加引擎、特效及真实 Three.js 采样测试。

## 3.10.0 (Unreleased)

### Added

- 新增 [Zodiac Particles](styles/zodiac-particles/README.md) 风格包，提供十二星座几何采样器、三套光色、三种 WebGL2 粒子形态和四个独立 Canvas 2D 特效。Three.js 由宿主传入。

## [3.9.0] - 2027-01-01

### Added

- 新增 `styles/soul-figure/` 零构建、纯 ES Module 体积雾灵魂小人风格包（`rig.js`、`stage.js`、`typography.js`、`episode.js`、`index.js`）。
- 导出解析式双骨 IK（`solveTwoBoneIK`、`computeRigGeometry`）、头部自发光磨砂主角（`drawSoulCharacter`）、暗灰对比群演（`drawShadowCharacter`、`drawStoryGuest`）及锁地步态/站姿收稳原语（`storySteps`、`settleStoryStance`、`drawPlantedHeels`）。
- 导出相机同步的 `0.36x` 离屏高斯体积雾辉光（`getBloomBuffer`、`storyCamera`、`compositeBloom`）、镜面水波倒影（`withWaterMirror`、`drawWaterRipples`）、参数化星座连线（`drawConstellation`）与可配置三层雾光字幕（`drawFogTypography`）。
- 新增声明式单期运行器 `createSoulEpisode()` / `renderSoulFrame()`、离线交互演示页 [Soul Figure 演示台](styles/soul-figure/demo.html)、Remotion 薄壳接法文档、冻结契约 `STYLE.md` + `soul-figure-v1.lock.json` 与 `scripts/soul-figure.test.mjs` 单元测试。

## [3.8.0] - 2026-12-26

### Added

- 新增 `styles/gewu-puppet/` 零构建、纯 ES Module 公共风格包。
- 新增 `createHumanoidRig()`、`createHorseRig()`、`createMountedRig()` 三个创建入口。
- 支持人物 20 节点骨架、九种内置姿势、正/侧/背/剪影投影、年龄、服装、武器、IK、动作混合和自定义比例。
- 支持马匹 `halt`、`walk`、`trot`、`gallop` 四种步态，以及基于绝对秒的 `gaitPlan` 变速。
- 支持骑乘鞍座、握缰、脚蹬、镜像、静帧采样、SVG tree 输出和 DOM render。
- 支持 `detail: 'full' | 'far'` 远景精简绘制和实例 `scope` 隔离 SVG resource ID。
- 增加 [Gewu Puppet 离线实验台](styles/gewu-puppet/demo.html) 和公共接口文档。

### Included fixes

- 合入 v3.7.1 的 feather-wing、origami-paper、rimlit-actor 修复：移除隐式 `W/H` 依赖、补充 origami WebGL 资源释放、修正 silhouette puppet 细节。
- 修复独立 ESM 适配器中 shadow SVG tree 的跨帧/跨实例可变状态污染。
- 补齐独立骑姿的 `detail: 'far'` 入口和回归覆盖。

### Verification

- `npm run check`：34 个 JS 文件、6 个 HTML 场景、6 项 Gewu 测试通过。
- 与 `gewu-studio` 离线适配器逐字节核对。
- v3.8.0 CDN 在 1920×1080、1080×1920、390×844、320×680 四种视口通过。
- 关键帧 PNG 与本地实现一致，浏览器无 console、模块或网络错误。

## [3.7.1]

- 修复 feather-wing 的隐式全局尺寸依赖。
- 为 origami paper 增加 WebGL 资源释放入口。
- 修正 rimlit actor 的细节和兼容性问题。

[3.9.0]: https://github.com/Smliences/video-style-kit/releases/tag/v3.9.0
[3.8.0]: https://github.com/Smliences/video-style-kit/releases/tag/v3.8.0
