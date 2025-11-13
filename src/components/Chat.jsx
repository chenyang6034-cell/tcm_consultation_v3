import React, { useRef, useEffect } from 'react';
import { 
  Mic, StopCircle, Send, Stethoscope, User, 
  Volume2, VolumeX, AlertCircle, CheckCircle, Clock 
} from 'lucide-react';
import { formatTime } from '../utils';

// ==================== 加载动画 ====================
const LoadingDots = () => (
  <div className="loading-dots">
    <div className="loading-dot" />
    <div className="loading-dot" />
    <div className="loading-dot" />
  </div>
);

// ==================== 空状态 ====================
const EmptyState = () => (
  <div className="empty-state">
    <div className="empty-state-icon">
      <Stethoscope size={40} />
    </div>
    <h2>欢迎来到中医智能问诊</h2>
    <p>点击下方录音按钮描述您的症状</p>
  </div>
);

// ==================== 消息气泡 ====================
const MessageBubble = ({ message, isPlaying, onTogglePlay, showTimestamp }) => {
  if (message.isSystem) {
    return (
      <div className="message-bubble system">
        <div className="message-content system">
          <AlertCircle size={16} />
          {message.text}
        </div>
      </div>
    );
  }

  const isDoctor = message.isDoctor;

  return (
    <div className={`message-bubble ${isDoctor ? '' : 'reverse'}`}>
      <div className={`message-avatar ${isDoctor ? 'doctor' : 'patient'}`}>
        {isDoctor ? <Stethoscope size={20} /> : <User size={20} />}
      </div>
      
      <div className="message-content-wrapper">
        <div className={`message-content ${isDoctor ? 'doctor' : 'patient'}`}>
          <p className="message-text">{message.text}</p>
          
          {message.asrConfidence !== undefined && (
            <div className="message-info asr-confidence">
              <CheckCircle size={12} />
              识别准确度: {(message.asrConfidence * 100).toFixed(0)}%
            </div>
          )}
          
          {message.audioInfo && (
            <div className="message-info audio-info">
              时长: {message.audioInfo.duration.toFixed(1)}s · 
              大小: {(message.audioInfo.size / 1024).toFixed(0)}KB
            </div>
          )}
          
          {message.audioUrl && (
            <button
              onClick={onTogglePlay}
              className={`play-button ${isDoctor ? 'doctor' : 'patient'}`}
            >
              {isPlaying ? <VolumeX size={14} /> : <Volume2 size={14} />}
              {isPlaying ? '停止播放' : '播放语音'}
            </button>
          )}
        </div>
        
        {showTimestamp && (
          <div className={`message-timestamp ${isDoctor ? '' : 'right'}`}>
            <Clock size={12} />
            {formatTime(message.timestamp)}
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== 聊天控制区 ====================
const ChatControls = ({ 
  isRecording, 
  audioBlob, 
  isLoading,
  sessionStarted,
  onStartRecording, 
  onStopRecording, 
  onSend,
  onClear 
}) => (
  <div className="controls-area">
    <div className="controls-content">
      {!isRecording && !audioBlob && (
        <button
          onClick={onStartRecording}
          disabled={isLoading}
          className="btn btn-primary"
        >
          <Mic size={20} />
          开始录音
        </button>
      )}

      {isRecording && (
        <button onClick={onStopRecording} className="btn btn-danger">
          <StopCircle size={20} />
          停止录音
        </button>
      )}

      {audioBlob && (
        <>
          <div className="audio-ready-indicator">
            <Volume2 size={20} />
            <span>录音完成,可以发送</span>
          </div>
          
          <button
            onClick={onSend}
            disabled={isLoading}
            className="btn btn-send"
          >
            <Send size={20} />
          </button>

          <button onClick={onClear} className="btn btn-secondary">
            重录
          </button>
        </>
      )}
    </div>
  </div>
);

// ==================== 主聊天组件 ====================
const Chat = ({ 
  messages, 
  isLoading,
  sessionStarted,
  showTimestamp,
  isRecording,
  audioBlob,
  playingId,
  onStartRecording,
  onStopRecording,
  onSend,
  onClearAudio,
  onTogglePlay
}) => {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="chat-section">
      <div className="messages-container">
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {messages.map(msg => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isPlaying={playingId === msg.id}
                onTogglePlay={() => onTogglePlay(msg.id, msg.audioUrl)}
                showTimestamp={showTimestamp}
              />
            ))}
            {isLoading && (
              <div className="message-bubble">
                <div className="message-avatar doctor">
                  <Stethoscope size={20} />
                </div>
                <div className="message-content-wrapper">
                  <div className="message-content doctor">
                    <LoadingDots />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <ChatControls
        isRecording={isRecording}
        audioBlob={audioBlob}
        isLoading={isLoading}
        sessionStarted={sessionStarted}
        onStartRecording={onStartRecording}
        onStopRecording={onStopRecording}
        onSend={onSend}
        onClear={onClearAudio}
      />
    </div>
  );
};

export default Chat;