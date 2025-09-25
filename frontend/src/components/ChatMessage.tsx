import React from 'react';
import { User, Play, Pause } from 'lucide-react';
import { Message, Persona } from '../types';

interface ChatMessageProps {
  message: Message;
  persona: Persona;
  onPlayAudio?: (audioBlob: Blob) => void;
  isCurrentlyPlaying?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  persona,
  onPlayAudio,
  isCurrentlyPlaying = false
}) => {
  // 调试信息
  if (message.role === 'assistant') {
    console.log('渲染AI消息:', {
      messageId: message.id,
      hasAudioBlob: !!message.audioBlob,
      audioBlobSize: message.audioBlob?.size,
      audioBlobType: message.audioBlob?.type,
      willShowPlayButton: !!message.audioBlob
    });
  }
  const handlePlayAudio = () => {
    if (message.audioBlob && onPlayAudio) {
      onPlayAudio(message.audioBlob);
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (message.role === 'user') {
    return (
      <div className="flex justify-end mb-4">
        <div className="flex items-end space-x-2 max-w-xs lg:max-w-md">
          <div className="chat-bubble chat-bubble-user">
            <p className="text-sm">{message.content}</p>
            <p className="text-xs opacity-75 mt-1">{formatTime(message.timestamp)}</p>
          </div>
          <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-white" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start mb-4">
      <div className="flex items-end space-x-2 max-w-xs lg:max-w-md">
        <div className={`w-8 h-8 bg-gradient-to-r ${persona.color} rounded-full flex items-center justify-center flex-shrink-0 text-white text-sm`}>
          {persona.avatar}
        </div>
        <div className="chat-bubble chat-bubble-assistant">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-xs text-gray-500 mb-1">{persona.name}</p>
              <p className="text-sm">{message.content}</p>
              <p className="text-xs text-gray-400 mt-1">{formatTime(message.timestamp)}</p>
            </div>
            {message.audioBlob && (
              <button
                onClick={handlePlayAudio}
                className={`ml-2 p-1 transition-colors duration-200 ${
                  isCurrentlyPlaying 
                    ? 'text-primary-500' 
                    : 'text-gray-400 hover:text-primary-500'
                }`}
                title={isCurrentlyPlaying ? "正在播放" : "播放语音"}
              >
                {isCurrentlyPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};