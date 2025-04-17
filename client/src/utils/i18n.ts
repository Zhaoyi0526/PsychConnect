import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';

// Initialize i18n with basic configuration
i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: false,
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
    resources: {
      en: {
        translation: {
          locale: 'en-US',
          header: {
            title: 'Psychology Exchange Platform',
            shortTitle: 'PsychExchange',
            userMenu: {
              profile: 'Profile',
              settings: 'Settings',
              logout: 'Logout'
            }
          },
          nav: {
            home: 'Home',
            journals: 'Journals',
            qa: 'Q&A',
            articles: 'Articles',
            communities: 'Communities',
            resources: 'Resources'
          },
          auth: {
            login: 'Login',
            register: 'Register',
            username: 'Username',
            usernamePlaceholder: 'Enter your username',
            password: 'Password',
            passwordPlaceholder: 'Enter your password',
            email: 'Email',
            emailPlaceholder: 'Enter your email',
            fullName: 'Full Name',
            fullNamePlaceholder: 'Enter your full name',
            confirmPassword: 'Confirm Password',
            confirmPasswordPlaceholder: 'Confirm your password',
            loggingIn: 'Logging in...',
            registering: 'Registering...',
            welcomeBack: 'Welcome Back',
            accountAccess: 'Enter your credentials to access your account',
            welcomeToPlatform: 'Welcome to Psychology Exchange',
            platformDescription: 'Join our community of psychology enthusiasts, researchers and practitioners',
            feature1Title: 'Journal Your Journey',
            feature1Description: 'Document your academic and professional growth',
            feature2Title: 'Community Discussions',
            feature2Description: 'Connect with like-minded individuals',
            feature3Title: 'Resource Sharing',
            feature3Description: 'Access and contribute to a vast knowledge base',
            feature4Title: 'Expert Networking',
            feature4Description: 'Engage with professionals in your field',
            loginSuccessful: 'Login Successful',
            redirectingMessage: 'You are being redirected...',
            goToHomepage: 'Go to Homepage'
          },
          footer: {
            title: 'Psychology Exchange Platform',
            description: 'Connecting psychology students, researchers, and practitioners worldwide to share knowledge and promote professional growth.',
            contentTitle: 'CONTENT',
            communityTitle: 'COMMUNITY',
            aboutTitle: 'ABOUT US',
            content: {
              journals: 'Journals',
              questions: 'Q&A Community',
              articles: 'Articles & Case Studies',
              communities: 'Community Discussions',
              resources: 'Resource Library'
            },
            community: {
              members: 'Member Directory',
              guidelines: 'Community Guidelines',
              certification: 'Expert Certification',
              events: 'Events & Workshops',
              support: 'Help & Support'
            },
            about: {
              mission: 'Mission & Vision',
              team: 'Our Team',
              contact: 'Contact Us',
              privacy: 'Privacy Policy',
              terms: 'Terms of Service'
            },
            copyright: 'Psychology Exchange Platform. All rights reserved.',
            language: 'Language'
          },
          sidebar: {
            personal: 'PERSONAL',
            profile: 'My Profile',
            saved: 'Saved Items',
            loggedInAs: 'Logged in as'
          },
          hero: {
            title: 'Welcome to Psychology Exchange Platform',
            subtitle: 'Record academic growth, share professional insights, and connect with a community of psychology enthusiasts',
            joinButton: 'Join Us',
            learnMoreButton: 'Learn More'
          },
          features: {
            title: 'Explore Platform Features',
            journal: {
              title: 'Personal Academic Journal',
              description: 'Record and share your learning process, research insights, and professional reflections.',
              link: 'Start Writing'
            },
            qa: {
              title: 'Professional Q&A Community',
              description: 'Ask questions and receive insights from students, professors, and professionals.',
              link: 'Browse Questions'
            },
            community: {
              title: 'Topic Communities',
              description: 'Join communities focused on specific areas of psychology to connect with like-minded members.',
              link: 'Explore Communities'
            },
            articles: {
              title: 'Articles & Case Studies',
              description: 'Read and publish in-depth articles, case analyses, and research summaries.',
              link: 'Read Articles'
            },
            resources: {
              title: 'Resource Library',
              description: 'Access and share books, articles, videos, and tools for psychology learning.',
              link: 'Browse Resources'
            },
            certification: {
              title: 'Professional Certification',
              description: 'Verify your professional qualifications to enhance your credibility in the community.',
              link: 'Apply for Certification'
            }
          },
          latestArticles: {
            title: 'Latest Articles',
            viewAll: 'View All',
            noArticles: 'No articles found. Check back soon!'
          },
          hotQuestions: {
            title: 'Hot Questions',
            viewAll: 'All',
            answers: 'answers',
            askButton: 'Ask a Question',
            noQuestions: 'No questions found. Be the first to ask!'
          },
          activeCommunities: {
            title: 'Active Communities',
            viewAll: 'All',
            members: 'members',
            noCommunities: 'No communities found. Check back soon!'
          },
          recommendedResources: {
            title: 'Recommended Resources',
            viewAll: 'All',
            by: 'By:',
            noResources: 'No resources found. Check back soon!'
          },
          joinCTA: {
            title: 'Join Our Psychology Exchange Community',
            description: 'Connect with psychology learners, researchers, and practitioners worldwide to share knowledge and enhance professional growth',
            registerButton: 'Register Now',
            learnMoreButton: 'Learn About Membership'
          },
          resourceTypes: {
            book: 'Book',
            article: 'Article',
            video: 'Video',
            podcast: 'Podcast',
            website: 'Website',
            tool: 'Tool'
          },
          resourceDifficulty: {
            beginner: 'Beginner',
            intermediate: 'Intermediate',
            advanced: 'Advanced'
          },
          article: {
            noCoverImage: 'No Cover Image',
            uncategorized: 'Uncategorized',
            anonymousAuthor: 'Anonymous'
          },
          login: {
            title: 'Login to Your Account',
            description: 'Enter your credentials to access your account',
            usernameLabel: 'Username',
            usernamePlaceholder: 'Enter your username',
            passwordLabel: 'Password',
            passwordPlaceholder: 'Enter your password',
            submitButton: 'Login',
            submitting: 'Logging in...',
            forgotPassword: 'Forgot password?',
            noAccount: "Don't have an account?",
            registerLink: 'Register'
          },
          register: {
            title: 'Create an Account',
            description: 'Join our community of psychology enthusiasts',
            usernameLabel: 'Username',
            usernamePlaceholder: 'Choose a username',
            emailLabel: 'Email',
            emailPlaceholder: 'Enter your email',
            passwordLabel: 'Password',
            passwordPlaceholder: 'Create a password',
            confirmPasswordLabel: 'Confirm Password',
            confirmPasswordPlaceholder: 'Confirm your password',
            submitButton: 'Register',
            submitting: 'Creating account...',
            haveAccount: 'Already have an account?',
            loginLink: 'Login'
          },
          journal: {
            title: 'Personal Journals',
            createButton: 'Create Journal',
            myJournals: 'My Journals',
            allJournals: 'All Journals',
            viewButton: 'View',
            editButton: 'Edit',
            deleteButton: 'Delete',
            confirmDelete: 'Are you sure you want to delete this journal?',
            visibility: {
              public: 'Public',
              private: 'Private',
              followers: 'Followers Only'
            },
            newJournal: {
              title: 'Create New Journal',
              titleLabel: 'Title',
              titlePlaceholder: 'Enter a title for your journal',
              contentLabel: 'Content',
              contentPlaceholder: 'Share your thoughts, insights, and reflections...',
              tagsLabel: 'Tags',
              tagsPlaceholder: 'Add tags separated by commas',
              visibilityLabel: 'Visibility',
              submitButton: 'Publish Journal',
              draftButton: 'Save as Draft',
              submitting: 'Publishing...'
            },
            detail: {
              commentsTitle: 'Comments',
              noComments: 'No comments yet. Be the first to comment!',
              commentInputPlaceholder: 'Write a comment...',
              commentButton: 'Comment',
              relatedJournals: 'Related Journals'
            },
            noJournals: 'No journals found.'
          },
          qa: {
            title: 'Questions & Answers',
            askButton: 'Ask a Question',
            newestTab: 'Newest',
            popularTab: 'Popular',
            unansweredTab: 'Unanswered',
            search: 'Search questions...',
            statusLabels: {
              open: 'Open',
              closed: 'Closed',
              solved: 'Solved'
            },
            ask: {
              title: 'Ask a Question',
              titleLabel: 'Question Title',
              titlePlaceholder: 'What would you like to know?',
              contentLabel: 'Details',
              contentPlaceholder: 'Provide additional context about your question...',
              tagsLabel: 'Tags',
              tagsPlaceholder: 'Add tags separated by commas',
              categoryLabel: 'Category',
              anonymousLabel: 'Post anonymously',
              submitButton: 'Post Question',
              submitting: 'Posting...'
            },
            detail: {
              answerLabel: 'Your Answer',
              answerPlaceholder: 'Share your knowledge or experiences...',
              submitAnswerButton: 'Submit Answer',
              submitting: 'Submitting...',
              noAnswers: 'No answers yet. Be the first to answer!',
              answerCount: 'answers',
              acceptedAnswer: 'Accepted Answer',
              expertAnswer: 'Expert Answer',
              upvote: 'Upvote',
              downvote: 'Downvote',
              relatedQuestions: 'Related Questions'
            },
            noQuestions: 'No questions found.'
          },
          articles: {
            title: 'Articles & Case Studies',
            createButton: 'Write Article',
            allTab: 'All Articles',
            caseStudiesTab: 'Case Studies',
            researchTab: 'Research',
            filter: 'Filter by category',
            create: {
              title: 'Create New Article',
              titleLabel: 'Title',
              titlePlaceholder: 'Enter a title for your article',
              summaryLabel: 'Summary',
              summaryPlaceholder: 'Provide a brief summary of your article',
              contentLabel: 'Content',
              contentPlaceholder: 'Write your article content here...',
              coverImageLabel: 'Cover Image URL',
              coverImagePlaceholder: 'Enter URL for cover image (optional)',
              tagsLabel: 'Tags',
              tagsPlaceholder: 'Add tags separated by commas',
              categoryLabel: 'Category',
              typeLabel: 'Type',
              visibilityLabel: 'Visibility',
              submitButton: 'Publish Article',
              draftButton: 'Save as Draft',
              submitting: 'Publishing...'
            },
            detail: {
              author: 'By',
              publishedOn: 'Published on',
              category: 'Category',
              commentsTitle: 'Comments',
              noComments: 'No comments yet. Be the first to comment!',
              commentInputPlaceholder: 'Write a comment...',
              commentButton: 'Comment',
              relatedArticles: 'Related Articles'
            },
            noArticles: 'No articles found.'
          },
          communities: {
            title: 'Communities',
            createButton: 'Create Community',
            allCommunities: 'All Communities',
            myCommunities: 'My Communities',
            popular: 'Popular',
            newest: 'Newest',
            filter: 'Filter by category',
            members: 'members',
            detail: {
              joinButton: 'Join Community',
              leaveButton: 'Leave Community',
              memberCount: 'members',
              description: 'Description',
              discussionsTab: 'Discussions',
              membersTab: 'Members',
              rulesTab: 'Rules',
              createPostButton: 'Create Post',
              noDiscussions: 'No discussions yet. Start the conversation!'
            },
            noCommunities: 'No communities found.'
          },
          resources: {
            title: 'Resource Library',
            addButton: 'Add Resource',
            allTab: 'All Resources',
            booksTab: 'Books',
            articlesTab: 'Articles',
            videosTab: 'Videos',
            toolsTab: 'Tools',
            filter: 'Filter by category',
            detail: {
              author: 'Author',
              contributor: 'Contributed by',
              type: 'Type',
              difficulty: 'Difficulty',
              category: 'Category',
              language: 'Language',
              visitButton: 'Visit Resource',
              relatedResources: 'Related Resources'
            },
            noResources: 'No resources found.'
          },
          profile: {
            title: 'Profile',
            joined: 'Joined',
            editButton: 'Edit Profile',
            journalsTab: 'Journals',
            questionsTab: 'Questions',
            answersTab: 'Answers',
            articlesTab: 'Articles',
            contributionsTab: 'Contributions',
            reputationPoints: 'Reputation Points',
            followers: 'Followers',
            following: 'Following',
            follow: 'Follow',
            unfollow: 'Unfollow',
            bio: 'Bio',
            noBio: 'No bio provided.',
            expertIn: 'Expert in',
            noExpertise: 'No expertise listed.',
            noContent: 'No content to display.'
          }
        }
      },
      zh: {
        translation: {
          locale: 'zh-CN',
          header: {
            title: '心理学交流平台',
            shortTitle: '心理学',
            userMenu: {
              profile: '个人资料',
              settings: '设置',
              logout: '退出登录'
            }
          },
          nav: {
            home: '首页',
            journals: '个人日志',
            qa: '问答',
            articles: '文章',
            communities: '社区',
            resources: '资源'
          },
          auth: {
            login: '登录',
            register: '注册',
            username: '用户名',
            usernamePlaceholder: '请输入您的用户名',
            password: '密码',
            passwordPlaceholder: '请输入您的密码',
            email: '电子邮箱',
            emailPlaceholder: '请输入您的电子邮箱',
            fullName: '全名',
            fullNamePlaceholder: '请输入您的全名',
            confirmPassword: '确认密码',
            confirmPasswordPlaceholder: '请确认您的密码',
            loggingIn: '正在登录...',
            registering: '正在注册...',
            welcomeBack: '欢迎回来',
            accountAccess: '请输入您的凭据以访问您的账户',
            welcomeToPlatform: '欢迎来到心理学交流平台',
            platformDescription: '加入我们的心理学爱好者、研究人员和从业者社区',
            feature1Title: '记录你的心路历程',
            feature1Description: '记录您的学术和专业成长',
            feature2Title: '社区讨论',
            feature2Description: '与志同道合的人交流',
            feature3Title: '资源共享',
            feature3Description: '访问和贡献丰富的知识库',
            feature4Title: '专家交流',
            feature4Description: '与您所在领域的专业人士互动',
            loginSuccessful: '登录成功',
            redirectingMessage: '正在跳转...',
            goToHomepage: '前往首页'
          },
          footer: {
            title: '心理学交流平台',
            description: '连接全球心理学学习者、研究人员和从业者，分享知识，促进专业成长。',
            contentTitle: '内容',
            communityTitle: '社区',
            aboutTitle: '关于我们',
            content: {
              journals: '个人日志',
              questions: '问答社区',
              articles: '文章与案例',
              communities: '社区讨论',
              resources: '资源库'
            },
            community: {
              members: '成员名录',
              guidelines: '社区指南',
              certification: '专家认证',
              events: '活动与研讨会',
              support: '帮助与支持'
            },
            about: {
              mission: '使命与愿景',
              team: '团队介绍',
              contact: '联系我们',
              privacy: '隐私政策',
              terms: '服务条款'
            },
            copyright: '心理学交流平台. 保留所有权利.',
            language: '切换语言'
          },
          sidebar: {
            personal: '个人中心',
            profile: '我的资料',
            saved: '收藏项目',
            loggedInAs: '登录身份'
          },
          hero: {
            title: '欢迎加入心理学交流平台',
            subtitle: '记录学术成长，分享专业见解，与心理学同行建立联系',
            joinButton: '加入我们',
            learnMoreButton: '了解更多'
          },
          features: {
            title: '探索平台功能',
            journal: {
              title: '个人学术日志',
              description: '记录和分享您的学习过程、研究见解和专业反思。',
              link: '开始写作'
            },
            qa: {
              title: '专业问答社区',
              description: '提出问题，获得来自学生、教授和专业人士的见解和回答。',
              link: '浏览问题'
            },
            community: {
              title: '主题社区',
              description: '加入专注于特定心理学领域的社区，与志同道合的人交流。',
              link: '探索社区'
            },
            articles: {
              title: '专业文章与案例研究',
              description: '阅读和发表心理学领域的深度文章、案例分析和研究总结。',
              link: '阅读文章'
            },
            resources: {
              title: '资源库',
              description: '访问和分享书籍、文章、视频和工具等心理学学习资源。',
              link: '浏览资源'
            },
            certification: {
              title: '专业认证',
              description: '验证您的专业资格，提升您在社区中的影响力和可信度。',
              link: '申请认证'
            }
          },
          latestArticles: {
            title: '最新文章',
            viewAll: '查看全部',
            noArticles: '暂无文章，请稍后查看！'
          },
          hotQuestions: {
            title: '热门问题',
            viewAll: '全部',
            answers: '个回答',
            askButton: '提出问题',
            noQuestions: '暂无问题，成为第一个提问者！'
          },
          activeCommunities: {
            title: '活跃社区',
            viewAll: '全部',
            members: '成员',
            noCommunities: '暂无社区，请稍后查看！'
          },
          recommendedResources: {
            title: '推荐资源',
            viewAll: '全部',
            by: '作者：',
            noResources: '暂无资源，请稍后查看！'
          },
          joinCTA: {
            title: '加入我们的心理学交流社区',
            description: '连接全球心理学学习者、研究人员和从业者，分享知识，促进专业成长',
            registerButton: '立即注册',
            learnMoreButton: '了解会员福利'
          },
          resourceTypes: {
            book: '书籍',
            article: '文章',
            video: '视频',
            podcast: '播客',
            website: '网站',
            tool: '工具'
          },
          resourceDifficulty: {
            beginner: '入门',
            intermediate: '中级',
            advanced: '高级'
          },
          article: {
            noCoverImage: '无封面图片',
            uncategorized: '未分类',
            anonymousAuthor: '匿名作者'
          },
          login: {
            title: '登录您的账户',
            description: '输入您的凭据以访问您的账户',
            usernameLabel: '用户名',
            usernamePlaceholder: '输入您的用户名',
            passwordLabel: '密码',
            passwordPlaceholder: '输入您的密码',
            submitButton: '登录',
            submitting: '正在登录...',
            forgotPassword: '忘记密码？',
            noAccount: '没有账户？',
            registerLink: '注册'
          },
          register: {
            title: '创建账户',
            description: '加入我们的心理学爱好者社区',
            usernameLabel: '用户名',
            usernamePlaceholder: '选择一个用户名',
            emailLabel: '电子邮箱',
            emailPlaceholder: '输入您的电子邮箱',
            passwordLabel: '密码',
            passwordPlaceholder: '创建一个密码',
            confirmPasswordLabel: '确认密码',
            confirmPasswordPlaceholder: '确认您的密码',
            submitButton: '注册',
            submitting: '正在创建账户...',
            haveAccount: '已有账户？',
            loginLink: '登录'
          },
          journal: {
            title: '个人日志',
            createButton: '创建日志',
            myJournals: '我的日志',
            allJournals: '所有日志',
            viewButton: '查看',
            editButton: '编辑',
            deleteButton: '删除',
            confirmDelete: '确定要删除这篇日志吗？',
            visibility: {
              public: '公开',
              private: '私密',
              followers: '仅关注者可见'
            },
            newJournal: {
              title: '创建新日志',
              titleLabel: '标题',
              titlePlaceholder: '为您的日志输入一个标题',
              contentLabel: '内容',
              contentPlaceholder: '分享您的想法、见解和反思...',
              tagsLabel: '标签',
              tagsPlaceholder: '添加标签，用逗号分隔',
              visibilityLabel: '可见性',
              submitButton: '发布日志',
              draftButton: '保存为草稿',
              submitting: '正在发布...'
            },
            detail: {
              commentsTitle: '评论',
              noComments: '暂无评论，成为第一个评论者！',
              commentInputPlaceholder: '写评论...',
              commentButton: '评论',
              relatedJournals: '相关日志'
            },
            noJournals: '暂无日志。'
          },
          qa: {
            title: '问答社区',
            askButton: '提问',
            newestTab: '最新',
            popularTab: '热门',
            unansweredTab: '未回答',
            search: '搜索问题...',
            statusLabels: {
              open: '开放',
              closed: '已关闭',
              solved: '已解决'
            },
            ask: {
              title: '提出问题',
              titleLabel: '问题标题',
              titlePlaceholder: '您想了解什么？',
              contentLabel: '详情',
              contentPlaceholder: '提供有关您问题的更多背景信息...',
              tagsLabel: '标签',
              tagsPlaceholder: '添加标签，用逗号分隔',
              categoryLabel: '分类',
              anonymousLabel: '匿名发布',
              submitButton: '发布问题',
              submitting: '正在发布...'
            },
            detail: {
              answerLabel: '您的回答',
              answerPlaceholder: '分享您的知识或经验...',
              submitAnswerButton: '提交回答',
              submitting: '正在提交...',
              noAnswers: '暂无回答，成为第一个回答者！',
              answerCount: '个回答',
              acceptedAnswer: '已采纳回答',
              expertAnswer: '专家回答',
              upvote: '赞同',
              downvote: '反对',
              relatedQuestions: '相关问题'
            },
            noQuestions: '暂无问题。'
          },
          articles: {
            title: '文章与案例研究',
            createButton: '写文章',
            allTab: '所有文章',
            caseStudiesTab: '案例研究',
            researchTab: '研究',
            filter: '按分类筛选',
            create: {
              title: '创建新文章',
              titleLabel: '标题',
              titlePlaceholder: '为您的文章输入一个标题',
              summaryLabel: '摘要',
              summaryPlaceholder: '提供文章的简短摘要',
              contentLabel: '内容',
              contentPlaceholder: '在此处撰写文章内容...',
              coverImageLabel: '封面图片URL',
              coverImagePlaceholder: '输入封面图片的URL（可选）',
              tagsLabel: '标签',
              tagsPlaceholder: '添加标签，用逗号分隔',
              categoryLabel: '分类',
              typeLabel: '类型',
              visibilityLabel: '可见性',
              submitButton: '发布文章',
              draftButton: '保存为草稿',
              submitting: '正在发布...'
            },
            detail: {
              author: '作者',
              publishedOn: '发布于',
              category: '分类',
              commentsTitle: '评论',
              noComments: '暂无评论，成为第一个评论者！',
              commentInputPlaceholder: '写评论...',
              commentButton: '评论',
              relatedArticles: '相关文章'
            },
            noArticles: '暂无文章。'
          },
          communities: {
            title: '社区',
            createButton: '创建社区',
            allCommunities: '所有社区',
            myCommunities: '我的社区',
            popular: '热门',
            newest: '最新',
            filter: '按分类筛选',
            members: '成员',
            detail: {
              joinButton: '加入社区',
              leaveButton: '退出社区',
              memberCount: '成员',
              description: '描述',
              discussionsTab: '讨论',
              membersTab: '成员',
              rulesTab: '规则',
              createPostButton: '创建帖子',
              noDiscussions: '暂无讨论，开始对话吧！'
            },
            noCommunities: '暂无社区。'
          },
          resources: {
            title: '资源库',
            addButton: '添加资源',
            allTab: '所有资源',
            booksTab: '书籍',
            articlesTab: '文章',
            videosTab: '视频',
            toolsTab: '工具',
            filter: '按分类筛选',
            detail: {
              author: '作者',
              contributor: '贡献者',
              type: '类型',
              difficulty: '难度',
              category: '分类',
              language: '语言',
              visitButton: '访问资源',
              relatedResources: '相关资源'
            },
            noResources: '暂无资源。'
          },
          profile: {
            title: '个人资料',
            joined: '加入于',
            editButton: '编辑资料',
            journalsTab: '日志',
            questionsTab: '问题',
            answersTab: '回答',
            articlesTab: '文章',
            contributionsTab: '贡献',
            reputationPoints: '声誉积分',
            followers: '粉丝',
            following: '关注',
            follow: '关注',
            unfollow: '取消关注',
            bio: '个人简介',
            noBio: '暂无个人简介。',
            expertIn: '专业领域',
            noExpertise: '暂无专业领域。',
            noContent: '暂无内容展示。'
          }
        }
      },
      fr: {
        translation: {
          // Basic French translations - would be expanded in a real application
          locale: 'fr-FR',
          header: {
            title: 'Plateforme d\'Échange en Psychologie',
            shortTitle: 'PsychÉchange'
          },
          nav: {
            home: 'Accueil',
            journals: 'Journaux',
            qa: 'Q&R',
            articles: 'Articles',
            communities: 'Communautés',
            resources: 'Ressources'
          },
          auth: {
            login: 'Connexion',
            register: 'Inscription',
            username: 'Nom d\'utilisateur',
            usernamePlaceholder: 'Entrez votre nom d\'utilisateur',
            password: 'Mot de passe',
            passwordPlaceholder: 'Entrez votre mot de passe',
            email: 'Email',
            emailPlaceholder: 'Entrez votre adresse email',
            fullName: 'Nom complet',
            fullNamePlaceholder: 'Entrez votre nom complet',
            confirmPassword: 'Confirmer le mot de passe',
            confirmPasswordPlaceholder: 'Confirmez votre mot de passe',
            loggingIn: 'Connexion en cours...',
            registering: 'Inscription en cours...',
            welcomeBack: 'Bienvenue',
            accountAccess: 'Entrez vos identifiants pour accéder à votre compte',
            welcomeToPlatform: 'Bienvenue sur la Plateforme d\'Échange en Psychologie',
            platformDescription: 'Rejoignez notre communauté d\'étudiants, chercheurs et professionnels en psychologie',
            feature1Title: 'Journal de bord',
            feature1Description: 'Documentez votre parcours académique et professionnel',
            feature2Title: 'Discussions de groupe',
            feature2Description: 'Échangez avec des personnes partageant les mêmes intérêts',
            feature3Title: 'Partage de ressources',
            feature3Description: 'Accédez et contribuez à une riche base de connaissances',
            feature4Title: 'Échange avec des experts',
            feature4Description: 'Interagissez avec des professionnels dans votre domaine',
            loginSuccessful: 'Connexion réussie',
            redirectingMessage: 'Redirection...',
            goToHomepage: 'Aller à l\'accueil'
          }
        }
      },
      es: {
        translation: {
          // Basic Spanish translations - would be expanded in a real application
          locale: 'es-ES',
          header: {
            title: 'Plataforma de Intercambio de Psicología',
            shortTitle: 'PsicoExchange'
          },
          nav: {
            home: 'Inicio',
            journals: 'Diarios',
            qa: 'Preguntas',
            articles: 'Artículos',
            communities: 'Comunidades',
            resources: 'Recursos'
          },
          auth: {
            login: 'Iniciar sesión',
            register: 'Registrarse',
            username: 'Nombre de usuario',
            usernamePlaceholder: 'Ingrese su nombre de usuario',
            password: 'Contraseña',
            passwordPlaceholder: 'Ingrese su contraseña',
            email: 'Email',
            emailPlaceholder: 'Ingrese su dirección de email',
            fullName: 'Nombre completo',
            fullNamePlaceholder: 'Ingrese su nombre completo',
            confirmPassword: 'Confirmar contraseña',
            confirmPasswordPlaceholder: 'Confirme su contraseña',
            loggingIn: 'Iniciando sesión...',
            registering: 'Registrando...',
            welcomeBack: 'Bienvenido de nuevo',
            accountAccess: 'Ingrese sus credenciales para acceder a su cuenta',
            welcomeToPlatform: 'Bienvenido a la Plataforma de Intercambio de Psicología',
            platformDescription: 'Únase a nuestra comunidad de estudiantes, investigadores y profesionales de psicología',
            loginSuccessful: 'Inicio de sesión exitoso',
            redirectingMessage: 'Redirigiendo...',
            goToHomepage: 'Ir a la página principal'
          }
        }
      },
      de: {
        translation: {
          // Basic German translations - would be expanded in a real application
          locale: 'de-DE',
          header: {
            title: 'Psychologie-Austauschplattform',
            shortTitle: 'PsychAustausch'
          },
          nav: {
            home: 'Startseite',
            journals: 'Journale',
            qa: 'Fragen',
            articles: 'Artikel',
            communities: 'Gemeinschaften',
            resources: 'Ressourcen'
          },
          auth: {
            login: 'Anmelden',
            register: 'Registrieren',
            username: 'Benutzername',
            usernamePlaceholder: 'Geben Sie Ihren Benutzernamen ein',
            password: 'Passwort',
            passwordPlaceholder: 'Geben Sie Ihr Passwort ein',
            email: 'E-Mail',
            emailPlaceholder: 'Geben Sie Ihre E-Mail-Adresse ein',
            fullName: 'Vollständiger Name',
            fullNamePlaceholder: 'Geben Sie Ihren vollständigen Namen ein',
            confirmPassword: 'Passwort bestätigen',
            confirmPasswordPlaceholder: 'Bestätigen Sie Ihr Passwort',
            loggingIn: 'Anmeldung läuft...',
            registering: 'Registrierung läuft...',
            welcomeBack: 'Willkommen zurück',
            accountAccess: 'Geben Sie Ihre Anmeldedaten ein, um auf Ihr Konto zuzugreifen',
            welcomeToPlatform: 'Willkommen auf der Psychologie-Austauschplattform',
            platformDescription: 'Treten Sie unserer Gemeinschaft von Psychologiestudenten, Forschern und Fachleuten bei',
            loginSuccessful: 'Anmeldung erfolgreich',
            redirectingMessage: 'Weiterleitung...',
            goToHomepage: 'Zur Startseite'
          }
        }
      }
    },
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // React already safes from XSS
    },
    react: {
      useSuspense: false // Prevents issues during SSR
    }
  });

export default i18n;
