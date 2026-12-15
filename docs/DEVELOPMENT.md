# 创意简历开发说明

[试玩互动简历](https://bobiscool.github.io/Creative-Resume-Of-Karl/)

向下滚动鼠标或按住空格前进。触屏上向上滑动。向上滚动可以在当前区域内后退。悬停或点击作品车上的图标可以查看作品，登上屋顶的航天飞机后会自动升空。点成都画里的熊猫可以重播炒菜彩蛋。进入轨道后可以拖动地球。动作音效默认开启，配乐从火箭升空时开始，浏览器限制自动播放时可点击画面或按空格启用。右上角可统一静音。

## 本地预览

使用 Node.js 20 或更新版本、Python 3 和支持 WebGL 2 的浏览器。图集构建通过系统字体绘制字幕，请使用装有中文字体的环境，推荐黑体。

```sh
npm ci
npm run build
npm test
python3 -m http.server 4180 --bind 127.0.0.1 --directory dist
```

打开 <http://127.0.0.1:4180/>。修改源码后重新构建并刷新。网页使用相对路径，可部署在子目录。

## 场景

- `src/route.js` 管理滚动距离、过场、海岸边界与台词。距离单位沿用早期横版场景，在码头和发射台之间加入直梯。
- `scripts/pack.mjs` 只从明确列出的原画、逐帧文件和动画中生成 WebP 图集。`scripts/poses.mjs` 绘制骑行与爬梯姿势。`scripts/motion.mjs` 在构建时用 P2 计算落地和分离轨迹。
- `src/stage.js` 使用 OGL 批量绘制 WebGL 图层。场景之外的图集会释放。角色、字幕、风车、鱼群和电视由同一动画循环驱动。引擎喷流由 `src/plume.js` 按喷口位置实时生成。原有素材按清晰度选择性重采样，字形在构建时用高分辨率渲染。
- `src/kitchen.js` 的彩蛋只在成都出现。`art/stone.png` 保留校石纹理并重新题字。电视只打包安全的单帧插图，配字为玩笑。实习招牌用虚构名称。
- `src/music.js` 用 Web Audio 输出时钟驱动飞行。地面场景只播放动作音效。登船时播放一次原始倒数和发射录音，离地时淡入 16 小节纯音乐循环。两份音频已备好，如需从源音轨重新提取可使用 FFmpeg 和 `node scripts/music.mjs`。
- `src/actions.js` 按场景时间和移动距离触发音效。`src/foley.js` 按需合成并缓存短音频，共用配乐的主音量。
- `src/score.js` 管理 95 BPM 的乐句、非匀速倒数和无线电切点。点火、离地、一级分离、主机关机、外储箱分离、入轨和信封分别在登船音轨约 7.58、9.73、40.12、69.39、70.76、85.59 和 90.64 秒。
- `src/flight.js` 以示意高度估算天空光学厚度。`src/orbit.js` 拉远镜头并按深度分层绘制飞船。时间和画面尺度经过艺术压缩。高度依据 [NASA 航天飞机介绍](https://www.nasa.gov/reference/the-space-shuttle/) 和 [NOAA 大气分层](https://noaa.gov/node/8394) 选择关键点。结尾仅展示信封和 Email。
- `src/earth.js` 使用球体网格、地表和大气着色器。贴图来源和许可见 [credits.txt](../credits.txt)。

## 发布

开发目录保存源文件。GitHub Pages 从 `gh-pages` 根目录发布，该分支只包含 `dist/` 内的构建产物和 `.nojekyll`。发布前运行测试并目视审查图集内容，尤其是视频转帧、海报和字幕。不要将仓库根目录直接作为网站目录。
