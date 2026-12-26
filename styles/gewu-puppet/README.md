# 格物纸偶 · Gewu Puppet

人、马、骑乘三种独立的 SVG 角色。原生 ES Modules，浏览器不需要安装 React、Remotion、字体或图片。随包发布的 `engine.js` 是从格物工坊冻结骨架 v1.0.0 导出的可读 JS；`index.js` 是唯一推荐的调用入口。没有作品脚本、私有角色图或远程数据请求。

## 直接调用

将下面代码保存为 HTML。`v3.8.0` 是风格库版本，不是骨架版本。固定完整版本或提交 SHA，勿用浮动的 `main` 做交片依据。

```html
<div id="stage"></div>
<script type="module">
  import { createHumanoidRig, createHorseRig, createMountedRig } from
    'https://cdn.jsdelivr.net/gh/Smliences/video-style-kit@v3.8.0/styles/gewu-puppet/index.js';

  const rider = createHumanoidRig({ character: 'messenger', age: 'adult', skin: 'armor' });
  const horse = createHorseRig({ gait: 'gallop', coat: 'chestnut' });
  const actor = createMountedRig({ rider, horse });
  const stage = document.getElementById('stage');
  const origin = performance.now();
  let previous = -1;
  function draw(now) {
    const frame = Math.max(0, Math.floor((now - origin) * 30 / 1000));
    if (frame !== previous) actor.render(stage, frame, 30);
    previous = frame;
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
</script>
```

只画一帧：`actor.render(stage, 205, 30)`。在仓库根执行 `python3 -m http.server 8080 --bind 127.0.0.1`，再打开 [本地实验台](http://127.0.0.1:8080/styles/gewu-puppet/demo.html)。[demo.html](demo.html) 用相对导入；请通过 HTTP 打开，勿用 `file://` 加载跨文件模块。jsDelivr 用于提供 JS，不托管可执行 HTML 页面。

## 接口

- `createHumanoidRig(options)`：`character` 默认 `messenger`，或传完整自有角色对象（见入口的字段）；`age` 为 `youth | adult | old`；`skin` 为 `hanfu | armor | skeleton`。`pose` 见 `SKELETON_POSES`，例如 `walk` / `run` / `kneel`；`view` 为 `front | side | back | silhouette`。可传 `weapon`（`none | long_sword | spear | lantern | folding_fan | embroidery_needle`）、`definition`、`ik`、`clip`、`blendToPose`、`poseBlend`。单独展示骑姿时可设 `pose:'ride', view:'side', detail:'far'`；人马组合的精度由马的 `detail` 决定。外部自定义动作和角色应为可信输入。
- `createHorseRig(options)`：`coat` 为 `chestnut | pearl | black`，`gait` 为 `halt | walk | trot | gallop`，默认慢行。`gaitPlan` 优先，例如 `[{startSec:0,gait:'walk'},{startSec:2,gait:'gallop',transitionSec:1.2}]`。时刻为绝对秒，首项从 0 开始，过渡区间不能交叠。`detail:'far'` 适合远景，`skeletonOnly:true` 只看骨架。
- `createMountedRig({rider,horse,...})`：传同一模块创建的人和马。骑乘固定侧身骑姿、鞍座和手脚约束，替代地面姿势、IK 和视角；沿用骑手比例、装束、武器和马的步态计划。`flipX`、`staticPose`、`debug` 按骑乘、马、人顺序取首个已设置的值。使用 `skeletonOnly:true` 看完整的人马骨架。
- `rig.sample(frame,fps=30)` 返回未镜像、未作屏幕缩放的数值，不需要 DOM。人返回 `bones` 和 `locomotion`；马返回 `legs`、`travelX`、`speed`、`saddle`、`bit` 等；骑乘返回 `horse`、`rider`、`mount`、`hand`、`stirrup` 等。`getSkeletonAnchorMap(person.sample(12))` 读取人体关节。人体角度用度，马匹角度用弧度。`HUMANOID_SKELETON`、`SKELETON_POSES`、`HORSE_GAITS` 为内置定义。
- `rig.tree(frame,fps=30)` 为适配器输出 SVG 元素数据（JSX 属性名）；`rig.render(host,frame,fps=30)` 替换专用容器的内容，返回 SVG。每个同时上屏的实例单独创建一次，默认自动区分渐变 ID；跨模块副本或静态合成时传不同的 `scope`（字母、数字、下划线、短横线）。

这是原地侧视纸偶，不是自动移动的 3D 角色。需要平移时，由外层按实际缩放和朝向应用 `travelX`。大场面优先使用远景模式。作品级自定义 React 绘稿和道具继续用制作工程的原生入口。

## 公共资产

v3.8.0 以程序化 SVG 为主，不依赖图片、字体或音频。若未来增加公共资产，必须先满足[公共资产边界](ASSETS.md)中的体积、授权和复用条件；制作工程内部的共享素材仍放在 `gewu-studio/public/assets/_shared/`，不自动进入 CDN。

## 维护

风格库根目录 `npm run check`，无需安装依赖。`engine.js` 只从锁定源码导出，勿手改；改调用层请改 `index.js`，同时更新离线副本并做 SVG / 浏览器验证。骨架版本、风格库版本分别维护。
