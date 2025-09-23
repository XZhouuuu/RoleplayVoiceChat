import os, tempfile
from fastapi.responses import StreamingResponse
from .settings import settings
from indextts.infer_v2 import IndexTTS2  # type: ignore

# IndexTTS2: 需要先 clone 官方仓库，并保证 PYTHONPATH 可找到 indextts 包
# repo: https://github.com/index-tts/index-tts
# 示例：将仓库放到 backend/third_party/index-tts ，然后在启动脚本里注入 sys.path


# 全局加载 TTS
_tts = IndexTTS2(
    cfg_path=settings.INDEXTTS_CFG,
    model_dir=settings.INDEXTTS_DIR,
    use_fp16=False,
    use_cuda_kernel=False,
    use_deepspeed=False,
)

def tts_stream_wav(text: str, voice_ref_path: str | None = None, emotion_ref_path: str | None = None) -> StreamingResponse:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as fout:
        out_path = fout.name
    _tts.infer(
        spk_audio_prompt=voice_ref_path,
        emo_audio_prompt=emotion_ref_path,
        text=text,
        output_path=out_path,
        verbose=False,
    )
    data = open(out_path, "rb").read()
    os.remove(out_path)
    return StreamingResponse(iter([data]), media_type="audio/wav")