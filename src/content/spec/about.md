# 张先生

> AI 开发工程师
>
> 也喜欢用摄影记录旅行和日常。我的照片和视频收在[印记](https://footprintmatrix.xyz/)里。
>
> [aoui_zh@163.com](mailto:aoui_zh@163.com) &nbsp;|&nbsp; GitHub [sttez](https://github.com/sttez)

---

## 教育背景

### 长春理工大学　|　计算机科学技术学院

数据科学与大数据技术（本科）　　2021.09 - 2025.06

主修课程：面向对象程序设计（Java）、Python 语言程序设计、数据结构与算法

---

## 工作经历

### 吉林艾优数字科技有限公司　|　用户行为分析与智能决策系统

`2025.03 - 2025.06`

- 参与企业用户行为分析平台开发，基于 PySpark + Spark MLlib 对海量业务数据进行清洗、统计分析与特征建模
- 实现用户行为识别、活跃度分析及个性化推荐功能
- 参与智能设备时序数据分析模块开发，通过机器学习模型对设备使用行为进行识别与异常检测

### 新疆文晟公司　|　AI 开发工程师

`2026.03 - 2026.06`

- 用 Ollama、DeepSeek 和 AnythingLLM 搭建企业离线知识库，参与模型部署、语义检索与 RAG 问答开发
- 基于 Spring Boot 3 + Vue 3 开发企业 OA 管理系统，参与用户权限、审批流程、公告管理等模块开发
- 使用 MyBatis-Plus 和 Redis 优化数据访问，用 Cursor、Claude Code 和 DeepSeek 辅助开发与调试

---

## 项目经历

### 印记 · Yinji　|　个人影像档案　[查看项目 →](/projects/#yinji)

`2026.11 - 至今`　　技术栈：`React` `TypeScript` `ECharts` `Spring Boot` `MyBatis-Plus` `MySQL` `FFmpeg`

- 按拍摄日期和地点组织影像合集，用地图、时间长廊和作品墙展示照片与视频
- 处理 HEIC 分块拼接、方向校正和 HDR 转 SDR 预览，支持单独重试处理失败的文件
- 实现公开、私密和密码分享三种访问方式，修改密码或撤销分享后使已有授权失效。[阅读开发手记 →](/projects/yinji/)

### MindHub　|　个人资源检索与 AI 工作台　[查看项目 →](/projects/#mindhub)

`2024.01 - 至今`　　技术栈：`Next.js` `TypeScript` `Supabase` `DeepSeek API` `Cytoscape.js`

- 将收藏原因、使用场景和别名纳入本地搜索，展示命中片段，搜不到结果时提供拼写建议
- 先筛选最多 60 条候选资源，再由模型按用途推荐并说明理由，AI 服务不可用时仍可本地检索
- 通过 Supabase Auth 限制个人资源访问，在服务端调用 AI 接口，保存并复用已生成的摘要

### 微表情识别系统　|　MAF-BiLSTM V3　[查看项目 →](/projects/#micro-expression-recognizer)

`2025.05 - 2026.05`　`2026.12（V3 优化）`　　技术栈：`Python` `PyTorch` `OpenCV` `dlib` `PyQt5`

- 融合灰度人脸、68 点关键点运动和光流特征，通过逐帧门控与双向 LSTM 建模表情变化
- 实现 CASME II 按受试者留一交叉验证流程，保留 V2 模型用于同一评估流程下的对照
- 缓存重叠帧特征，32 帧滑窗在双线程 CPU 上的模型平均推理耗时从 31.57 ms 降至 7.46 ms

### 海边知识库　|　技术笔记与在线写作　[访问知识库 →](https://sttez.github.io/knowledge.html#/)

`2026.12（优化）`　　技术栈：`JavaScript` `Python` `Markdown` `GitHub Actions` `GitHub Pages`

- 从 Markdown 自动生成分类、标签、全文检索和知识图谱索引，按需加载正文、搜索与图谱数据
- 实现分栏预览、本地草稿恢复和配图粘贴，将文章与引用图片一次提交，由 GitHub Actions 校验并发布

### 个人技术博客　|　Mizuki 二次开发　[访问博客 →](/)

`2026.01 - 至今`　　技术栈：`Astro` `Svelte` `TypeScript` `Tailwind CSS` `Pagefind` `Vercel`

- 为项目开发手记生成系列目录，串联项目详情与技术文章，支持站内全文检索
- 按设备尺寸加载 WebP 横幅，精简组件、移除旧页面别名，优化期间本地构建产物从 42.01 MB 减至 20.76 MB

### ARCH ACG　|　ACG 创作者社区平台　[查看项目 →](/projects/#arch-acg)

`2025.12 - 至今`　　技术栈：`React 19` `TypeScript` `Vite` `Tailwind CSS` `Zustand` `Spring Boot 3.2` `MySQL` `Redis` `WebSocket` `Docker`

- 面向 COSER、摄影师、妆娘等 ACG 创作者的综合社区平台，支持约单服务、动态分享与即时通讯
- 负责前端架构搭建，实现响应式布局与核心组件封装
- 对接 Spring Boot 后端 API，完成用户认证、动态发布、约单交易等模块
- 集成 WebSocket 实现实时聊天与消息通知

### 次元聚　|　二次元社区微信小程序　[查看项目 →](/projects/#ciyuanju)

`2026.04`　　技术栈：`微信小程序` `Node.js` `Express` `MySQL` `Socket.IO`

- 二次元社区小程序，支持动态发布、约单交易、实时聊天、教程分享
- 独立完成小程序前端与 Node.js 后端的全栈开发
- 使用 Socket.IO 实现实时聊天，设计 MySQL 数据库结构

### Momentify　|　朋友圈美化工具　[查看项目 →](/projects/#momentify)

`2026.05 - 至今`　　技术栈：`Flutter` `Dart` `Riverpod` `GoRouter` `Hive`

- Flutter 朋友圈美化应用，支持模板拼图、滤镜贴纸、文字编辑与九宫格导出
- 基于 CustomPainter 实现自定义画布与模板拼图功能
- 使用 Riverpod 状态管理 + GoRouter 路由 + Hive 本地持久化

---

## 专业技能

- **AI / 机器学习：** PyTorch、OpenCV、scikit-learn、NumPy、DeepSeek API、RAG、大语言模型、智能体开发
- **前端：** React、Next.js、TypeScript、Tailwind CSS、Vite、微信小程序、Flutter
- **后端：** Node.js、Express、Spring Boot、Python、Supabase
- **数据库：** MySQL、Redis、Hive
- **工具：** Docker、Git、Socket.IO、WebSocket
