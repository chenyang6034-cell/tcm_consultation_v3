# 中医智能问诊系统

基于 React 的现代化中医智能问诊前端应用，支持语音交互、实时诊断分析和个性化健康建议。

## 📋 目录

- [功能特性](#功能特性)
- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [项目配置](#项目配置)
- [构建部署](#构建部署)
- [Windows Nginx 部署](#windows-nginx-部署)
- [常见问题](#常见问题)

## ✨ 功能特性

- 🎙️ **语音交互** - 支持录音输入和语音播放
- 🤖 **智能诊断** - 基于深度学习的中医辨证论治
- 📊 **实时分析** - 动态显示问诊进度和诊断信息
- 🎨 **现代UI** - 液态玻璃设计风格，支持暗黑模式
- 📱 **响应式** - 完美适配各种设备尺寸
- 💾 **本地存储** - 保存用户配置和偏好设置

## 🛠️ 技术栈

- **React 18** - 前端框架
- **Lucide React** - 图标库
- **CSS3** - 样式（含动画和玻璃态效果）
- **Web Audio API** - 音频录制和播放
- **Fetch API** - 后端通信

## 🚀 快速开始

### 环境要求

- Node.js >= 14.0.0
- npm >= 6.0.0 或 yarn >= 1.22.0

### 安装依赖

```bash
# 克隆项目
git clone https://github.com/your-username/tcm-consultation.git
cd tcm-consultation

# 安装依赖
npm install
# 或
yarn install
```

### 本地开发

```bash
# 启动开发服务器
npm start
# 或
yarn start
```

访问 http://localhost:3000 即可看到应用。

## ⚙️ 项目配置

### 1. API 服务器地址配置

在 `src/utils.js` 文件中修改默认 API 地址：

```javascript
export const DEFAULT_SETTINGS = {
  apiUrl: 'http://your-backend-server:8888',  // 修改为你的后端地址
  darkMode: false,
  autoPlay: true,
  showTimestamp: true
};
```

### 2. Logo 替换

#### 开始页面 Logo（Landing.jsx）

```javascript
// 第 27 行左右
<div className="landing-logo">
  <img src="/logo.png" alt="Logo" style={{width: '60px', height: '60px'}} />
</div>
```

将图片放在 `public/logo.png` 位置。

#### 顶部栏 Logo（App.jsx）

```javascript
// 第 83 行左右
<div className="logo-container">
  <img src="/logo.png" alt="Logo" style={{width: '24px', height: '24px'}} />
</div>
```

### 3. 社交链接修改

在 `Landing.jsx` 文件的第 65 行左右：

```javascript
<a href="https://github.com/your-username/your-repo" target="_blank" rel="noopener noreferrer" className="social-link">
  {/* GitHub 图标 */}
</a>
<a href="mailto:your-email@example.com" className="social-link">
  {/* 邮箱图标 */}
</a>
```

## 📦 构建部署

### 构建生产版本

```bash
# 创建优化的生产构建
npm run build
# 或
yarn build
```

构建完成后，会在项目根目录生成 `build` 文件夹，包含所有静态文件。

### 构建产物说明

```
build/
├── static/
│   ├── css/           # CSS 文件
│   ├── js/            # JavaScript 文件
│   └── media/         # 媒体资源
├── index.html         # 入口 HTML
├── favicon.ico        # 网站图标
└── manifest.json      # PWA 配置
```

## 🪟 Windows Nginx 部署

### 步骤 1：下载 Nginx

1. 访问 Nginx 官网：http://nginx.org/en/download.html
2. 下载 Windows 稳定版本（如 `nginx-1.24.0.zip`）
3. 解压到合适的位置，例如：`C:\nginx`

**目录结构：**
```
C:\nginx\
├── conf/              # 配置文件目录
│   └── nginx.conf     # 主配置文件
├── html/              # 默认网站目录
├── logs/              # 日志目录
├── temp/              # 临时文件
└── nginx.exe          # 主程序
```

### 步骤 2：部署前端文件

将构建好的 `build` 目录内容复制到 Nginx 的 html 目录：

```
方式一：直接替换
1. 删除 C:\nginx\html 下的所有文件
2. 将 build 目录下的所有文件复制到 C:\nginx\html\

方式二：创建新目录（推荐）
1. 创建目录 C:\nginx\html\tcm-consultation\
2. 将 build 目录下的所有文件复制到该目录
```

### 步骤 3：配置 Nginx

打开 `C:\nginx\conf\nginx.conf`，进行以下配置：

```nginx
#user  nobody;
worker_processes  1;

events {
    worker_connections  1024;
}

http {
    include       mime.types;
    default_type  application/octet-stream;

    sendfile        on;
    keepalive_timeout  65;

    # Gzip 压缩配置
    gzip  on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript 
               application/x-javascript application/xml+rss 
               application/javascript application/json;

    # 主服务器配置
    server {
        listen       80;
        server_name  localhost;  # 可以改为你的域名或 IP

        # 网站根目录（方式一：直接部署）
        root   html;
        
        # 或者（方式二：子目录部署）
        # root   html/tcm-consultation;
        
        index  index.html;

        # 字符集
        charset utf-8;

        # 访问日志
        access_log  logs/tcm-access.log;
        error_log   logs/tcm-error.log;

        # 静态文件缓存
        location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # React Router 支持（SPA 应用必须）
        location / {
            try_files $uri $uri/ /index.html;
        }

        # API 代理配置（如果后端在本机）
        location /api/ {
            proxy_pass http://localhost:8888;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            
            # 超时设置
            proxy_connect_timeout 60s;
            proxy_send_timeout 60s;
            proxy_read_timeout 60s;
        }

        # 安全头部
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;

        # 错误页面
        error_page   500 502 503 504  /50x.html;
        location = /50x.html {
            root   html;
        }
    }
}
```

### 步骤 4：启动 Nginx

#### 方式一：命令行启动（推荐）

```bash
# 打开 CMD 或 PowerShell，切换到 Nginx 目录
cd C:\nginx

# 启动 Nginx
start nginx

# 或者直接运行
nginx.exe
```

#### 方式二：双击启动

直接双击 `C:\nginx\nginx.exe`

**注意：** 双击启动后窗口会一闪而过，这是正常的，Nginx 已在后台运行。

### 步骤 5：验证部署

1. 打开浏览器，访问 `http://localhost`
2. 如果看到中医问诊系统界面，说明部署成功！

### Nginx 常用命令（Windows）

在 `C:\nginx` 目录下打开 CMD 执行：

```bash
# 启动 Nginx
start nginx

# 快速停止
nginx -s stop

# 优雅停止（等待请求完成）
nginx -s quit

# 重新加载配置
nginx -s reload

# 测试配置文件是否正确
nginx -t

# 查看 Nginx 版本
nginx -v

# 查看详细版本和配置信息
nginx -V
```

### 检查 Nginx 是否运行

```bash
# 方式一：使用 tasklist
tasklist /fi "imagename eq nginx.exe"

# 方式二：使用 netstat 检查端口
netstat -ano | findstr :80
```

### 步骤 6：设置开机自启（可选）

#### 方式一：使用任务计划程序

1. 按 `Win + R`，输入 `taskschd.msc`，打开任务计划程序
2. 点击右侧"创建基本任务"
3. 名称：`Nginx 自启动`
4. 触发器：选择"当计算机启动时"
5. 操作：选择"启动程序"
6. 程序或脚本：`C:\nginx\nginx.exe`
7. 起始于：`C:\nginx`
8. 完成创建

#### 方式二：使用启动脚本

创建 `C:\nginx\start_nginx.bat`：

```batch
@echo off
cd C:\nginx
start nginx.exe
```

将此脚本快捷方式放入启动文件夹：
- 按 `Win + R`，输入 `shell:startup`
- 将 `start_nginx.bat` 的快捷方式复制到打开的文件夹

#### 方式三：使用 NSSM（推荐）

1. 下载 NSSM：https://nssm.cc/download
2. 解压到任意位置
3. 以管理员身份运行 CMD：

```bash
# 进入 NSSM 目录
cd C:\nssm\win64

# 安装服务
nssm install nginx C:\nginx\nginx.exe

# 启动服务
nssm start nginx

# 设置开机自启
sc config nginx start= auto
```

管理 NSSM 服务：

```bash
# 停止服务
nssm stop nginx

# 重启服务
nssm restart nginx

# 删除服务
nssm remove nginx confirm
```

### 多站点配置（可选）

如果需要在同一 Nginx 上部署多个站点，修改 `nginx.conf`：

```nginx
http {
    # ... 其他配置 ...

    # 站点一：中医问诊系统
    server {
        listen       80;
        server_name  tcm.example.com;
        root   html/tcm-consultation;
        index  index.html;
        
        location / {
            try_files $uri $uri/ /index.html;
        }
    }

    # 站点二：其他系统
    server {
        listen       80;
        server_name  other.example.com;
        root   html/other-site;
        index  index.html;
        
        location / {
            try_files $uri $uri/ /index.html;
        }
    }
}
```

### 配置域名访问（可选）

如果要使用域名访问，需要修改本机 hosts 文件：

1. 以管理员身份打开记事本
2. 打开文件：`C:\Windows\System32\drivers\etc\hosts`
3. 添加一行：
   ```
   127.0.0.1  tcm.local
   ```
4. 保存文件
5. 在 `nginx.conf` 中将 `server_name` 改为 `tcm.local`
6. 重新加载配置：`nginx -s reload`
7. 访问：`http://tcm.local`

## 🔧 常见问题

### 1. 端口被占用

**错误信息：** `bind() to 0.0.0.0:80 failed`

**解决方案：**

```bash
# 查看占用 80 端口的进程
netstat -ano | findstr :80

# 结束进程（PID 为查询到的进程号）
taskkill /F /PID 进程号

# 或者修改 Nginx 端口
# 编辑 nginx.conf，将 listen 80 改为其他端口，如 listen 8080
```

### 2. 页面刷新后 404

确保 `nginx.conf` 中配置了 SPA 路由支持：

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### 3. API 请求跨域

如果前后端分离且在不同域名，需要配置 CORS 或使用 Nginx 反向代理：

```nginx
location /api/ {
    proxy_pass http://your-backend-server:8888;
    
    # CORS 配置
    add_header 'Access-Control-Allow-Origin' '*' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type' always;
}
```

### 4. 修改配置后不生效

```bash
# 测试配置
nginx -t

# 重新加载配置
nginx -s reload

# 如果还不生效，尝试重启
nginx -s stop
start nginx
```

### 5. 无法访问静态资源

检查 `mime.types` 配置是否正确：

```nginx
http {
    include       mime.types;  # 确保包含此行
    default_type  application/octet-stream;
}
```

### 6. Nginx 无法启动

```bash
# 查看错误日志
type C:\nginx\logs\error.log

# 检查配置文件语法
nginx -t
```

### 7. 后台进程管理

```bash
# 查看所有 nginx 进程
tasklist | findstr nginx

# 强制结束所有 nginx 进程
taskkill /F /IM nginx.exe
```

## 📚 进阶配置

### HTTPS 配置（SSL）

1. 获取 SSL 证书（可使用 Let's Encrypt 或购买）
2. 修改 `nginx.conf`：

```nginx
server {
    listen       443 ssl;
    server_name  your-domain.com;
    
    ssl_certificate      cert/your-cert.crt;
    ssl_certificate_key  cert/your-key.key;
    
    ssl_session_timeout  5m;
    ssl_protocols  TLSv1.2 TLSv1.3;
    ssl_ciphers  HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers  on;
    
    # ... 其他配置 ...
}

# HTTP 自动跳转到 HTTPS
server {
    listen       80;
    server_name  your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

### 性能优化

```nginx
http {
    # 开启 sendfile
    sendfile        on;
    tcp_nopush     on;
    tcp_nodelay    on;
    
    # 连接超时
    keepalive_timeout  65;
    
    # 客户端上传大小限制
    client_max_body_size 100M;
    
    # 缓冲区设置
    client_body_buffer_size 128k;
    client_header_buffer_size 1k;
}
```

## 📞 技术支持

如有问题，请联系：
- Email: your-email@example.com
- GitHub: https://github.com/your-username/tcm-consultation

## 📄 许可证

MIT License