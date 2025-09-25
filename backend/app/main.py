import os
from typing import List, Literal
from fastapi import FastAPI, UploadFile, File, Form, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from dotenv import load_dotenv
import openai
from openai import OpenAI
load_dotenv()

from .settings import settings
from .personas import PERSONAS
from .skills import SKILLS, SYSTEM_COMMON
from .asr_provider import asr_infer
from .tts_provider import tts_stream_wav, test_tts_functionality

try:
    #openai
    #openai_client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)

    #deepseek
    openai_client = OpenAI(api_key=settings.OPENAI_API_KEY, base_url="https://api.deepseek.com")
    #print(f"DeepSeek客户端初始化成功，API Key: {settings.OPENAI_API_KEY[:10]}...")

except Exception as e:
    print(f"OpenAI客户端初始化失败: {e}")
    print("使用模拟客户端...")
    openai_client = None
app = FastAPI(title="AI Roleplay Backend (FunASR + IndexTTS)")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"],
)
BLOCKLIST = ["make bomb", "suicide", "self-harm", "doxx", "credit card", "social security number"]
class Msg(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str

class ChatBody(BaseModel):
    personaKey: Literal["harry_potter","socrates","sherlock_holmes"] = "socrates"
    skillId: Literal["socratic","quote_explainer","storyteller","riddle_master"] = "socratic"
    history: List[Msg] = []
    userText: str

class TTSIn(BaseModel):
    text: str
    personaKey: Literal["harry_potter","socrates","sherlock_holmes"] | None = None
    voice_ref_path: str | None = None
    emotion_ref_path: str | None = None
    format: Literal["wav","mp3"] = "wav"

@app.get("/health")
async def health():
    return {"ok": True}

@app.post("/asr")
async def asr(audio: UploadFile = File(...), lang: str = Form("auto")):
    raw = await audio.read()
    text = asr_infer(raw)
    return {"text": text}

@app.post("/chat")
async def chat(body: ChatBody):
    low = body.userText.lower()
    if any(t in low for t in BLOCKLIST):
        return {"response": "I can't help with that. Let's discuss something safe and constructive."} 
    
    persona = PERSONAS.get(body.personaKey, PERSONAS["socrates"])
    skill = SKILLS.get(body.skillId, SKILLS["socratic"])
    
    # 如果OpenAI客户端不可用，返回模拟响应
    if openai_client is None:
        mock_responses = {
            "harry_potter": f"*adjusts glasses* 哈利·波特在此为您服务！关于'{body.userText}'，我想说...",
            "socrates": f"我的朋友，你提到了'{body.userText}'。让我们一起思考这个问题...",
            "sherlock_holmes": f"有趣！关于'{body.userText}'，我观察到了一些线索..."
        }
        reply = mock_responses.get(body.personaKey, f"感谢您的问题：{body.userText}。这是一个很有趣的话题！")
        return {"response": reply}
    
    system = "\n".join([
        persona["preamble"], persona["guardrails"],
        f"Current skill: {skill['name']}. {skill['instruction']}",
        SYSTEM_COMMON,
    ])
    messages = [
        {"role": "system", "content": system},
        *[{"role": m.role, "content": m.content} for m in body.history if m.role in ("user","assistant")],
        {"role": "user", "content": body.userText},
    ]
    
    try:
        '''
        comp = openai_client.chat.completions.create(
            model=getattr(settings, 'OPENAI_MODEL_NAME', 'gpt-3.5-turbo'),
            messages=messages,
            temperature=0.8,
            max_tokens=400,
        )
        '''
        #deepseek返回
        comp2 = openai_client.chat.completions.create(
            model="deepseek-chat",
            messages=messages,
            stream=False
        )
        reply = comp2.choices[0].message.content
        #reply = comp2.choices[0].message.content.strip()
        return {"response": reply}
    except Exception as e:
        print(f"OpenAI API调用失败: {e}")
        return {"response": f"抱歉，我现在无法处理您的请求。请稍后再试。"}

@app.post("/tts")
async def tts(payload: TTSIn = Body(...)):
    if not payload.text.strip():
        return JSONResponse(status_code=400, content={"error":"text is empty"})
    
    # 根据personaKey自动选择voice_ref_path
    voice_ref_path = payload.voice_ref_path
    if payload.personaKey and not voice_ref_path:
        persona = PERSONAS.get(payload.personaKey)
        if persona and "voice_ref_path" in persona:
            # 构建完整的文件路径
            import os
            # persona["voice_ref_path"] 已经包含了 "app/" 前缀，所以我们需要去掉它
            relative_path = persona["voice_ref_path"]
            if relative_path.startswith("app/"):
                relative_path = relative_path[4:]  # 去掉 "app/" 前缀
            voice_ref_path = os.path.join(os.path.dirname(__file__), relative_path)
            print(f"为persona '{payload.personaKey}' 自动选择voice_ref_path: {voice_ref_path}")
    
    return tts_stream_wav(payload.text, voice_ref_path, payload.emotion_ref_path)

@app.get("/tts/test")
async def test_tts():
    """测试TTS功能是否正常工作"""
    success, message = test_tts_functionality()
    return {"success": success, "message": message}