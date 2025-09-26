import axios from 'axios';

const API_BASE_URL = process.env.NODE_ENV === 'production' 

  ? 'http://localhost:8787' 
  : 'http://localhost:8787';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  audioBlob?: Blob;
}

export interface ChatRequest {
  personaKey: 'harry_potter' | 'socrates' | 'sherlock_holmes';
  skillId: 'socratic' | 'quote_explainer' | 'storyteller' | 'riddle_master';
  history: Message[];
  userText: string;
}

export interface ChatResponse {
  response: string;
}

export interface ASRResponse {
  text: string;
}

// 语音识别API
export const speechToText = async (audioBlob: Blob): Promise<string> => {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'audio.wav');
  formData.append('lang', 'auto');
  
  const response = await api.post<ASRResponse>('/asr', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data.text;
};

// 聊天API
export const sendChatMessage = async (request: ChatRequest): Promise<string> => {
  const response = await api.post<ChatResponse>('/chat', request);
  return response.data.response;
};

// 文本转语音API
export const textToSpeech = async (
  text: string, 
  personaKey?: 'harry_potter' | 'socrates' | 'sherlock_holmes',
  voiceRefPath?: string, 
  emotionRefPath?: string
): Promise<Blob> => {
  const requestBody: any = {
    text,
    format: 'wav'
  };

  // 优先使用personaKey，如果没有则使用voiceRefPath
  if (personaKey) {
    requestBody.personaKey = personaKey;
  } else if (voiceRefPath) {
    requestBody.voice_ref_path = voiceRefPath;
  }

  if (emotionRefPath) {
    requestBody.emotion_ref_path = emotionRefPath;
  }

  console.log('TTS请求开始:', {
    url: `${API_BASE_URL}/tts`,
    requestBody,
    text: text.substring(0, 50) + (text.length > 50 ? '...' : '')
  });

  try {
    const response = await api.post('/tts', requestBody, {
      responseType: 'blob',
      timeout: 300000, // 增加到300秒，因为TTS生成需要154秒
    });
    
    console.log('TTS请求成功:', {
      status: response.status,
      contentType: response.headers['content-type'],
      dataSize: response.data.size
    });
    
    return response.data;
  } catch (error: any) {
    console.error('TTS请求失败:', {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data
    });
    throw error;
  }
};

// 健康检查API
export const healthCheck = async (): Promise<boolean> => {
  try {
    const response = await api.get('/health');
    return response.data.ok === true;
  } catch {
    return false;
  }
};

export default api;