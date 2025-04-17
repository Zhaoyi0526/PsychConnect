# 心理学交流平台部署指南

本文档提供了在Replit上部署心理学交流平台的详细指南，以及未来迁移到AWS的建议。

## 目录

1. [Replit部署](#replit部署)
   - [前端部署](#前端部署)
   - [后端部署](#后端部署)
   - [数据库配置](#数据库配置)
   - [环境变量设置](#环境变量设置)
   - [持续集成](#持续集成)
2. [AWS迁移指南](#aws迁移指南)
   - [架构概述](#架构概述)
   - [前端部署](#aws前端部署)
   - [后端部署](#aws后端部署)
   - [数据库迁移](#数据库迁移)
   - [文件存储](#文件存储)
   - [域名和SSL配置](#域名和ssl配置)
3. [维护和监控](#维护和监控)
   - [日志管理](#日志管理)
   - [性能监控](#性能监控)
   - [备份策略](#备份策略)
4. [常见问题解决](#常见问题解决)

## Replit部署

Replit是一个基于云的开发环境，非常适合快速开发和部署Web应用。以下是在Replit上部署心理学交流平台的步骤。

### 前端部署

#### 步骤1: 创建React Repl

1. 登录Replit账户
2. 点击"+ Create Repl"按钮
3. 选择"React.js"模板
4. 为Repl命名，例如"psychology-exchange-frontend"
5. 点击"Create Repl"按钮

#### 步骤2: 配置项目结构

1. 删除默认生成的文件（保留`.replit`和`replit.nix`）
2. 上传或创建前端项目文件，确保目录结构如下：

```
psychology-exchange-frontend/
├── public/
│   ├── index.html
│   ├── favicon.ico
│   └── locales/
│       ├── en/
│       ├── zh/
│       ├── fr/
│       ├── es/
│       └── de/
├── src/
│   ├── App.js
│   ├── index.js
│   ├── api/
│   ├── components/
│   ├── pages/
│   ├── context/
│   ├── hooks/
│   ├── utils/
│   ├── styles/
│   ├── store/
│   ├── i18n/
│   └── routes/
├── package.json
└── README.md
```

#### 步骤3: 安装依赖

在Replit Shell中运行以下命令：

```bash
npm install
```

#### 步骤4: 配置API端点

修改`src/api/index.js`文件，将API端点指向后端Repl：

```javascript
// src/api/index.js
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'https://psychology-exchange-backend.your-username.repl.co/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// ... 其余代码
```

#### 步骤5: 配置环境变量

1. 在Replit界面左侧点击"Secrets"（锁图标）
2. 添加以下环境变量：
   - `REACT_APP_API_URL`: 后端API的URL
   - `REACT_APP_SOCKET_URL`: WebSocket服务器的URL（如果使用Socket.io）

#### 步骤6: 配置启动命令

确保`.replit`文件包含正确的启动命令：

```
run = "npm start"
```

#### 步骤7: 运行前端应用

点击"Run"按钮启动前端应用。Replit会自动分配一个URL，可以通过该URL访问前端应用。

### 后端部署

#### 步骤1: 创建Node.js Repl

1. 登录Replit账户
2. 点击"+ Create Repl"按钮
3. 选择"Node.js"模板
4. 为Repl命名，例如"psychology-exchange-backend"
5. 点击"Create Repl"按钮

#### 步骤2: 配置项目结构

1. 删除默认生成的文件（保留`.replit`和`replit.nix`）
2. 上传或创建后端项目文件，确保目录结构如下：

```
psychology-exchange-backend/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── services/
├── utils/
├── uploads/
├── logs/
├── app.js
├── server.js
├── package.json
└── .env.example
```

#### 步骤3: 安装依赖

在Replit Shell中运行以下命令：

```bash
npm install
```

#### 步骤4: 配置环境变量

1. 在Replit界面左侧点击"Secrets"（锁图标）
2. 基于`.env.example`文件添加所有必要的环境变量，例如：
   - `PORT`: 服务器端口（Replit通常使用`3000`）
   - `NODE_ENV`: 环境（`production`）
   - `MONGO_URI`: MongoDB连接字符串
   - `JWT_SECRET`: JWT密钥
   - `JWT_EXPIRE`: JWT过期时间
   - `CORS_ORIGIN`: 允许的跨域来源（前端URL）
   - 其他必要的API密钥和配置

#### 步骤5: 配置启动命令

确保`.replit`文件包含正确的启动命令：

```
run = "node server.js"
```

#### 步骤6: 配置CORS

修改`app.js`文件中的CORS配置，确保前端可以访问API：

```javascript
// app.js
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'https://psychology-exchange-frontend.your-username.repl.co',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
```

#### 步骤7: 运行后端应用

点击"Run"按钮启动后端应用。Replit会自动分配一个URL，可以通过该URL访问后端API。

### 数据库配置

对于MongoDB数据库，有两种选择：

#### 选项1: MongoDB Atlas（推荐）

1. 创建[MongoDB Atlas](https://www.mongodb.com/cloud/atlas)账户
2. 创建新集群（可以使用免费层）
3. 配置数据库用户和网络访问（允许从任何地方访问）
4. 获取连接字符串并添加到后端Repl的环境变量中

#### 选项2: MongoDB Replit数据库

Replit提供了内置的数据库服务，但对于生产环境，建议使用MongoDB Atlas。

1. 在Replit界面左侧点击"Database"（数据库图标）
2. 点击"Connect"按钮
3. 使用提供的连接字符串在后端代码中连接数据库

### 环境变量设置

#### 前端环境变量

```
REACT_APP_API_URL=https://psychology-exchange-backend.your-username.repl.co/api
REACT_APP_SOCKET_URL=https://psychology-exchange-backend.your-username.repl.co
```

#### 后端环境变量

```
PORT=3000
NODE_ENV=production
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/psychology-exchange?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
CORS_ORIGIN=https://psychology-exchange-frontend.your-username.repl.co

# 邮件配置
EMAIL_SERVICE=gmail
EMAIL_USERNAME=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@psychology-exchange.com

# OAuth配置
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret
APPLE_CLIENT_ID=your_apple_client_id
APPLE_TEAM_ID=your_apple_team_id
APPLE_KEY_ID=your_apple_key_id
APPLE_PRIVATE_KEY=your_apple_private_key

# 文件上传配置
UPLOAD_PATH=uploads
MAX_FILE_SIZE=5242880

# 请求限制配置
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

### 持续集成

Replit支持与GitHub集成，可以设置自动部署：

1. 将项目代码托管在GitHub仓库
2. 在Replit中，点击"Version Control"（版本控制图标）
3. 连接GitHub仓库
4. 配置自动部署，使代码更改时自动更新Repl

## AWS迁移指南

当用户规模增长时，可能需要将应用迁移到AWS以获得更好的可扩展性和性能。

### 架构概述

推荐的AWS架构：

```
                                  ┌─────────────┐
                                  │   Route 53  │
                                  │  (DNS管理)   │
                                  └──────┬──────┘
                                         │
                                  ┌──────▼──────┐
                                  │ CloudFront  │
                                  │   (CDN)     │
                                  └──────┬──────┘
                                         │
                 ┌───────────────┬──────▼──────┬───────────────┐
                 │               │              │               │
          ┌──────▼──────┐ ┌──────▼──────┐ ┌────▼─────────┐     │
          │    S3       │ │ Application │ │ API Gateway  │     │
          │ (静态资源)   │ │ Load Balancer│ │ (API管理)    │     │
          └──────┬──────┘ └──────┬──────┘ └────┬─────────┘     │
                 │               │              │               │
                 │        ┌──────▼──────┐ ┌────▼─────────┐     │
                 │        │   EC2/ECS   │ │   Lambda     │     │
                 │        │ (应用服务器) │ │ (无服务器函数) │     │
                 │        └──────┬──────┘ └────┬─────────┘     │
                 │               │              │               │
                 │               └──────┬───────┘               │
                 │                      │                       │
                 │               ┌──────▼──────┐                │
                 └───────────────►  DocumentDB │                │
                                 │  (MongoDB)  │                │
                                 └──────┬──────┘                │
                                        │                       │
                                 ┌──────▼──────┐                │
                                 │   ElastiCache│                │
                                 │   (Redis)    │                │
                                 └──────┬──────┘                │
                                        │                       │
                                 ┌──────▼──────┐                │
                                 │    S3       │◄───────────────┘
                                 │ (文件存储)   │
                                 └─────────────┘
```

### <a name="aws前端部署"></a>前端部署

#### 步骤1: 准备前端构建

1. 在本地开发环境中，运行构建命令：

```bash
npm run build
```

2. 这将在`build`目录中生成静态文件

#### 步骤2: 创建S3存储桶

1. 登录AWS管理控制台
2. 导航到S3服务
3. 点击"创建存储桶"
4. 输入存储桶名称（例如`psychology-exchange-frontend`）
5. 选择区域（建议选择离用户最近的区域）
6. 取消选中"阻止所有公共访问"
7. 点击"创建存储桶"

#### 步骤3: 配置S3存储桶为静态网站

1. 选择新创建的存储桶
2. 转到"属性"选项卡
3. 滚动到"静态网站托管"部分
4. 点击"编辑"
5. 选择"启用"
6. 设置索引文档为`index.html`
7. 设置错误文档为`index.html`（用于SPA路由）
8. 点击"保存更改"

#### 步骤4: 设置存储桶策略

1. 转到"权限"选项卡
2. 点击"存储桶策略"
3. 添加以下策略：

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::psychology-exchange-frontend/*"
    }
  ]
}
```

4. 点击"保存更改"

#### 步骤5: 上传前端文件

1. 转到"对象"选项卡
2. 点击"上传"
3. 上传`build`目录中的所有文件
4. 点击"上传"

#### 步骤6: 设置CloudFront分发

1. 导航到CloudFront服务
2. 点击"创建分发"
3. 在"源域"中选择S3存储桶网站端点
4. 配置以下设置：
   - 原始访问身份：创建新OAI
   - 查看器协议策略：重定向HTTP到HTTPS
   - 缓存策略：CachingOptimized
   - 价格等级：根据预算选择
   - 备用域名：如果有自定义域名，添加在此处
   - SSL证书：如果有自定义域名，选择或请求证书
5. 点击"创建分发"

#### 步骤7: 更新API端点

确保前端代码中的API端点指向AWS后端：

```javascript
// src/api/index.js
const API_URL = process.env.REACT_APP_API_URL || 'https://api.your-domain.com/api';
```

### <a name="aws后端部署"></a>后端部署

#### 选项1: EC2部署

##### 步骤1: 创建EC2实例

1. 导航到EC2服务
2. 点击"启动实例"
3. 选择Amazon Linux 2 AMI
4. 选择实例类型（建议至少t3.small）
5. 配置实例详细信息
6. 添加存储（建议至少20GB）
7. 配置安全组，开放以下端口：
   - SSH (22)
   - HTTP (80)
   - HTTPS (443)
   - 应用端口（例如3000）
8. 启动实例并下载密钥对

##### 步骤2: 连接到EC2实例

```bash
ssh -i your-key.pem ec2-user@your-instance-ip
```

##### 步骤3: 安装依赖

```bash
# 更新系统
sudo yum update -y

# 安装Node.js
curl -sL https://rpm.nodesource.com/setup_16.x | sudo bash -
sudo yum install -y nodejs

# 安装Git
sudo yum install -y git

# 安装PM2
sudo npm install -g pm2
```

##### 步骤4: 克隆和设置项目

```bash
# 克隆项目
git clone https://github.com/your-username/psychology-exchange-backend.git
cd psychology-exchange-backend

# 安装依赖
npm install

# 创建环境变量文件
cp .env.example .env
nano .env  # 编辑环境变量
```

##### 步骤5: 配置Nginx

```bash
# 安装Nginx
sudo amazon-linux-extras install nginx1 -y
sudo systemctl start nginx
sudo systemctl enable nginx

# 配置Nginx
sudo nano /etc/nginx/conf.d/psychology-exchange.conf
```

添加以下配置：

```nginx
server {
    listen 80;
    server_name api.your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

重启Nginx：

```bash
sudo systemctl restart nginx
```

##### 步骤6: 启动应用

```bash
# 使用PM2启动应用
pm2 start server.js --name psychology-exchange-backend
pm2 startup
pm2 save
```

##### 步骤7: 设置SSL证书

使用Let's Encrypt：

```bash
sudo amazon-linux-extras install epel -y
sudo yum install -y certbot python-certbot-nginx
sudo certbot --nginx -d api.your-domain.com
```

#### 选项2: Elastic Beanstalk部署

##### 步骤1: 准备应用

1. 确保`package.json`中有正确的启动脚本：

```json
"scripts": {
  "start": "node server.js"
}
```

2. 创建`.ebextensions`目录和配置文件：

```
.ebextensions/
└── nodecommand.config
```

`nodecommand.config`内容：

```yaml
option_settings:
  aws:elasticbeanstalk:container:nodejs:
    NodeCommand: "npm start"
```

##### 步骤2: 安装EB CLI

```bash
pip install awsebcli
```

##### 步骤3: 初始化EB应用

```bash
eb init
# 按照提示选择区域、应用名称等
```

##### 步骤4: 创建环境并部署

```bash
eb create psychology-exchange-prod
```

##### 步骤5: 配置环境变量

```bash
eb setenv NODE_ENV=production MONGO_URI=your_mongo_uri JWT_SECRET=your_jwt_secret ...
```

##### 步骤6: 配置HTTPS

1. 在AWS管理控制台中导航到Elastic Beanstalk
2. 选择你的环境
3. 点击"配置"
4. 在"负载均衡器"部分，点击"编辑"
5. 添加HTTPS监听器
6. 选择或请求SSL证书
7. 点击"应用"

### 数据库迁移

#### 选项1: MongoDB Atlas

继续使用MongoDB Atlas，只需更新连接字符串。

#### 选项2: AWS DocumentDB

##### 步骤1: 创建DocumentDB集群

1. 导航到DocumentDB服务
2. 点击"创建"
3. 配置集群设置：
   - 集群标识符：psychology-exchange-db
   - 实例类：根据需求选择
   - 实例数：至少2（主实例和副本）
   - 用户名和密码：设置管理员凭据
4. 点击"创建集群"

##### 步骤2: 配置安全组

确保EC2实例或Elastic Beanstalk环境的安全组可以访问DocumentDB集群。

##### 步骤3: 从MongoDB导出数据

```bash
mongodump --uri="mongodb+srv://<username>:<password>@cluster0.mongodb.net/psychology-exchange"
```

##### 步骤4: 导入数据到DocumentDB

```bash
mongorestore --host=<docdb-cluster-endpoint> --port=27017 --username=<username> --password=<password> --ssl --sslCAFile=rds-combined-ca-bundle.pem dump/
```

##### 步骤5: 更新应用连接字符串

修改后端应用的MongoDB连接字符串，指向DocumentDB集群。

### 文件存储

#### 步骤1: 创建S3存储桶

1. 导航到S3服务
2. 点击"创建存储桶"
3. 输入存储桶名称（例如`psychology-exchange-uploads`）
4. 选择区域（与EC2或Elastic Beanstalk相同）
5. 保留默认设置
6. 点击"创建存储桶"

#### 步骤2: 创建IAM用户

1. 导航到IAM服务
2. 创建新用户，附加S3访问策略
3. 保存访问密钥和秘密访问密钥

#### 步骤3: 更新文件上传代码

修改后端代码，使用AWS SDK上传文件到S3：

```javascript
// services/file.service.js
const AWS = require('aws-sdk');
const config = require('../config/config');

// 配置AWS
AWS.config.update({
  accessKeyId: config.AWS_ACCESS_KEY_ID,
  secretAccessKey: config.AWS_SECRET_ACCESS_KEY,
  region: config.AWS_REGION
});

const s3 = new AWS.S3();

// 上传文件到S3
exports.uploadFile = async (file, folder = '') => {
  const params = {
    Bucket: config.AWS_S3_BUCKET,
    Key: `${folder}/${Date.now()}-${file.originalname}`,
    Body: file.buffer,
    ContentType: file.mimetype,
    ACL: 'public-read'
  };

  const result = await s3.upload(params).promise();
  return result.Location;
};
```

### 域名和SSL配置

#### 步骤1: 注册域名

使用Route 53或其他域名注册商注册域名。

#### 步骤2: 创建托管区域

1. 导航到Route 53服务
2. 点击"创建托管区域"
3. 输入域名
4. 点击"创建"

#### 步骤3: 添加DNS记录

1. 为前端添加记录：
   - 记录名：www
   - 记录类型：A
   - 别名：是
   - 别名目标：CloudFront分发
2. 为后端添加记录：
   - 记录名：api
   - 记录类型：A
   - 别名：是
   - 别名目标：EC2实例或Elastic Beanstalk环境

#### 步骤4: 请求SSL证书

1. 导航到ACM（AWS Certificate Manager）
2. 点击"请求证书"
3. 选择"请求公共证书"
4. 添加域名：*.your-domain.com, your-domain.com
5. 选择DNS验证
6. 点击"请求"
7. 按照提示完成DNS验证

#### 步骤5: 关联SSL证书

1. 将证书关联到CloudFront分发
2. 将证书关联到负载均衡器（如果使用）

## 维护和监控

### 日志管理

#### CloudWatch Logs

1. 创建日志组
2. 配置EC2或Elastic Beanstalk将日志发送到CloudWatch
3. 设置日志保留期

#### 日志分析

使用CloudWatch Logs Insights分析日志模式和错误。

### 性能监控

#### CloudWatch指标

监控以下指标：
- CPU利用率
- 内存使用
- 磁盘I/O
- 网络流量
- 请求计数
- 错误率

#### 设置警报

为关键指标设置CloudWatch警报，当超过阈值时发送通知。

### 备份策略

#### 数据库备份

1. 对于MongoDB Atlas，配置自动备份
2. 对于DocumentDB，启用自动备份
3. 定期测试恢复过程

#### 代码备份

1. 使用GitHub或其他版本控制系统
2. 定期创建发布标签

## 常见问题解决

### Replit部署问题

#### 问题：前端无法连接到后端API

**解决方案：**
1. 检查CORS配置
2. 确保API URL正确
3. 检查后端是否正在运行

#### 问题：后端无法连接到MongoDB

**解决方案：**
1. 检查MongoDB连接字符串
2. 确保MongoDB Atlas网络访问设置允许从任何地方访问
3. 检查用户名和密码是否正确

#### 问题：文件上传失败

**解决方案：**
1. 检查上传目录权限
2. 确保文件大小在限制范围内
3. 检查磁盘空间是否充足

### AWS部署问题

#### 问题：EC2实例CPU使用率高

**解决方案：**
1. 增加实例类型
2. 优化应用代码
3. 实现缓存

#### 问题：数据库连接超时

**解决方案：**
1. 检查安全组规则
2. 增加连接池大小
3. 检查网络延迟

#### 问题：S3文件访问被拒绝

**解决方案：**
1. 检查存储桶策略
2. 确保文件ACL设置正确
3. 验证IAM权限

## 结论

本部署指南提供了在Replit上部署心理学交流平台的详细步骤，以及未来迁移到AWS的建议。通过遵循这些指南，可以确保应用程序稳定运行，并随着用户规模增长进行扩展。

对于初始阶段，Replit提供了一个简单且成本效益高的部署选项。随着用户增长到10,000及以上，AWS提供了更强大的扩展能力和性能优化选项。
