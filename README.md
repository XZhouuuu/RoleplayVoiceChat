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