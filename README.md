# NSCA-CSCS 11 周复习课件与 AI 助教

本项目用于备考 **NSCA-CSCS（Certified Strength and Conditioning Specialist，美国国家体能协会注册体能训练专家）认证**。

提供 **11 周简体中文与英文课件**、**随页笔记**及 **AI 助教**。助教可检索第 5 版教材，并可选用 NVIDIA GPT-120B 生成回答。

---

## 🌟 系统三大核心特色

1. **📚 11 周双语课件（22 套，另有 2 个语言入口）**：
   - 涵盖 *NSCA Essentials of Strength Training and Conditioning (5th Edition)* 的核心考点。
   - 提供简体中文与英文对照、精美比较表格、考题解析与**一级/二级/三级杠杆动态仿真器**。
2. **📝 随页笔记系统 (Slide-Aware Notebook)**：
   - 按 `N` 键随时打开右侧笔记面板，自动绑定当前周数与页码上下文（如 `Week 1 • Slide 5`）。
   - 打字具备 `localStorage` 自动保存防丢失、一键摘录幻灯片重点，支持按「周数」归类检索与 Markdown / JSON 导出导入。
3. **🤖 RAG AI 助教 (NVIDIA GPT-120B + 1,762 页教材文本索引)**：
   - 按 `A` 键随时向 AI 提问，系统会自动在原书 1,762 页检索库中精确比对，并附带 **原书章节与页码引文卡片 (📖 NSCA Ch X • Page Y)**。
   - AI 回答支持 Markdown 对话解析与 KaTeX 数学公式实时渲染。

---

## 📂 项目目录结构

```text
NSCA/
├── README.md                                                # 本说明文档
├── plan.md                                                  # 11 周 CSCS 备考学习进度计划表
├── Essentials_of_Strength_Training_and_Conditioning_5th_Edition.pdf  # NSCA 原厂 5th Ed 参考课本 (68MB)
└── slide/                                                   # 网页应用程序主目录 (Web App Root)
    ├── index.html                                           # 课程主控台面板 (英文版入口)
    ├── index_zh.html                                        # 课程主控台面板 (简体中文入口)
    ├── styles.css                                           # 核心 UI 样式、响应式排版与侧边栏 CSS
    ├── slides.js                                            # 课件切换、笔记本、RAG 连接与 Markdown 解析器
    │
    ├── week1_en.html ~ week11_en.html                       # 第 1 至 11 周英文幻灯片 (11 Decks)
    ├── week1_zh.html ~ week11_zh.html                       # 第 1 至 11 周简体中文幻灯片 (11 Decks)
    │
    ├── build_rag_index.py                                   # 课本 PDF 矢量索引创建脚本
    ├── nsca_5th_index.json                                  # 1,762 页原书文本检索索引
    ├── rag_server.py                                        # RAG API 服务器 (HTTP :8000 + NVIDIA GPT-120B)
    └── requirements.txt                                     # Render.com 云端部署 Python 依赖设置档
```

---

## ⌨️ 快捷键列表 (Keyboard Shortcuts)

在任意课件页面中均可使用以下快捷键：

| 快捷键 | 功能说明 |
| :--- | :--- |
| **`Right` / `Space` / `PageDown`** | 切换至下一张幻灯片 |
| **`Left` / `PageUp`** | 切换至上一张幻灯片 |
| **`O` (Overview)** | 打开 / 关闭 缩略图总览矩阵网格 |
| **`N` (Notes)** | 打开 / 关闭 随页笔记面板面板 |
| **`A` (AI Assistant)** | 打开 / 关闭 RAG AI 助教对话侧边栏 |
| **`F` (Fullscreen)** | 切换 全屏模式 |
| **`Escape`** | 关闭所有弹出窗口与侧边栏 |

---

## 🚀 本地运行说明 (Local Quick Start)

先运行静态服务器，再打开简体中文入口：

```sh
python -m http.server 8080 --bind 127.0.0.1
```

- 简体中文：`http://127.0.0.1:8080/`（保留 `slide/index_zh.html` 旧链接）
- 英文：`http://127.0.0.1:8080/slide/index.html`

课件、练习题和笔记不依赖 RAG 服务。需检索教材时，在另一个终端运行
`python slide/rag_server.py`。仅在部署环境中配置 `NVIDIA_API_KEY` 才会调用模型；
未配置时显示教材原文检索结果。不要将密钥写入源码。中文助教使用简体中文，
可用英文术语提问，引用卡片和教材原文保持原样。

常用术语见 [简体中文术语表](docs/zh-cn-terminology.md)。

---

## ☁️ 云端部署指南 (GitHub Pages + Render.com)

本项目支持免费用 **GitHub Pages (静态前端)** + **Render.com (Python RAG 后端)** 上线：

### 1. 推送至 GitHub
```powershell
git init
git add .
git commit -m "Deploy NSCA CSCS Project"
git branch -M main
git remote add origin https://github.com/your-username/nsca-cscs-slides.git
git push -u origin main
```

### 2. 部署 Render.com 后端 (Web Service)
* 链接 GitHub repo，设置根目录为 `slide`。
* **Build Command**: `pip install -r requirements.txt`
* **Start Command**: `python rag_server.py`
* 若启用生成式助教，在 Render 的环境变量中配置新的 `NVIDIA_API_KEY`。

### 3. 打开 GitHub Pages 前端
* 于 GitHub Repo 的 `Settings` -> `Pages` 打开 Pages 托管即可完成部署！
