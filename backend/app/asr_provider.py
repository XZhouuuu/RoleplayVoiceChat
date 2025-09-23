import os, tempfile, subprocess
from funasr import AutoModel as FunASRModel
from .settings import settings

# 全局加载 FunASR（非流式）
asr_model = FunASRModel(model=settings.ASR_MODEL_NAME)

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
    return text.strip()