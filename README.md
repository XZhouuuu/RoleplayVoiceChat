# 🎭 AI角色扮演语音聊天机器人

一个基于LLM的多角色语音聊天应用，支持与哈利·波特、苏格拉底、夏洛克·福尔摩斯等经典角色进行实时语音对话。

## ✨ 项目特色

- 🎯 **多角色扮演**: 支持哈利·波特、苏格拉底、夏洛克·福尔摩斯三个经典角色
- 🗣️ **语音交互**: 完整的语音识别(ASR)和语音合成(TTS)功能
- 🧠 **智能对话**: 基于OpenAI GPT/Deepseek的角色化对话生成
- 🎨 **现代界面**: 基于React + TypeScript的响应式Web界面
- 🔧 **技能系统**: 支持苏格拉底式教学、故事讲述、谜题挑战等多种对话模式

## 🚀 核心功能

### 🎭 角色系统
- **哈利·波特** 🧙‍♂️: 勇敢善良的年轻巫师，用友好的言语与你对话
- **苏格拉底** 🏛️: 古希腊哲学家，善于通过提问引导思考
- **夏洛克·福尔摩斯** 🔍: 著名侦探，擅长观察细节和逻辑推理

### 🛠️ 对话技能
- **苏格拉底式教学** ❓: 通过提问引导思考，不直接给出答案
- **名言解释** 💬: 引用相关名言并解释其含义和相关性
- **故事讲述** 📚: 创作角色相关的故事情节
- **谜题挑战** 🧩: 提供主题相关的谜题和问答

### 🎵 语音功能
- **语音识别**: 基于FunASR的中文语音识别，支持实时转录
- **语音合成**: 基于IndexTTS的角色化语音生成，每个角色都有独特的声音特色
- **音频播放**: 支持播放AI生成的语音回复

### 💻 技术架构
- **前端**: React 18 + TypeScript + Tailwind CSS
- **后端**: FastAPI + Python
- **AI模型**: Deepseek + FunASR + IndexTTS
- **音频处理**: FFmpeg + librosa

## 🖥️ 界面说明

### 主聊天界面
- **角色选择器**: 左侧设置面板可切换不同AI角色
- **技能选择器**: 选择不同的对话技能模式
- **消息区域**: 显示与当前角色的对话历史
- **输入区域**: 支持文本输入和语音录制
- **语音播放**: 每条AI回复都可以播放对应的语音

### 设置面板
- **角色管理**: 查看和切换AI角色，每个角色有独立的对话历史
- **技能配置**: 选择对话技能，影响AI的回复风格
- **对话管理**: 清空当前角色的对话记录

### 语音功能
- **录音按钮**: 长按录制语音，松开自动识别并发送
- **播放控制**: 点击播放按钮收听AI的语音回复
- **实时反馈**: 显示录音状态和处理进度


### 环境要求
- Python 3.8+
- Node.js 16+
- npm 或 yarn
- FFmpeg (用于音频处理)

### 后端安装

1. 进入后端目录：
```bash
cd backend
```

2. 安装依赖：
```bash
pip install -r requirements_full.txt
```

3. 下载IndexTTS：

```bash
git clone https://github.com/index-tts/index-tts.git && cd index-tts
#根据IndexTTS文档安装依赖
#具体参考 https://github.com/index-tts/index-tts/blob/main/docs/README_zh.md
```


4. 下载IndexTTS模型检查点：
```bash
uv tool install "huggingface-hub[cli,hf_xet]"
hf download IndexTeam/IndexTTS-2 --local-dir=checkpoints
```

5. 配置环境变量：
```bash
cp .env.template .env
# 编辑 .env 文件，配置OpenAI API密钥等
```

6. 启动后端服务：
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

3. 配置环境变量：
```bash
cp .env.template .env
# 编辑 .env 文件，配置OpenAI API密钥等
```

4. 启动开发服务器：
```bash
npm start
```

前端应用将在 `http://localhost:3000` 启动

### 后端配置

在 `.env` 文件中配置以下参数：

```env
# OpenAI API配置
OPENAI_API_KEY=your_api_key_here

# 服务器配置
HOST=0.0.0.0
PORT=8787

# TTS配置
TTS_MODEL_PATH=checkpoints/config.yaml
```
若后端服务启动失败，可能是因为缺少必要的环境变量或配置错误。请检查 `.env` 文件中的配置是否正确。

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

若前端启动后提示连接后端失败，可能是因为后端服务未启动或配置错误。请确保后端服务已启动，且 `frontend/src/services/api.ts` 中的 `API_BASE_URL` 配置正确。

## 📁 项目结构

```
RoleplayVoiceChat/
├── backend/                 # 后端代码
│   ├── assets/              # 音色音频资源
│   ├── third_party/        # 第三方依赖（IndexTTS）
│   │   ├── index-tts        # IndexTTS模型代码
│   │   │   ├── checkpoints/        # 模型检查点
│   ├── app/                # 应用核心代码
│   │   ├── main.py        # FastAPI应用入口
│   │   ├── tts_provider.py # TTS服务提供者
│   │   ├── asr_provider.py # ASR服务提供者
│   │   ├── personas.py       # 角色配置
│   │   ├── settings.py       # 应用基本设置
│   │   ├── skills.py         # 对话技能配置
│   │   └── ...
│   ├── start_server.py     # 服务器启动脚本
│   └── requirements_full.txt    # Python依赖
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


## 🔌 API接口说明

### 后端API端点

| 端点 | 方法 | 功能 | 参数 |
|------|------|------|------|
| `/health` | GET | 健康检查 | 无 |
| `/chat` | POST | 角色对话 | `personaKey`, `skillId`, `history`, `userText` |
| `/asr` | POST | 语音识别 | `audio` (音频文件), `lang` (语言) |
| `/tts` | POST | 语音合成 | `text`, `personaKey`, `format` |

### 请求示例

#### 发送聊天消息
```javascript
POST /chat
{
  "personaKey": "harry_potter",
  "skillId": "storyteller", 
  "history": [...],
  "userText": "你好，哈利！"
}
```

#### 语音识别
```javascript
POST /asr
FormData: {
  "audio": audioBlob,
  "lang": "auto"
}
```

#### 语音合成
```javascript
POST /tts
{
  "text": "你好！我是哈利·波特",
  "personaKey": "harry_potter",
  "format": "wav"
}
```

## 📖 WebUI使用指南

### 1. 开始对话
1. 启动前后端服务
2. 在浏览器中打开 `http://localhost:3000`
3. 选择想要对话的AI角色
4. 选择对话技能模式
5. 开始文字或语音对话

### 2. 语音功能使用
- **录音**: 长按麦克风按钮开始录音，松开自动发送
- **播放**: 点击消息旁的播放按钮收听AI语音回复
- **格式**: 支持WAV格式音频，自动处理音频转换

### 3. 角色切换
- 每个角色维护独立的对话历史
- 切换角色不会丢失之前的对话记录
- 可以随时清空当前角色的对话历史

## 🛠️ 故障排除

### 常见问题

#### 1. 语音识别失败
- 检查麦克风权限是否已授权
- 确认音频格式是否正确
- 检查后端ASR服务是否正常运行

#### 2. 语音合成失败
- 检查TTS模型是否正确加载
- 确认文本内容不为空
- 检查音频文件生成路径权限

#### 3. 角色对话无响应
- 验证OpenAI API密钥是否正确配置
- 检查网络连接是否正常
- 查看后端日志获取详细错误信息

#### 4. 前端无法连接后端
- 确认后端服务在8787端口正常运行
- 检查防火墙设置
- 验证代理配置是否正确

### 日志查看
- **后端日志**: 在后端启动终端查看实时日志
- **前端日志**: 打开浏览器开发者工具查看Console
- **网络请求**: 在Network标签页查看API请求状态