#!/usr/bin/env python3
"""
AI角色扮演语音聊天机器人 - 后端启动脚本
"""
import sys
import os
import uvicorn
from pathlib import Path

# 添加third_party/index-tts到Python路径
current_dir = Path(__file__).parent
index_tts_path = current_dir / "app" / "third_party" / "index-tts"
if index_tts_path.exists():
    sys.path.insert(0, str(index_tts_path))

# 导入设置
from app.settings import settings

def main():
    print("🎭 AI角色扮演语音聊天机器人 - 后端服务器")
    print("=" * 50)
    
    # 检查环境变量
    if not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY == "your_openai_api_key_here":
        print("❌ 错误: 请在.env文件中设置有效的OPENAI_API_KEY")
        print("💡 提示: 复制.env.template为.env并填入您的API密钥")
        return
    
    print(f"🌐 服务器地址: http://{settings.HOST}:{settings.PORT}")
    print(f"📝 API文档: http://{settings.HOST}:{settings.PORT}/docs")
    print(f"🎤 ASR模型: {settings.ASR_MODEL_NAME}")
    print(f"🔊 TTS配置: {settings.INDEXTTS_CFG}")
    print("=" * 50)
    
    # 启动服务器
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=True,
        log_level="info"
    )

if __name__ == "__main__":
    main()