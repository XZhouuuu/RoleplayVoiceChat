from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    OPENAI_API_KEY: str
    
    # ASR (FunASR)
    ASR_LANG: str = "zh" 
    ASR_MODEL_NAME: str = "paraformer-zh" 
    PUNC_MODEL_NAME: str = "ct-punc"

    # TTS (IndexTTS)
    INDEXTTS_CFG: str = "checkpoints/config.yaml"
    INDEXTTS_DIR: str = "checkpoints"

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8787
    
    #new
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings(_env_file=".env", _env_file_encoding="utf-8")
# settings = Settings()