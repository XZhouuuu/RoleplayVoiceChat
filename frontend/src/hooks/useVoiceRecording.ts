import { useState, useRef, useCallback } from 'react';

export interface VoiceRecordingState {
  isRecording: boolean;
  isSupported: boolean;
  audioBlob: Blob | null;
  error: string | null;
  duration: number;
  volume: number;
}

export const useVoiceRecording = () => {
  const [state, setState] = useState<VoiceRecordingState>({
    isRecording: false,
    isSupported: !!navigator.mediaDevices?.getUserMedia,
    audioBlob: null,
    error: null,
    duration: 0,
    volume: 0,
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const startRecording = useCallback(async () => {
    if (!state.isSupported) {
      setState(prev => ({ ...prev, error: '您的浏览器不支持语音录制功能' }));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
        } 
      });

      // 设置音频分析器用于音量检测
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      
      analyser.fftSize = 256;
      source.connect(analyser);
      
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      // 检查支持的MIME类型
      let mimeType = 'audio/webm;codecs=opus';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'audio/webm';
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = 'audio/mp4';
          if (!MediaRecorder.isTypeSupported(mimeType)) {
            mimeType = ''; // 使用默认类型
          }
        }
      }

      const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});

      audioChunksRef.current = [];
      startTimeRef.current = Date.now();

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { 
          type: mimeType || 'audio/webm' 
        });
        setState(prev => ({ 
          ...prev, 
          isRecording: false, 
          audioBlob,
          error: null,
          volume: 0 
        }));
        
        // 清理资源
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.onerror = (event) => {
        setState(prev => ({ 
          ...prev, 
          isRecording: false, 
          error: '录制过程中发生错误',
          volume: 0 
        }));
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(100); // 每100ms收集一次数据

      // 开始音量检测和时长更新
      const updateVolumeAndDuration = () => {
        if (analyserRef.current && mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          
          // 计算音量 (0-100)
          const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
          const volume = Math.round((average / 255) * 100);
          
          // 计算录制时长
          const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
          
          setState(prev => ({ 
            ...prev, 
            volume,
            duration 
          }));
          
          animationFrameRef.current = requestAnimationFrame(updateVolumeAndDuration);
        }
      };
      
      updateVolumeAndDuration();

      setState(prev => ({ 
        ...prev, 
        isRecording: true, 
        audioBlob: null, 
        error: null,
        duration: 0,
        volume: 0 
      }));

    } catch (error) {
      console.error('录制启动失败:', error);
      setState(prev => ({ 
        ...prev, 
        error: '无法访问麦克风，请检查权限设置' 
      }));
    }
  }, [state.isSupported]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const clearRecording = useCallback(() => {
    setState(prev => ({ 
      ...prev, 
      audioBlob: null, 
      error: null,
      duration: 0,
      volume: 0 
    }));
  }, []);

  return {
    ...state,
    startRecording,
    stopRecording,
    clearRecording,
  };
};