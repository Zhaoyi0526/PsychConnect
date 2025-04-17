# 心理学交流平台开发文档

## 目录

1. [项目概述](#项目概述)
2. [项目结构](#项目结构)
3. [数据库设计](#数据库设计)
4. [前端开发](#前端开发)
5. [后端开发](#后端开发)
6. [部署指南](#部署指南)

## 项目概述

心理学交流平台是一个专为心理学爱好者、学生和专业人士设计的社区网站。该平台旨在提供一个空间，让用户记录学术成长，分享专业和个人见解，并培养一个学习者、研究人员和从业者的社区。

### 目标

1. 创建一个空间，每个人都可以在其中记录自己的学术成长，分享专业和个人见解，并培养一个心理学学习者、研究人员和从业者的社区
2. 一个以心理学为中心的利基平台——涵盖学术讨论和个人反思
3. 融合内容丰富的博客（用于个人成长）、问答论坛（类似Quora/Zhihu，但专门研究心理学）和协作知识库

### 用户群体

1. 主要创建者：心理学研究生，记录学习过程、课程笔记、研究见解和反思
2. 不同教育水平的心理学学生
3. 早期职业治疗师和咨询师
4. 愿意分享发现和建议的研究人员、教授和领域专家
5. 对心理学主题感兴趣的爱好者（从自我提升到临床见解）

### 技术栈

- **前端**：React
- **后端**：Node.js (Express.js)
- **数据库**：MongoDB
- **认证**：邮箱 + 社交媒体登录 (Google, Facebook, Apple)
- **多语言**：英语、汉语、法语、西班牙语、德语
- **内容审核**：用户举报 + 管理员审核
- **用户规模**：设计支持10,000用户

## 项目结构

项目采用前后端分离的架构，分为客户端（前端）和服务器端（后端）两个主要部分。

### 目录结构

```
psychology-exchange-platform/
├── client/                      # 前端React应用
│   ├── public/                  # 静态资源
│   │   ├── index.html          # HTML入口文件
│   │   ├── favicon.ico         # 网站图标
│   │   ├── locales/            # 国际化语言文件
│   │   │   ├── en/             # 英语翻译
│   │   │   ├── zh/             # 中文翻译
│   │   │   ├── fr/             # 法语翻译
│   │   │   ├── es/             # 西班牙语翻译
│   │   │   └── de/             # 德语翻译
│   │   └── assets/             # 其他静态资源（图片、字体等）
│   ├── src/                     # 源代码
│   │   ├── App.js              # 应用主组件
│   │   ├── index.js            # JavaScript入口文件
│   │   ├── api/                # API请求函数
│   │   ├── components/         # 可复用组件
│   │   │   ├── common/         # 通用组件（按钮、输入框等）
│   │   │   ├── layout/         # 布局组件（页眉、页脚、侧边栏等）
│   │   │   └── features/       # 功能组件（评论、点赞、分享等）
│   │   ├── pages/              # 页面组件
│   │   │   ├── Home/           # 主页
│   │   │   ├── Journal/        # 个人日志
│   │   │   ├── QA/             # 问答社区
│   │   │   ├── Articles/       # 文章和案例研究
│   │   │   ├── Community/      # 社区群组
│   │   │   ├── Profile/        # 个人资料
│   │   │   ├── Resources/      # 知识库/资源库
│   │   │   ├── Auth/           # 认证页面（登录、注册）
│   │   │   └── Admin/          # 管理员页面
│   │   ├── context/            # React上下文
│   │   ├── hooks/              # 自定义钩子
│   │   ├── utils/              # 工具函数
│   │   ├── styles/             # 样式文件
│   │   └── i18n/               # 国际化配置
│   ├── package.json            # 前端依赖配置
│   └── README.md               # 前端说明文档
│
├── server/                      # 后端Node.js/Express应用
│   ├── config/                  # 配置文件
│   │   ├── db.js               # 数据库配置
│   │   ├── passport.js         # 认证配置
│   │   └── config.js           # 通用配置
│   ├── controllers/            # 控制器（处理请求逻辑）
│   ├── models/                 # 数据模型（MongoDB模式）
│   ├── routes/                 # API路由
│   ├── middleware/             # 中间件
│   ├── utils/                  # 工具函数
│   ├── services/               # 服务层
│   ├── app.js                  # Express应用入口
│   ├── server.js               # 服务器启动文件
│   ├── package.json            # 后端依赖配置
│   └── README.md               # 后端说明文档
│
├── .gitignore                   # Git忽略文件
├── package.json                 # 根项目依赖配置
├── README.md                    # 项目总体说明
└── .env.example                 # 环境变量示例
```

### 技术栈详情

#### 前端技术栈

1. **核心框架**：
   - React：用于构建用户界面的JavaScript库
   - React Router：处理前端路由
   - Redux/Context API：状态管理

2. **UI组件库**：
   - Material-UI 或 Ant Design：提供预设的UI组件
   - Styled-components：CSS-in-JS解决方案

3. **国际化**：
   - i18next：处理多语言支持

4. **表单处理**：
   - Formik：表单状态管理
   - Yup：表单验证

5. **HTTP客户端**：
   - Axios：处理API请求

6. **富文本编辑器**：
   - Draft.js 或 Quill：支持文章和评论的富文本编辑

7. **数据可视化**：
   - Chart.js 或 D3.js：用于数据展示

#### 后端技术栈

1. **核心框架**：
   - Node.js：JavaScript运行时
   - Express.js：Web应用框架

2. **数据库**：
   - MongoDB：NoSQL数据库
   - Mongoose：MongoDB对象建模工具

3. **认证**：
   - Passport.js：认证中间件
   - JWT (JSON Web Tokens)：用户会话管理
   - OAuth：社交媒体登录

4. **API文档**：
   - Swagger/OpenAPI：API文档生成

5. **文件上传**：
   - Multer：处理文件上传
   - AWS S3（未来扩展）：云存储

6. **安全**：
   - Helmet：HTTP头安全
   - CORS：跨域资源共享
   - Rate Limiting：请求限制

7. **验证**：
   - Joi 或 express-validator：请求数据验证

8. **日志**：
   - Winston 或 Morgan：日志记录

## 数据库设计

### 数据库选择：MongoDB

MongoDB是一个基于文档的NoSQL数据库，非常适合该项目的需求，原因如下：

1. **灵活的数据模型**：允许存储结构复杂且可能随时间变化的数据
2. **快速开发**：无需预定义严格的表结构，适合敏捷开发
3. **良好的扩展性**：支持水平扩展，适合未来用户增长
4. **JSON格式**：与JavaScript/Node.js生态系统自然集成
5. **丰富的查询能力**：支持复杂查询、索引和聚合操作

### 数据模型设计

以下是主要集合（Collections）的设计，相当于关系型数据库中的表：

#### 1. 用户集合（Users）

```javascript
{
  _id: ObjectId,                // 自动生成的唯一ID
  username: String,             // 用户名
  email: String,                // 电子邮件（唯一）
  password: String,             // 加密密码（仅用于邮箱注册）
  authProvider: {               // 社交媒体登录信息
    type: String,               // "local", "google", "facebook", "apple"
    id: String                  // 提供商ID
  },
  profile: {
    firstName: String,          // 名
    lastName: String,           // 姓
    avatar: String,             // 头像URL
    bio: String,                // 个人简介
    academicBackground: String, // 学术背景
    interests: [String],        // 兴趣领域
    location: String,           // 位置
    website: String,            // 个人网站
    socialLinks: {              // 社交媒体链接
      linkedin: String,
      twitter: String,
      researchGate: String
    }
  },
  professionalInfo: {
    credentials: [              // 专业资格认证
      {
        type: String,           // 认证类型
        institution: String,    // 机构
        verificationStatus: String, // "pending", "verified", "rejected"
        documentUrl: String,    // 证明文件URL
        verifiedAt: Date        // 验证日期
      }
    ],
    specializations: [String],  // 专业领域
    experience: String          // 经验年限
  },
  preferences: {
    language: String,           // 首选语言
    emailNotifications: Boolean,// 电子邮件通知设置
    theme: String,              // UI主题偏好
    privacySettings: {          // 隐私设置
      profileVisibility: String,// "public", "registered", "private"
      showEmail: Boolean,
      showActivity: Boolean
    }
  },
  stats: {
    reputation: Number,         // 声誉分数
    postsCount: Number,         // 发帖数
    commentsCount: Number,      // 评论数
    questionsCount: Number,     // 问题数
    answersCount: Number,       // 回答数
    bestAnswersCount: Number    // 最佳回答数
  },
  roles: [String],              // 用户角色 ["user", "moderator", "admin", "expert"]
  following: [ObjectId],        // 关注的用户ID
  followers: [ObjectId],        // 粉丝用户ID
  savedItems: [                 // 收藏的内容
    {
      itemType: String,         // "post", "question", "article", "resource"
      itemId: ObjectId,         // 内容ID
      savedAt: Date             // 收藏日期
    }
  ],
  isActive: Boolean,            // 账户是否激活
  lastLogin: Date,              // 最后登录时间
  createdAt: Date,              // 创建日期
  updatedAt: Date               // 更新日期
}
```

#### 2. 个人日志集合（Journals）

```javascript
{
  _id: ObjectId,                // 自动生成的唯一ID
  author: ObjectId,             // 用户ID（引用Users集合）
  title: String,                // 标题
  content: String,              // 内容（富文本）
  contentSummary: String,       // 内容摘要（用于预览）
  tags: [String],               // 标签（如"认知行为疗法", "发展心理学"）
  visibility: String,           // "public", "private", "followers"
  attachments: [                // 附件
    {
      name: String,             // 文件名
      url: String,              // 文件URL
      type: String,             // 文件类型
      size: Number              // 文件大小
    }
  ],
  stats: {
    views: Number,              // 浏览次数
    likes: Number,              // 点赞数
    comments: Number,           // 评论数
    shares: Number              // 分享数
  },
  createdAt: Date,              // 创建日期
  updatedAt: Date               // 更新日期
}
```

#### 3. 问答集合（Questions）

```javascript
{
  _id: ObjectId,                // 自动生成的唯一ID
  author: ObjectId,             // 用户ID（引用Users集合）
  title: String,                // 问题标题
  content: String,              // 问题详情（富文本）
  tags: [String],               // 标签
  category: String,             // 分类（如"学术查询", "实践相关问题"）
  attachments: [                // 附件
    {
      name: String,             // 文件名
      url: String,              // 文件URL
      type: String,             // 文件类型
      size: Number              // 文件大小
    }
  ],
  stats: {
    views: Number,              // 浏览次数
    upvotes: Number,            // 赞成票
    downvotes: Number,          // 反对票
    answers: Number,            // 回答数
    follows: Number             // 关注数
  },
  status: String,               // "open", "closed", "solved"
  acceptedAnswer: ObjectId,     // 已接受的回答ID（引用Answers集合）
  isAnonymous: Boolean,         // 是否匿名提问
  createdAt: Date,              // 创建日期
  updatedAt: Date               // 更新日期
}
```

#### 4. 回答集合（Answers）

```javascript
{
  _id: ObjectId,                // 自动生成的唯一ID
  question: ObjectId,           // 问题ID（引用Questions集合）
  author: ObjectId,             // 用户ID（引用Users集合）
  content: String,              // 回答内容（富文本）
  attachments: [                // 附件
    {
      name: String,             // 文件名
      url: String,              // 文件URL
      type: String,             // 文件类型
      size: Number              // 文件大小
    }
  ],
  references: [                 // 参考文献
    {
      text: String,             // 引用文本
      url: String               // 引用链接
    }
  ],
  stats: {
    upvotes: Number,            // 赞成票
    downvotes: Number,          // 反对票
    comments: Number            // 评论数
  },
  isExpertAnswer: Boolean,      // 是否为专家回答
  isAccepted: Boolean,          // 是否被采纳为最佳回答
  createdAt: Date,              // 创建日期
  updatedAt: Date               // 更新日期
}
```

#### 5. 文章集合（Articles）

```javascript
{
  _id: ObjectId,                // 自动生成的唯一ID
  author: ObjectId,             // 用户ID（引用Users集合）
  title: String,                // 文章标题
  content: String,              // 文章内容（富文本）
  contentSummary: String,       // 内容摘要
  keyPoints: [String],          // 关键要点
  coverImage: String,           // 封面图片URL
  tags: [String],               // 标签
  category: String,             // 分类
  type: String,                 // "article", "case_study", "research_summary"
  references: [                 // 参考文献（APA格式）
    {
      text: String,             // 引用文本
      url: String               // 引用链接
    }
  ],
  stats: {
    views: Number,              // 浏览次数
    likes: Number,              // 点赞数
    comments: Number,           // 评论数
    shares: Number,             // 分享数
    saves: Number               // 收藏数
  },
  peerReview: {
    status: String,             // "pending", "approved", "rejected"
    reviewers: [ObjectId],      // 审稿人ID
    comments: [                 // 审稿评论
      {
        reviewer: ObjectId,     // 审稿人ID
        comment: String,        // 评论内容
        createdAt: Date         // 评论日期
      }
    ]
  },
  visibility: String,           // "public", "private", "followers"
  createdAt: Date,              // 创建日期
  updatedAt: Date,              // 更新日期
  publishedAt: Date             // 发布日期
}
```

#### 其他集合

- **评论集合（Comments）**
- **社区群组集合（Communities）**
- **社区帖子集合（CommunityPosts）**
- **资源集合（Resources）**
- **通知集合（Notifications）**
- **举报集合（Reports）**
- **活动日志集合（ActivityLogs）**

### 索引设计

为了优化查询性能，需要在以下字段上创建索引：

```javascript
// 用户集合
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "username": 1 }, { unique: true });
db.users.createIndex({ "authProvider.type": 1, "authProvider.id": 1 });
db.users.createIndex({ "roles": 1 });

// 个人日志集合
db.journals.createIndex({ "author": 1 });
db.journals.createIndex({ "tags": 1 });
db.journals.createIndex({ "createdAt": -1 });

// 问答集合
db.questions.createIndex({ "author": 1 });
db.questions.createIndex({ "tags": 1 });
db.questions.createIndex({ "category": 1 });
db.questions.createIndex({ "status": 1 });
db.questions.createIndex({ "createdAt": -1 });

// 其他集合的索引...
```

### 数据关系

MongoDB是一个非关系型数据库，但我们仍然需要维护集合之间的关系。主要通过以下方式实现：

1. **引用（References）**：使用ObjectId引用其他集合中的文档
2. **嵌入（Embedding）**：将相关数据直接嵌入到文档中

### 数据验证和约束

MongoDB支持JSON Schema验证，可以在集合级别定义验证规则：

```javascript
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["username", "email", "createdAt"],
      properties: {
        username: {
          bsonType: "string",
          description: "must be a string and is required"
        },
        email: {
          bsonType: "string",
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
          description: "must be a valid email address and is required"
        }
        // 其他字段验证...
      }
    }
  }
});
```

## 前端开发

### 组件结构

#### 组件目录结构

```
src/components/
├── common/                  # 通用组件
│   ├── Button/             # 自定义按钮组件
│   ├── Input/              # 输入框组件
│   ├── Modal/              # 模态框组件
│   ├── Card/               # 卡片组件
│   ├── Avatar/             # 头像组件
│   ├── Badge/              # 徽章组件
│   ├── Loader/             # 加载指示器
│   ├── Alert/              # 提示组件
│   ├── Tooltip/            # 工具提示组件
│   └── Pagination/         # 分页组件
├── layout/                  # 布局组件
│   ├── Header/             # 页眉组件
│   ├── Footer/             # 页脚组件
│   ├── Sidebar/            # 侧边栏组件
│   ├── MainContent/        # 主内容区组件
│   └── Layout/             # 整体布局组件
└── features/                # 功能组件
    ├── Editor/             # 富文本编辑器
    ├── Comments/           # 评论系统
    ├── Voting/             # 投票/点赞系统
    ├── Search/             # 搜索组件
    ├── Notifications/      # 通知组件
    ├── UserCard/           # 用户卡片
    ├── TagSelector/        # 标签选择器
    ├── FileUploader/       # 文件上传组件
    ├── ShareButtons/       # 分享按钮组件
    ├── LanguageSwitcher/   # 语言切换组件
    └── ThemeSwitcher/      # 主题切换组件
```

#### 页面组件结构

```
src/pages/
├── Home/                    # 主页
├── Journal/                 # 个人日志
├── QA/                      # 问答社区
├── Articles/                # 文章和案例研究
├── Community/               # 社区群组
├── Profile/                 # 个人资料
├── Resources/               # 知识库/资源库
├── Auth/                    # 认证页面
└── Admin/                   # 管理员页面
```

### 路由配置

使用React Router进行路由管理：

```javascript
// src/routes/index.js
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// 布局组件
import Layout from '../components/layout/Layout';

// 页面组件
import Home from '../pages/Home';
import Login from '../pages/Auth/Login';
// ... 其他页面组件导入

// 受保护的路由组件
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

// 管理员路由组件
const AdminRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  return isAuthenticated && user.roles.includes('admin') ? 
    children : <Navigate to="/" />;
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* 公共路由 */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* 带布局的路由 */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          
          {/* 日志路由 */}
          <Route path="journals" element={<Journal />} />
          <Route path="journals/:id" element={<JournalEntry />} />
          <Route path="journals/create" element={
            <ProtectedRoute>
              <CreateJournal />
            </ProtectedRoute>
          } />
          
          {/* 其他路由... */}
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
```

### 状态管理

使用Redux Toolkit进行状态管理：

```javascript
// src/store/slices/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authAPI from '../../api/auth';

// 异步登录操作
export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await authAPI.login(email, password);
      localStorage.setItem('token', response.data.token);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// 认证切片
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: !!localStorage.getItem('token'),
    loading: false,
    error: null
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // 登录
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
```

### API请求

使用Axios进行API请求：

```javascript
// src/api/index.js
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 处理401错误（未授权）
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### 国际化支持

使用i18next实现多语言支持：

```javascript
// src/i18n/index.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import Backend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  // 加载翻译文件的后端
  .use(Backend)
  // 检测用户语言
  .use(LanguageDetector)
  // 将i18n实例传递给react-i18next
  .use(initReactI18next)
  // 初始化i18next
  .init({
    fallbackLng: 'en',
    debug: process.env.NODE_ENV === 'development',
    
    interpolation: {
      escapeValue: false, // 不需要React转义
    },
    
    // 语言检测选项
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
    
    // 后端配置
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    
    // 命名空间
    ns: ['common', 'auth', 'journal', 'qa', 'article', 'community', 'profile', 'resource', 'admin'],
    defaultNS: 'common',
  });

export default i18n;
```

### 主题和样式

使用Material-UI和styled-components实现主题和样式：

```javascript
// src/styles/theme.js
import { createTheme } from '@material-ui/core/styles';

// 浅色主题
export const lightTheme = createTheme({
  palette: {
    type: 'light',
    primary: {
      main: '#3f51b5', // 蓝色
      light: '#757de8',
      dark: '#002984',
      contrastText: '#fff',
    },
    secondary: {
      main: '#4caf50', // 绿色
      light: '#80e27e',
      dark: '#087f23',
      contrastText: '#fff',
    },
    // 其他配置...
  },
  // 其他主题设置...
});

// 深色主题
export const darkTheme = createTheme({
  palette: {
    type: 'dark',
    // 配置...
  },
  // 其他主题设置...
});
```

### 性能优化

1. **代码分割**：使用React.lazy和Suspense
2. **组件记忆化**：使用React.memo和useCallback
3. **虚拟列表**：对于长列表，使用react-window
4. **图片优化**：使用懒加载和适当的图片格式
5. **缓存策略**：缓存API响应和静态资源

## 后端开发

### 服务器配置

```javascript
// server.js
const http = require('http');
const app = require('./app');
const config = require('./config/config');
const connectDB = require('./config/db');
const logger = require('./utils/logger');
const socketConfig = require('./config/socket');

// 创建HTTP服务器
const server = http.createServer(app);

// 配置Socket.io
socketConfig(server);

// 连接数据库
connectDB();

// 启动服务器
const PORT = config.PORT || 5000;
server.listen(PORT, () => {
  logger.info(`Server running in ${config.NODE_ENV} mode on port ${PORT}`);
});

// 处理未捕获的异常
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

// 处理未处理的Promise拒绝
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection:', err);
  process.exit(1);
});
```

### 中间件

```javascript
// app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const config = require('./config/config');
const routes = require('./routes');
const errorMiddleware = require('./middleware/error.middleware');
const logger = require('./utils/logger');

// 初始化Express应用
const app = express();

// 安全HTTP头
app.use(helmet());

// CORS配置
app.use(cors({
  origin: config.CORS_ORIGIN,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// 请求体解析
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 日志中间件
if (config.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
}

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API路由
app.use('/api', routes);

// 404处理
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// 错误处理中间件
app.use(errorMiddleware);

module.exports = app;
```

### 认证

```javascript
// middleware/auth.middleware.js
const passport = require('passport');
const ApiError = require('../utils/apiError');

// 验证JWT令牌
exports.protect = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err) {
      return next(new ApiError('认证服务器错误', 500));
    }
    
    if (!user) {
      return next(new ApiError('未授权，请登录', 401));
    }
    
    req.user = user;
    next();
  })(req, res, next);
};

// 验证用户角色
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError('未授权，请登录', 401));
    }
    
    const hasRole = req.user.roles.some(role => roles.includes(role));
    
    if (!hasRole) {
      return next(new ApiError('您没有权限执行此操作', 403));
    }
    
    next();
  };
};
```

### 控制器

```javascript
// controllers/auth.controller.js
const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const sendEmail = require('../services/email.service');

// @desc    注册用户
// @route   POST /api/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
  const { username, email, password } = req.body;
  
  // 检查邮箱是否已存在
  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    return next(new ApiError('邮箱已被注册', 400));
  }
  
  // 检查用户名是否已存在
  const existingUsername = await User.findOne({ username });
  if (existingUsername) {
    return next(new ApiError('用户名已被使用', 400));
  }
  
  // 创建用户
  const user = await User.create({
    username,
    email,
    password,
    authProvider: {
      type: 'local'
    }
  });
  
  // 生成邮箱验证令牌
  const verificationToken = user.getEmailVerificationToken();
  await user.save({ validateBeforeSave: false });
  
  // 创建验证URL
  const verificationUrl = `${req.protocol}://${req.get('host')}/api/auth/verify-email/${verificationToken}`;
  
  const message = `
    感谢您注册心理学交流平台！请点击以下链接验证您的邮箱：
    \n\n${verificationUrl}\n\n
    如果您没有注册，请忽略此邮件。
  `;
  
  try {
    await sendEmail({
      email: user.email,
      subject: '邮箱验证',
      message
    });
    
    // 发送令牌到客户端
    sendTokenResponse(user, 201, res);
  } catch (err) {
    user.emailVerificationToken = undefined;
    user.emailVerificationExpire = undefined;
    await user.save({ validateBeforeSave: false });
    
    return next(new ApiError('邮件发送失败', 500));
  }
});

// 其他控制器方法...
```

### 路由

```javascript
// routes/api/auth.routes.js
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const passport = require('passport');
const { validate } = require('../../middleware/validation.middleware');
const { loginLimiter } = require('../../middleware/rate-limit.middleware');
const { protect } = require('../../middleware/auth.middleware');
const {
  register,
  login,
  logout,
  getMe,
  updateDetails,
  updatePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  googleCallback,
  facebookCallback,
  appleCallback
} = require('../../controllers/auth.controller');

// 注册验证规则
const registerValidation = [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('用户名长度必须在3-30个字符之间')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('用户名只能包含字母、数字和下划线'),
  body('email')
    .isEmail()
    .withMessage('请提供有效的电子邮件'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('密码至少需要6个字符')
];

// 路由
router.post('/register', validate(registerValidation), register);
router.post('/login', loginLimiter, validate(loginValidation), login);
router.get('/logout', logout);
router.get('/me', protect, getMe);
// 其他路由...

module.exports = router;
```

### 错误处理

```javascript
// middleware/error.middleware.js
const ApiError = require('../utils/apiError');
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  
  // 记录错误
  logger.error(err);
  
  // Mongoose错误处理
  
  // 无效ID错误
  if (err.name === 'CastError') {
    const message = '资源不存在';
    error = new ApiError(message, 404);
  }
  
  // 重复键错误
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `${field}已存在`;
    error = new ApiError(message, 400);
  }
  
  // 验证错误
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message);
    error = new ApiError(message, 400);
  }
  
  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || '服务器错误'
  });
};

module.exports = errorHandler;
```

### API端点列表

以下是主要API端点的列表：

#### 认证API

```
POST   /api/auth/register            - 注册新用户
POST   /api/auth/login               - 用户登录
GET    /api/auth/logout              - 用户登出
GET    /api/auth/me                  - 获取当前用户信息
PUT    /api/auth/updatedetails       - 更新用户详情
PUT    /api/auth/updatepassword      - 更新密码
POST   /api/auth/forgotpassword      - 忘记密码
PUT    /api/auth/resetpassword/:token - 重置密码
GET    /api/auth/verify-email/:token  - 验证邮箱
GET    /api/auth/google              - Google OAuth登录
GET    /api/auth/facebook            - Facebook OAuth登录
GET    /api/auth/apple               - Apple OAuth登录
```

#### 用户API

```
GET    /api/users                    - 获取所有用户
GET    /api/users/:id                - 获取单个用户
GET    /api/users/:username          - 通过用户名获取用户
PUT    /api/users/:id                - 更新用户
DELETE /api/users/:id                - 删除用户
PUT    /api/users/:id/follow         - 关注/取消关注用户
```

#### 其他API

- 日志API
- 问答API
- 文章API
- 评论API
- 社区API
- 资源API
- 通知API
- 举报API
- 管理员API
- 搜索API
- 上传API

## 部署指南

### Replit部署

#### 前端部署

1. 创建React Repl
2. 配置项目结构
3. 安装依赖
4. 配置API端点
5. 配置环境变量
6. 配置启动命令
7. 运行前端应用

#### 后端部署

1. 创建Node.js Repl
2. 配置项目结构
3. 安装依赖
4. 配置环境变量
5. 配置启动命令
6. 配置CORS
7. 运行后端应用

#### 数据库配置

使用MongoDB Atlas：
1. 创建MongoDB Atlas账户
2. 创建新集群
3. 配置数据库用户和网络访问
4. 获取连接字符串并添加到后端Repl的环境变量中

### AWS迁移指南

当用户规模增长时，可以将应用迁移到AWS：

#### 前端部署

1. 准备前端构建
2. 创建S3存储桶
3. 配置S3存储桶为静态网站
4. 设置存储桶策略
5. 上传前端文件
6. 设置CloudFront分发
7. 更新API端点

#### 后端部署

选项1: EC2部署
1. 创建EC2实例
2. 连接到EC2实例
3. 安装依赖
4. 克隆和设置项目
5. 配置Nginx
6. 启动应用
7. 设置SSL证书

选项2: Elastic Beanstalk部署
1. 准备应用
2. 安装EB CLI
3. 初始化EB应用
4. 创建环境并部署
5. 配置环境变量
6. 配置HTTPS

#### 数据库迁移

选项1: 继续使用MongoDB Atlas
选项2: 迁移到AWS DocumentDB

#### 文件存储

使用S3存储用户上传的文件

#### 域名和SSL配置

使用Route 53和ACM配置域名和SSL证书

### 维护和监控

1. 使用CloudWatch Logs管理日志
2. 监控关键性能指标
3. 设置警报
4. 实施备份策略

## 结论

本文档提供了心理学交流平台的完整开发文档，包括项目结构、数据库设计、前端开发、后端开发和部署指南。通过遵循这些指南，可以构建一个功能丰富、用户友好的心理学交流平台，满足心理学爱好者、学生和专业人士的需求。

随着用户规模的增长，可以根据部署指南将应用从Replit迁移到AWS，以获得更好的可扩展性和性能。
