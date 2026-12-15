# Interactive Resume

[试玩互动简历](https://bobiscool.github.io/Creative-Resume-Of-Karl/)

向下滚动鼠标或按住空格前进。触屏上向上滑动。向上滚动可以在当前区域内后退。悬停或点击作品车上的图标可以查看作品，登上屋顶的航天飞机后会自动升空。进入轨道后可以拖动地球。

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
- `src/stage.js` 使用 OGL 批量绘制 WebGL 图层。场景之外的图集会释放。角色、字幕、风车、鱼群、电视和火焰由同一动画循环驱动。
- `src/flight.js` 以高度为坐标插值天空颜色。登船 7 秒后点火，点火后第 22 秒和第 62 秒分离。结尾的信封仅作展示。
- `src/earth.js` 使用球体网格、地表和大气着色器。贴图来源和许可见 [credits.txt](credits.txt)。

## 发布

`master` 保存源文件。GitHub Pages 从 `gh-pages` 根目录发布，该分支只包含 `dist/` 内的构建产物和 `.nojekyll`。发布前运行测试并目视审查图集内容，尤其是视频转帧、海报和字幕。不要将仓库根目录直接作为网站目录。
