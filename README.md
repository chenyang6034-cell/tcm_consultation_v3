# 中医问诊系统 - 网络部署完整指南

本指南将帮助你在 Windows Nginx 上部署项目，并让局域网或外网的其他设备访问。

## 📋 目录

- [前置准备](#前置准备)
- [Nginx 部署](#nginx-部署)
- [防火墙配置](#防火墙配置)
- [局域网访问](#局域网访问)
- [外网访问](#外网访问)
- [常见问题](#常见问题)

## 🔧 前置准备

### 1. 构建项目

```bash
# 在项目目录下执行
npm run build
```

构建完成后会生成 `build` 文件夹。

### 2. 下载 Nginx

1. 访问 http://nginx.org/en/download.html
2. 下载稳定版（如 `nginx-1.24.0.zip`）
3. 解压到 `C:\nginx`

### 3. 查看本机 IP 地址

```bash
# 打开 CMD 或 PowerShell，执行：
ipconfig

# 找到"以太网适配器"或"无线局域网适配器"下的 IPv4 地址
# 例如：192.168.1.100
```

记录下这个 IP 地址，稍后会用到。

## 🚀 Nginx 部署

### 步骤 1：复制构建文件

将 `build` 文件夹内的所有文件复制到 `C:\nginx\html\`

```
C:\nginx\html\
├── static/
│   ├── css/
│   ├── js/
│   └── media/
├── index.html
├── favicon.ico
└── manifest.json
```

### 步骤 2：配置 Nginx

编辑 `C:\nginx\conf\nginx.conf`：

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

    # Gzip 压缩
    gzip  on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript 
               application/x-javascript application/xml+rss 
               application/javascript application/json;

    server {
        # 监听 80 端口（可以改成其他端口，如 8080）
        listen       80;
        
        # 允许所有 IP 访问
        server_name  _;
        
        # 网站根目录
        root   html;
        index  index.html;

        # 字符集
        charset utf-8;

        # 日志
        access_log  logs/access.log;
        error_log   logs/error.log;

        # 静态文件缓存
        location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # React Router 支持
        location / {
            try_files $uri $uri/ /index.html;
        }

        # API 代理（根据实际情况修改）
        location /api/ {
            # 如果后端在本机
            proxy_pass http://localhost:8888;
            
            # 如果后端在其他服务器
            # proxy_pass http://192.168.1.200:8888;
            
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
    }
}
```

### 步骤 3：测试配置

```bash
# 切换到 Nginx 目录
cd C:\nginx

# 测试配置文件
nginx -t

# 应该看到：
# nginx: the configuration file C:\nginx/conf/nginx.conf syntax is ok
# nginx: configuration file C:\nginx/conf/nginx.conf test is successful
```

### 步骤 4：启动 Nginx

```bash
# 方式一：命令行启动
start nginx

# 方式二：直接运行
nginx.exe

# 检查是否启动成功
tasklist | findstr nginx
```

如果看到两个 nginx.exe 进程，说明启动成功。

## 🔥 防火墙配置

### Windows 防火墙配置（必须）

#### 方式一：图形界面配置（推荐）

1. **打开防火墙设置**
   - 按 `Win + R`，输入 `wf.msc`，回车
   - 或者：控制面板 → Windows Defender 防火墙 → 高级设置

2. **创建入站规则**
   - 点击左侧"入站规则"
   - 点击右侧"新建规则"
   - 选择"端口" → 下一步
   - 选择"TCP"，输入端口号 `80`（或你配置的端口）→ 下一步
   - 选择"允许连接" → 下一步
   - 勾选"域"、"专用"、"公用" → 下一步
   - 名称输入：`Nginx HTTP` → 完成

3. **验证规则**
   - 在入站规则列表中找到刚创建的规则
   - 确保状态为"已启用"

#### 方式二：命令行配置

以管理员身份运行 PowerShell：

```powershell
# 添加防火墙规则（允许 80 端口）
netsh advfirewall firewall add rule name="Nginx HTTP" dir=in action=allow protocol=TCP localport=80

# 如果使用其他端口，如 8080
netsh advfirewall firewall add rule name="Nginx Custom Port" dir=in action=allow protocol=TCP localport=8080

# 查看规则
netsh advfirewall firewall show rule name="Nginx HTTP"

# 删除规则（如果需要）
netsh advfirewall firewall delete rule name="Nginx HTTP"
```

### 第三方防火墙

如果安装了第三方防火墙软件（如 360、火绒等），需要：

1. 打开防火墙软件
2. 找到"允许应用访问网络"或类似选项
3. 添加 `C:\nginx\nginx.exe`
4. 允许其访问网络

## 🌐 局域网访问

### 1. 确认 IP 地址

```bash
ipconfig
```

假设你的 IP 是 `192.168.1.100`

### 2. 本机测试

在部署 Nginx 的电脑上，打开浏览器访问：

```
http://localhost
或
http://127.0.0.1
或
http://192.168.1.100
```

都应该能看到网站。

### 3. 局域网其他设备访问

在同一局域网内的其他设备（手机、平板、其他电脑）：

1. 连接到同一 WiFi 或局域网
2. 打开浏览器，访问：`http://192.168.1.100`

**支持的设备：**
- ✅ 手机（iOS/Android）
- ✅ 平板
- ✅ 其他 Windows 电脑
- ✅ Mac 电脑
- ✅ Linux 电脑

### 4. 测试步骤

```bash
# 在其他设备上测试连通性
# Windows/Mac/Linux:
ping 192.168.1.100

# 如果能 ping 通但无法访问网站，检查防火墙设置
```

### 5. 常见网段

根据你的路由器配置，IP 地址可能是：
- `192.168.0.x`（如 192.168.0.100）
- `192.168.1.x`（如 192.168.1.100）
- `192.168.2.x`（如 192.168.2.100）
- `10.0.0.x`（如 10.0.0.100）

## 🌍 外网访问（可选）

如果需要从外网（非局域网）访问，有以下几种方案：

### 方案一：端口映射（推荐）

#### 1. 获取公网 IP

```bash
# 访问以下任一网站查看公网 IP
http://www.ip.cn
http://ip.cip.cc
http://myip.ipip.net
```

记录下公网 IP，例如：`123.45.67.89`

#### 2. 路由器端口映射

1. **登录路由器管理界面**
   - 浏览器访问路由器地址（常见：192.168.1.1 或 192.168.0.1）
   - 输入管理员账号密码

2. **找到端口映射/端口转发功能**
   - 不同品牌路由器名称可能不同：
     - 端口映射
     - 端口转发
     - 虚拟服务器
     - NAT 转发

3. **添加映射规则**
   ```
   服务名称：Nginx
   外部端口：80（或其他端口，如 8080）
   内部 IP：192.168.1.100（你的电脑 IP）
   内部端口：80
   协议：TCP
   状态：启用
   ```

4. **保存并重启路由器**

#### 3. 外网访问

在外网设备上访问：`http://123.45.67.89:80`

**注意事项：**
- 如果运营商分配的是内网 IP（如移动宽带），此方案无法使用
- 某些运营商会封禁 80 端口，建议使用其他端口（如 8080、8888）
- 公网 IP 可能会变化，可以考虑使用 DDNS

### 方案二：内网穿透（简单但有限制）

使用内网穿透工具，无需公网 IP：

#### 使用 Ngrok（国外）

1. **注册并下载**
   - 访问 https://ngrok.com
   - 注册账号并下载客户端

2. **启动穿透**
   ```bash
   # 解压 ngrok 到任意目录
   # 绑定账号（从网站获取 token）
   ngrok authtoken YOUR_TOKEN
   
   # 穿透 80 端口
   ngrok http 80
   ```

3. **获取公网地址**
   - 终端会显示公网地址，如：`https://abc123.ngrok.io`
   - 使用此地址即可从外网访问

**限制：**
- 免费版有流量限制
- 域名会变化
- 速度可能较慢

#### 使用 FRP（国内）

更适合国内使用，需要自己的云服务器。

### 方案三：云服务器部署（最稳定）

将项目部署到云服务器（阿里云、腾讯云等），获得固定公网 IP。

## 🎯 完整验证流程

### 1. 本机验证

```bash
# 启动 Nginx
cd C:\nginx
start nginx

# 浏览器访问
http://localhost
```

✅ 能访问 → 继续下一步
❌ 不能访问 → 检查 Nginx 配置和启动状态

### 2. 局域网验证

```bash
# 查看本机 IP
ipconfig

# 其他设备访问
http://你的IP地址
```

✅ 能访问 → 继续下一步
❌ 不能访问 → 检查防火墙设置

### 3. 外网验证（如果需要）

```bash
# 配置端口映射后
http://你的公网IP:端口
```

## 🐛 常见问题

### 1. 局域网无法访问

**检查清单：**

```bash
# ① 检查 Nginx 是否运行
tasklist | findstr nginx

# ② 检查本机能否访问
浏览器打开：http://localhost

# ③ 检查防火墙
wf.msc → 入站规则 → 查找 Nginx 规则

# ④ 检查 IP 地址是否正确
ipconfig

# ⑤ 测试网络连通性
ping 你的IP地址
```

### 2. 显示 403 Forbidden

**原因：** Nginx 没有权限访问文件

**解决：**
```nginx
# 在 nginx.conf 顶部添加（去掉注释）
user  nobody;
```

或者检查文件权限。

### 3. 刷新后 404

**原因：** 没有配置 SPA 路由

**解决：**
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### 4. 端口被占用

**检查：**
```bash
netstat -ano | findstr :80
```

**解决：**
```bash
# 结束占用进程
taskkill /F /PID 进程号

# 或修改 Nginx 端口
listen 8080;  # 改为其他端口
```

### 5. 防火墙已关闭但仍无法访问

可能是路由器防火墙或 Windows 安全中心的问题。

**检查：**
```bash
# 临时关闭防火墙测试（管理员 PowerShell）
netsh advfirewall set allprofiles state off

# 如果能访问，说明是防火墙问题
# 记得重新开启防火墙
netsh advfirewall set allprofiles state on
```

### 6. API 请求失败

**检查后端配置：**
```nginx
location /api/ {
    # 确保后端地址正确
    proxy_pass http://正确的后端地址:端口;
}
```

**或在前端修改 API 地址：**
```javascript
// src/utils.js
export const DEFAULT_SETTINGS = {
  apiUrl: 'http://192.168.1.100:8888',  // 改为服务器 IP
  // ...
};
```

### 7. 手机访问很慢

**可能原因：**
- 路由器 QoS 限制
- WiFi 信号弱
- Nginx 未开启 gzip

**优化：**
```nginx
# 确保配置了 gzip
gzip  on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css application/javascript application/json;
```

## 📊 访问地址汇总

### 本机访问
```
http://localhost
http://127.0.0.1
http://你的局域网IP
```

### 局域网访问
```
http://192.168.1.100        # 你的实际 IP
http://192.168.1.100:80     # 指定端口
http://192.168.1.100:8080   # 自定义端口
```

### 外网访问
```
http://你的公网IP:映射端口
http://abc123.ngrok.io      # Ngrok
http://域名:端口             # DDNS
```

## 🔒 安全建议

### 1. 生产环境建议

```nginx
# 隐藏 Nginx 版本
server_tokens off;

# 限制请求方法
if ($request_method !~ ^(GET|POST|HEAD)$ ) {
    return 405;
}

# 限制上传大小
client_max_body_size 10M;

# 限制请求速率
limit_req_zone $binary_remote_addr zone=one:10m rate=10r/s;
limit_req zone=one burst=20;
```

### 2. 使用 HTTPS（推荐）

```nginx
server {
    listen 443 ssl;
    ssl_certificate     cert/your-cert.crt;
    ssl_certificate_key cert/your-key.key;
    # ... 其他配置
}
```

### 3. 访问控制

```nginx
# 只允许特定 IP 访问
location /admin {
    allow 192.168.1.0/24;  # 允许局域网
    deny all;               # 拒绝其他
}
```

## 📱 移动设备访问提示

### iOS 设备
1. 打开 Safari 浏览器
2. 输入：`http://192.168.1.100`
3. 可以添加到主屏幕，像 App 一样使用

### Android 设备
1. 打开 Chrome 浏览器
2. 输入：`http://192.168.1.100`
3. 可以添加到主屏幕

### 优化移动体验
确保响应式设计正常工作，在 `public/index.html` 中添加：
```html
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
```

## 🎓 完整部署命令总结

```bash
# 1. 构建项目
npm run build

# 2. 复制文件到 Nginx
# 手动复制 build/* 到 C:\nginx\html\

# 3. 测试配置
cd C:\nginx
nginx -t

# 4. 启动 Nginx
start nginx

# 5. 添加防火墙规则（管理员 PowerShell）
netsh advfirewall firewall add rule name="Nginx HTTP" dir=in action=allow protocol=TCP localport=80

# 6. 查看 IP
ipconfig

# 7. 检查运行状态
tasklist | findstr nginx

# 8. 局域网访问
# 其他设备访问：http://你的IP
```

## 📞 需要帮助？

如果遇到问题，请提供以下信息：
1. 错误信息截图
2. Nginx 错误日志：`C:\nginx\logs\error.log`
3. 配置文件：`C:\nginx\conf\nginx.conf`
4. 网络环境：局域网还是外网
5. 访问设备：Windows/Mac/手机

---

祝部署顺利！🎉