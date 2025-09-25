# AI角色扮演语音聊天机器人

一个基于FastAPI和React的全栈AI语音聊天应用，支持实时语音识别、智能对话和语音合成。

## 🌟 主要功能

- **🎭 多角色扮演**: 支持多种AI角色，每个角色都有独特的性格和专业技能
- **🎤 语音识别**: 实时语音转文字，支持中文语音识别
- **🔊 语音合成**: 文字转语音，自动播放AI回复
- **💬 智能对话**: 基于大语言模型的智能对话系统
- **📱 响应式UI**: 现代化的用户界面，支持移动端和桌面端
- **⚡ 实时反馈**: 录音时长显示、音量指示器、详细加载状态

## 🏗️ 技术架构

### 后端 (FastAPI)
- **语音识别**: FunASR (paraformer-zh模型)
- **语音合成**: 本地TTS引擎
- **AI对话**: OpenAI API兼容接口
- **API框架**: FastAPI + Uvicorn

### 前端 (React + TypeScript)
- **UI框架**: React 18 + TypeScript
- **样式**: Tailwind CSS
- **图标**: Lucide React
- **音频处理**: Web Audio API
- **状态管理**: React Hooks

## 📦 安装指南

### 环境要求
- Python 3.8+
- Node.js 16+
- npm 或 yarn

### 后端安装

1. 进入后端目录：
```bash
cd backend
```

2. 创建虚拟环境（推荐）：
```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
# 或
venv\Scripts\activate     # Windows
```

3. 安装依赖：
```bash
pip install -r requirements.txt
pip install python-multipart  # 文件上传支持
```

4. 配置环境变量：
```bash
cp .env.template .env
# 编辑 .env 文件，配置OpenAI API密钥等
```

5. 启动后端服务：
```bash
python start_server.py
```

后端服务将在 `http://localhost:8787` 启动

### 前端安装

1. 进入前端目录：
```bash
cd frontend
```

2. 安装依赖：
```bash
npm install
```

3. 启动开发服务器：
```bash
npm start
```

前端应用将在 `http://localhost:3000` 启动

## 🚀 使用指南

### 基本使用流程

1. **选择角色**: 在左侧面板选择你想要对话的AI角色
2. **选择技能**: 选择角色的专业技能领域
3. **开始对话**: 
   - 点击麦克风按钮进行语音录制
   - 或直接在文本框输入消息
4. **语音交互**: AI会自动生成语音回复并播放

### 语音录制功能

- **开始录制**: 点击麦克风按钮
- **录制中**: 显示实时录制时长和音量指示器
- **停止录制**: 点击停止按钮
- **发送/重录**: 选择发送语音或重新录制

### 角色和技能

#### 可用角色
- **小雅**: 温柔体贴的AI助手
- **博士**: 专业严谨的学者
- **小萌**: 活泼可爱的伙伴

#### 技能领域
- **通用对话**: 日常聊天和问答
- **学术研究**: 学术问题和研究讨论
- **创意写作**: 创意内容和文案创作
- **技术支持**: 技术问题和编程帮助

## 🔧 配置说明

### 后端配置

在 `.env` 文件中配置以下参数：

```env
# OpenAI API配置
OPENAI_API_KEY=your_api_key_here
OPENAI_BASE_URL=https://api.openai.com/v1

# 服务器配置
HOST=0.0.0.0
PORT=8787

# TTS配置
TTS_MODEL_PATH=checkpoints/config.yaml
```

### 前端配置

在 `frontend/.env` 文件中配置：

```env
# 禁用浏览器自动打开
BROWSER=none

# 开发服务器配置
DANGEROUSLY_DISABLE_HOST_CHECK=true
WDS_SOCKET_HOST=localhost
WDS_SOCKET_PORT=3000
```

## 📁 项目结构

```
RoleplayVoiceChat/
├── backend/                 # 后端代码
│   ├── app/                # 应用核心代码
│   │   ├── main.py        # FastAPI应用入口
│   │   ├── tts_provider.py # TTS服务提供者
│   │   └── ...
│   ├── checkpoints/        # 模型检查点
│   ├── start_server.py     # 服务器启动脚本
│   └── requirements.txt    # Python依赖
├── frontend/               # 前端代码
│   ├── src/               # 源代码
│   │   ├── components/    # React组件
│   │   ├── hooks/         # 自定义Hooks
│   │   ├── services/      # API服务
│   │   ├── types/         # TypeScript类型定义
│   │   └── ...
│   ├── public/            # 静态资源
│   └── package.json       # Node.js依赖
└── README.md              # 项目说明
```

## 🐛 故障排除

### 常见问题

1. **后端启动失败**
   - 检查Python版本是否为3.8+
   - 确保安装了所有依赖包
   - 检查端口8787是否被占用

2. **前端编译错误**
   - 删除 `node_modules` 文件夹并重新安装
   - 检查Node.js版本是否为16+

3. **语音识别不工作**
   - 检查浏览器是否支持Web Audio API
   - 确保已授权麦克风权限
   - 检查网络连接

4. **语音合成无声音**
   - 检查浏览器音频权限
   - 确保系统音量未静音
   - 检查后端TTS服务是否正常

### 性能优化

- **后端**: 可以配置GPU加速来提升语音处理速度
- **前端**: 启用生产构建以获得更好的性能
- **网络**: 使用CDN加速静态资源加载

## 🤝 贡献指南

欢迎提交Issue和Pull Request来改进项目！

### 开发流程

1. Fork项目
2. 创建功能分支
3. 提交更改
4. 创建Pull Request

## 📄 许可证

本项目采用MIT许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🙏 致谢

- [FunASR](https://github.com/alibaba-damo-academy/FunASR) - 语音识别引擎
- [FastAPI](https://fastapi.tiangolo.com/) - 后端API框架
- [React](https://reactjs.org/) - 前端UI框架
- [Tailwind CSS](https://tailwindcss.com/) - CSS框架

---

如有问题或建议，请提交Issue或联系开发团队。