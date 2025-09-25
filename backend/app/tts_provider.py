"""
TTS (Text-to-Speech) 提供者
集成IndexTTS2进行高质量语音合成
"""
import os
import sys
import io
import tempfile
import traceback
from pathlib import Path
from fastapi.responses import StreamingResponse
from .settings import settings

# 添加IndexTTS路径到系统路径
INDEXTTS_PATH = Path(__file__).parent / "third_party" / "index-tts"
if str(INDEXTTS_PATH) not in sys.path:
    sys.path.insert(0, str(INDEXTTS_PATH))

# 全局TTS实例
_tts_instance = None

def get_tts_instance():
    """获取或创建TTS实例（单例模式）"""
    global _tts_instance
    if _tts_instance is None:
        try:
            from indextts.infer_v2 import IndexTTS2
            
            # 配置文件路径
            cfg_path = INDEXTTS_PATH / "checkpoints" / "config.yaml"
            model_dir = INDEXTTS_PATH / "checkpoints"
            
            if not cfg_path.exists():
                raise FileNotFoundError(f"配置文件不存在: {cfg_path}")
            if not model_dir.exists():
                raise FileNotFoundError(f"模型目录不存在: {model_dir}")
            
            print(f"正在初始化IndexTTS2...")
            print(f"配置文件: {cfg_path}")
            print(f"模型目录: {model_dir}")
            
            # 初始化IndexTTS2
            _tts_instance = IndexTTS2(
                cfg_path=str(cfg_path),
                model_dir=str(model_dir),
                use_fp16=False,  # 为了稳定性暂时关闭FP16
                use_cuda_kernel=False,  # 为了兼容性暂时关闭CUDA kernel
                use_deepspeed=False
            )
            
            print("IndexTTS2初始化成功!")
            
        except Exception as e:
            print(f"IndexTTS2初始化失败: {e}")
            print(f"错误详情: {traceback.format_exc()}")
            _tts_instance = None
            
    return _tts_instance

def generate_beep_wav(duration=1.0, frequency=440, sample_rate=16000):
    """
    生成一个简单的蜂鸣音WAV文件作为TTS的占位符
    """
    import wave
    import struct
    import math
    
    frames = int(duration * sample_rate)
    wav_buffer = io.BytesIO()
    
    with wave.open(wav_buffer, 'wb') as wav_file:
        wav_file.setnchannels(1)  # 单声道
        wav_file.setsampwidth(2)  # 16位
        wav_file.setframerate(sample_rate)
        
        for i in range(frames):
            # 生成正弦波
            value = int(32767 * 0.3 * math.sin(2 * math.pi * frequency * i / sample_rate))
            wav_file.writeframes(struct.pack('<h', value))
    
    wav_buffer.seek(0)
    return wav_buffer.getvalue()

def tts_stream_wav(text: str, voice_ref_path: str = None, emotion_ref_path: str = None):
    """
    将文本转换为语音并返回流式响应
    
    Args:
        text: 要合成的文本
        voice_ref_path: 声音参考文件路径（可选）
        emotion_ref_path: 情感参考文件路径（可选）
    
    Returns:
        StreamingResponse: WAV音频流
    """
    try:
        print(f"TTS请求: {text[:50]}...")
        
        # 获取TTS实例
        tts = get_tts_instance()
        
        if tts is None:
            print("IndexTTS2不可用，使用占位符音频")
            duration = min(max(len(text) * 0.1, 0.5), 3.0)
            audio_data = generate_beep_wav(duration=duration)
            return StreamingResponse(
                io.BytesIO(audio_data),
                media_type="audio/wav",
                headers={"Content-Disposition": "attachment; filename=speech.wav"}
            )
        
        # 设置默认参考音频
        if voice_ref_path is None:
            # 首先尝试使用IndexTTS示例音频
            default_voice = INDEXTTS_PATH / "examples" / "voice_01.wav"
            if default_voice.exists():
                voice_ref_path = str(default_voice)
            else:
                # 如果没有示例音频，尝试使用项目中的测试音频
                test_audio = Path(__file__).parent.parent.parent / "frontend" / "test_tts_output.wav"
                if test_audio.exists():
                    voice_ref_path = str(test_audio)
                    print(f"使用项目测试音频作为参考: {voice_ref_path}")
                else:
                    print("警告: 找不到任何参考音频文件")
                    duration = min(max(len(text) * 0.1, 0.5), 3.0)
                    audio_data = generate_beep_wav(duration=duration)
                    return StreamingResponse(
                        io.BytesIO(audio_data),
                        media_type="audio/wav",
                        headers={"Content-Disposition": "attachment; filename=speech.wav"}
                    )
        
        # 创建临时输出文件
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as temp_file:
            temp_output_path = temp_file.name
        
        try:
            # 调用IndexTTS2进行语音合成
            print(f"使用IndexTTS2合成语音...")
            print(f"参考音频: {voice_ref_path}")
            print(f"情感参考: {emotion_ref_path}")
            
            # 准备推理参数
            infer_kwargs = {
                "spk_audio_prompt": voice_ref_path,
                "text": text,
                "output_path": temp_output_path,
                "verbose": True,
                "max_text_tokens_per_segment": 120
            }
            
            # 如果有情感参考音频，添加到参数中
            if emotion_ref_path and os.path.exists(emotion_ref_path):
                infer_kwargs["emo_audio_prompt"] = emotion_ref_path
                infer_kwargs["emo_alpha"] = 0.8  # 情感强度
            
            # 执行语音合成
            tts.infer(**infer_kwargs)
            
            # 读取生成的音频文件
            if os.path.exists(temp_output_path):
                with open(temp_output_path, 'rb') as f:
                    audio_data = f.read()
                
                print(f"语音合成成功，音频大小: {len(audio_data)} bytes")
                
                return StreamingResponse(
                    io.BytesIO(audio_data),
                    media_type="audio/wav",
                    headers={"Content-Disposition": "attachment; filename=speech.wav"}
                )
            else:
                print("错误: 音频文件生成失败")
                raise Exception("音频文件生成失败")
                
        finally:
            # 清理临时文件
            if os.path.exists(temp_output_path):
                try:
                    os.unlink(temp_output_path)
                except:
                    pass
        
    except Exception as e:
        print(f"TTS错误: {e}")
        print(f"错误详情: {traceback.format_exc()}")
        
        # 返回占位符音频
        duration = min(max(len(text) * 0.1, 0.5), 3.0)
        audio_data = generate_beep_wav(duration=duration)
        return StreamingResponse(
            io.BytesIO(audio_data),
            media_type="audio/wav",
            headers={"Content-Disposition": "attachment; filename=speech.wav"}
        )

def test_tts_functionality():
    """测试TTS功能是否正常工作"""
    try:
        print("正在测试TTS功能...")
        
        tts = get_tts_instance()
        if tts is None:
            return False, "TTS实例初始化失败"
        
        # 测试简单文本合成
        test_text = "你好，这是一个测试。"
        
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as temp_file:
            temp_output_path = temp_file.name
        
        try:
            # 寻找可用的参考音频
            default_voice = INDEXTTS_PATH / "examples" / "voice_01.wav"
            if default_voice.exists():
                voice_ref_path = str(default_voice)
            else:
                # 尝试使用项目中的测试音频
                test_audio = Path(__file__).parent.parent.parent / "frontend" / "test_tts_output.wav"
                if test_audio.exists():
                    voice_ref_path = str(test_audio)
                else:
                    return False, "找不到任何参考音频文件"
            
            tts.infer(
                spk_audio_prompt=voice_ref_path,
                text=test_text,
                output_path=temp_output_path,
                verbose=False
            )
            
            if os.path.exists(temp_output_path) and os.path.getsize(temp_output_path) > 0:
                return True, "TTS功能测试成功"
            else:
                return False, "音频文件生成失败"
                
        finally:
            if os.path.exists(temp_output_path):
                try:
                    os.unlink(temp_output_path)
                except:
                    pass
                    
    except Exception as e:
        return False, f"TTS测试失败: {e}"