# 心理学交流平台前端开发文档

## 技术栈概述

本项目前端采用React框架构建，结合现代化的前端工具和库，打造一个功能丰富、用户友好的心理学交流平台。

### 核心技术

- **React**: 用于构建用户界面的JavaScript库
- **React Router**: 处理前端路由
- **Redux Toolkit**: 状态管理
- **Material-UI**: UI组件库
- **i18next**: 国际化支持
- **Axios**: HTTP请求客户端
- **Formik + Yup**: 表单处理和验证
- **Draft.js**: 富文本编辑器
- **Chart.js**: 数据可视化
- **Socket.io-client**: 实时通信

## 项目结构

```
client/
├── public/                  # 静态资源
│   ├── index.html          # HTML入口文件
│   ├── favicon.ico         # 网站图标
│   ├── locales/            # 国际化语言文件
│   │   ├── en/             # 英语翻译
│   │   ├── zh/             # 中文翻译
│   │   ├── fr/             # 法语翻译
│   │   ├── es/             # 西班牙语翻译
│   │   └── de/             # 德语翻译
│   └── assets/             # 其他静态资源（图片、字体等）
├── src/                     # 源代码
│   ├── App.js              # 应用主组件
│   ├── index.js            # JavaScript入口文件
│   ├── api/                # API请求函数
│   ├── components/         # 可复用组件
│   ├── pages/              # 页面组件
│   ├── context/            # React上下文
│   ├── hooks/              # 自定义钩子
│   ├── utils/              # 工具函数
│   ├── styles/             # 样式文件
│   ├── store/              # Redux状态管理
│   ├── i18n/               # 国际化配置
│   └── routes/             # 路由配置
├── package.json            # 依赖配置
└── README.md               # 前端说明文档
```

## 详细组件结构

### 1. 组件目录结构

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

### 2. 页面组件结构

```
src/pages/
├── Home/                    # 主页
│   ├── index.js            # 主页组件
│   ├── FeaturedPosts.js    # 精选帖子组件
│   ├── HotTopics.js        # 热门话题组件
│   ├── NewestQuestions.js  # 最新问题组件
│   └── CommunityStats.js   # 社区统计组件
├── Journal/                 # 个人日志
│   ├── index.js            # 日志列表页
│   ├── JournalEntry.js     # 单篇日志页
│   ├── CreateJournal.js    # 创建日志页
│   └── EditJournal.js      # 编辑日志页
├── QA/                      # 问答社区
│   ├── index.js            # 问答列表页
│   ├── QuestionDetail.js   # 问题详情页
│   ├── AskQuestion.js      # 提问页面
│   └── EditQuestion.js     # 编辑问题页
├── Articles/                # 文章和案例研究
│   ├── index.js            # 文章列表页
│   ├── ArticleDetail.js    # 文章详情页
│   ├── CreateArticle.js    # 创建文章页
│   └── EditArticle.js      # 编辑文章页
├── Community/               # 社区群组
│   ├── index.js            # 社区列表页
│   ├── CommunityDetail.js  # 社区详情页
│   ├── CreateCommunity.js  # 创建社区页
│   └── CommunityPost.js    # 社区帖子页
├── Profile/                 # 个人资料
│   ├── index.js            # 个人资料页
│   ├── EditProfile.js      # 编辑资料页
│   ├── UserActivity.js     # 用户活动页
│   ├── SavedItems.js       # 收藏内容页
│   └── Credentials.js      # 专业资格页
├── Resources/               # 知识库/资源库
│   ├── index.js            # 资源列表页
│   ├── ResourceDetail.js   # 资源详情页
│   └── AddResource.js      # 添加资源页
├── Auth/                    # 认证页面
│   ├── Login.js            # 登录页
│   ├── Register.js         # 注册页
│   ├── ForgotPassword.js   # 忘记密码页
│   └── VerifyEmail.js      # 邮箱验证页
└── Admin/                   # 管理员页面
    ├── Dashboard.js        # 管理员仪表板
    ├── UserManagement.js   # 用户管理页
    ├── ContentModeration.js # 内容审核页
    ├── ReportReview.js     # 举报审核页
    └── SiteSettings.js     # 网站设置页
```

## 路由配置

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
import Register from '../pages/Auth/Register';
import ForgotPassword from '../pages/Auth/ForgotPassword';
import VerifyEmail from '../pages/Auth/VerifyEmail';
import Journal from '../pages/Journal';
import JournalEntry from '../pages/Journal/JournalEntry';
import CreateJournal from '../pages/Journal/CreateJournal';
import EditJournal from '../pages/Journal/EditJournal';
import QA from '../pages/QA';
import QuestionDetail from '../pages/QA/QuestionDetail';
import AskQuestion from '../pages/QA/AskQuestion';
import EditQuestion from '../pages/QA/EditQuestion';
import Articles from '../pages/Articles';
import ArticleDetail from '../pages/Articles/ArticleDetail';
import CreateArticle from '../pages/Articles/CreateArticle';
import EditArticle from '../pages/Articles/EditArticle';
import Community from '../pages/Community';
import CommunityDetail from '../pages/Community/CommunityDetail';
import CreateCommunity from '../pages/Community/CreateCommunity';
import CommunityPost from '../pages/Community/CommunityPost';
import Profile from '../pages/Profile';
import EditProfile from '../pages/Profile/EditProfile';
import UserActivity from '../pages/Profile/UserActivity';
import SavedItems from '../pages/Profile/SavedItems';
import Credentials from '../pages/Profile/Credentials';
import Resources from '../pages/Resources';
import ResourceDetail from '../pages/Resources/ResourceDetail';
import AddResource from '../pages/Resources/AddResource';
import AdminDashboard from '../pages/Admin/Dashboard';
import UserManagement from '../pages/Admin/UserManagement';
import ContentModeration from '../pages/Admin/ContentModeration';
import ReportReview from '../pages/Admin/ReportReview';
import SiteSettings from '../pages/Admin/SiteSettings';
import NotFound from '../pages/NotFound';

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
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        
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
          <Route path="journals/edit/:id" element={
            <ProtectedRoute>
              <EditJournal />
            </ProtectedRoute>
          } />
          
          {/* 问答路由 */}
          <Route path="qa" element={<QA />} />
          <Route path="qa/:id" element={<QuestionDetail />} />
          <Route path="qa/ask" element={
            <ProtectedRoute>
              <AskQuestion />
            </ProtectedRoute>
          } />
          <Route path="qa/edit/:id" element={
            <ProtectedRoute>
              <EditQuestion />
            </ProtectedRoute>
          } />
          
          {/* 文章路由 */}
          <Route path="articles" element={<Articles />} />
          <Route path="articles/:id" element={<ArticleDetail />} />
          <Route path="articles/create" element={
            <ProtectedRoute>
              <CreateArticle />
            </ProtectedRoute>
          } />
          <Route path="articles/edit/:id" element={
            <ProtectedRoute>
              <EditArticle />
            </ProtectedRoute>
          } />
          
          {/* 社区路由 */}
          <Route path="communities" element={<Community />} />
          <Route path="communities/:id" element={<CommunityDetail />} />
          <Route path="communities/create" element={
            <ProtectedRoute>
              <CreateCommunity />
            </ProtectedRoute>
          } />
          <Route path="communities/:id/posts/:postId" element={<CommunityPost />} />
          
          {/* 个人资料路由 */}
          <Route path="profile/:username" element={<Profile />} />
          <Route path="profile/edit" element={
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          } />
          <Route path="profile/:username/activity" element={<UserActivity />} />
          <Route path="profile/saved" element={
            <ProtectedRoute>
              <SavedItems />
            </ProtectedRoute>
          } />
          <Route path="profile/credentials" element={
            <ProtectedRoute>
              <Credentials />
            </ProtectedRoute>
          } />
          
          {/* 资源路由 */}
          <Route path="resources" element={<Resources />} />
          <Route path="resources/:id" element={<ResourceDetail />} />
          <Route path="resources/add" element={
            <ProtectedRoute>
              <AddResource />
            </ProtectedRoute>
          } />
          
          {/* 管理员路由 */}
          <Route path="admin" element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          } />
          <Route path="admin/users" element={
            <AdminRoute>
              <UserManagement />
            </AdminRoute>
          } />
          <Route path="admin/moderation" element={
            <AdminRoute>
              <ContentModeration />
            </AdminRoute>
          } />
          <Route path="admin/reports" element={
            <AdminRoute>
              <ReportReview />
            </AdminRoute>
          } />
          <Route path="admin/settings" element={
            <AdminRoute>
              <SiteSettings />
            </AdminRoute>
          } />
          
          {/* 404页面 */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
```

## 状态管理

使用Redux Toolkit进行状态管理，结构如下：

```
src/store/
├── index.js                 # Redux store配置
├── slices/                  # Redux切片
│   ├── authSlice.js         # 认证状态
│   ├── userSlice.js         # 用户状态
│   ├── journalSlice.js      # 日志状态
│   ├── questionSlice.js     # 问题状态
│   ├── articleSlice.js      # 文章状态
│   ├── communitySlice.js    # 社区状态
│   ├── resourceSlice.js     # 资源状态
│   ├── notificationSlice.js # 通知状态
│   └── uiSlice.js           # UI状态
└── middleware/              # Redux中间件
    └── api.js               # API请求中间件
```

### 示例Redux切片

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

// 异步注册操作
export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await authAPI.register(userData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// 异步登出操作
export const logout = createAsyncThunk(
  'auth/logout',
  async () => {
    localStorage.removeItem('token');
    return null;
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
      })
      // 注册
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // 登出
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      });
  }
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
```

## API请求

使用Axios进行API请求，结构如下：

```
src/api/
├── index.js                 # Axios实例配置
├── auth.js                  # 认证相关API
├── user.js                  # 用户相关API
├── journal.js               # 日志相关API
├── question.js              # 问题相关API
├── answer.js                # 回答相关API
├── article.js               # 文章相关API
├── comment.js               # 评论相关API
├── community.js             # 社区相关API
├── resource.js              # 资源相关API
└── notification.js          # 通知相关API
```

### Axios配置示例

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

### API模块示例

```javascript
// src/api/journal.js
import api from './index';

const journalAPI = {
  // 获取日志列表
  getJournals: (params) => api.get('/journals', { params }),
  
  // 获取单篇日志
  getJournal: (id) => api.get(`/journals/${id}`),
  
  // 创建日志
  createJournal: (journalData) => api.post('/journals', journalData),
  
  // 更新日志
  updateJournal: (id, journalData) => api.put(`/journals/${id}`, journalData),
  
  // 删除日志
  deleteJournal: (id) => api.delete(`/journals/${id}`),
  
  // 获取用户的日志
  getUserJournals: (username, params) => api.get(`/users/${username}/journals`, { params })
};

export default journalAPI;
```

## 国际化支持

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

### 翻译文件示例

```json
// public/locales/en/common.json
{
  "app_name": "Psychology Exchange",
  "navigation": {
    "home": "Home",
    "journal": "Journal",
    "qa": "Q&A",
    "articles": "Articles",
    "communities": "Communities",
    "resources": "Resources"
  },
  "actions": {
    "create": "Create",
    "edit": "Edit",
    "delete": "Delete",
    "save": "Save",
    "cancel": "Cancel",
    "submit": "Submit",
    "search": "Search",
    "filter": "Filter",
    "sort": "Sort",
    "share": "Share",
    "like": "Like",
    "comment": "Comment"
  },
  "user": {
    "profile": "Profile",
    "settings": "Settings",
    "logout": "Logout"
  }
}

// public/locales/zh/common.json
{
  "app_name": "心理学交流",
  "navigation": {
    "home": "首页",
    "journal": "日志",
    "qa": "问答",
    "articles": "文章",
    "communities": "社区",
    "resources": "资源"
  },
  "actions": {
    "create": "创建",
    "edit": "编辑",
    "delete": "删除",
    "save": "保存",
    "cancel": "取消",
    "submit": "提交",
    "search": "搜索",
    "filter": "筛选",
    "sort": "排序",
    "share": "分享",
    "like": "点赞",
    "comment": "评论"
  },
  "user": {
    "profile": "个人资料",
    "settings": "设置",
    "logout": "退出登录"
  }
}
```

## 主题和样式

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
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
    text: {
      primary: '#333333',
      secondary: '#666666',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 500,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 500,
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 500,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 500,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 500,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.6,
    },
  },
  shape: {
    borderRadius: 8,
  },
  spacing: 8,
  overrides: {
    MuiButton: {
      root: {
        textTransform: 'none',
        padding: '8px 16px',
      },
    },
    MuiCard: {
      root: {
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      },
    },
  },
});

// 深色主题
export const darkTheme = createTheme({
  palette: {
    type: 'dark',
    primary: {
      main: '#5c6bc0', // 浅蓝色
      light: '#8e99f3',
      dark: '#26418f',
      contrastText: '#fff',
    },
    secondary: {
      main: '#66bb6a', // 浅绿色
      light: '#98ee99',
      dark: '#338a3e',
      contrastText: '#fff',
    },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
    text: {
      primary: '#ffffff',
      secondary: '#b0b0b0',
    },
  },
  // 其他配置与浅色主题相同
  typography: lightTheme.typography,
  shape: lightTheme.shape,
  spacing: lightTheme.spacing,
  overrides: {
    ...lightTheme.overrides,
    MuiCard: {
      root: {
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
      },
    },
  },
});
```

### 主题提供者

```javascript
// src/App.js
import React, { useState, useEffect } from 'react';
import { ThemeProvider } from '@material-ui/core/styles';
import CssBaseline from '@material-ui/core/CssBaseline';
import { useSelector } from 'react-redux';
import { lightTheme, darkTheme } from './styles/theme';
import Routes from './routes';
import './i18n';

function App() {
  const { theme: themePreference } = useSelector(state => state.ui);
  const [theme, setTheme] = useState(lightTheme);
  
  useEffect(() => {
    setTheme(themePreference === 'dark' ? darkTheme : lightTheme);
  }, [themePreference]);
  
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes />
    </ThemeProvider>
  );
}

export default App;
```

## 组件示例

### 1. 页眉组件

```javascript
// src/components/layout/Header/index.js
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { Link as RouterLink } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Badge,
  Avatar,
  useMediaQuery,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@material-ui/core';
import { styled, useTheme } from '@material-ui/core/styles';
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  AccountCircle,
  Home,
  Book,
  QuestionAnswer,
  Article,
  Group,
  School,
  Brightness4,
  Brightness7,
  Translate
} from '@material-ui/icons';
import { logout } from '../../../store/slices/authSlice';
import { toggleTheme, setLanguage } from '../../../store/slices/uiSlice';
import SearchBar from '../../features/Search/SearchBar';
import LanguageSwitcher from '../../features/LanguageSwitcher';

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  color: theme.palette.text.primary,
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
}));

const Logo = styled(Typography)(({ theme }) => ({
  fontWeight: 700,
  color: theme.palette.primary.main,
  textDecoration: 'none',
  display: 'flex',
  alignItems: 'center'
}));

const NavButton = styled(Button)(({ theme }) => ({
  margin: theme.spacing(0, 1),
  '&:hover': {
    backgroundColor: theme.palette.action.hover
  }
}));

const Header = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useDispatch();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const { theme: themeMode } = useSelector(state => state.ui);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationAnchorEl, setNotificationAnchorEl] = useState(null);
  const [languageAnchorEl, setLanguageAnchorEl] = useState(null);
  
  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleNotificationMenuOpen = (event) => {
    setNotificationAnchorEl(event.currentTarget);
  };
  
  const handleLanguageMenuOpen = (event) => {
    setLanguageAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
    setNotificationAnchorEl(null);
    setLanguageAnchorEl(null);
  };
  
  const handleMobileMenuToggle = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };
  
  const handleLogout = () => {
    dispatch(logout());
    handleMenuClose();
  };
  
  const handleThemeToggle = () => {
    dispatch(toggleTheme());
    handleMenuClose();
  };
  
  const handleLanguageChange = (lang) => {
    dispatch(setLanguage(lang));
    handleMenuClose();
  };
  
  const navItems = [
    { label: t('navigation.home'), icon: <Home />, path: '/' },
    { label: t('navigation.journal'), icon: <Book />, path: '/journals' },
    { label: t('navigation.qa'), icon: <QuestionAnswer />, path: '/qa' },
    { label: t('navigation.articles'), icon: <Article />, path: '/articles' },
    { label: t('navigation.communities'), icon: <Group />, path: '/communities' },
    { label: t('navigation.resources'), icon: <School />, path: '/resources' }
  ];
  
  const renderMobileMenu = (
    <Drawer
      anchor="left"
      open={mobileMenuOpen}
      onClose={handleMobileMenuToggle}
    >
      <div style={{ width: 250 }}>
        <List>
          {navItems.map((item) => (
            <ListItem
              button
              component={RouterLink}
              to={item.path}
              key={item.path}
              onClick={handleMobileMenuToggle}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItem>
          ))}
          <Divider />
          {isAuthenticated ? (
            <>
              <ListItem
                button
                component={RouterLink}
                to={`/profile/${user.username}`}
                onClick={handleMobileMenuToggle}
              >
                <ListItemIcon><AccountCircle /></ListItemIcon>
                <ListItemText primary={t('user.profile')} />
              </ListItem>
              <ListItem button onClick={handleLogout}>
                <ListItemText primary={t('user.logout')} />
              </ListItem>
            </>
          ) : (
            <>
              <ListItem
                button
                component={RouterLink}
                to="/login"
                onClick={handleMobileMenuToggle}
              >
                <ListItemText primary={t('auth.login')} />
              </ListItem>
              <ListItem
                button
                component={RouterLink}
                to="/register"
                onClick={handleMobileMenuToggle}
              >
                <ListItemText primary={t('auth.register')} />
              </ListItem>
            </>
          )}
          <Divider />
          <ListItem button onClick={handleThemeToggle}>
            <ListItemIcon>
              {themeMode === 'dark' ? <Brightness7 /> : <Brightness4 />}
            </ListItemIcon>
            <ListItemText primary={t('ui.theme')} />
          </ListItem>
          <ListItem button onClick={handleLanguageMenuOpen}>
            <ListItemIcon><Translate /></ListItemIcon>
            <ListItemText primary={t('ui.language')} />
          </ListItem>
        </List>
      </div>
    </Drawer>
  );
  
  return (
    <>
      <StyledAppBar position="sticky">
        <Toolbar>
          {isMobile && (
            <IconButton
              edge="start"
              color="inherit"
              aria-label="menu"
              onClick={handleMobileMenuToggle}
            >
              <MenuIcon />
            </IconButton>
          )}
          
          <Logo variant="h6" component={RouterLink} to="/">
            {t('app_name')}
          </Logo>
          
          {!isMobile && (
            <div style={{ marginLeft: theme.spacing(3), display: 'flex' }}>
              {navItems.map((item) => (
                <NavButton
                  key={item.path}
                  color="inherit"
                  component={RouterLink}
                  to={item.path}
                >
                  {item.label}
                </NavButton>
              ))}
            </div>
          )}
          
          <div style={{ flexGrow: 1 }} />
          
          <SearchBar />
          
          <IconButton color="inherit" onClick={handleThemeToggle}>
            {themeMode === 'dark' ? <Brightness7 /> : <Brightness4 />}
          </IconButton>
          
          <IconButton color="inherit" onClick={handleLanguageMenuOpen}>
            <Translate />
          </IconButton>
          
          {isAuthenticated && (
            <IconButton color="inherit" onClick={handleNotificationMenuOpen}>
              <Badge badgeContent={4} color="secondary">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          )}
          
          {isAuthenticated ? (
            <IconButton
              edge="end"
              aria-label="account of current user"
              aria-haspopup="true"
              onClick={handleProfileMenuOpen}
              color="inherit"
            >
              {user.profile.avatar ? (
                <Avatar src={user.profile.avatar} alt={user.username} />
              ) : (
                <AccountCircle />
              )}
            </IconButton>
          ) : (
            <div>
              <Button
                color="inherit"
                component={RouterLink}
                to="/login"
              >
                {t('auth.login')}
              </Button>
              <Button
                variant="contained"
                color="primary"
                component={RouterLink}
                to="/register"
              >
                {t('auth.register')}
              </Button>
            </div>
          )}
        </Toolbar>
      </StyledAppBar>
      
      {/* 用户菜单 */}
      <Menu
        anchorEl={anchorEl}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        keepMounted
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem
          component={RouterLink}
          to={`/profile/${user?.username}`}
          onClick={handleMenuClose}
        >
          {t('user.profile')}
        </MenuItem>
        <MenuItem
          component={RouterLink}
          to="/profile/saved"
          onClick={handleMenuClose}
        >
          {t('user.saved_items')}
        </MenuItem>
        {user?.roles.includes('admin') && (
          <MenuItem
            component={RouterLink}
            to="/admin"
            onClick={handleMenuClose}
          >
            {t('admin.dashboard')}
          </MenuItem>
        )}
        <MenuItem onClick={handleLogout}>{t('user.logout')}</MenuItem>
      </Menu>
      
      {/* 通知菜单 */}
      <Menu
        anchorEl={notificationAnchorEl}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        keepMounted
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        open={Boolean(notificationAnchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose}>
          {t('notifications.new_comment')}
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          {t('notifications.new_follower')}
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          {t('notifications.question_answered')}
        </MenuItem>
        <MenuItem
          component={RouterLink}
          to="/notifications"
          onClick={handleMenuClose}
        >
          {t('notifications.view_all')}
        </MenuItem>
      </Menu>
      
      {/* 语言菜单 */}
      <Menu
        anchorEl={languageAnchorEl}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        keepMounted
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        open={Boolean(languageAnchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleLanguageChange('en')}>English</MenuItem>
        <MenuItem onClick={() => handleLanguageChange('zh')}>中文</MenuItem>
        <MenuItem onClick={() => handleLanguageChange('fr')}>Français</MenuItem>
        <MenuItem onClick={() => handleLanguageChange('es')}>Español</MenuItem>
        <MenuItem onClick={() => handleLanguageChange('de')}>Deutsch</MenuItem>
      </Menu>
      
      {renderMobileMenu}
    </>
  );
};

export default Header;
```

### 2. 富文本编辑器组件

```javascript
// src/components/features/Editor/index.js
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Editor, EditorState, RichUtils, getDefaultKeyBinding, convertToRaw, convertFromRaw } from 'draft-js';
import { stateToHTML } from 'draft-js-export-html';
import { stateFromHTML } from 'draft-js-import-html';
import 'draft-js/dist/Draft.css';
import {
  Paper,
  Toolbar,
  IconButton,
  Tooltip,
  Divider,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@material-ui/core';
import { styled } from '@material-ui/core/styles';
import {
  FormatBold,
  FormatItalic,
  FormatUnderlined,
  FormatListBulleted,
  FormatListNumbered,
  FormatQuote,
  Code,
  Link as LinkIcon,
  Image as ImageIcon,
  FormatClear
} from '@material-ui/icons';

const EditorContainer = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  marginBottom: theme.spacing(2),
  minHeight: 200
}));

const StyledToolbar = styled(Toolbar)(({ theme }) => ({
  padding: theme.spacing(1, 0),
  marginBottom: theme.spacing(1),
  overflowX: 'auto',
  display: 'flex',
  flexWrap: 'nowrap'
}));

const RichTextEditor = ({ initialContent = '', onChange, placeholder = 'Start writing...' }) => {
  const { t } = useTranslation();
  const [editorState, setEditorState] = useState(() => {
    if (initialContent) {
      try {
        // 尝试解析JSON格式的内容
        const contentState = convertFromRaw(JSON.parse(initialContent));
        return EditorState.createWithContent(contentState);
      } catch (e) {
        // 如果不是JSON格式，尝试解析HTML
        try {
          const contentState = stateFromHTML(initialContent);
          return EditorState.createWithContent(contentState);
        } catch (e) {
          // 如果都失败，创建空编辑器
          return EditorState.createEmpty();
        }
      }
    }
    return EditorState.createEmpty();
  });
  
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  
  useEffect(() => {
    if (onChange) {
      const contentState = editorState.getCurrentContent();
      const rawContent = convertToRaw(contentState);
      const htmlContent = stateToHTML(contentState);
      onChange({
        raw: JSON.stringify(rawContent),
        html: htmlContent,
        text: contentState.getPlainText()
      });
    }
  }, [editorState, onChange]);
  
  const handleKeyCommand = (command, editorState) => {
    const newState = RichUtils.handleKeyCommand(editorState, command);
    if (newState) {
      setEditorState(newState);
      return 'handled';
    }
    return 'not-handled';
  };
  
  const mapKeyToEditorCommand = (e) => {
    return getDefaultKeyBinding(e);
  };
  
  const toggleBlockType = (blockType) => {
    setEditorState(RichUtils.toggleBlockType(editorState, blockType));
  };
  
  const toggleInlineStyle = (inlineStyle) => {
    setEditorState(RichUtils.toggleInlineStyle(editorState, inlineStyle));
  };
  
  const handleLinkDialogOpen = () => {
    const selection = editorState.getSelection();
    const contentState = editorState.getCurrentContent();
    const selectedText = getSelectedText(editorState);
    setLinkText(selectedText);
    setLinkUrl('');
    setLinkDialogOpen(true);
  };
  
  const handleLinkDialogClose = () => {
    setLinkDialogOpen(false);
  };
  
  const handleLinkInsert = () => {
    // 这里简化处理，实际应用中可能需要更复杂的链接处理
    const contentState = editorState.getCurrentContent();
    const selection = editorState.getSelection();
    const contentWithEntity = contentState.createEntity('LINK', 'MUTABLE', { url: linkUrl });
    const entityKey = contentWithEntity.getLastCreatedEntityKey();
    
    let newEditorState;
    if (linkText && selection.isCollapsed()) {
      // 如果没有选中文本，但提供了链接文本，插入新文本
      const textWithEntity = `${linkText}`;
      newEditorState = EditorState.push(
        editorState,
        contentWithEntity,
        'apply-entity'
      );
      newEditorState = insertText(newEditorState, textWithEntity, entityKey);
    } else {
      // 如果已选中文本，将其转换为链接
      newEditorState = EditorState.push(
        editorState,
        contentWithEntity,
        'apply-entity'
      );
      newEditorState = RichUtils.toggleLink(newEditorState, selection, entityKey);
    }
    
    setEditorState(newEditorState);
    setLinkDialogOpen(false);
  };
  
  const handleImageDialogOpen = () => {
    setImageUrl('');
    setImageAlt('');
    setImageDialogOpen(true);
  };
  
  const handleImageDialogClose = () => {
    setImageDialogOpen(false);
  };
  
  const handleImageInsert = () => {
    // 简化处理，实际应用中可能需要更复杂的图片处理
    const contentState = editorState.getCurrentContent();
    const contentWithEntity = contentState.createEntity('IMAGE', 'IMMUTABLE', { src: imageUrl, alt: imageAlt });
    const entityKey = contentWithEntity.getLastCreatedEntityKey();
    const newEditorState = EditorState.push(
      editorState,
      contentWithEntity,
      'apply-entity'
    );
    
    // 在当前光标位置插入图片
    setEditorState(AtomicBlockUtils.insertAtomicBlock(newEditorState, entityKey, ' '));
    setImageDialogOpen(false);
  };
  
  const getSelectedText = (editorState) => {
    const selection = editorState.getSelection();
    const contentState = editorState.getCurrentContent();
    const startKey = selection.getStartKey();
    const endKey = selection.getEndKey();
    const startOffset = selection.getStartOffset();
    const endOffset = selection.getEndOffset();
    
    if (startKey === endKey) {
      return contentState.getBlockForKey(startKey).getText().slice(startOffset, endOffset);
    }
    
    return '';
  };
  
  const insertText = (editorState, text, entityKey = null) => {
    const contentState = editorState.getCurrentContent();
    const selection = editorState.getSelection();
    
    const newContentState = Modifier.insertText(
      contentState,
      selection,
      text,
      null,
      entityKey
    );
    
    return EditorState.push(editorState, newContentState, 'insert-characters');
  };
  
  const clearFormatting = () => {
    const selection = editorState.getSelection();
    const contentState = editorState.getCurrentContent();
    const styles = editorState.getCurrentInlineStyle().toArray();
    
    let newEditorState = editorState;
    styles.forEach(style => {
      newEditorState = RichUtils.toggleInlineStyle(newEditorState, style);
    });
    
    setEditorState(newEditorState);
  };
  
  // 内联样式按钮
  const inlineStyleButtons = [
    { label: 'Bold', style: 'BOLD', icon: <FormatBold /> },
    { label: 'Italic', style: 'ITALIC', icon: <FormatItalic /> },
    { label: 'Underline', style: 'UNDERLINE', icon: <FormatUnderlined /> },
    { label: 'Code', style: 'CODE', icon: <Code /> }
  ];
  
  // 块级样式按钮
  const blockTypeButtons = [
    { label: 'Bullet List', style: 'unordered-list-item', icon: <FormatListBulleted /> },
    { label: 'Number List', style: 'ordered-list-item', icon: <FormatListNumbered /> },
    { label: 'Blockquote', style: 'blockquote', icon: <FormatQuote /> }
  ];
  
  const currentInlineStyle = editorState.getCurrentInlineStyle();
  const selection = editorState.getSelection();
  const blockType = editorState
    .getCurrentContent()
    .getBlockForKey(selection.getStartKey())
    .getType();
  
  return (
    <EditorContainer>
      <StyledToolbar variant="dense">
        {inlineStyleButtons.map((button) => (
          <Tooltip key={button.style} title={t(`editor.${button.label.toLowerCase()}`)}>
            <IconButton
              size="small"
              onClick={() => toggleInlineStyle(button.style)}
              color={currentInlineStyle.has(button.style) ? 'primary' : 'default'}
            >
              {button.icon}
            </IconButton>
          </Tooltip>
        ))}
        
        <Divider orientation="vertical" flexItem style={{ margin: '0 8px' }} />
        
        {blockTypeButtons.map((button) => (
          <Tooltip key={button.style} title={t(`editor.${button.label.toLowerCase().replace(' ', '_')}`)}>
            <IconButton
              size="small"
              onClick={() => toggleBlockType(button.style)}
              color={blockType === button.style ? 'primary' : 'default'}
            >
              {button.icon}
            </IconButton>
          </Tooltip>
        ))}
        
        <Divider orientation="vertical" flexItem style={{ margin: '0 8px' }} />
        
        <Tooltip title={t('editor.link')}>
          <IconButton size="small" onClick={handleLinkDialogOpen}>
            <LinkIcon />
          </IconButton>
        </Tooltip>
        
        <Tooltip title={t('editor.image')}>
          <IconButton size="small" onClick={handleImageDialogOpen}>
            <ImageIcon />
          </IconButton>
        </Tooltip>
        
        <Divider orientation="vertical" flexItem style={{ margin: '0 8px' }} />
        
        <Tooltip title={t('editor.clear_formatting')}>
          <IconButton size="small" onClick={clearFormatting}>
            <FormatClear />
          </IconButton>
        </Tooltip>
      </StyledToolbar>
      
      <div style={{ padding: '8px', minHeight: '150px' }}>
        <Editor
          editorState={editorState}
          onChange={setEditorState}
          handleKeyCommand={handleKeyCommand}
          keyBindingFn={mapKeyToEditorCommand}
          placeholder={placeholder}
          spellCheck={true}
        />
      </div>
      
      {/* 链接对话框 */}
      <Dialog open={linkDialogOpen} onClose={handleLinkDialogClose}>
        <DialogTitle>{t('editor.insert_link')}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label={t('editor.link_text')}
            type="text"
            fullWidth
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
          />
          <TextField
            margin="dense"
            label={t('editor.link_url')}
            type="url"
            fullWidth
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleLinkDialogClose} color="primary">
            {t('actions.cancel')}
          </Button>
          <Button onClick={handleLinkInsert} color="primary" disabled={!linkUrl}>
            {t('actions.insert')}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* 图片对话框 */}
      <Dialog open={imageDialogOpen} onClose={handleImageDialogClose}>
        <DialogTitle>{t('editor.insert_image')}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label={t('editor.image_url')}
            type="url"
            fullWidth
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <TextField
            margin="dense"
            label={t('editor.image_alt')}
            type="text"
            fullWidth
            value={imageAlt}
            onChange={(e) => setImageAlt(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleImageDialogClose} color="primary">
            {t('actions.cancel')}
          </Button>
          <Button onClick={handleImageInsert} color="primary" disabled={!imageUrl}>
            {t('actions.insert')}
          </Button>
        </DialogActions>
      </Dialog>
    </EditorContainer>
  );
};

export default RichTextEditor;
```

### 3. 问题详情页面组件

```javascript
// src/pages/QA/QuestionDetail.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  Container,
  Typography,
  Paper,
  Divider,
  Button,
  Chip,
  Avatar,
  Box,
  Grid,
  IconButton,
  Menu,
  MenuItem,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@material-ui/core';
import { styled } from '@material-ui/core/styles';
import {
  ThumbUp,
  ThumbDown,
  Bookmark,
  BookmarkBorder,
  MoreVert,
  Edit,
  Delete,
  Flag,
  Share
} from '@material-ui/icons';
import { 
  getQuestion, 
  voteQuestion, 
  saveQuestion, 
  deleteQuestion 
} from '../../store/slices/questionSlice';
import { 
  getAnswers, 
  createAnswer, 
  voteAnswer, 
  acceptAnswer 
} from '../../store/slices/answerSlice';
import RichTextEditor from '../../components/features/Editor';
import AnswerItem from '../../components/features/QA/AnswerItem';
import RelatedQuestions from '../../components/features/QA/RelatedQuestions';
import ShareDialog from '../../components/features/ShareButtons/ShareDialog';
import ReportDialog from '../../components/features/ReportDialog';
import { formatDate } from '../../utils/dateUtils';

const QuestionHeader = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  marginBottom: theme.spacing(3)
}));

const QuestionMeta = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  marginTop: theme.spacing(2),
  color: theme.palette.text.secondary,
  fontSize: '0.875rem'
}));

const QuestionTags = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  marginTop: theme.spacing(2),
  '& > *': {
    margin: theme.spacing(0.5)
  }
}));

const QuestionStats = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  marginTop: theme.spacing(2),
  '& > *': {
    marginRight: theme.spacing(2)
  }
}));

const QuestionContent = styled(Box)(({ theme }) => ({
  marginTop: theme.spacing(2),
  fontSize: '1rem',
  lineHeight: 1.6
}));

const AnswerSection = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  marginTop: theme.spacing(3),
  marginBottom: theme.spacing(3)
}));

const QuestionDetailPage = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const { question, loading: questionLoading } = useSelector(state => state.question);
  const { answers, loading: answersLoading } = useSelector(state => state.answer);
  
  const [answerContent, setAnswerContent] = useState({ raw: '', html: '', text: '' });
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  
  useEffect(() => {
    if (id) {
      dispatch(getQuestion(id));
      dispatch(getAnswers(id));
    }
  }, [dispatch, id]);
  
  const handleMenuOpen = (event) => {
    setMenuAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };
  
  const handleEdit = () => {
    navigate(`/qa/edit/${id}`);
    handleMenuClose();
  };
  
  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };
  
  const handleDeleteConfirm = () => {
    dispatch(deleteQuestion(id)).then(() => {
      navigate('/qa');
    });
    setDeleteDialogOpen(false);
  };
  
  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
  };
  
  const handleShare = () => {
    setShareDialogOpen(true);
    handleMenuClose();
  };
  
  const handleReport = () => {
    setReportDialogOpen(true);
    handleMenuClose();
  };
  
  const handleVoteQuestion = (voteType) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/qa/${id}` } });
      return;
    }
    dispatch(voteQuestion({ questionId: id, voteType }));
  };
  
  const handleSaveQuestion = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/qa/${id}` } });
      return;
    }
    dispatch(saveQuestion(id));
  };
  
  const handleAnswerSubmit = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/qa/${id}` } });
      return;
    }
    
    if (answerContent.text.trim() === '') {
      return;
    }
    
    dispatch(createAnswer({
      questionId: id,
      content: answerContent.html,
      rawContent: answerContent.raw
    })).then(() => {
      setAnswerContent({ raw: '', html: '', text: '' });
    });
  };
  
  const handleVoteAnswer = (answerId, voteType) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/qa/${id}` } });
      return;
    }
    dispatch(voteAnswer({ answerId, voteType }));
  };
  
  const handleAcceptAnswer = (answerId) => {
    dispatch(acceptAnswer({ questionId: id, answerId }));
  };
  
  if (questionLoading) {
    return (
      <Container maxWidth="lg" style={{ marginTop: 24, marginBottom: 24 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress />
        </Box>
      </Container>
    );
  }
  
  if (!question) {
    return (
      <Container maxWidth="lg" style={{ marginTop: 24, marginBottom: 24 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <Typography variant="h5">{t('qa.question_not_found')}</Typography>
        </Box>
      </Container>
    );
  }
  
  const isAuthor = isAuthenticated && user._id === question.author._id;
  const isAdmin = isAuthenticated && user.roles.includes('admin');
  const canModify = isAuthor || isAdmin;
  
  return (
    <Container maxWidth="lg" style={{ marginTop: 24, marginBottom: 24 }}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <QuestionHeader elevation={1}>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start">
              <Typography variant="h4" component="h1">
                {question.title}
              </Typography>
              
              {canModify && (
                <div>
                  <IconButton onClick={handleMenuOpen}>
                    <MoreVert />
                  </IconButton>
                  <Menu
                    anchorEl={menuAnchorEl}
                    keepMounted
                    open={Boolean(menuAnchorEl)}
                    onClose={handleMenuClose}
                  >
                    <MenuItem onClick={handleEdit}>
                      <Edit fontSize="small" style={{ marginRight: 8 }} />
                      {t('actions.edit')}
                    </MenuItem>
                    <MenuItem onClick={handleDeleteClick}>
                      <Delete fontSize="small" style={{ marginRight: 8 }} />
                      {t('actions.delete')}
                    </MenuItem>
                    <MenuItem onClick={handleShare}>
                      <Share fontSize="small" style={{ marginRight: 8 }} />
                      {t('actions.share')}
                    </MenuItem>
                    <MenuItem onClick={handleReport}>
                      <Flag fontSize="small" style={{ marginRight: 8 }} />
                      {t('actions.report')}
                    </MenuItem>
                  </Menu>
                </div>
              )}
            </Box>
            
            <QuestionMeta>
              <Box display="flex" alignItems="center" marginRight={2}>
                <Avatar
                  src={question.author.profile.avatar}
                  alt={question.author.username}
                  style={{ width: 24, height: 24, marginRight: 8 }}
                />
                <Typography variant="body2">
                  {question.isAnonymous ? t('qa.anonymous') : question.author.username}
                </Typography>
              </Box>
              <Typography variant="body2">
                {t('qa.asked')} {formatDate(question.createdAt)}
              </Typography>
              {question.updatedAt !== question.createdAt && (
                <Typography variant="body2" style={{ marginLeft: 16 }}>
                  {t('qa.edited')} {formatDate(question.updatedAt)}
                </Typography>
              )}
            </QuestionMeta>
            
            <QuestionContent dangerouslySetInnerHTML={{ __html: question.content }} />
            
            <QuestionTags>
              {question.tags.map(tag => (
                <Chip
                  key={tag}
                  label={tag}
                  size="small"
                  clickable
                  onClick={() => navigate(`/qa?tag=${tag}`)}
                />
              ))}
              <Chip
                label={question.category}
                size="small"
                color="primary"
                variant="outlined"
                clickable
                onClick={() => navigate(`/qa?category=${question.category}`)}
              />
            </QuestionTags>
            
            <Divider style={{ margin: '16px 0' }} />
            
            <QuestionStats>
              <Box display="flex" alignItems="center">
                <IconButton
                  size="small"
                  onClick={() => handleVoteQuestion('upvote')}
                  color={question.userVote === 'upvote' ? 'primary' : 'default'}
                >
                  <ThumbUp fontSize="small" />
                </IconButton>
                <Typography variant="body2" style={{ margin: '0 4px' }}>
                  {question.stats.upvotes}
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => handleVoteQuestion('downvote')}
                  color={question.userVote === 'downvote' ? 'primary' : 'default'}
                >
                  <ThumbDown fontSize="small" />
                </IconButton>
              </Box>
              
              <IconButton
                size="small"
                onClick={handleSaveQuestion}
                color={question.isSaved ? 'primary' : 'default'}
              >
                {question.isSaved ? <Bookmark fontSize="small" /> : <BookmarkBorder fontSize="small" />}
              </IconButton>
              
              <Typography variant="body2">
                {question.stats.views} {t('qa.views')}
              </Typography>
              
              <Typography variant="body2">
                {question.stats.answers} {t('qa.answers')}
              </Typography>
            </QuestionStats>
          </QuestionHeader>
          
          <AnswerSection elevation={1}>
            <Typography variant="h5" component="h2" gutterBottom>
              {question.stats.answers} {t('qa.answers')}
            </Typography>
            
            {answersLoading ? (
              <Box display="flex" justifyContent="center" padding={4}>
                <CircularProgress />
              </Box>
            ) : (
              <div>
                {answers.length === 0 ? (
                  <Typography variant="body1" color="textSecondary" style={{ padding: '16px 0' }}>
                    {t('qa.no_answers_yet')}
                  </Typography>
                ) : (
                  answers.map(answer => (
                    <AnswerItem
                      key={answer._id}
                      answer={answer}
                      questionAuthorId={question.author._id}
                      isQuestionSolved={question.status === 'solved'}
                      onVote={handleVoteAnswer}
                      onAccept={handleAcceptAnswer}
                    />
                  ))
                )}
              </div>
            )}
            
            <Divider style={{ margin: '24px 0 16px' }} />
            
            <Typography variant="h6" component="h3" gutterBottom>
              {t('qa.your_answer')}
            </Typography>
            
            {!isAuthenticated ? (
              <Box marginY={2}>
                <Typography variant="body1" gutterBottom>
                  {t('qa.login_to_answer')}
                </Typography>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => navigate('/login', { state: { from: `/qa/${id}` } })}
                >
                  {t('auth.login')}
                </Button>
              </Box>
            ) : (
              <>
                <RichTextEditor
                  initialContent={answerContent.raw}
                  onChange={setAnswerContent}
                  placeholder={t('qa.write_answer')}
                />
                <Box display="flex" justifyContent="flex-end" marginTop={2}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleAnswerSubmit}
                    disabled={answerContent.text.trim() === ''}
                  >
                    {t('qa.post_answer')}
                  </Button>
                </Box>
              </>
            )}
          </AnswerSection>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <RelatedQuestions questionId={id} tags={question.tags} />
        </Grid>
      </Grid>
      
      {/* 删除确认对话框 */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
      >
        <DialogTitle>{t('qa.delete_question_title')}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t('qa.delete_question_confirm')}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} color="primary">
            {t('actions.cancel')}
          </Button>
          <Button onClick={handleDeleteConfirm} color="secondary">
            {t('actions.delete')}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* 分享对话框 */}
      <ShareDialog
        open={shareDialogOpen}
        onClose={() => setShareDialogOpen(false)}
        title={question.title}
        url={window.location.href}
      />
      
      {/* 举报对话框 */}
      <ReportDialog
        open={reportDialogOpen}
        onClose={() => setReportDialogOpen(false)}
        targetType="question"
        targetId={id}
      />
    </Container>
  );
};

export default QuestionDetailPage;
```

## 响应式设计

为确保网站在各种设备上都能良好显示，我们使用Material-UI的响应式布局系统：

```javascript
// 响应式布局示例
import { useMediaQuery, useTheme } from '@material-ui/core';

const MyComponent = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  
  return (
    <div>
      {isMobile && <MobileView />}
      {isTablet && <TabletView />}
      {isDesktop && <DesktopView />}
    </div>
  );
};
```

## 性能优化

### 1. 代码分割

使用React.lazy和Suspense实现代码分割，减少初始加载时间：

```javascript
// src/routes/index.js
import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CircularProgress } from '@material-ui/core';

// 布局组件
import Layout from '../components/layout/Layout';

// 懒加载页面组件
const Home = lazy(() => import('../pages/Home'));
const Login = lazy(() => import('../pages/Auth/Login'));
const Register = lazy(() => import('../pages/Auth/Register'));
// ... 其他页面组件

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <CircularProgress />
        </div>
      }>
        <Routes>
          {/* 路由配置 */}
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default AppRoutes;
```

### 2. 组件记忆化

使用React.memo和useCallback减少不必要的重渲染：

```javascript
// 组件记忆化示例
import React, { useCallback, memo } from 'react';

const ExpensiveComponent = memo(({ data, onAction }) => {
  // 组件实现
});

const ParentComponent = () => {
  const handleAction = useCallback((id) => {
    // 处理操作
  }, []);
  
  return <ExpensiveComponent data={data} onAction={handleAction} />;
};
```

### 3. 虚拟列表

对于长列表，使用react-window实现虚拟化，只渲染可见项：

```javascript
// 虚拟列表示例
import React from 'react';
import { FixedSizeList } from 'react-window';

const VirtualizedList = ({ items }) => {
  const Row = ({ index, style }) => (
    <div style={style}>
      {/* 渲染列表项 */}
      {items[index].title}
    </div>
  );
  
  return (
    <FixedSizeList
      height={400}
      width="100%"
      itemCount={items.length}
      itemSize={50}
    >
      {Row}
    </FixedSizeList>
  );
};
```

## 辅助功能

为确保网站对所有用户都可访问，我们实现以下辅助功能：

```javascript
// 辅助功能示例
import React from 'react';
import { Button } from '@material-ui/core';

// 键盘可访问按钮
const AccessibleButton = ({ onClick, children, ariaLabel }) => (
  <Button
    onClick={onClick}
    aria-label={ariaLabel}
    tabIndex={0}
    onKeyPress={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        onClick();
      }
    }}
  >
    {children}
  </Button>
);

// 图像替代文本
const AccessibleImage = ({ src, alt, ...props }) => (
  <img src={src} alt={alt} {...props} />
);

// ARIA标签
const NavigationMenu = () => (
  <nav aria-label="Main Navigation">
    <ul role="menubar">
      <li role="none">
        <a href="/" role="menuitem">Home</a>
      </li>
      {/* 其他菜单项 */}
    </ul>
  </nav>
);
```

## 测试策略

### 1. 单元测试

使用Jest和React Testing Library进行组件单元测试：

```javascript
// 单元测试示例
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Button from '../components/common/Button';

describe('Button Component', () => {
  test('renders button with correct text', () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByText('Click Me')).toBeInTheDocument();
  });
  
  test('calls onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click Me</Button>);
    fireEvent.click(screen.getByText('Click Me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### 2. 集成测试

使用Cypress进行端到端测试：

```javascript
// cypress/integration/login.spec.js
describe('Login Page', () => {
  beforeEach(() => {
    cy.visit('/login');
  });
  
  it('should display login form', () => {
    cy.get('input[name="email"]').should('exist');
    cy.get('input[name="password"]').should('exist');
    cy.get('button[type="submit"]').should('exist');
  });
  
  it('should show error for invalid credentials', () => {
    cy.get('input[name="email"]').type('invalid@example.com');
    cy.get('input[name="password"]').type('wrongpassword');
    cy.get('button[type="submit"]').click();
    cy.get('.error-message').should('be.visible');
  });
  
  it('should redirect to home page after successful login', () => {
    cy.get('input[name="email"]').type('user@example.com');
    cy.get('input[name="password"]').type('correctpassword');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/');
  });
});
```

## 前端依赖列表

```json
{
  "dependencies": {
    "@material-ui/core": "^4.12.4",
    "@material-ui/icons": "^4.11.3",
    "@material-ui/lab": "^4.0.0-alpha.61",
    "@reduxjs/toolkit": "^1.9.5",
    "axios": "^1.4.0",
    "chart.js": "^4.3.0",
    "date-fns": "^2.30.0",
    "draft-js": "^0.11.7",
    "draft-js-export-html": "^1.4.1",
    "draft-js-import-html": "^1.4.1",
    "formik": "^2.4.2",
    "i18next": "^23.2.3",
    "i18next-browser-languagedetector": "^7.1.0",
    "i18next-http-backend": "^2.2.1",
    "lodash": "^4.17.21",
    "react": "^18.2.0",
    "react-chartjs-2": "^5.2.0",
    "react-dom": "^18.2.0",
    "react-i18next": "^13.0.1",
    "react-redux": "^8.1.1",
    "react-router-dom": "^6.14.0",
    "react-window": "^1.8.9",
    "socket.io-client": "^4.7.1",
    "styled-components": "^6.0.0-rc.6",
    "yup": "^1.2.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^5.16.5",
    "@testing-library/react": "^14.0.0",
    "@testing-library/user-event": "^14.4.3",
    "cypress": "^12.14.0",
    "eslint": "^8.43.0",
    "eslint-plugin-react": "^7.32.2",
    "eslint-plugin-react-hooks": "^4.6.0",
    "jest": "^29.5.0",
    "msw": "^1.2.2",
    "react-scripts": "5.0.1"
  }
}
```

## 总结

本文档详细描述了心理学交流平台的前端架构和实现方案。基于React框架，结合现代化的前端工具和库，我们设计了一个功能丰富、用户友好的平台，包括个人日志、问答社区、文章和案例研究、社区群组、个人资料和知识库等核心功能。

前端实现考虑了以下关键方面：
1. 响应式设计，确保在各种设备上的良好体验
2. 国际化支持，满足多语言需求
3. 主题切换，提供浅色和深色模式
4. 性能优化，包括代码分割、组件记忆化和虚拟列表
5. 辅助功能，确保所有用户都能访问
6. 测试策略，包括单元测试和集成测试

通过这些设计和实现，我们可以为心理学爱好者、学生和专业人士提供一个高质量的交流和学习平台。
