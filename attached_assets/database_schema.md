# 心理学交流平台数据库设计

## 数据库选择：MongoDB

MongoDB是一个基于文档的NoSQL数据库，非常适合该项目的需求，原因如下：

1. **灵活的数据模型**：允许存储结构复杂且可能随时间变化的数据
2. **快速开发**：无需预定义严格的表结构，适合敏捷开发
3. **良好的扩展性**：支持水平扩展，适合未来用户增长
4. **JSON格式**：与JavaScript/Node.js生态系统自然集成
5. **丰富的查询能力**：支持复杂查询、索引和聚合操作

## 数据模型设计

以下是主要集合（Collections）的设计，相当于关系型数据库中的表：

### 1. 用户集合（Users）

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

### 2. 个人日志集合（Journals）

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

### 3. 问答集合（Questions）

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

### 4. 回答集合（Answers）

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

### 5. 文章集合（Articles）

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

### 6. 评论集合（Comments）

```javascript
{
  _id: ObjectId,                // 自动生成的唯一ID
  author: ObjectId,             // 用户ID（引用Users集合）
  content: String,              // 评论内容
  targetType: String,           // "journal", "question", "answer", "article", "comment"
  targetId: ObjectId,           // 目标ID
  parentComment: ObjectId,      // 父评论ID（用于嵌套回复）
  stats: {
    upvotes: Number,            // 赞成票
    downvotes: Number,          // 反对票
    replies: Number             // 回复数
  },
  isEdited: Boolean,            // 是否已编辑
  createdAt: Date,              // 创建日期
  updatedAt: Date               // 更新日期
}
```

### 7. 社区群组集合（Communities）

```javascript
{
  _id: ObjectId,                // 自动生成的唯一ID
  name: String,                 // 群组名称
  description: String,          // 群组描述
  avatar: String,               // 群组头像URL
  coverImage: String,           // 封面图片URL
  category: String,             // 分类（如"临床心理学", "神经心理学"）
  tags: [String],               // 标签
  creator: ObjectId,            // 创建者ID（引用Users集合）
  moderators: [ObjectId],       // 版主ID（引用Users集合）
  members: [                    // 成员
    {
      user: ObjectId,           // 用户ID
      role: String,             // "member", "moderator", "admin"
      joinedAt: Date            // 加入日期
    }
  ],
  rules: [String],              // 群组规则
  stats: {
    membersCount: Number,       // 成员数
    postsCount: Number,         // 帖子数
    eventsCount: Number         // 活动数
  },
  visibility: String,           // "public", "private", "invite_only"
  status: String,               // "active", "archived"
  createdAt: Date,              // 创建日期
  updatedAt: Date               // 更新日期
}
```

### 8. 社区帖子集合（CommunityPosts）

```javascript
{
  _id: ObjectId,                // 自动生成的唯一ID
  community: ObjectId,          // 社区ID（引用Communities集合）
  author: ObjectId,             // 用户ID（引用Users集合）
  type: String,                 // "discussion", "announcement", "event", "poll"
  title: String,                // 标题
  content: String,              // 内容（富文本）
  attachments: [                // 附件
    {
      name: String,             // 文件名
      url: String,              // 文件URL
      type: String,             // 文件类型
      size: Number              // 文件大小
    }
  ],
  eventDetails: {               // 仅用于事件类型
    startDate: Date,            // 开始日期
    endDate: Date,              // 结束日期
    location: String,           // 地点
    isOnline: Boolean,          // 是否在线
    registrationLink: String    // 注册链接
  },
  pollDetails: {                // 仅用于投票类型
    options: [                  // 选项
      {
        text: String,           // 选项文本
        votes: Number           // 票数
      }
    ],
    endDate: Date,              // 结束日期
    allowMultipleVotes: Boolean // 是否允许多选
  },
  stats: {
    views: Number,              // 浏览次数
    likes: Number,              // 点赞数
    comments: Number,           // 评论数
    shares: Number              // 分享数
  },
  isPinned: Boolean,            // 是否置顶
  createdAt: Date,              // 创建日期
  updatedAt: Date               // 更新日期
}
```

### 9. 资源集合（Resources）

```javascript
{
  _id: ObjectId,                // 自动生成的唯一ID
  title: String,                // 资源标题
  description: String,          // 资源描述
  type: String,                 // "book", "article", "video", "podcast", "website", "tool"
  url: String,                  // 资源URL
  coverImage: String,           // 封面图片URL
  author: String,               // 资源作者
  contributor: ObjectId,        // 贡献者ID（引用Users集合）
  tags: [String],               // 标签
  category: String,             // 分类
  difficulty: String,           // "beginner", "intermediate", "advanced"
  language: String,             // 资源语言
  stats: {
    views: Number,              // 浏览次数
    likes: Number,              // 点赞数
    saves: Number,              // 收藏数
    shares: Number              // 分享数
  },
  ratings: [                    // 评分
    {
      user: ObjectId,           // 用户ID
      score: Number,            // 分数（1-5）
      review: String,           // 评价
      createdAt: Date           // 评价日期
    }
  ],
  averageRating: Number,        // 平均评分
  createdAt: Date,              // 创建日期
  updatedAt: Date               // 更新日期
}
```

### 10. 通知集合（Notifications）

```javascript
{
  _id: ObjectId,                // 自动生成的唯一ID
  recipient: ObjectId,          // 接收者ID（引用Users集合）
  sender: ObjectId,             // 发送者ID（引用Users集合）
  type: String,                 // "like", "comment", "follow", "mention", "answer", "system"
  content: String,              // 通知内容
  targetType: String,           // "journal", "question", "answer", "article", "comment", "profile"
  targetId: ObjectId,           // 目标ID
  isRead: Boolean,              // 是否已读
  createdAt: Date               // 创建日期
}
```

### 11. 举报集合（Reports）

```javascript
{
  _id: ObjectId,                // 自动生成的唯一ID
  reporter: ObjectId,           // 举报者ID（引用Users集合）
  targetType: String,           // "user", "journal", "question", "answer", "article", "comment", "community"
  targetId: ObjectId,           // 目标ID
  reason: String,               // 举报原因
  description: String,          // 详细描述
  status: String,               // "pending", "reviewed", "resolved", "dismissed"
  reviewedBy: ObjectId,         // 审核者ID（引用Users集合）
  resolution: String,           // 处理结果
  createdAt: Date,              // 创建日期
  updatedAt: Date               // 更新日期
}
```

### 12. 活动日志集合（ActivityLogs）

```javascript
{
  _id: ObjectId,                // 自动生成的唯一ID
  user: ObjectId,               // 用户ID（引用Users集合）
  action: String,               // 操作类型
  targetType: String,           // 目标类型
  targetId: ObjectId,           // 目标ID
  metadata: Object,             // 额外元数据
  ipAddress: String,            // IP地址
  userAgent: String,            // 用户代理
  createdAt: Date               // 创建日期
}
```

## 索引设计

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

// 回答集合
db.answers.createIndex({ "question": 1 });
db.answers.createIndex({ "author": 1 });
db.answers.createIndex({ "isExpertAnswer": 1 });
db.answers.createIndex({ "isAccepted": 1 });

// 文章集合
db.articles.createIndex({ "author": 1 });
db.articles.createIndex({ "tags": 1 });
db.articles.createIndex({ "category": 1 });
db.articles.createIndex({ "type": 1 });
db.articles.createIndex({ "createdAt": -1 });
db.articles.createIndex({ "publishedAt": -1 });

// 评论集合
db.comments.createIndex({ "targetType": 1, "targetId": 1 });
db.comments.createIndex({ "author": 1 });
db.comments.createIndex({ "parentComment": 1 });

// 社区群组集合
db.communities.createIndex({ "name": 1 }, { unique: true });
db.communities.createIndex({ "category": 1 });
db.communities.createIndex({ "tags": 1 });
db.communities.createIndex({ "members.user": 1 });

// 社区帖子集合
db.communityPosts.createIndex({ "community": 1 });
db.communityPosts.createIndex({ "author": 1 });
db.communityPosts.createIndex({ "type": 1 });
db.communityPosts.createIndex({ "createdAt": -1 });

// 资源集合
db.resources.createIndex({ "tags": 1 });
db.resources.createIndex({ "category": 1 });
db.resources.createIndex({ "type": 1 });
db.resources.createIndex({ "difficulty": 1 });
db.resources.createIndex({ "averageRating": -1 });

// 通知集合
db.notifications.createIndex({ "recipient": 1 });
db.notifications.createIndex({ "isRead": 1 });
db.notifications.createIndex({ "createdAt": -1 });

// 举报集合
db.reports.createIndex({ "targetType": 1, "targetId": 1 });
db.reports.createIndex({ "status": 1 });
db.reports.createIndex({ "createdAt": -1 });

// 活动日志集合
db.activityLogs.createIndex({ "user": 1 });
db.activityLogs.createIndex({ "action": 1 });
db.activityLogs.createIndex({ "createdAt": -1 });
```

## 数据关系

MongoDB是一个非关系型数据库，但我们仍然需要维护集合之间的关系。主要通过以下方式实现：

1. **引用（References）**：使用ObjectId引用其他集合中的文档
2. **嵌入（Embedding）**：将相关数据直接嵌入到文档中

### 主要关系

1. **用户与内容**：用户创建各种内容（日志、问题、回答、文章等）
2. **问题与回答**：问题有多个回答
3. **内容与评论**：各种内容可以有多个评论
4. **社区与成员**：社区有多个成员
5. **社区与帖子**：社区有多个帖子

## 数据验证和约束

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

## 数据迁移和版本控制

使用工具如`mongoose-migrate`或自定义脚本管理数据库模式的变更：

```javascript
// 示例迁移脚本
const migration = {
  version: 1,
  up: async function(db) {
    // 添加新字段
    await db.collection('users').updateMany({}, { $set: { newField: defaultValue } });
    // 创建新索引
    await db.collection('users').createIndex({ "newField": 1 });
  },
  down: async function(db) {
    // 回滚更改
    await db.collection('users').updateMany({}, { $unset: { newField: "" } });
    // 删除索引
    await db.collection('users').dropIndex({ "newField": 1 });
  }
};
```

## 数据库连接配置

在`server/config/db.js`中配置数据库连接：

```javascript
const mongoose = require('mongoose');
const config = require('./config');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      useCreateIndex: true,
      useFindAndModify: false
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // 初始化索引
    await initializeIndexes();
    
    return conn;
  } catch (err) {
    console.error(`Error connecting to MongoDB: ${err.message}`);
    process.exit(1);
  }
};

const initializeIndexes = async () => {
  // 创建所需索引
  // ...索引创建代码
};

module.exports = connectDB;
```

## 数据库性能优化

1. **适当的索引**：已在上面的索引设计中列出
2. **查询优化**：
   - 使用投影（Projection）减少返回的字段
   - 使用分页限制结果数量
   - 避免深层嵌套查询
3. **数据分片**：随着数据增长，考虑使用MongoDB的分片功能
4. **缓存层**：使用Redis缓存频繁访问的数据

## 数据安全考虑

1. **敏感数据加密**：
   - 密码使用bcrypt加密存储
   - 考虑对其他敏感字段进行加密
2. **访问控制**：
   - 使用MongoDB的角色基础访问控制
   - 应用层实现细粒度的权限控制
3. **备份策略**：
   - 定期备份数据
   - 测试恢复过程

## 扩展性规划

随着用户增长到10,000及以上，可能需要考虑：

1. **读写分离**：
   - 主节点处理写操作
   - 副本集处理读操作
2. **分片**：
   - 基于用户ID或地理位置分片数据
3. **索引优化**：
   - 定期分析查询模式并优化索引
4. **归档策略**：
   - 将旧数据归档到单独的集合或数据库
