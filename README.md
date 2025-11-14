# 中医智能问诊系统

Traditional Chinese Medicine AI Consultation System

## 📖 项目简介

中医智能问诊系统是一个基于深度学习的中医辨证论治平台，结合语音交互技术，为用户提供智能化的中医问诊服务。系统通过收集患者症状信息，进行智能分析，生成个性化的诊断报告和调理建议。

### ✨ 核心功能

- 🎤 **语音交互**：支持语音录入症状描述，ASR 自动识别
- 🤖 **智能问诊**：AI 驱动的中医辨证论治系统
- 📊 **诊断报告**：生成完整的证候分析、治疗原则和生活调理建议
- 📄 **PDF 导出**：支持导出精美的诊断报告 PDF 文档
- 🌓 **深色模式**：支持明暗主题切换
- 📱 **响应式设计**：适配桌面端和移动端

## 🛠️ 技术栈

- **前端框架**：React 19.2.0
- **UI 组件**：Lucide React (图标库)
- **PDF 生成**：jsPDF + jsPDF-AutoTable
- **样式**：原生 CSS (Glassmorphism 风格)
- **反向代理**：Nginx
- **部署**：HTTPS + SSL

## 📦 项目结构

```
tcm-consultation/
├── public/
│   ├── index.html
│   ├── bit.png                    # Logo 图片
│   └── fonts/
│       └── SourceHanSansCN-Normal.ttf  # 中文字体
├── src/
│   ├── components/
│   │   ├── Landing.jsx            # 欢迎页
│   │   ├── Chat.jsx               # 聊天界面
│   │   ├── Diagnosis.jsx          # 诊断面板
│   │   └── Settings.jsx           # 设置弹窗
│   ├── hooks/
│   │   ├── useApp.js              # 应用主逻辑
│   │   └── useAudio.js            # 音频录制/播放
│   ├── services/
│   │   └── api.js                 # API 服务
│   ├── App.jsx                    # 根组件
│   ├── index.js                   # 入口文件
│   ├── styles.css                 # 全局样式
│   └── utils.js                   # 工具函数
├── package.json
└── README.md
```

## 🚀 快速开始

### 前置要求

- Node.js >= 14.0.0
- npm >= 6.0.0
- Nginx (用于生产环境部署)
- 后端 API 服务已启动

### 1. 克隆项目

```bash
git clone https://github.com/chenyang6034-cell/tcm-consultation.git
cd tcm-consultation
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置 API 地址

编辑 `src/utils.js` 文件：

```javascript
export const DEFAULT_SETTINGS = {
  apiUrl: '',  // 生产环境使用空字符串（通过 Nginx 反向代理）
  // apiUrl: 'http://localhost:8888',  // 开发环境可指定后端地址
  darkMode: false,
  autoPlay: true,
  showTimestamp: true
};
```

### 4. 准备字体文件

将中文字体文件 `SourceHanSansCN-Normal.ttf` 放置到 `public/fonts/` 目录，用于 PDF 导出功能。

### 5. 开发模式运行

```bash
npm start
```

项目将在 `http://localhost:3000` 启动。

### 6. 生产环境构建

```bash
npm run build
```

构建产物将生成在 `build/` 目录。

## 🌐 生产环境部署

### 使用 Nginx 反向代理部署

#### 1. 构建项目

```bash
npm run build
```

#### 2. 配置 Nginx

创建或编辑 `nginx.conf`：

```nginx
worker_processes  1;

events {
    worker_connections  1024;
}

http {
    include       mime.types;
    default_type  application/octet-stream;
    sendfile        on;
    keepalive_timeout  65;

    # 启用 gzip 压缩
    gzip  on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript 
               application/x-javascript application/xml+rss 
               application/javascript application/json;

    server {
        listen       8668 ssl;
        server_name  10.31.70.124;  # 修改为你的服务器 IP

        # SSL 证书配置
        ssl_certificate      /path/to/ssl/fullchain.pem;
        ssl_certificate_key  /path/to/ssl/privkey.pem;

        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;

        # 前端静态文件目录
        root   /path/to/build;  # 修改为 build 目录路径
        index  index.html;
        charset utf-8;

        # 静态文件缓存
        location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # React Router 支持
        location / {
            try_files $uri $uri/ /index.html;
        }

        # 后端 API 反向代理
        location /api/ {
            proxy_pass http://10.31.70.124:8888;  # 修改为你的后端地址
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_connect_timeout 60s;
            proxy_send_timeout 60s;
            proxy_read_timeout 60s;
        }

        # 安全头部
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
    }
}
```

#### 3. 复制构建文件

将 `build/` 目录的内容复制到 Nginx 配置中指定的 `root` 目录。

#### 4. 启动 Nginx

```bash
# Windows
nginx.exe
nginx.exe -s reload  # 重新加载配置

# Linux/Mac
sudo nginx
sudo nginx -s reload
```

#### 5. 访问应用

打开浏览器访问：`https://your-server-ip:8668`

## 🔧 配置说明

### API 端点配置

在 `src/utils.js` 中定义了 API 端点：

```javascript
export const API_ENDPOINTS = {
  START: '/api/v2/conversation/start',      // 开始问诊
  PROCESS: '/api/v2/conversation/process',  // 继续对话
  DIAGNOSIS: '/api/v2/conversation/diagnosis' // 获取诊断
};
```

### 设置选项

系统支持以下设置（可在界面右上角设置按钮中调整）：

- **服务器地址**：后端 API 地址（生产环境建议留空）
- **暗夜模式**：切换明暗主题
- **自动播放**：医生回复语音是否自动播放
- **显示时间戳**：是否显示消息时间

## 📝 开发说明

### 添加新功能

1. 在 `src/components/` 中创建新组件
2. 在 `src/hooks/` 中添加自定义 Hook
3. 更新 `App.jsx` 引入新组件

### 样式修改

全局样式在 `src/styles.css` 中，使用 CSS 变量方便主题切换：

```css
:root {
  --color-teal-500: #14b8a6;
  --color-teal-600: #0d9488;
  /* ... 更多颜色变量 */
}

.dark {
  --bg-primary: #111827;
  --text-primary: #ffffff;
  /* ... 暗色主题变量 */
}
```

### API 调用

使用 `APIService` 类进行 API 调用：

```javascript
import APIService from './services/api';

const apiService = new APIService('https://api.example.com');
const result = await apiService.startConversation(audioBlob);
```

## 🐛 常见问题

### 1. 混合内容错误

**问题**：页面是 HTTPS，但 API 是 HTTP，导致请求被阻止。

**解决**：使用 Nginx 反向代理，将 `apiUrl` 设置为空字符串。

### 2. 麦克风权限被拒绝

**问题**：无法录音，提示权限错误。

**解决**：确保浏览器允许麦克风权限，HTTPS 环境下更容易获得权限。

### 3. PDF 导出中文乱码

**问题**：导出的 PDF 中文显示为方块。

**解决**：确保 `public/fonts/SourceHanSansCN-Normal.ttf` 文件存在且路径正确。

### 4. 跨域问题

**问题**：开发环境下 API 请求被 CORS 策略阻止。

**解决**：
- 方案1：后端配置 CORS 允许前端域名
- 方案2：使用 Nginx 反向代理（推荐）

## 📄 License

MIT License

## 👤 作者

- GitHub: [@chenyang6034-cell](https://github.com/chenyang6034-cell)
- Email: 15386816034@163.com

## 🙏 致谢

感谢所有为中医智能化发展做出贡献的开发者和医疗工作者。

---

⚠️ **免责声明**：本系统仅供参考，不能替代专业医疗诊断，请及时到正规中医医院就诊。