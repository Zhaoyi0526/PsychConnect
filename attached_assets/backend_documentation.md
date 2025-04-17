# 心理学交流平台后端开发文档

## 技术栈概述

本项目后端采用Node.js和Express框架构建，结合MongoDB数据库，打造一个功能完善、可扩展的心理学交流平台API服务。

### 核心技术

- **Node.js**: JavaScript运行时环境
- **Express.js**: Web应用框架
- **MongoDB**: NoSQL数据库
- **Mongoose**: MongoDB对象建模工具
- **Passport.js**: 认证中间件
- **JWT**: JSON Web Token用于用户会话管理
- **Socket.io**: 实时通信
- **Multer**: 文件上传处理
- **Joi/express-validator**: 数据验证
- **Winston/Morgan**: 日志记录
- **Helmet**: HTTP头安全
- **CORS**: 跨域资源共享
- **Rate Limiting**: 请求限制

## 项目结构

```
server/
├── config/                  # 配置文件
│   ├── db.js               # 数据库配置
│   ├── passport.js         # 认证配置
│   ├── multer.js           # 文件上传配置
│   ├── socket.js           # Socket.io配置
│   └── config.js           # 通用配置（环境变量等）
├── controllers/            # 控制器（处理请求逻辑）
│   ├── auth.controller.js  # 认证控制器
│   ├── user.controller.js  # 用户控制器
│   ├── journal.controller.js # 日志控制器
│   ├── question.controller.js # 问题控制器
│   ├── answer.controller.js # 回答控制器
│   ├── article.controller.js # 文章控制器
│   ├── comment.controller.js # 评论控制器
│   ├── community.controller.js # 社区控制器
│   ├── resource.controller.js # 资源控制器
│   ├── notification.controller.js # 通知控制器
│   ├── report.controller.js # 举报控制器
│   └── admin.controller.js # 管理员控制器
├── models/                 # 数据模型（MongoDB模式）
│   ├── User.js             # 用户模型
│   ├── Journal.js          # 日志模型
│   ├── Question.js         # 问题模型
│   ├── Answer.js           # 回答模型
│   ├── Article.js          # 文章模型
│   ├── Comment.js          # 评论模型
│   ├── Community.js        # 社区模型
│   ├── CommunityPost.js    # 社区帖子模型
│   ├── Resource.js         # 资源模型
│   ├── Notification.js     # 通知模型
│   ├── Report.js           # 举报模型
│   └── ActivityLog.js      # 活动日志模型
├── routes/                 # API路由
│   ├── api/                # API路由分组
│   │   ├── auth.routes.js  # 认证路由
│   │   ├── user.routes.js  # 用户路由
│   │   ├── journal.routes.js # 日志路由
│   │   ├── question.routes.js # 问题路由
│   │   ├── answer.routes.js # 回答路由
│   │   ├── article.routes.js # 文章路由
│   │   ├── comment.routes.js # 评论路由
│   │   ├── community.routes.js # 社区路由
│   │   ├── resource.routes.js # 资源路由
│   │   ├── notification.routes.js # 通知路由
│   │   ├── report.routes.js # 举报路由
│   │   └── admin.routes.js # 管理员路由
│   └── index.js            # 路由主文件
├── middleware/             # 中间件
│   ├── auth.middleware.js  # 认证中间件
│   ├── error.middleware.js # 错误处理中间件
│   ├── validation.middleware.js # 验证中间件
│   ├── upload.middleware.js # 上传中间件
│   └── rate-limit.middleware.js # 请求限制中间件
├── services/               # 服务层
│   ├── auth.service.js     # 认证服务
│   ├── email.service.js    # 邮件服务
│   ├── search.service.js   # 搜索服务
│   ├── notification.service.js # 通知服务
│   └── file.service.js     # 文件服务
├── utils/                  # 工具函数
│   ├── apiResponse.js      # API响应格式化
│   ├── logger.js           # 日志工具
│   ├── validators.js       # 验证工具
│   └── helpers.js          # 通用辅助函数
├── app.js                  # Express应用入口
├── server.js               # 服务器启动文件
├── package.json            # 依赖配置
└── .env.example            # 环境变量示例
```

## 核心模块实现

### 1. 服务器配置与启动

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

### 2. 配置文件

```javascript
// config/config.js
require('dotenv').config();

module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 5000,
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/psychology-exchange',
  JWT_SECRET: process.env.JWT_SECRET || 'your_jwt_secret',
  JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  
  // 邮件配置
  EMAIL_SERVICE: process.env.EMAIL_SERVICE || 'gmail',
  EMAIL_USERNAME: process.env.EMAIL_USERNAME,
  EMAIL_PASSWORD: process.env.EMAIL_PASSWORD,
  EMAIL_FROM: process.env.EMAIL_FROM || 'noreply@psychology-exchange.com',
  
  // OAuth配置
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  FACEBOOK_APP_ID: process.env.FACEBOOK_APP_ID,
  FACEBOOK_APP_SECRET: process.env.FACEBOOK_APP_SECRET,
  APPLE_CLIENT_ID: process.env.APPLE_CLIENT_ID,
  APPLE_TEAM_ID: process.env.APPLE_TEAM_ID,
  APPLE_KEY_ID: process.env.APPLE_KEY_ID,
  APPLE_PRIVATE_KEY: process.env.APPLE_PRIVATE_KEY,
  
  // 文件上传配置
  UPLOAD_PATH: process.env.UPLOAD_PATH || 'uploads',
  MAX_FILE_SIZE: process.env.MAX_FILE_SIZE || 5 * 1024 * 1024, // 5MB
  
  // 请求限制配置
  RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000, // 15分钟
  RATE_LIMIT_MAX: process.env.RATE_LIMIT_MAX || 100, // 每个IP 100个请求
};
```

```javascript
// config/db.js
const mongoose = require('mongoose');
const config = require('./config');
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    logger.error(`Error connecting to MongoDB: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
```

```javascript
// config/passport.js
const passport = require('passport');
const JwtStrategy = require('passport-jwt').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const AppleStrategy = require('passport-apple');
const User = require('../models/User');
const config = require('./config');

// JWT选项
const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: config.JWT_SECRET
};

// JWT策略
passport.use(new JwtStrategy(jwtOptions, async (payload, done) => {
  try {
    const user = await User.findById(payload.id).select('-password');
    
    if (user) {
      return done(null, user);
    }
    
    return done(null, false);
  } catch (err) {
    return done(err, false);
  }
}));

// Google策略
if (config.GOOGLE_CLIENT_ID && config.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: config.GOOGLE_CLIENT_ID,
    clientSecret: config.GOOGLE_CLIENT_SECRET,
    callbackURL: '/api/auth/google/callback'
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // 查找或创建用户
      let user = await User.findOne({
        'authProvider.type': 'google',
        'authProvider.id': profile.id
      });
      
      if (!user) {
        user = await User.create({
          username: `user_${profile.id}`,
          email: profile.emails[0].value,
          authProvider: {
            type: 'google',
            id: profile.id
          },
          profile: {
            firstName: profile.name.givenName,
            lastName: profile.name.familyName,
            avatar: profile.photos[0].value
          },
          isActive: true
        });
      }
      
      return done(null, user);
    } catch (err) {
      return done(err, false);
    }
  }));
}

// Facebook策略
if (config.FACEBOOK_APP_ID && config.FACEBOOK_APP_SECRET) {
  passport.use(new FacebookStrategy({
    clientID: config.FACEBOOK_APP_ID,
    clientSecret: config.FACEBOOK_APP_SECRET,
    callbackURL: '/api/auth/facebook/callback',
    profileFields: ['id', 'emails', 'name', 'picture.type(large)']
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // 查找或创建用户
      let user = await User.findOne({
        'authProvider.type': 'facebook',
        'authProvider.id': profile.id
      });
      
      if (!user) {
        user = await User.create({
          username: `user_${profile.id}`,
          email: profile.emails[0].value,
          authProvider: {
            type: 'facebook',
            id: profile.id
          },
          profile: {
            firstName: profile.name.givenName,
            lastName: profile.name.familyName,
            avatar: profile.photos[0].value
          },
          isActive: true
        });
      }
      
      return done(null, user);
    } catch (err) {
      return done(err, false);
    }
  }));
}

// Apple策略
if (config.APPLE_CLIENT_ID && config.APPLE_TEAM_ID && config.APPLE_KEY_ID) {
  passport.use(new AppleStrategy({
    clientID: config.APPLE_CLIENT_ID,
    teamID: config.APPLE_TEAM_ID,
    keyID: config.APPLE_KEY_ID,
    privateKeyLocation: config.APPLE_PRIVATE_KEY,
    callbackURL: '/api/auth/apple/callback'
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // 查找或创建用户
      let user = await User.findOne({
        'authProvider.type': 'apple',
        'authProvider.id': profile.id
      });
      
      if (!user) {
        user = await User.create({
          username: `user_${profile.id}`,
          email: profile.email,
          authProvider: {
            type: 'apple',
            id: profile.id
          },
          isActive: true
        });
      }
      
      return done(null, user);
    } catch (err) {
      return done(err, false);
    }
  }));
}

module.exports = passport;
```

```javascript
// config/multer.js
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const config = require('./config');

// 存储配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.UPLOAD_PATH);
  },
  filename: (req, file, cb) => {
    // 生成唯一文件名
    crypto.randomBytes(16, (err, raw) => {
      if (err) return cb(err);
      
      cb(null, raw.toString('hex') + path.extname(file.originalname));
    });
  }
});

// 文件过滤器
const fileFilter = (req, file, cb) => {
  // 允许的文件类型
  const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|xls|xlsx|ppt|pptx/;
  
  // 检查文件扩展名和MIME类型
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('不支持的文件类型！只允许图片和文档。'));
  }
};

// 创建Multer实例
const upload = multer({
  storage,
  limits: {
    fileSize: config.MAX_FILE_SIZE
  },
  fileFilter
});

module.exports = upload;
```

```javascript
// config/socket.js
const socketio = require('socket.io');
const jwt = require('jsonwebtoken');
const config = require('./config');
const User = require('../models/User');
const logger = require('../utils/logger');

module.exports = (server) => {
  const io = socketio(server, {
    cors: {
      origin: config.CORS_ORIGIN,
      methods: ['GET', 'POST'],
      credentials: true
    }
  });
  
  // 认证中间件
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('认证失败'));
      }
      
      const decoded = jwt.verify(token, config.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return next(new Error('用户不存在'));
      }
      
      socket.user = user;
      next();
    } catch (err) {
      logger.error('Socket认证错误:', err);
      next(new Error('认证失败'));
    }
  });
  
  // 连接事件
  io.on('connection', (socket) => {
    logger.info(`用户已连接: ${socket.user._id}`);
    
    // 加入个人房间（用于私人通知）
    socket.join(`user_${socket.user._id}`);
    
    // 通知事件
    socket.on('joinNotificationRoom', () => {
      socket.join(`notifications_${socket.user._id}`);
    });
    
    // 社区聊天事件
    socket.on('joinCommunityRoom', (communityId) => {
      socket.join(`community_${communityId}`);
    });
    
    socket.on('leaveCommunityRoom', (communityId) => {
      socket.leave(`community_${communityId}`);
    });
    
    socket.on('communityChatMessage', async (data) => {
      // 处理社区聊天消息
      // ...
      
      io.to(`community_${data.communityId}`).emit('newCommunityMessage', {
        // 消息数据
      });
    });
    
    // 断开连接事件
    socket.on('disconnect', () => {
      logger.info(`用户已断开连接: ${socket.user._id}`);
    });
  });
  
  return io;
};
```

### 3. 数据模型

```javascript
// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/config');

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, '请提供用户名'],
    unique: true,
    trim: true,
    minlength: [3, '用户名至少需要3个字符'],
    maxlength: [30, '用户名不能超过30个字符']
  },
  email: {
    type: String,
    required: [true, '请提供电子邮件'],
    unique: true,
    match: [
      /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/,
      '请提供有效的电子邮件'
    ]
  },
  password: {
    type: String,
    minlength: [6, '密码至少需要6个字符'],
    select: false
  },
  authProvider: {
    type: {
      type: String,
      enum: ['local', 'google', 'facebook', 'apple'],
      default: 'local'
    },
    id: {
      type: String
    }
  },
  profile: {
    firstName: String,
    lastName: String,
    avatar: String,
    bio: {
      type: String,
      maxlength: [500, '个人简介不能超过500个字符']
    },
    academicBackground: String,
    interests: [String],
    location: String,
    website: String,
    socialLinks: {
      linkedin: String,
      twitter: String,
      researchGate: String
    }
  },
  professionalInfo: {
    credentials: [
      {
        type: {
          type: String,
          required: true
        },
        institution: String,
        verificationStatus: {
          type: String,
          enum: ['pending', 'verified', 'rejected'],
          default: 'pending'
        },
        documentUrl: String,
        verifiedAt: Date
      }
    ],
    specializations: [String],
    experience: String
  },
  preferences: {
    language: {
      type: String,
      enum: ['en', 'zh', 'fr', 'es', 'de'],
      default: 'en'
    },
    emailNotifications: {
      type: Boolean,
      default: true
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light'
    },
    privacySettings: {
      profileVisibility: {
        type: String,
        enum: ['public', 'registered', 'private'],
        default: 'public'
      },
      showEmail: {
        type: Boolean,
        default: false
      },
      showActivity: {
        type: Boolean,
        default: true
      }
    }
  },
  stats: {
    reputation: {
      type: Number,
      default: 0
    },
    postsCount: {
      type: Number,
      default: 0
    },
    commentsCount: {
      type: Number,
      default: 0
    },
    questionsCount: {
      type: Number,
      default: 0
    },
    answersCount: {
      type: Number,
      default: 0
    },
    bestAnswersCount: {
      type: Number,
      default: 0
    }
  },
  roles: {
    type: [String],
    enum: ['user', 'moderator', 'admin', 'expert'],
    default: ['user']
  },
  following: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ],
  followers: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ],
  savedItems: [
    {
      itemType: {
        type: String,
        enum: ['post', 'question', 'article', 'resource'],
        required: true
      },
      itemId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'savedItems.itemType'
      },
      savedAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
  isActive: {
    type: Boolean,
    default: false
  },
  lastLogin: Date,
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  emailVerificationToken: String,
  emailVerificationExpire: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// 密码加密中间件
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  
  if (this.password) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  
  next();
});

// 生成JWT令牌方法
UserSchema.methods.getSignedJwtToken = function() {
  return jwt.sign(
    { id: this._id },
    config.JWT_SECRET,
    { expiresIn: config.JWT_EXPIRE }
  );
};

// 比较密码方法
UserSchema.methods.matchPassword = async function(enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

// 生成重置密码令牌
UserSchema.methods.getResetPasswordToken = function() {
  // 生成令牌
  const resetToken = crypto.randomBytes(20).toString('hex');
  
  // 加密令牌并设置到resetPasswordToken字段
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  
  // 设置过期时间（10分钟）
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
  
  return resetToken;
};

// 生成邮箱验证令牌
UserSchema.methods.getEmailVerificationToken = function() {
  // 生成令牌
  const verificationToken = crypto.randomBytes(20).toString('hex');
  
  // 加密令牌并设置到emailVerificationToken字段
  this.emailVerificationToken = crypto
    .createHash('sha256')
    .update(verificationToken)
    .digest('hex');
  
  // 设置过期时间（24小时）
  this.emailVerificationExpire = Date.now() + 24 * 60 * 60 * 1000;
  
  return verificationToken;
};

module.exports = mongoose.model('User', UserSchema);
```

```javascript
// models/Journal.js
const mongoose = require('mongoose');

const JournalSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, '请提供标题'],
    trim: true,
    maxlength: [100, '标题不能超过100个字符']
  },
  content: {
    type: String,
    required: [true, '请提供内容']
  },
  contentSummary: {
    type: String,
    maxlength: [200, '摘要不能超过200个字符']
  },
  tags: [String],
  visibility: {
    type: String,
    enum: ['public', 'private', 'followers'],
    default: 'public'
  },
  attachments: [
    {
      name: String,
      url: String,
      type: String,
      size: Number
    }
  ],
  stats: {
    views: {
      type: Number,
      default: 0
    },
    likes: {
      type: Number,
      default: 0
    },
    comments: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    }
  },
  likedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// 创建索引
JournalSchema.index({ author: 1 });
JournalSchema.index({ tags: 1 });
JournalSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Journal', JournalSchema);
```

```javascript
// models/Question.js
const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, '请提供问题标题'],
    trim: true,
    maxlength: [150, '标题不能超过150个字符']
  },
  content: {
    type: String,
    required: [true, '请提供问题详情']
  },
  tags: {
    type: [String],
    required: [true, '请至少提供一个标签'],
    validate: [
      function(val) {
        return val.length <= 5;
      },
      '标签不能超过5个'
    ]
  },
  category: {
    type: String,
    required: [true, '请选择问题分类'],
    enum: ['学术查询', '实践相关问题', '研究方法', '心理健康教育', '其他']
  },
  attachments: [
    {
      name: String,
      url: String,
      type: String,
      size: Number
    }
  ],
  stats: {
    views: {
      type: Number,
      default: 0
    },
    upvotes: {
      type: Number,
      default: 0
    },
    downvotes: {
      type: Number,
      default: 0
    },
    answers: {
      type: Number,
      default: 0
    },
    follows: {
      type: Number,
      default: 0
    }
  },
  status: {
    type: String,
    enum: ['open', 'closed', 'solved'],
    default: 'open'
  },
  acceptedAnswer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Answer'
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  upvotedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ],
  downvotedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ],
  followedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// 创建索引
QuestionSchema.index({ author: 1 });
QuestionSchema.index({ tags: 1 });
QuestionSchema.index({ category: 1 });
QuestionSchema.index({ status: 1 });
QuestionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Question', QuestionSchema);
```

### 4. 中间件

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

// 验证资源所有者
exports.checkOwnership = (model) => async (req, res, next) => {
  try {
    const resource = await model.findById(req.params.id);
    
    if (!resource) {
      return next(new ApiError('资源不存在', 404));
    }
    
    // 检查是否为所有者或管理员
    const isOwner = resource.author.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    
    if (!isOwner && !isAdmin) {
      return next(new ApiError('您没有权限修改此资源', 403));
    }
    
    req.resource = resource;
    next();
  } catch (err) {
    next(err);
  }
};
```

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

```javascript
// middleware/validation.middleware.js
const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');

// 验证请求
exports.validate = (validations) => {
  return async (req, res, next) => {
    // 执行所有验证
    await Promise.all(validations.map(validation => validation.run(req)));
    
    // 检查验证结果
    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }
    
    // 格式化错误消息
    const extractedErrors = errors.array().map(err => err.msg);
    
    return next(new ApiError(extractedErrors, 400));
  };
};
```

```javascript
// middleware/rate-limit.middleware.js
const rateLimit = require('express-rate-limit');
const config = require('../config/config');

// API请求限制
const apiLimiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: '请求过多，请稍后再试'
  }
});

// 登录请求限制（更严格）
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 5, // 每个IP 5次尝试
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: '登录尝试过多，请15分钟后再试'
  }
});

module.exports = {
  apiLimiter,
  loginLimiter
};
```

### 5. 控制器

```javascript
// controllers/auth.controller.js
const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const sendEmail = require('../services/email.service');
const { generateUsername } = require('../utils/helpers');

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

// @desc    用户登录
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  
  // 验证邮箱和密码
  if (!email || !password) {
    return next(new ApiError('请提供邮箱和密码', 400));
  }
  
  // 检查用户
  const user = await User.findOne({ email }).select('+password');
  
  if (!user) {
    return next(new ApiError('无效的凭据', 401));
  }
  
  // 检查密码
  const isMatch = await user.matchPassword(password);
  
  if (!isMatch) {
    return next(new ApiError('无效的凭据', 401));
  }
  
  // 更新最后登录时间
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });
  
  // 发送令牌到客户端
  sendTokenResponse(user, 200, res);
});

// @desc    用户登出
// @route   GET /api/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    获取当前用户
// @route   GET /api/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  
  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    更新用户详情
// @route   PUT /api/auth/updatedetails
// @access  Private
exports.updateDetails = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {
    profile: req.body.profile
  };
  
  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true
  });
  
  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    更新密码
// @route   PUT /api/auth/updatepassword
// @access  Private
exports.updatePassword = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password');
  
  // 检查当前密码
  const isMatch = await user.matchPassword(req.body.currentPassword);
  
  if (!isMatch) {
    return next(new ApiError('密码不正确', 401));
  }
  
  user.password = req.body.newPassword;
  await user.save();
  
  sendTokenResponse(user, 200, res);
});

// @desc    忘记密码
// @route   POST /api/auth/forgotpassword
// @access  Public
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  
  if (!user) {
    return next(new ApiError('没有使用该邮箱的用户', 404));
  }
  
  // 获取重置令牌
  const resetToken = user.getResetPasswordToken();
  
  await user.save({ validateBeforeSave: false });
  
  // 创建重置URL
  const resetUrl = `${req.protocol}://${req.get('host')}/api/auth/resetpassword/${resetToken}`;
  
  const message = `
    您收到此邮件是因为您（或其他人）请求重置密码。请点击以下链接重置密码：
    \n\n${resetUrl}\n\n
    如果您没有请求重置密码，请忽略此邮件。
  `;
  
  try {
    await sendEmail({
      email: user.email,
      subject: '密码重置令牌',
      message
    });
    
    res.status(200).json({
      success: true,
      data: '邮件已发送'
    });
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    
    await user.save({ validateBeforeSave: false });
    
    return next(new ApiError('邮件发送失败', 500));
  }
});

// @desc    重置密码
// @route   PUT /api/auth/resetpassword/:resettoken
// @access  Public
exports.resetPassword = asyncHandler(async (req, res, next) => {
  // 获取加密令牌
  const resetPasswordToken = crypto
    .createHash('sha256')
    .update(req.params.resettoken)
    .digest('hex');
  
  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() }
  });
  
  if (!user) {
    return next(new ApiError('无效的令牌', 400));
  }
  
  // 设置新密码
  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();
  
  sendTokenResponse(user, 200, res);
});

// @desc    验证邮箱
// @route   GET /api/auth/verify-email/:verificationtoken
// @access  Public
exports.verifyEmail = asyncHandler(async (req, res, next) => {
  // 获取加密令牌
  const emailVerificationToken = crypto
    .createHash('sha256')
    .update(req.params.verificationtoken)
    .digest('hex');
  
  const user = await User.findOne({
    emailVerificationToken,
    emailVerificationExpire: { $gt: Date.now() }
  });
  
  if (!user) {
    return next(new ApiError('无效的令牌', 400));
  }
  
  // 激活账户
  user.isActive = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpire = undefined;
  await user.save();
  
  res.status(200).json({
    success: true,
    data: '邮箱验证成功'
  });
});

// @desc    Google OAuth回调
// @route   GET /api/auth/google/callback
// @access  Public
exports.googleCallback = asyncHandler(async (req, res, next) => {
  sendTokenResponse(req.user, 200, res);
});

// @desc    Facebook OAuth回调
// @route   GET /api/auth/facebook/callback
// @access  Public
exports.facebookCallback = asyncHandler(async (req, res, next) => {
  sendTokenResponse(req.user, 200, res);
});

// @desc    Apple OAuth回调
// @route   GET /api/auth/apple/callback
// @access  Public
exports.appleCallback = asyncHandler(async (req, res, next) => {
  sendTokenResponse(req.user, 200, res);
});

// 辅助函数：发送令牌响应
const sendTokenResponse = (user, statusCode, res) => {
  // 创建令牌
  const token = user.getSignedJwtToken();
  
  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true
  };
  
  if (process.env.NODE_ENV === 'production') {
    options.secure = true;
  }
  
  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token
    });
};
```

```javascript
// controllers/journal.controller.js
const Journal = require('../models/Journal');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

// @desc    获取所有日志
// @route   GET /api/journals
// @access  Public
exports.getJournals = asyncHandler(async (req, res, next) => {
  // 构建查询
  let query = {};
  
  // 过滤可见性
  if (!req.user) {
    // 未登录用户只能看到公开日志
    query.visibility = 'public';
  } else if (!req.user.roles.includes('admin')) {
    // 非管理员用户可以看到公开日志、自己的日志和关注者的日志
    query.$or = [
      { visibility: 'public' },
      { author: req.user._id },
      { 
        visibility: 'followers',
        author: { $in: req.user.following }
      }
    ];
  }
  
  // 按标签过滤
  if (req.query.tag) {
    query.tags = req.query.tag;
  }
  
  // 按作者过滤
  if (req.query.author) {
    query.author = req.query.author;
  }
  
  // 分页
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Journal.countDocuments(query);
  
  // 执行查询
  const journals = await Journal.find(query)
    .populate('author', 'username profile.avatar')
    .sort({ createdAt: -1 })
    .skip(startIndex)
    .limit(limit);
  
  // 分页结果
  const pagination = {};
  
  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit
    };
  }
  
  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit
    };
  }
  
  res.status(200).json({
    success: true,
    count: journals.length,
    pagination,
    data: journals
  });
});

// @desc    获取单篇日志
// @route   GET /api/journals/:id
// @access  Public/Private (取决于日志可见性)
exports.getJournal = asyncHandler(async (req, res, next) => {
  const journal = await Journal.findById(req.params.id)
    .populate('author', 'username profile');
  
  if (!journal) {
    return next(new ApiError('日志不存在', 404));
  }
  
  // 检查可见性权限
  if (journal.visibility !== 'public') {
    if (!req.user) {
      return next(new ApiError('无权访问此日志', 403));
    }
    
    const isAuthor = journal.author._id.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    const isFollower = journal.visibility === 'followers' && 
                      req.user.following.includes(journal.author._id);
    
    if (!isAuthor && !isAdmin && !isFollower) {
      return next(new ApiError('无权访问此日志', 403));
    }
  }
  
  // 增加浏览次数
  journal.stats.views += 1;
  await journal.save();
  
  res.status(200).json({
    success: true,
    data: journal
  });
});

// @desc    创建日志
// @route   POST /api/journals
// @access  Private
exports.createJournal = asyncHandler(async (req, res, next) => {
  // 添加作者
  req.body.author = req.user._id;
  
  // 创建日志
  const journal = await Journal.create(req.body);
  
  // 更新用户统计
  await User.findByIdAndUpdate(req.user._id, {
    $inc: { 'stats.postsCount': 1 }
  });
  
  res.status(201).json({
    success: true,
    data: journal
  });
});

// @desc    更新日志
// @route   PUT /api/journals/:id
// @access  Private
exports.updateJournal = asyncHandler(async (req, res, next) => {
  let journal = await Journal.findById(req.params.id);
  
  if (!journal) {
    return next(new ApiError('日志不存在', 404));
  }
  
  // 确保用户是日志作者
  if (journal.author.toString() !== req.user._id.toString() && 
      !req.user.roles.includes('admin')) {
    return next(new ApiError('无权更新此日志', 403));
  }
  
  // 更新日志
  journal = await Journal.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  
  res.status(200).json({
    success: true,
    data: journal
  });
});

// @desc    删除日志
// @route   DELETE /api/journals/:id
// @access  Private
exports.deleteJournal = asyncHandler(async (req, res, next) => {
  const journal = await Journal.findById(req.params.id);
  
  if (!journal) {
    return next(new ApiError('日志不存在', 404));
  }
  
  // 确保用户是日志作者
  if (journal.author.toString() !== req.user._id.toString() && 
      !req.user.roles.includes('admin')) {
    return next(new ApiError('无权删除此日志', 403));
  }
  
  await journal.remove();
  
  // 更新用户统计
  await User.findByIdAndUpdate(req.user._id, {
    $inc: { 'stats.postsCount': -1 }
  });
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    点赞日志
// @route   PUT /api/journals/:id/like
// @access  Private
exports.likeJournal = asyncHandler(async (req, res, next) => {
  const journal = await Journal.findById(req.params.id);
  
  if (!journal) {
    return next(new ApiError('日志不存在', 404));
  }
  
  // 检查用户是否已点赞
  const alreadyLiked = journal.likedBy.includes(req.user._id);
  
  if (alreadyLiked) {
    // 取消点赞
    journal.stats.likes -= 1;
    journal.likedBy = journal.likedBy.filter(
      id => id.toString() !== req.user._id.toString()
    );
  } else {
    // 添加点赞
    journal.stats.likes += 1;
    journal.likedBy.push(req.user._id);
  }
  
  await journal.save();
  
  res.status(200).json({
    success: true,
    data: {
      likes: journal.stats.likes,
      liked: !alreadyLiked
    }
  });
});
```

### 6. 路由

```javascript
// routes/index.js
const express = require('express');
const router = express.Router();

// 导入路由模块
const authRoutes = require('./api/auth.routes');
const userRoutes = require('./api/user.routes');
const journalRoutes = require('./api/journal.routes');
const questionRoutes = require('./api/question.routes');
const answerRoutes = require('./api/answer.routes');
const articleRoutes = require('./api/article.routes');
const commentRoutes = require('./api/comment.routes');
const communityRoutes = require('./api/community.routes');
const resourceRoutes = require('./api/resource.routes');
const notificationRoutes = require('./api/notification.routes');
const reportRoutes = require('./api/report.routes');
const adminRoutes = require('./api/admin.routes');

// 使用路由
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/journals', journalRoutes);
router.use('/questions', questionRoutes);
router.use('/answers', answerRoutes);
router.use('/articles', articleRoutes);
router.use('/comments', commentRoutes);
router.use('/communities', communityRoutes);
router.use('/resources', resourceRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reports', reportRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
```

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

// 登录验证规则
const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('请提供有效的电子邮件'),
  body('password')
    .exists()
    .withMessage('请提供密码')
];

// 更新密码验证规则
const updatePasswordValidation = [
  body('currentPassword')
    .exists()
    .withMessage('请提供当前密码'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('新密码至少需要6个字符')
];

// 重置密码验证规则
const resetPasswordValidation = [
  body('password')
    .isLength({ min: 6 })
    .withMessage('密码至少需要6个字符')
];

// 忘记密码验证规则
const forgotPasswordValidation = [
  body('email')
    .isEmail()
    .withMessage('请提供有效的电子邮件')
];

// 路由
router.post('/register', validate(registerValidation), register);
router.post('/login', loginLimiter, validate(loginValidation), login);
router.get('/logout', logout);
router.get('/me', protect, getMe);
router.put('/updatedetails', protect, updateDetails);
router.put('/updatepassword', protect, validate(updatePasswordValidation), updatePassword);
router.post('/forgotpassword', validate(forgotPasswordValidation), forgotPassword);
router.put('/resetpassword/:resettoken', validate(resetPasswordValidation), resetPassword);
router.get('/verify-email/:verificationtoken', verifyEmail);

// OAuth路由
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', passport.authenticate('google', { session: false }), googleCallback);

router.get('/facebook', passport.authenticate('facebook', { scope: ['email'] }));
router.get('/facebook/callback', passport.authenticate('facebook', { session: false }), facebookCallback);

router.get('/apple', passport.authenticate('apple'));
router.get('/apple/callback', passport.authenticate('apple', { session: false }), appleCallback);

module.exports = router;
```

```javascript
// routes/api/journal.routes.js
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validation.middleware');
const { protect, authorize } = require('../../middleware/auth.middleware');
const {
  getJournals,
  getJournal,
  createJournal,
  updateJournal,
  deleteJournal,
  likeJournal
} = require('../../controllers/journal.controller');

// 日志验证规则
const journalValidation = [
  body('title')
    .isLength({ min: 3, max: 100 })
    .withMessage('标题长度必须在3-100个字符之间'),
  body('content')
    .isLength({ min: 10 })
    .withMessage('内容至少需要10个字符'),
  body('visibility')
    .isIn(['public', 'private', 'followers'])
    .withMessage('可见性必须是public、private或followers')
];

// 路由
router.route('/')
  .get(getJournals)
  .post(protect, validate(journalValidation), createJournal);

router.route('/:id')
  .get(getJournal)
  .put(protect, validate(journalValidation), updateJournal)
  .delete(protect, deleteJournal);

router.put('/:id/like', protect, likeJournal);

module.exports = router;
```

### 7. 服务

```javascript
// services/email.service.js
const nodemailer = require('nodemailer');
const config = require('../config/config');
const logger = require('../utils/logger');

const sendEmail = async (options) => {
  // 创建Nodemailer传输器
  const transporter = nodemailer.createTransport({
    service: config.EMAIL_SERVICE,
    auth: {
      user: config.EMAIL_USERNAME,
      pass: config.EMAIL_PASSWORD
    }
  });
  
  // 定义邮件选项
  const mailOptions = {
    from: `${config.EMAIL_FROM} <${config.EMAIL_USERNAME}>`,
    to: options.email,
    subject: options.subject,
    text: options.message
  };
  
  // 如果提供了HTML内容
  if (options.html) {
    mailOptions.html = options.html;
  }
  
  // 发送邮件
  const info = await transporter.sendMail(mailOptions);
  
  logger.info(`邮件已发送: ${info.messageId}`);
};

module.exports = sendEmail;
```

```javascript
// services/notification.service.js
const Notification = require('../models/Notification');
const User = require('../models/User');
const logger = require('../utils/logger');

// 创建通知
exports.createNotification = async (options) => {
  try {
    const { recipient, sender, type, content, targetType, targetId } = options;
    
    // 检查接收者是否存在
    const user = await User.findById(recipient);
    if (!user) {
      logger.error(`通知创建失败: 接收者 ${recipient} 不存在`);
      return null;
    }
    
    // 创建通知
    const notification = await Notification.create({
      recipient,
      sender,
      type,
      content,
      targetType,
      targetId,
      isRead: false
    });
    
    // 如果有Socket.io实例，发送实时通知
    const io = global.io;
    if (io) {
      io.to(`notifications_${recipient}`).emit('newNotification', notification);
    }
    
    return notification;
  } catch (err) {
    logger.error(`通知创建失败: ${err.message}`);
    return null;
  }
};

// 获取用户通知
exports.getUserNotifications = async (userId, query = {}) => {
  try {
    const { page = 1, limit = 10, isRead } = query;
    
    // 构建查询
    const queryObj = { recipient: userId };
    
    if (isRead !== undefined) {
      queryObj.isRead = isRead === 'true';
    }
    
    // 分页
    const skip = (page - 1) * limit;
    
    // 执行查询
    const notifications = await Notification.find(queryObj)
      .populate('sender', 'username profile.avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Notification.countDocuments(queryObj);
    
    return {
      notifications,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    };
  } catch (err) {
    logger.error(`获取通知失败: ${err.message}`);
    throw err;
  }
};

// 标记通知为已读
exports.markAsRead = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: userId },
      { isRead: true },
      { new: true }
    );
    
    return notification;
  } catch (err) {
    logger.error(`标记通知失败: ${err.message}`);
    throw err;
  }
};

// 标记所有通知为已读
exports.markAllAsRead = async (userId) => {
  try {
    const result = await Notification.updateMany(
      { recipient: userId, isRead: false },
      { isRead: true }
    );
    
    return result.nModified;
  } catch (err) {
    logger.error(`标记所有通知失败: ${err.message}`);
    throw err;
  }
};
```

```javascript
// services/search.service.js
const Journal = require('../models/Journal');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const Article = require('../models/Article');
const User = require('../models/User');
const Community = require('../models/Community');
const Resource = require('../models/Resource');
const logger = require('../utils/logger');

// 全局搜索
exports.globalSearch = async (query, options = {}) => {
  try {
    const { type, limit = 10, page = 1 } = options;
    const skip = (page - 1) * limit;
    
    // 构建搜索条件
    const searchRegex = new RegExp(query, 'i');
    const searchQuery = { $or: [
      { title: searchRegex },
      { content: searchRegex },
      { tags: searchRegex }
    ]};
    
    // 根据类型搜索不同集合
    let results = {};
    let total = 0;
    
    if (!type || type === 'journal') {
      const journals = await Journal.find({
        ...searchQuery,
        visibility: 'public'
      })
        .populate('author', 'username profile.avatar')
        .select('title contentSummary tags createdAt stats')
        .sort({ createdAt: -1 })
        .skip(type ? skip : 0)
        .limit(type ? parseInt(limit) : 3);
      
      const journalsCount = await Journal.countDocuments({
        ...searchQuery,
        visibility: 'public'
      });
      
      results.journals = journals;
      if (type === 'journal') {
        total = journalsCount;
      }
    }
    
    if (!type || type === 'question') {
      const questions = await Question.find(searchQuery)
        .populate('author', 'username profile.avatar')
        .select('title content tags category createdAt stats')
        .sort({ createdAt: -1 })
        .skip(type ? skip : 0)
        .limit(type ? parseInt(limit) : 3);
      
      const questionsCount = await Question.countDocuments(searchQuery);
      
      results.questions = questions;
      if (type === 'question') {
        total = questionsCount;
      }
    }
    
    if (!type || type === 'article') {
      const articles = await Article.find({
        ...searchQuery,
        visibility: 'public'
      })
        .populate('author', 'username profile.avatar')
        .select('title contentSummary tags category type createdAt stats')
        .sort({ createdAt: -1 })
        .skip(type ? skip : 0)
        .limit(type ? parseInt(limit) : 3);
      
      const articlesCount = await Article.countDocuments({
        ...searchQuery,
        visibility: 'public'
      });
      
      results.articles = articles;
      if (type === 'article') {
        total = articlesCount;
      }
    }
    
    if (!type || type === 'user') {
      const users = await User.find({
        $or: [
          { username: searchRegex },
          { 'profile.firstName': searchRegex },
          { 'profile.lastName': searchRegex },
          { 'profile.bio': searchRegex },
          { 'professionalInfo.specializations': searchRegex }
        ]
      })
        .select('username profile roles stats')
        .skip(type ? skip : 0)
        .limit(type ? parseInt(limit) : 3);
      
      const usersCount = await User.countDocuments({
        $or: [
          { username: searchRegex },
          { 'profile.firstName': searchRegex },
          { 'profile.lastName': searchRegex },
          { 'profile.bio': searchRegex },
          { 'professionalInfo.specializations': searchRegex }
        ]
      });
      
      results.users = users;
      if (type === 'user') {
        total = usersCount;
      }
    }
    
    if (!type || type === 'community') {
      const communities = await Community.find({
        $or: [
          { name: searchRegex },
          { description: searchRegex },
          { category: searchRegex },
          { tags: searchRegex }
        ],
        visibility: 'public'
      })
        .populate('creator', 'username profile.avatar')
        .select('name description category tags stats')
        .skip(type ? skip : 0)
        .limit(type ? parseInt(limit) : 3);
      
      const communitiesCount = await Community.countDocuments({
        $or: [
          { name: searchRegex },
          { description: searchRegex },
          { category: searchRegex },
          { tags: searchRegex }
        ],
        visibility: 'public'
      });
      
      results.communities = communities;
      if (type === 'community') {
        total = communitiesCount;
      }
    }
    
    if (!type || type === 'resource') {
      const resources = await Resource.find(searchQuery)
        .populate('contributor', 'username profile.avatar')
        .select('title description type tags category difficulty averageRating')
        .skip(type ? skip : 0)
        .limit(type ? parseInt(limit) : 3);
      
      const resourcesCount = await Resource.countDocuments(searchQuery);
      
      results.resources = resources;
      if (type === 'resource') {
        total = resourcesCount;
      }
    }
    
    // 如果是全局搜索，计算总数
    if (!type) {
      total = (results.journals ? results.journals.length : 0) +
              (results.questions ? results.questions.length : 0) +
              (results.articles ? results.articles.length : 0) +
              (results.users ? results.users.length : 0) +
              (results.communities ? results.communities.length : 0) +
              (results.resources ? results.resources.length : 0);
    }
    
    return {
      results,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    };
  } catch (err) {
    logger.error(`搜索失败: ${err.message}`);
    throw err;
  }
};
```

### 8. 工具函数

```javascript
// utils/apiError.js
class ApiError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
```

```javascript
// utils/asyncHandler.js
const asyncHandler = fn => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
```

```javascript
// utils/logger.js
const winston = require('winston');
const path = require('path');

// 定义日志格式
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// 创建日志记录器
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
  format: logFormat,
  defaultMeta: { service: 'psychology-exchange-api' },
  transports: [
    // 控制台输出
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(
          info => `${info.timestamp} ${info.level}: ${info.message}`
        )
      )
    }),
    // 文件输出
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error'
    }),
    new winston.transports.File({
      filename: path.join('logs', 'combined.log')
    })
  ]
});

module.exports = logger;
```

```javascript
// utils/apiResponse.js
/**
 * 成功响应
 * @param {Object} res - Express响应对象
 * @param {number} statusCode - HTTP状态码
 * @param {string} message - 响应消息
 * @param {*} data - 响应数据
 */
exports.success = (res, statusCode = 200, message = 'Success', data = null) => {
  const response = {
    success: true,
    message
  };
  
  if (data !== null) {
    response.data = data;
  }
  
  return res.status(statusCode).json(response);
};

/**
 * 错误响应
 * @param {Object} res - Express响应对象
 * @param {number} statusCode - HTTP状态码
 * @param {string} message - 错误消息
 * @param {*} errors - 错误详情
 */
exports.error = (res, statusCode = 400, message = 'Error', errors = null) => {
  const response = {
    success: false,
    message
  };
  
  if (errors !== null) {
    response.errors = errors;
  }
  
  return res.status(statusCode).json(response);
};
```

```javascript
// utils/helpers.js
const crypto = require('crypto');

/**
 * 生成唯一用户名
 * @param {string} base - 用户名基础
 * @returns {string} 唯一用户名
 */
exports.generateUsername = (base) => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${base}_${timestamp}${random}`;
};

/**
 * 生成随机字符串
 * @param {number} length - 字符串长度
 * @returns {string} 随机字符串
 */
exports.generateRandomString = (length = 10) => {
  return crypto.randomBytes(Math.ceil(length / 2))
    .toString('hex')
    .slice(0, length);
};

/**
 * 过滤对象属性
 * @param {Object} obj - 源对象
 * @param {Array} allowedFields - 允许的字段
 * @returns {Object} 过滤后的对象
 */
exports.filterObj = (obj, allowedFields) => {
  const newObj = {};
  Object.keys(obj).forEach(key => {
    if (allowedFields.includes(key)) {
      newObj[key] = obj[key];
    }
  });
  return newObj;
};

/**
 * 计算阅读时间
 * @param {string} content - 内容文本
 * @param {number} wordsPerMinute - 每分钟阅读字数
 * @returns {number} 阅读时间（分钟）
 */
exports.calculateReadingTime = (content, wordsPerMinute = 200) => {
  const wordCount = content.trim().split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
};

/**
 * 格式化日期
 * @param {Date} date - 日期对象
 * @param {string} format - 格式字符串
 * @returns {string} 格式化后的日期字符串
 */
exports.formatDate = (date, format = 'YYYY-MM-DD') => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};
```

## API端点列表

以下是主要API端点的列表：

### 认证API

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

### 用户API

```
GET    /api/users                    - 获取所有用户
GET    /api/users/:id                - 获取单个用户
GET    /api/users/:username          - 通过用户名获取用户
PUT    /api/users/:id                - 更新用户
DELETE /api/users/:id                - 删除用户
PUT    /api/users/:id/follow         - 关注/取消关注用户
GET    /api/users/:id/followers      - 获取用户的粉丝
GET    /api/users/:id/following      - 获取用户关注的人
GET    /api/users/:id/journals       - 获取用户的日志
GET    /api/users/:id/questions      - 获取用户的问题
GET    /api/users/:id/answers        - 获取用户的回答
GET    /api/users/:id/articles       - 获取用户的文章
GET    /api/users/:id/saved          - 获取用户收藏的内容
POST   /api/users/:id/credentials    - 添加专业资格认证
```

### 日志API

```
GET    /api/journals                 - 获取所有日志
POST   /api/journals                 - 创建日志
GET    /api/journals/:id             - 获取单篇日志
PUT    /api/journals/:id             - 更新日志
DELETE /api/journals/:id             - 删除日志
PUT    /api/journals/:id/like        - 点赞/取消点赞日志
```

### 问答API

```
GET    /api/questions                - 获取所有问题
POST   /api/questions                - 创建问题
GET    /api/questions/:id            - 获取单个问题
PUT    /api/questions/:id            - 更新问题
DELETE /api/questions/:id            - 删除问题
PUT    /api/questions/:id/vote       - 投票问题
PUT    /api/questions/:id/follow     - 关注/取消关注问题
PUT    /api/questions/:id/close      - 关闭问题
PUT    /api/questions/:id/reopen     - 重新打开问题

GET    /api/answers                  - 获取所有回答
POST   /api/answers                  - 创建回答
GET    /api/answers/:id              - 获取单个回答
PUT    /api/answers/:id              - 更新回答
DELETE /api/answers/:id              - 删除回答
PUT    /api/answers/:id/vote         - 投票回答
PUT    /api/questions/:id/answers/:answerId/accept - 接受回答
```

### 文章API

```
GET    /api/articles                 - 获取所有文章
POST   /api/articles                 - 创建文章
GET    /api/articles/:id             - 获取单篇文章
PUT    /api/articles/:id             - 更新文章
DELETE /api/articles/:id             - 删除文章
PUT    /api/articles/:id/like        - 点赞/取消点赞文章
PUT    /api/articles/:id/save        - 收藏/取消收藏文章
POST   /api/articles/:id/review      - 提交文章评审
```

### 评论API

```
GET    /api/comments                 - 获取所有评论
POST   /api/comments                 - 创建评论
GET    /api/comments/:id             - 获取单个评论
PUT    /api/comments/:id             - 更新评论
DELETE /api/comments/:id             - 删除评论
PUT    /api/comments/:id/vote        - 投票评论
```

### 社区API

```
GET    /api/communities              - 获取所有社区
POST   /api/communities              - 创建社区
GET    /api/communities/:id          - 获取单个社区
PUT    /api/communities/:id          - 更新社区
DELETE /api/communities/:id          - 删除社区
PUT    /api/communities/:id/join     - 加入/退出社区
GET    /api/communities/:id/members  - 获取社区成员
PUT    /api/communities/:id/moderator - 添加/移除版主

GET    /api/communities/:id/posts    - 获取社区帖子
POST   /api/communities/:id/posts    - 创建社区帖子
GET    /api/communities/:id/posts/:postId - 获取单个社区帖子
PUT    /api/communities/:id/posts/:postId - 更新社区帖子
DELETE /api/communities/:id/posts/:postId - 删除社区帖子
PUT    /api/communities/:id/posts/:postId/pin - 置顶/取消置顶帖子
```

### 资源API

```
GET    /api/resources                - 获取所有资源
POST   /api/resources                - 创建资源
GET    /api/resources/:id            - 获取单个资源
PUT    /api/resources/:id            - 更新资源
DELETE /api/resources/:id            - 删除资源
POST   /api/resources/:id/rating     - 评分资源
PUT    /api/resources/:id/save       - 收藏/取消收藏资源
```

### 通知API

```
GET    /api/notifications            - 获取用户通知
GET    /api/notifications/:id        - 获取单个通知
PUT    /api/notifications/:id/read   - 标记通知为已读
PUT    /api/notifications/read-all   - 标记所有通知为已读
DELETE /api/notifications/:id        - 删除通知
```

### 举报API

```
POST   /api/reports                  - 创建举报
GET    /api/reports                  - 获取举报（管理员）
GET    /api/reports/:id              - 获取单个举报（管理员）
PUT    /api/reports/:id              - 更新举报状态（管理员）
```

### 管理员API

```
GET    /api/admin/dashboard          - 获取管理员仪表板数据
GET    /api/admin/users              - 获取所有用户（管理员）
PUT    /api/admin/users/:id/role     - 更新用户角色（管理员）
PUT    /api/admin/users/:id/status   - 更新用户状态（管理员）
GET    /api/admin/reports            - 获取所有举报（管理员）
PUT    /api/admin/reports/:id        - 处理举报（管理员）
GET    /api/admin/logs               - 获取系统日志（管理员）
GET    /api/admin/stats              - 获取系统统计数据（管理员）
```

### 搜索API

```
GET    /api/search                   - 全局搜索
GET    /api/search/journals          - 搜索日志
GET    /api/search/questions         - 搜索问题
GET    /api/search/articles          - 搜索文章
GET    /api/search/users             - 搜索用户
GET    /api/search/communities       - 搜索社区
GET    /api/search/resources         - 搜索资源
```

### 上传API

```
POST   /api/upload/image             - 上传图片
POST   /api/upload/file              - 上传文件
POST   /api/upload/avatar            - 上传头像
```

## 安全考虑

### 1. 认证与授权

- 使用JWT进行无状态认证
- 实现基于角色的访问控制（RBAC）
- 使用Passport.js处理多种认证策略
- 密码加密存储（bcrypt）

### 2. 数据验证

- 使用express-validator验证请求数据
- 实现MongoDB模式验证
- 防止NoSQL注入攻击

### 3. 安全HTTP头

- 使用Helmet设置安全HTTP头
- 实现CORS策略
- 设置内容安全策略（CSP）

### 4. 请求限制

- 实现API请求速率限制
- 对敏感操作（如登录）设置更严格的限制
- 防止暴力破解攻击

### 5. 错误处理

- 自定义错误处理中间件
- 避免泄露敏感错误信息
- 记录错误日志

### 6. 文件上传安全

- 验证文件类型和大小
- 生成随机文件名
- 限制允许的文件扩展名

### 7. 数据库安全

- 使用索引优化查询性能
- 实现数据访问控制
- 定期备份数据

## 性能优化

### 1. 数据库优化

- 创建适当的索引
- 使用投影减少返回的字段
- 实现分页减少结果集大小

### 2. 缓存策略

- 使用内存缓存热门内容
- 实现查询结果缓存
- 考虑使用Redis进行分布式缓存

### 3. 异步处理

- 使用异步处理长时间运行的任务
- 实现任务队列处理耗时操作
- 使用Promise和async/await优化异步代码

### 4. 代码优化

- 避免深层嵌套回调
- 使用流处理大文件
- 实现错误边界和超时处理

## 扩展性考虑

### 1. 水平扩展

- 设计无状态API
- 使用负载均衡器分发请求
- 实现会话共享

### 2. 微服务架构

- 将大型应用拆分为小型服务
- 使用消息队列进行服务间通信
- 实现API网关

### 3. 数据库扩展

- MongoDB分片
- 读写分离
- 数据库连接池

## 后端依赖列表

```json
{
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "express-rate-limit": "^6.8.0",
    "express-validator": "^7.0.1",
    "helmet": "^7.0.0",
    "jsonwebtoken": "^9.0.1",
    "mongoose": "^7.4.0",
    "morgan": "^1.10.0",
    "multer": "^1.4.5-lts.1",
    "nodemailer": "^6.9.4",
    "passport": "^0.6.0",
    "passport-apple": "^2.0.2",
    "passport-facebook": "^3.0.0",
    "passport-google-oauth20": "^2.0.0",
    "passport-jwt": "^4.0.1",
    "socket.io": "^4.7.1",
    "winston": "^3.10.0"
  },
  "devDependencies": {
    "jest": "^29.6.1",
    "nodemon": "^3.0.1",
    "supertest": "^6.3.3"
  }
}
```

## 总结

本文档详细描述了心理学交流平台的后端架构和实现方案。基于Node.js和Express框架，结合MongoDB数据库，我们设计了一个功能完善、可扩展的API服务，包括用户认证、个人日志、问答社区、文章和案例研究、社区群组、资源库等核心功能。

后端实现考虑了以下关键方面：
1. 模块化架构，便于维护和扩展
2. 完善的认证和授权机制，确保数据安全
3. 数据验证和错误处理，提高系统稳定性
4. 性能优化，支持大量用户访问
5. 实时通信，提供即时通知和互动体验
6. 国际化支持，满足多语言需求
7. 扩展性设计，为未来增长做准备

通过这些设计和实现，我们可以为心理学爱好者、学生和专业人士提供一个安全、高效、功能丰富的交流和学习平台。
