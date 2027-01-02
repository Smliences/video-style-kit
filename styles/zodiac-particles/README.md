# 星座粒子 · Zodiac Particles

通过 HTTP 加载 ES Module。宿主提供 Three.js 和两个叠放的画布。引擎需要 WebGL2，已用 Three.js r172 验证。四个独立特效只需浏览器的 Canvas 2D 和 DOM。

## 最小示例

从仓库根目录提供服务。示例中的 `/vendor/three.module.js` 请替换为宿主已有的 Three.js 模块地址。

```html
<style>
  .portrait { position: relative; isolation: isolate; aspect-ratio: 16/9; }
  .portrait canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  #points { mix-blend-mode: screen; }
</style>
<div class="portrait">
  <canvas id="sky" width="1920" height="1080"></canvas>
  <canvas id="points" width="1920" height="1080"></canvas>
</div>
<script type="module">
  import * as THREE from '/vendor/three.module.js';
  import { createZodiacParticleEngine } from './styles/zodiac-particles/index.js';

  const engine = createZodiacParticleEngine(THREE, {
    canvas: document.querySelector('#points'),
    background: document.querySelector('#sky'),
    id: 'libra', theme: 'a', form: 'breath', seed: 0,
  });

  engine.render(1.25);
  const start = performance.now();
  const tick = now => {
    engine.render(1.25 + (now - start) / 1000);
    request = requestAnimationFrame(tick);
  };
  let request = requestAnimationFrame(tick);
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(request);
    engine.dispose();
  }, { once: true });
</script>
```

## 调用约定

- `engine.setSign('leo')` 按 ID 换模型。切换后调用 `render` 更新粒子层。星座连线和轨道绘在底层画布。
- `engine.setTheme('b')` 切换光色。`ZODIAC_THEMES` 与 `getZodiacTheme('A')` 返回的配色均已冻结。A 为星云青蓝 × 鎏金，B 为绯红玫瑰 × 碎钻白，C 为深邃紫罗兰 × 琥珀金。
- `engine.setForm('solid')` 凝聚，`'breath'` 呼吸流光，`'burst'` 爆散重组。可选值见 `ZODIAC_FORMS`。爆散进度默认每秒循环，可传 `progress` 单独控制。
- `engine.render(t, { progress, zoom, yaw, pitch })` 按绝对秒定位，角度用弧度。逐帧导出可传 `t = frame / fps`。相同种子和参数可重复采样，无需从头播放。
- `engine.resize(1080, 1920, 1)` 同步设置两层画布的逻辑宽高与像素比。竖屏时同步将容器的 CSS 比例改为 `9/16`。移除画布前调用 `engine.dispose()`。

```js
engine.setTheme('c');
engine.setForm('burst');
engine.render(2.4, { progress: 0.45 }); // 0 聚合，约 0.45 展开，1 归位
```

## 星座 ID 与采样

`ZODIAC_IDS` 按黄道顺序列出可用 ID。

| ID | 星座 | 头冠 |
| --- | --- | --- |
| `aries` | 白羊 | 螺旋盘角 |
| `taurus` | 金牛 | 流线长角 |
| `gemini` | 双子 | 双星月冕 |
| `cancer` | 巨蟹 | 弧月蟹钳 |
| `leo` | 狮子 | 日轮放射 |
| `virgo` | 处女 | 天使羽翼 |
| `libra` | 天秤 | 星盘天平 |
| `scorpio` | 天蝎 | 蝎尾弧刃 |
| `sagittarius` | 射手 | 星箭光羽 |
| `capricorn` | 摩羯 | 后弯螺纹双角 |
| `aquarius` | 水瓶 | 波浪水环 |
| `pisces` | 双鱼 | 双鱼游环 |

`const sample = createZodiacSampler(THREE, { seed: 7 })` 创建采样器，同一实例复用基础轮廓。`sample('pisces')` 返回独立的 `THREE.BufferGeometry`。读取 `geometry.attributes` 中的 `position`、`normal`、`weights`（头冠、眼眸、饰品三通道掩码）、`style`（金属色占比、亮度、大小、类别）与 `dust`（三个种子分量）。用完调用 `geometry.dispose()`。

## 独立特效

从同一入口导入绘制函数。传入 `fr = { x: ctx, W: canvas.width, H: canvas.height, t }`，其中 `ctx` 是独立画布的 2D 上下文。位置默认为画面中心，可传像素坐标 `x`、`y`，以及 `scale`、`theme` 和整数 `seed`。尺寸随画面短边缩放，每帧清屏由宿主负责。

| 函数 | 控制参数 |
| --- | --- |
| `drawParticleHeart(fr, { beat: 0.6 })` | 双轨道爱心，`beat` 控制脉动强度 |
| `drawBrakingRuler(fr, { progress: 0.8, target: 75, maximum: 100, unit: 'cm', kick: 0.2 })` | 急刹标尺，返回取整读数。`kick` 控制刹停闪光，`brakingProgress(p)` 可单独取缓动进度 |
| `drawParticleProfiles(fr, { progress: 0.7, spark: 0.5 })` | 镜像侧脸，`progress` 控制靠近，`spark` 控制中心光晕 |
| `drawAnamorphicEye(fr, { side: -1, radius: 60, closeUp: true, flare: 1 })` | 单眼横向星芒，`side` 取 −1 或 1，`beat` 控制脉动，`flare` 控制光斑 |

进度和强度使用 0 到 1。标尺要求 `maximum > 0` 且 `0 <= target <= maximum`。
