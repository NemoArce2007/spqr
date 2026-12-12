<p align="center">
  <img src=".github/assets/spqr-flag.svg" alt="红底金色月桂环 SPQR 旗帜" width="156" />
</p>
<h1 align="center">SPQR · 罗马史 3D 交互地图</h1>
<p align="center"><a href="https://spqr.yu3jia.top/">打开罗马地图</a></p>

**现阶段目标是打造一张覆盖罗马史所有时期的 3D 交互式地图。** 我们从奥古斯都统治末年的公元 14 年出发，逐步复原不同时代的疆域、城市与建筑，让大家能在同一地点对照历史变迁。欢迎对罗马史、考古、三维建模或前端开发感兴趣的小伙伴[提交 PR](https://github.com/NemoArce2007/spqr/compare)，一起把地图补全！

当前版本使用 Three.js / WebGL、React、TypeScript 与 Vite 构建。你可以从地中海全图进入罗马城、雅典卫城和庞贝的两个街区，也可以单独端详奥古斯都像。目前开放的是奥古斯都时期，其他时期尚未上线。

## 本地运行

建议使用 Node.js 22.19 或更新的兼容版本。

```sh
npm ci
npm run dev
```

`npm run build` 执行 TypeScript 检查并生成 `dist/`，`npm run preview` 可预览生产构建。运行 `npm run portable` 后，可直接用支持 WebGL 2 的浏览器打开 `outputs/罗马帝国·奥古斯都时期.html`。单文件内含地形、字体、建筑和雕像，查阅外部史料时才需联网。

## 浏览地图

[罗马城](https://spqr.yu3jia.top/#/rome) · [雅典卫城](https://spqr.yu3jia.top/#/district/athens) · [庞贝竞技场区](https://spqr.yu3jia.top/#/district/pompeii) · [庞贝剧场区](https://spqr.yu3jia.top/#/district/theatres) · [奥古斯都像](https://spqr.yu3jia.top/#/statue)

点击底栏「各地名胜」可直接进入六座城市的三维内容。也可在帝国图上点击带立方体标记的城市，展开场景或单体模型。点击红色罗马标记进入罗马城。左上角的城市导览可在全城、广场、帕拉丁山、台伯河和战神广场等区域之间切换。古迹名录分为重点复原、城市、地点索引和文献条目。地点索引里的圆点仅表示研究位置。没有可靠坐标的条目直接链接到原文。

- 地图上左键拖动平移，右键拖动旋转，滚轮缩放。触屏上单指平移、双指缩放或旋转。指南针指向北方，点击可正北朝上。
- 单体与雕像视图中单指或左键拖动旋转，右键平移。可切换侧光查看雕刻起伏。雕像默认正交平视，近处与远处采用同一比例。切换「透视」可在原角度对比近大远小的效果。
- 按 `/` 搜索，按 `Esc` 返回。页面地址中的片段标识地点，如 `#/rome/109`、`#/district/athens`、`#/district/pompeii`、`#/district/theatres`、`#/model/35`、`#/statue/armor`。`#/landmarks` 直接打开「各地名胜」。

## 赞助商

<table>
  <tr>
    <td align="center" valign="middle" width="160">
      <a href="https://yu3jia.top/"><img src=".github/assets/sponsors/gpt.svg" alt="GPT" width="30" />&nbsp; <img src=".github/assets/sponsors/claude.svg" alt="Claude" width="30" />&nbsp; <img src=".github/assets/sponsors/gemini.png" alt="Gemini" width="30" /></a>
    </td>
    <td valign="middle">
      感谢<strong>御三家</strong>为本站提供域名解析和代码托管支持。御三家提供 GPT、Claude、Gemini、Grok 等海外 AI 会员代充服务。<a href="https://yu3jia.top/">访问御三家</a>
    </td>
  </tr>
</table>

## 参与贡献

一条有出处的地名纠正、一座建筑的平面图或一次移动端交互改进，都可以成为第一份贡献。[提 Issue](https://github.com/NemoArce2007/spqr/issues/new) · [提交 PR](https://github.com/NemoArce2007/spqr/compare)

### 提交 PR

1. 说明涉及的时期、地点和改动。史实或模型调整请附文献、图版页码或馆藏链接，区分有据可查的部分和推定部分。
2. 提交图像、模型或数据时注明来源和使用许可。涉及画面变化时，尽量附上同一视角下的前后对比截图。
3. 运行 `npm run check` 和 `npm run build`，说明测试过的浏览器、视窗尺寸与已知限制。

## 年代与精度

取奥古斯都统治末年作为统一截面。没有把后来修建的弗拉维圆形竞技场、图拉真广场、奥勒良城墙或今天的万神殿圆顶放进城中。全图包含 33 座城市，覆盖范围如下。

| 城市 | 可探索的内容 |
| --- | --- |
| 罗马 | 城区漫游，80 处建筑、遗址及空间 |
| 雅典 | 卫城 7 处，帕特农神庙可单独查看 |
| 庞贝 | 东南部竞技场区 3 处、剧场区 6 处，圆形竞技场可单独查看 |
| 亚历山大里亚、埃梅里塔、阿里米努姆 | 灯塔、剧场和拱门，各一座独立模型 |
| 其余 27 城 | 城市位置和文字介绍 |

共计 99 处三维地点，另有奥古斯都像。雅典与庞贝的两个独立视图和各自分区中的建筑使用同一份几何，只计一次。分区左上角的「导览」列出本区全部地点，标签在空间不足时自动避让。庞贝两区可通过左下角按钮切换，未连接中间未复原的街坊。

罗马城有 80 个可选的建筑、公共空间或遗址表达。复合建筑的组成部分可分别选取，数目包括广场和水体。它们是依据已知平面、遗迹、文字及类型学制作的简化几何复原。个别条目只能表示台基、体量或剖面。未知的浮雕与彩绘不作补绘。没有穷尽当时所有古迹，也没有将所有资料条目都解释成建筑。

- Digital Augustan Rome 的 463 条目录记录包含道路、地貌、遗址及专题。362 条提供坐标。项目保留地名、点位、类型、编号和原文链接，不包含其地图底图、照片或文章正文。拉丁名称和索引编号沿用该目录，点位按罗马当地的长度近似折算为米。模型中心与研究标记并不总是重合。
- 台伯河、丘陵、道路和街区仅用于理解空间关系。道路、植被和无单独档案的普通房屋可通过图层中的“推定街区与植被”整体关闭。推定街道按大致通行方向绘制，房屋由固定种子的规则填充，不能据此判断某一地块的真实历史用途。
- 雅典和庞贝用独立的局部坐标系。参考考古平面图估计方位、距离和范围，山体、挡墙、剖面、街道路面和地势高差只帮助理解布局。未画出的区域不表示古时为空地。厄瑞克忒翁神庙的女像柱以轮廓简化，阿格里帕纪念碑仅示基座。庞贝剧场四面柱廊按公元 62 年地震前的用途表现，庞贝多立克神庙仅标基址。大练身场的外廓参照第二区图和 Gardens of the Roman Empire，泳池约 35 × 23 米。柱列与树木位置含推定。
- 帝国疆域按历史地图概绘。外围附属王国、治理方式与边区存在复杂差别，所画线条并非逐段考证的国界。现代海岸线可能与古代港口位置不符。全图以等距圆柱投影近似展开，纬度方向每度一个单位，经度方向每度 0.785 个单位，高差为辨识地貌而放大。城市场景采用独立的局部尺度。
- 普里马波尔塔雕像使用丹麦国家美术馆皇家翻模收藏的公有领域模型。依据扫描原始网格烘焙环境遮蔽，保留下载版的 149,967 个顶点和 300,000 个三角形。投影方式作用于镜头，不调整各部位的形状。中性石材材质是观看方式。原作年代、原来陈列位置及彩绘不由模型推断。

## 主要依据与署名

| 资料 | 用途 |
| --- | --- |
| [Karl Galinsky 主编，The Cambridge Companion to the Age of Augustus，地图 2、3](https://assets.cambridge.org/97805210/03933/frontmatter/9780521003933_frontmatter.pdf#page=16) | 城市与奥古斯都时代的控制范围 |
| [Digital Augustan Rome](https://www.digitalaugustanrome.org/records/) | 罗马城地名与研究索引。每一处罗马模型的详情链接至对应文章 |
| [Res Gestae Divi Augusti 第 19–21 节等](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Augustus/Res_Gestae/4%2A.html) | 统治时期的营建与修复记录 |
| [罗马市旅游局的陵墓介绍](https://www.turismoroma.it/en/node/1022) | 斯特拉波记述的覆土、植物与铜像 |
| [梵蒂冈博物馆](https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/braccio-nuovo/Augusto-di-Prima-Porta.html) · [Smarthistory](https://smarthistory.org/augustus-of-primaporta/) | 雕像的出土地、年代、胸甲和丘比特 |
| [SMK Open KAS65](https://open.smk.dk/en/artwork/image/KAS65) · [ModelsXi 公有领域 GLB 转换](https://modelsxi.com/augustus-of-prima-porta) | 石膏翻模扫描，光照、环境遮蔽与缩略图在本项目重新制作 |
| [帕特农神庙](https://smarthistory.org/the-parthenon-athens/) · [法罗斯灯塔](https://penelope.uchicago.edu/encyclopaedia_romana/greece/paganism/pharos.html) · [庞贝发掘指南](https://pompeiisites.org/wp-content/uploads/A-Guide-to-the-Pompeii-Excavations-2.pdf#page=34) · [梅里达剧场](https://turismomerida.org/what-to-see/roman-theatre/) · [里米尼拱门](https://riminiturismo.it/en/what-see/art-and-culture/arches-doors-walls-porticos/arco-daugusto) | 罗马以外的独立复原 |
| [哥伦比亚大学雅典卫城平面图](https://projects.mcah.columbia.edu/svg/ParthenonGlossary/AcropolisPlan/PlanToTerms/) · [卫城修复局](https://www.ysma.gr/en/monuments/propylaia/) · [厄瑞克忒翁神庙](https://perseus-aa.github.io/items/aa_44.html) · [胜利神庙](https://perseus-aa.github.io/items/aa_81.html) | 卫城的平面关系、柱列、门廊、尺度。各建筑详情另附链接 |
| [Attic Inscriptions Online，IG II³ 4, 10](https://www.atticinscriptions.com/inscription/IGII2/3173) | 罗马女神与奥古斯都神庙的奉献铭文、位置、九柱及直径 |
| [庞贝考古公园指南第 28–39 页](https://pompeiisites.org/wp-content/uploads/A-Guide-to-the-Pompeii-Excavations-2.pdf#page=28) · [第 102–115 页](https://pompeiisites.org/wp-content/uploads/A-Guide-to-the-Pompeii-Excavations-2.pdf#page=102) · [Gardens of the Roman Empire](https://roman-gardens.github.io/id/49e4c2d1b1/) | 两个分区的平面、场所功能、时代及大练身场的三面柱廊 |
| [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) · [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) | 高程、海岸、水系和着色参考。原始署名收录于 `public/terrain-attribution.txt` |

欧洲地形部分使用欧盟资助的 Copernicus EU-DEM、USGS、NOAA 等资料。Natural Earth 数据为公有领域。Cinzel、Noto Serif SC 子集及软件许可见 `public/` 下的许可文件，也可从网页“史料与说明”查看。

## 自动部署

GitHub 仓库通过 Vercel 的 Git 集成发布。推送到 `main` 会自动触发生产部署，其他分支和 PR 可生成预览。Vercel 按 [vercel.json](vercel.json) 执行 `npm ci`，再运行 `npm run check && npm run build`。数据与模型检查、类型检查和打包通过后，发布 `dist/`。来自外部贡献者的预览可能需要维护者批准。

## 开发与校验

使用 Node.js 22.19 与 npm。常规运行无需重新处理数据。

```sh
npm run check
npm run portable
python tools/smoke.py
python tools/gestures.py
python tools/districts.py
```

`npm run portable` 执行 TypeScript 检查、Vite 构建并生成单文件。最后三步浏览器测试需要 Python Playwright 及 Chromium，会把桌面和手机尺寸的测试画面写入 `work/`。

| 路径 | 内容 |
| --- | --- |
| `src/data.ts`、`src/places.json` | 文字、出处、建筑尺度、朝向、坐标与研究目录 |
| `src/atlas.ts` | WebGL 渲染、相机、光照、标签、场景切换与拾取 |
| `src/districts.ts`、`src/districtModel.ts` | 雅典卫城、庞贝竞技场区与剧场区的考古资料、位置、形制、模型和地形 |
| `src/masonry.ts`、`src/rome.ts` | 建筑几何、河流地形、可选街区和单体视图 |
| `tools/elevation.py`、`tools/terrain.py` | Mapzen 分片与 Natural Earth 地形生成。仅更新疆域时使用 `--borders-only` |
| `tools/gazetteer.py`、`tools/sculpture.py` | 整理研究目录、校验扫描文件并烘焙光照 |
| `tools/projection.py`、`tools/landmarks.py` | 在 Vite 运行时检查实际渲染镜头、重新生成六张三维入口图。默认使用 `http://127.0.0.1:5198`，可用首个参数指定地址 |
| `tools/serif.py`、`tools/portrait.py` | 本机 Noto Serif SC 字形子集和使用同一网格渲染的展品图。后者需要本地 Vite 服务运行在 5198 端口 |

数据生成脚本使用 Python 3.13，先建立 `work/` 目录。依赖包含 requests、NumPy、OpenCV、rasterio、pyshp、trimesh、embreex、fonttools、brotli 及 playwright。外部数据更新后，需要重新核对目录编号、点位、几何和素材许可。

## 许可

原创源代码使用 [MIT 许可证](LICENSE)。第三方数据、雕像扫描、字体和品牌标志保留各自的许可或权利。地形与模型来源见上表，另可查阅[地形署名](public/terrain-attribution.txt)、[软件许可](public/software-notices.txt)、[Cinzel 许可](public/Cinzel-OFL.txt)和[思源宋体许可](public/NotoSerif-OFL.txt)。
