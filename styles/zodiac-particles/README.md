# 星座粒子 · Zodiac Particles

通过 HTTP 加载 ES Module。宿主提供 Three.js 和两个叠放的画布。引擎需要 WebGL2，已用 Three.js r172 验证。四个独立特效只需浏览器的 Canvas 2D 和 DOM。

## 加载方式

本地部署请保持 `styles/zodiac-particles/` 与 `../../core/math.js` 的相对路径。jsDelivr 会解析同一版本内的相对导入。下例使用包含基础引擎的已发布提交，使用本次新增导出时请替换为包含这些导出的已推送提交 SHA。

```js
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.172.0/build/three.module.js';
import { createZodiacParticleEngine } from 'https://cdn.jsdelivr.net/gh/Smliences/video-style-kit@455b04864f956243a7d709f95735c2593853ff6b/styles/zodiac-particles/index.js';
```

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
- `engine.resize(1080, 1920, 1)` 同步设置两层画布的逻辑宽高与像素比。竖屏时同步将容器的 CSS 比例改为 `9/16`。像素比默认是 1。构造时任一边为零会延迟绘制，挂载后需调用 `resize`，传入有限正数宽、高和像素比。非法尺寸抛出 `RangeError`。
- 引擎直接将 sRGB 十六进制颜色转换成 0 到 1 的向量。切换 `THREE.ColorManagement.enabled` 不影响着色器的配色，引擎也不会改动该开关。
- 移除画布前调用 `engine.dispose()`，重复调用安全。销毁后调用渲染、调整尺寸或切换接口会抛错。仅当画布由本实例独占时，可在创建选项中指定 `forceContextLoss: true`，或在销毁时传 `engine.dispose({ forceContextLoss: true })` 主动释放 WebGL 上下文。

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

`const sample = createZodiacSampler(THREE, { seed: 7 })` 创建采样器，同一实例复用基础轮廓。`sample('pisces')` 返回独立的 `THREE.BufferGeometry`。用完调用 `geometry.dispose()`。调用 `sample.release()` 或其别名 `sample.dispose()` 可清空轮廓缓存，下次采样会重建缓存。已返回的几何体仍归调用方所有。

| `geometry.attributes` | 分量数 | 含义 |
| --- | --- | --- |
| `position` | 3 | 局部空间顶点。轨迹粒子在顶点着色器中解码角度、高度与半径 |
| `normal` | 3 | 单位法线，用于受光与轮廓高光 |
| `style` | 4 | x 为金属色占比（轨迹粒子用作角速度），y 为亮度，z 为大小，w 为类别 |
| `dust` | 3 | 确定性的相位、延迟和散布随机分量 |
| `weights` | 3 | x 为头冠，y 为眼眸，z 为饰品及宝石。0 表示未标记，1 表示属于该区域 |

`style.w` 的类别依次为 1 皮肤与颈肩、2 头发与衣褶底座、3 五官与金饰、4 头冠与肩部光弧、5 表面逸散粒子、6 环境浮尘、7 轨迹、8 眼眸与饰品星芒、9 冠尖星芒。区域标记和渲染类别可独立使用。

`geometry.userData` 含 `id`（星座 ID）、`peak`（取景用冠顶参考高度）和 `phase`（该模型的固定相位索引）。锚点排在最前，其余区域分批交错。可用 `geometry.setDrawRange(0, n)` 调整细节等级，避免重新采样。

## 共享导出

- `createStarRandom(seed)` 返回确定性伪随机函数，每次调用产生一个位于 `[0, 1)` 的数。
- `ZODIAC_CONSTELLATION_MAPS[id]` 是深度冻结的 `[xs, ys, path]`。坐标范围为 0 到 100，按 `path` 中的点索引顺次连线。
- `ZODIAC_POINT_FRAGMENT_SHADER` 可直接传给 `THREE.ShaderMaterial` 的 `fragmentShader`。自定义顶点着色器需写入 `gl_PointSize`、`varying vec3 lightColor` 和 `varying float star, soft`。

## 独立特效

从同一入口导入绘制函数。传入 `fr = { x: ctx, W: canvas.width, H: canvas.height, t }`，其中 `ctx` 是独立画布的 2D 上下文。位置默认为画面中心，可传像素坐标 `x`、`y`，以及 `scale`、`theme` 和整数 `seed`。尺寸随画面短边缩放，每帧清屏由宿主负责。

| 函数 | 控制参数 |
| --- | --- |
| `drawParticleHeart(fr, { beat: 0.6 })` | 双轨道爱心，`beat` 控制脉动强度 |
| `drawBrakingRuler(fr, { progress: 0.8, target: 75, maximum: 100, unit: 'cm', kick: 0.2 })` | 急刹标尺，返回取整读数。`kick` 控制刹停闪光，`brakingProgress(p)` 可单独取缓动进度 |
| `drawParticleProfiles(fr, { progress: 0.7, spark: 0.5 })` | 镜像侧脸，`progress` 控制靠近，`spark` 控制中心光晕 |
| `drawAnamorphicEye(fr, { side: -1, radius: 60, closeUp: true, flare: 1 })` | 单眼横向星芒，`side` 取 −1 或 1，`beat` 控制脉动，`flare` 控制光斑 |

进度和强度使用 0 到 1。标尺要求 `maximum > 0` 且 `0 <= target <= maximum`。

同一 2D 上下文按最近使用顺序保留至多 16 组种子。眼部星芒的 `radius` 按短边 1080 的设计坐标取值，主光晕和光束都限制在 6 到 151 之间。半径非正或非有限时跳过绘制。

## 验证

在仓库根目录运行 `npm run check`。若安装了 `three` 则自动执行真实几何测试，也可用 `VSK_THREE_PATH=/path/to/three.js npm run check` 指向可信的本地经典脚本（需定义 `THREE`）。两者均缺失时仅跳过真实几何测试，画布与引擎生命周期测试仍会运行。
