import { useState, useRef, useCallback, useEffect } from 'react';

export interface AudioPlayerState {
  isPlaying: boolean;
  duration: number;
  currentTime: number;
  error: string | null;
}

export const useAudioPlayer = () => {
  const [state, setState] = useState<AudioPlayerState>({
    isPlaying: false,
    duration: 0,
    currentTime: 0,
    error: null,
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playAudio = useCallback(async (audioBlob: Blob) => {
    try {
      // 停止当前播放的音频
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      const audio = new Audio();
      const audioUrl = URL.createObjectURL(audioBlob);
      audio.src = audioUrl;

      audio.onloadedmetadata = () => {
        setState(prev => ({ 
          ...prev, 
          duration: audio.duration,
          error: null 
        }));
      };

      audio.ontimeupdate = () => {
        setState(prev => ({ 
          ...prev, 
          currentTime: audio.currentTime 
        }));
      };

      audio.onplay = () => {
        setState(prev => ({ ...prev, isPlaying: true }));
      };

      audio.onpause = () => {
        setState(prev => ({ ...prev, isPlaying: false }));
      };

      audio.onended = () => {
        setState(prev => ({ 
          ...prev, 
          isPlaying: false, 
          currentTime: 0 
        }));
        URL.revokeObjectURL(audioUrl);
        audioRef.current = null;
      };

      audio.onerror = () => {
        setState(prev => ({ 
          ...prev, 
          isPlaying: false, 
          error: '音频播放失败' 
        }));
        URL.revokeObjectURL(audioUrl);
        audioRef.current = null;
      };

      audioRef.current = audio;
      await audio.play();

    } catch (error) {
      console.error('音频播放错误:', error);
      setState(prev => ({ 
        ...prev, 
        isPlaying: false, 
        error: '音频播放失败' 
      }));
    }
  }, []);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, []);

  const pauseAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, []);

  const resumeAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.play().catch(error => {
        console.error('恢复播放失败:', error);
        setState(prev => ({ 
          ...prev, 
          error: '恢复播放失败' 
        }));
      });
    }
  }, []);

  // 清理函数
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  return {
    ...state,
    playAudio,
    stopAudio,
    pauseAudio,
    resumeAudio,
  };
};