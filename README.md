# 个人知识库

一个美观、实用的个人知识管理静态网页，灵感来源于 schoolhouse.world 的清新设计风格。

## 📁 项目结构

```
个人知识库网页/
├── index.html      # 主页面
├── styles.css      # 样式文件
├── script.js       # 交互逻辑
├── data.json       # 数据文件（存放你的收藏内容）
└── README.md       # 说明文档
```

## ✨ 功能特性

- 📚 **三大分类管理**：知识库、灵光一现、作品集
- 🏷️ **子分类筛选**：支持按微信收藏、视频、文章、书籍等筛选
- 🔍 **实时搜索**：支持按标题、标签、备注搜索
- 📝 **备注编辑**：点击编辑按钮可添加/修改备注（自动保存到本地）
- ⏱️ **近期访问**：自动记录访问过的链接，方便快速回访
- 📱 **响应式设计**：完美适配手机、平板、桌面端
- 🎨 **精美动画**：漂浮图标、卡片悬停、面板展开动画

## 🚀 快速开始

### 1. 本地预览

由于使用了 fetch API 加载 JSON 数据，需要通过 HTTP 服务器访问：

**方法一：使用 Python**
```bash
# 进入项目目录
cd 个人知识库网页

# 启动本地服务器
python -m http.server 8000

# 浏览器访问：http://localhost:8000
```

**方法二：使用 Node.js**
```bash
# 安装 http-server
npx http-server

# 浏览器访问显示的地址
```

**方法三：使用 VS Code**
安装 "Live Server" 插件，右键 `index.html` 选择 "Open with Live Server"

### 2. 修改数据

编辑 `data.json` 文件添加你自己的内容：

```json
{
  "profile": {
    "name": "你的名字",
    "logo": "📚"  // 可以换成其他 emoji
  },
  "knowledge": [
    {
      "id": 1,
      "title": "文章标题",
      "category": "微信收藏",  // 微信收藏、视频、知识文章、书籍
      "tags": ["标签1", "标签2"],
      "note": "你的备注",
      "link": "https://原文链接",
      "date": "2026-04-15"
    }
  ],
  "inspiration": [
    {
      "id": 1,
      "title": "创意标题",
      "category": "创意想法",  // 创意想法、待尝试、触动图片
      "tags": ["标签"],
      "content": "内容描述",
      "date": "2026-04-15"
    }
  ],
  "works": [
    {
      "id": 1,
      "title": "作品名称",
      "description": "作品描述",
      "link": "#",
      "date": "2026-04-10"
    }
  ],
  "videos": [
    {
      "id": 1,
      "title": "视频标题",
      "thumbnail": "",
      "link": "#",
      "duration": "12:30"
    }
  ]
}
```

## ☁️ 部署到 Vercel

### 方式一：使用 Vercel CLI

```bash
# 1. 安装 Vercel CLI
npm install -g vercel

# 2. 登录
vercel login

# 3. 进入项目目录
cd 个人知识库网页

# 4. 部署
vercel

# 按照提示完成部署
```

### 方式二：使用 GitHub（推荐）

1. **创建 GitHub 仓库**
   - 登录 GitHub，点击右上角 "+" → "New repository"
   - 仓库名称：`personal-knowledge-base`
   - 选择 Private 或 Public
   - 点击 "Create repository"

2. **上传文件**
   ```bash
   # 初始化 git（如果还没有）
   git init
   
   # 添加所有文件
   git add .
   
   # 提交
   git commit -m "Initial commit"
   
   # 添加远程仓库（替换 YOUR_USERNAME 为你的 GitHub 用户名）
   git remote add origin https://github.com/YOUR_USERNAME/personal-knowledge-base.git
   
   # 推送
   git branch -M main
   git push -u origin main
   ```

3. **连接到 Vercel**
   - 登录 [Vercel](https://vercel.com)
   - 点击 "Add New..." → "Project"
   - 选择刚才创建的 GitHub 仓库
   - 点击 "Deploy"
   - 等待部署完成，获取访问地址！

### 方式三：拖拽部署

1. 访问 [vercel.com/new](https://vercel.com/new)
2. 直接将整个文件夹拖入页面
3. 自动部署完成

## 🎨 自定义配置

### 修改 Logo 和名称

编辑 `data.json` 中的 `profile` 字段：

```json
"profile": {
  "name": "小明",
  "logo": "🚀"
}
```

### 添加新的子分类

编辑 `script.js` 中的 `subcategoryConfig` 对象：

```javascript
const subcategoryConfig = {
  knowledge: ['全部', '微信收藏', '视频', '知识文章', '书籍', '新分类'],
  inspiration: ['全部', '创意想法', '待尝试', '触动图片'],
  works: ['全部']
};
```

### 修改主题颜色

编辑 `styles.css` 中的 `:root` 变量：

```css
:root {
  --bg-primary: #FAF9F6;      /* 背景色 */
  --accent-teal: #00B894;    /* 主色调 */
  --accent-pink: #FD79A8;    /* 粉色调 */
  /* ... */
}
```

## 📱 响应式断点

- **桌面端 (>768px)**：3列卡片布局
- **平板端 (481-768px)**：2列卡片布局
- **手机端 (≤480px)**：单列布局，Tab 可横向滚动

## 💾 数据存储

- **备注数据**：存储在浏览器的 `localStorage` 中
- **近期访问**：同样存储在 `localStorage` 中
- 清除浏览器数据会导致这些信息丢失

## 🔧 技术栈

- HTML5
- CSS3（Flexbox、Grid、动画）
- Vanilla JavaScript（ES6+）
- JSON 数据存储

## 📄 License

MIT License - 可自由使用和修改

---

如果对你有帮助，请给个 ⭐️！
