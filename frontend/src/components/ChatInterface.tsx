import React, { useState, useRef, useEffect } from 'react';
import { Send, Settings, MessageCircle, Loader2 } from 'lucide-react';
import { ChatMessage } from './ChatMessage';
import { VoiceRecorder } from './VoiceRecorder';
import { PersonaSelector } from './PersonaSelector';
import { SkillSelector } from './SkillSelector';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { speechToText, sendChatMessage, textToSpeech } from '../services/api';
import { Message, Persona, Skill, PERSONAS, SKILLS } from '../types';

// 为每个角色维护独立的聊天记录
type PersonaChatHistory = {
  [key: string]: Message[];
};

export const ChatInterface: React.FC = () => {
  // 为每个角色维护独立的聊天记录
  const [personaChatHistory, setPersonaChatHistory] = useState<PersonaChatHistory>({});
  const [inputText, setInputText] = useState('');
  const [selectedPersona, setSelectedPersona] = useState<Persona>(PERSONAS[0]);
  const [selectedSkill, setSelectedSkill] = useState<Skill>(SKILLS[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPlayingMessageId, setCurrentPlayingMessageId] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { playAudio, stopAudio, isPlaying } = useAudioPlayer();

  // 获取当前角色的消息列表
  const getCurrentMessages = (): Message[] => {
    return personaChatHistory[selectedPersona.key] || [];
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [personaChatHistory, selectedPersona.key]);

  const addMessage = (content: string, role: 'user' | 'assistant', audioBlob?: Blob) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      role,
      timestamp: Date.now(),
      audioBlob
    };
    
    // 为当前角色添加消息
    setPersonaChatHistory(prev => ({
      ...prev,
      [selectedPersona.key]: [...(prev[selectedPersona.key] || []), newMessage]
    }));
    
    return newMessage;
  };

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    setError(null);
    setIsLoading(true);
    setLoadingMessage('正在发送消息...');

    try {
      // 添加用户消息
      addMessage(content, 'user');

      // 发送到后端
      setLoadingMessage('AI正在思考回复...');
      const currentMessages = getCurrentMessages();
      const response = await sendChatMessage({
        personaKey: selectedPersona.key,
        skillId: selectedSkill.id,
        history: currentMessages.map(msg => ({
          id: msg.id,
          role: msg.role,
          content: msg.content,
          timestamp: msg.timestamp,
          audioBlob: msg.audioBlob
        })),
        userText: content
      });

      // 生成语音
      setLoadingMessage('正在生成语音...');
      let audioBlob: Blob | undefined;
      try {
        console.log('开始TTS调用:', {
          text: response.substring(0, 50) + (response.length > 50 ? '...' : ''),
          personaKey: selectedPersona.key,
          personaName: selectedPersona.name
        });
        audioBlob = await textToSpeech(response, selectedPersona.key);
        console.log('TTS调用成功，音频大小:', audioBlob.size);
      } catch (ttsError) {
        console.error('TTS调用失败:', ttsError);
        // TTS失败不影响文本消息显示
      }

      // 添加AI回复
      console.log('添加AI消息，audioBlob状态:', {
        hasAudioBlob: !!audioBlob,
        audioBlobSize: audioBlob?.size,
        audioBlobType: audioBlob?.type
      });
      const aiMessage = addMessage(response, 'assistant', audioBlob);
      console.log('AI消息已添加，消息对象:', {
        messageId: aiMessage.id,
        hasAudioBlob: !!aiMessage.audioBlob,
        audioBlobSize: aiMessage.audioBlob?.size
      });

      // 检查messages状态
      setTimeout(() => {
        const currentMessages = getCurrentMessages();
        console.log('检查messages状态:', {
          messagesCount: currentMessages.length,
          lastMessage: currentMessages[currentMessages.length - 1],
          lastMessageHasAudio: !!currentMessages[currentMessages.length - 1]?.audioBlob
        });
      }, 100);

      // 自动播放语音（如果有）
      if (audioBlob) {
        setLoadingMessage('正在播放语音...');
        playAudio(audioBlob);
      }

    } catch (error) {
      console.error('Chat error:', error);
      setError('发送消息失败，请重试');
      addMessage('抱歉，我现在无法回复。请稍后再试。', 'assistant');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      handleSendMessage(inputText);
      setInputText('');
    }
  };

  const handleVoiceRecording = async (audioBlob: Blob) => {
    setError(null);
    setIsLoading(true);
    setLoadingMessage('正在识别语音...');

    try {
      // 语音转文字
      const transcription = await speechToText(audioBlob);
      
      if (transcription.trim()) {
        await handleSendMessage(transcription);
      } else {
        setError('未能识别语音内容，请重试');
        setIsLoading(false);
        setLoadingMessage('');
      }
    } catch (error) {
      console.error('ASR error:', error);
      setError('语音识别失败，请重试');
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handlePlayMessageAudio = (audioBlob: Blob, messageId: string) => {
    if (currentPlayingMessageId === messageId && isPlaying) {
      // 如果当前消息正在播放，则停止播放
      stopAudio();
      setCurrentPlayingMessageId(null);
    } else {
      // 播放新消息
      playAudio(audioBlob);
      setCurrentPlayingMessageId(messageId);
    }
  };

  // 监听播放状态变化，当播放结束时清除当前播放消息ID
  useEffect(() => {
    if (!isPlaying && currentPlayingMessageId) {
      setCurrentPlayingMessageId(null);
    }
  }, [isPlaying, currentPlayingMessageId]);

  // 监听角色切换，清除播放状态和错误信息
  useEffect(() => {
    stopAudio();
    setCurrentPlayingMessageId(null);
    setError(null);
  }, [selectedPersona.key, stopAudio]);

  const clearChat = () => {
    // 只清空当前角色的聊天记录
    setPersonaChatHistory(prev => ({
      ...prev,
      [selectedPersona.key]: []
    }));
    setError(null);
    stopAudio();
    setCurrentPlayingMessageId(null);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* 侧边栏 */}
      <div className={`
        ${showSettings ? 'w-80' : 'w-0'} 
        transition-all duration-300 overflow-hidden bg-white border-r border-gray-200
      `}>
        <div className="p-4 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">设置</h2>
            <button
              onClick={() => setShowSettings(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
          
          <PersonaSelector
            selectedPersona={selectedPersona}
            onPersonaChange={setSelectedPersona}
            disabled={isLoading}
          />
          
          <SkillSelector
            selectedSkill={selectedSkill}
            onSkillChange={setSelectedSkill}
            disabled={isLoading}
          />
          
          <button
            onClick={clearChat}
            className="w-full btn-secondary"
            disabled={isLoading}
          >
            清空对话
          </button>
        </div>
      </div>

      {/* 主聊天区域 */}
      <div className="flex-1 flex flex-col">
        {/* 头部 */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <Settings className="w-5 h-5" />
              </button>
              <div className="flex items-center space-x-2">
                <div className={`w-8 h-8 bg-gradient-to-r ${selectedPersona.color} rounded-full flex items-center justify-center text-white text-sm`}>
                  {selectedPersona.avatar}
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-gray-900">{selectedPersona.name}</h1>
                  <p className="text-sm text-gray-500">{selectedSkill.name}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <MessageCircle className="w-5 h-5 text-gray-400" />
              <span className="text-sm text-gray-500">{getCurrentMessages().length} 条消息</span>
            </div>
          </div>
        </div>

        {/* 消息区域 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {getCurrentMessages().length === 0 ? (
            <div className="text-center py-12">
              <div className={`w-16 h-16 bg-gradient-to-r ${selectedPersona.color} rounded-full flex items-center justify-center text-white text-2xl mx-auto mb-4`}>
                {selectedPersona.avatar}
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                你好！我是 {selectedPersona.name}
              </h3>
              <p className="text-gray-500 mb-4">{selectedPersona.description}</p>
              <p className="text-sm text-gray-400">
                发送消息或使用语音开始对话
              </p>
            </div>
          ) : (
            getCurrentMessages().map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                persona={selectedPersona}
                onPlayAudio={(audioBlob) => handlePlayMessageAudio(audioBlob, message.id)}
                isCurrentlyPlaying={currentPlayingMessageId === message.id && isPlaying}
              />
            ))
          )}
          
          {isLoading && (
            <div className="flex justify-start mb-4">
              <div className="flex items-end space-x-2">
                <div className={`w-8 h-8 bg-gradient-to-r ${selectedPersona.color} rounded-full flex items-center justify-center text-white text-sm`}>
                  {selectedPersona.avatar}
                </div>
                <div className="chat-bubble chat-bubble-assistant">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm text-gray-500">
                      {loadingMessage || '正在处理...'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="mx-4 mb-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-red-500 hover:text-red-700 text-xs mt-1"
            >
              关闭
            </button>
          </div>
        )}

        {/* 输入区域 */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="space-y-4">
            {/* 语音录制 */}
            <VoiceRecorder
              onRecordingComplete={handleVoiceRecording}
              disabled={isLoading}
            />
            
            {/* 文字输入 */}
            <form onSubmit={handleTextSubmit} className="flex space-x-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="输入消息..."
                disabled={isLoading}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className="btn-primary px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};