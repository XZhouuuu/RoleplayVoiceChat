import React from 'react';
import { Mic, MicOff, Square, Play } from 'lucide-react';
import { useVoiceRecording } from '../hooks/useVoiceRecording';

interface VoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void;
  disabled?: boolean;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onRecordingComplete,
  disabled = false
}) => {
  const {
    isRecording,
    isSupported,
    audioBlob,
    error,
    duration,
    volume,
    startRecording,
    stopRecording,
    clearRecording
  } = useVoiceRecording();

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartRecording = () => {
    if (!disabled) {
      startRecording();
    }
  };

  const handleStopRecording = () => {
    stopRecording();
  };

  const handleUseRecording = () => {
    if (audioBlob) {
      onRecordingComplete(audioBlob);
      clearRecording();
    }
  };

  const handleDiscardRecording = () => {
    clearRecording();
  };

  if (!isSupported) {
    return (
      <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
        <MicOff className="w-8 h-8 text-red-500 mx-auto mb-2" />
        <p className="text-red-700">您的浏览器不支持语音录制功能</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
        <MicOff className="w-8 h-8 text-red-500 mx-auto mb-2" />
        <p className="text-red-700">{error}</p>
        <button
          onClick={clearRecording}
          className="mt-2 btn-secondary text-sm"
        >
          重试
        </button>
      </div>
    );
  }

  if (audioBlob) {
    return (
      <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <Play className="w-5 h-5 text-green-600" />
          <span className="text-green-700 font-medium">录制完成</span>
        </div>
        <div className="text-sm text-green-600 mb-3">
          录制时长: {formatDuration(duration)}
        </div>
        <div className="flex space-x-2 justify-center">
          <button
            onClick={handleUseRecording}
            className="btn-primary text-sm"
          >
            发送语音
          </button>
          <button
            onClick={handleDiscardRecording}
            className="btn-secondary text-sm"
          >
            重新录制
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center">
      {isRecording ? (
        <div className="space-y-4">
          <div className="flex items-center justify-center">
            <div className="relative">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center recording-pulse">
                <Mic className="w-8 h-8 text-white" />
              </div>
              <div className="absolute inset-0 w-16 h-16 bg-red-500 rounded-full animate-ping opacity-25"></div>
            </div>
          </div>
          
          {/* 录制时长 */}
          <div className="text-lg font-mono text-gray-700">
            {formatDuration(duration)}
          </div>
          
          {/* 音量指示器 */}
          <div className="flex items-center justify-center space-x-2">
            <span className="text-sm text-gray-500">音量:</span>
            <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-500 transition-all duration-100"
                style={{ width: `${Math.min(volume, 100)}%` }}
              />
            </div>
            <span className="text-sm text-gray-500 w-8">{volume}%</span>
          </div>
          
          <p className="text-gray-600">正在录制中...</p>
          <button
            onClick={handleStopRecording}
            className="bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center space-x-2 mx-auto"
          >
            <Square className="w-4 h-4" />
            <span>停止录制</span>
          </button>
        </div>
      ) : (
        <button
          onClick={handleStartRecording}
          disabled={disabled}
          className="w-16 h-16 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full flex items-center justify-center transition-colors duration-200 mx-auto"
        >
          <Mic className="w-8 h-8" />
        </button>
      )}
    </div>
  );
};