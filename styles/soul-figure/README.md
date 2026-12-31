# 体积雾灵魂小人 · Soul Figure

零构建、纯 ES Modules 的 2D Canvas 磨砂体积光小人风格包：解析式 **2-Bone IK 双骨逆运动学**、2.5D 球面眼神与眨眼、头部自发光向下衰减磨砂体积着色、暗灰对比群演、`0.36x` 离屏高斯体积雾辉光（与相机矩阵 100% 同步）、镜面水波倒影与三层雾光字幕。不依赖 React、Remotion 或任何外部图片/字体。

## 直接调用（ESM / jsDelivr）

生产环境请固定版本号（例如 `@v3.9.0`），勿长期引用浮动的 `@main`。

```html
<canvas id="stage" width="1080" height="1440"></canvas>
<script type="module">
  import {
    createSoulEpisode,
    drawAtmosphereBase,
    drawLedge,
    drawGroundContact,
    drawSoulCharacter,
    storyCamera,
    storySteps,
    settleStoryStance,
  } from 'https://cdn.jsdelivr.net/gh/Smliences/video-style-kit@v3.9.0/styles/soul-figure/index.js';

  const episode = createSoulEpisode({
    id: 'my-short',
    name: '微 光',
    spacedEn: 'S O U L   F I G U R E',
    line1: '第一句开场情绪字幕',
    line2: '第二句转折字幕',
    punch: '终局一句金句',
    mistRGB: [194, 214, 238],
    accentRGB: [242, 228, 198],
    renderScene({ ctx, bloomCtx, bloomSX, bloomSY, W, H, t, isLand, unit, episode }) {
      const scale = unit * (isLand ? 1.3 : 1.4);
      const floorY = H * 0.76;
      const ground = floorY - 4.5 * scale;
      const steps = storySteps(W * 0.35, W * 0.5, ground, scale, Math.min(1, t / 4), 2);
      settleStoryStance(steps, ground, Math.max(0, Math.min(1, (t - 4) / 0.8)), 11);
      const cam = { W, H, zoom: 1, cx: W * 0.5, cy: H * 0.5 };
      drawAtmosphereBase(ctx, bloomCtx, bloomSX, bloomSY, W, H, t, episode.mistRGB, steps.hipX, steps.hipY);
      storyCamera(ctx, cam);
      drawLedge(ctx, -W * 0.25, floorY, W * 1.5, H * 0.5, episode.mistRGB, 0.4);
      drawGroundContact(ctx, steps.hipX, floorY, 44 * scale, 1, episode.mistRGB);
      drawSoulCharacter(ctx, bloomCtx, bloomSX, bloomSY, {
        ...steps, facing: 1, yaw: 0.2, pitch: -0.1,
        lHand: [steps.hipX - 20 * scale, steps.hipY + 6 * scale],
        rHand: [steps.hipX + 20 * scale, steps.hipY + 6 * scale],
      }, t, { cam });
      ctx.restore();
    },
  });

  const canvas = document.getElementById('stage');
  episode.render(canvas.getContext('2d'), 6.0, canvas.width, canvas.height);
</script>
```

在仓库根执行 `python3 -m http.server 8080 --bind 127.0.0.1` 后打开 [本地演示台](http://127.0.0.1:8080/styles/soul-figure/demo.html)，支持 `3:4`、`9:16`、`16:9` 三画幅实时切换。

## 40 行 Remotion 薄壳接法（无需改写骨骼为 React DOM）

```tsx
import React, { useEffect, useRef } from 'react';
import { AbsoluteFill, Audio, useCurrentFrame, useVideoConfig } from 'remotion';
import { renderSoulFrame } from 'video-style-kit/styles/soul-figure/index.js';

export const SoulFigureCanvas: React.FC<{ episode: any; audioSrc?: string }> = ({ episode, audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) renderSoulFrame(ctx, frame / fps, width, height, episode);
  }, [frame, fps, width, height, episode]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#05060a' }}>
      <canvas ref={ref} width={width} height={height} style={{ width: '100%', height: '100%' }} />
      {audioSrc ? <Audio src={audioSrc} /> : null}
    </AbsoluteFill>
  );
};
```

## 导出清单

- **骨骼与角色（`rig.js`）**：`solveTwoBoneIK`、`computeRigGeometry`、`drawTaperedLimb`、`drawSoulEyes`、`drawSoulCharacter`、`drawShadowCharacter`、`drawStoryGuest`、`storySteps`、`settleStoryStance`、`drawPlantedHeels`、`easeInCubic`、`springDecay`
- **舞台与雾光（`stage.js`）**：`createAtmosphereFields`、`createDustField`、`createFireflyField`、`DEFAULT_DUST`、`DEFAULT_FIREFLIES`、`getBloomBuffer`、`compositeBloom`、`storyCamera`、`storyGlow`、`drawAtmosphereBase`、`drawGroundContact`、`drawLedge`、`drawDriftingDust`、`drawMirrorWaterSurface`、`drawWaterlineShimmer`、`withWaterMirror`、`drawWaterRipples`、`drawConstellation`、`roundRectPath`、`drawStar4`、`drawVignette`、`drawFilmGrain`
- **字幕排版（`typography.js`）**：`SOUL_FONTS`、`DEFAULT_TYPOGRAPHY_TIMINGS`、`drawFogTypography`
- **单期运行器（`episode.js`）**：`createSoulEpisode`、`renderSoulFrame`
