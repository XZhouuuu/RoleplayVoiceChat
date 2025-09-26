import os, tempfile, subprocess
from funasr import AutoModel as FunASRModel
from .settings import settings

# 全局加载 FunASR（非流式）
asr_model = FunASRModel(model=settings.ASR_MODEL_NAME)
punc_model = FunASRModel(model=settings.PUNC_MODEL_NAME)

def ensure_wav_16k(in_bytes: bytes) -> bytes:
    """将任意输入音频转为 16kHz PCM WAV（需要系统安装 ffmpeg）。"""
    with tempfile.NamedTemporaryFile(suffix=".input", delete=False) as fin:
        fin.write(in_bytes); fin.flush()
        in_path = fin.name
    out_path = in_path + ".wav"
    cmd = [
    "ffmpeg", "-y", "-i", in_path,
    "-ac", "1", "-ar", "16000", "-f", "wav", out_path
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    with open(out_path, "rb") as f:
        wav = f.read()
    os.remove(in_path); os.remove(out_path)
    return wav

def asr_infer(raw_audio_bytes: bytes) -> str:
    wav = ensure_wav_16k(raw_audio_bytes)
    result = asr_model.generate(input=wav)
    text = result[0]["text"] if isinstance(result, list) and result and "text" in result[0] else str(result)
    text = text.strip()
    print(f"ASR原始输出: {text}")
    
    if text:
        # 使用标点符号模型添加标点
        punc_result = punc_model.generate(input=text)
        print(f"标点符号模型原始输出: {punc_result}")
        
        # 正确处理标点符号模型的返回值
        if isinstance(punc_result, list) and punc_result and "text" in punc_result[0]:
            text = punc_result[0]["text"]
            print(f"添加标点后: {text}")
        else:
            print("标点符号模型返回格式异常，使用原始文本")
    
    return text