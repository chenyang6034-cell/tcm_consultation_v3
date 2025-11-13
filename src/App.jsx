import React from 'react';
import { Stethoscope, Activity, Settings as SettingsIcon, Menu, ArrowUp } from 'lucide-react';
import { useApp } from './hooks/useApp';
import { useAudioRecorder, useAudioPlayer } from './hooks/useAudio';
import Landing from './components/Landing';
import Chat from './components/Chat';
import Diagnosis from './components/Diagnosis';
import Settings from './components/Settings';

function App() {
  // ==================== 主应用逻辑 ====================
  const {
    showLanding,
    messages,
    isLoading,
    sessionStarted,
    diagnosis,
    settings,
    showSettings,
    showSidebar,
    setShowLanding,
    setShowSettings,
    setShowSidebar,
    updateSettings,
    handleStartConversation,
    handleSendMessage
  } = useApp();

  // ==================== 音频功能 ====================
  const {
    isRecording,
    audioBlob,
    startRecording,
    stopRecording,
    clearAudio
  } = useAudioRecorder();

  const {
    playingId,
    play,
    stop,
    autoPlay
  } = useAudioPlayer();

  // ==================== 事件处理 ====================
  const handleRecord = async () => {
    stop(); // 停止当前播放
    await startRecording();
  };

  const handleSend = async () => {
    const result = sessionStarted 
      ? await handleSendMessage(audioBlob)
      : await handleStartConversation(audioBlob);
    
    clearAudio();
    
    if (result?.shouldAutoPlay && result?.audioUrl) {
      autoPlay(result.audioUrl);
    }
  };

  const handleTogglePlay = (id, url) => {
    play(id, url);
  };

  // ==================== 渲染落地页 ====================
  if (showLanding) {
    return <Landing onEnter={() => setShowLanding(false)} />;
  }

  // ==================== 渲染主应用 ====================
  return (
    <div className="app-container">
      {/* 头部 */}
      <header className="header">
        <div className="header-content">
          <div className="header-left">
            {/* <div className="logo-container">
              <Stethoscope size={24} />
            </div> */}
            <div className="logo-container">
              <img src="/bit.png" alt="Logo" style={{width: '49px', height: '49px',objectFit: 'contain'}} />
            </div>
            <div className="header-title-group">
              <h1>中医智能问诊系统</h1>
              <p>Traditional Chinese Medicine AI Consultation</p>
            </div>
          </div>

          <div className="header-right">
            {sessionStarted && (
              <div className="session-badge">
                <Activity size={16} />
                <span>问诊进行中</span>
              </div>
            )}
            <button 
              onClick={() => setShowSettings(true)} 
              className="icon-button"
            >
              <SettingsIcon size={20} />
            </button>
            <button 
              onClick={() => setShowSidebar(!showSidebar)} 
              className="icon-button"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="main-content">
        {/* 聊天区域 */}
        <Chat
          messages={messages}
          isLoading={isLoading}
          sessionStarted={sessionStarted}
          showTimestamp={settings.showTimestamp}
          isRecording={isRecording}
          audioBlob={audioBlob}
          playingId={playingId}
          onStartRecording={handleRecord}
          onStopRecording={stopRecording}
          onSend={handleSend}
          onClearAudio={clearAudio}
          onTogglePlay={handleTogglePlay}
        />

        {/* 诊断侧边栏 */}
        {showSidebar && <Diagnosis diagnosis={diagnosis} />}
      </main>

      {/* 设置弹窗 */}
      <Settings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onUpdate={updateSettings}
      />

      {/* 返回按钮 */}
      <button 
        onClick={() => setShowLanding(true)} 
        className="back-to-top-button"
        title="返回开始页面"
      >
        <ArrowUp size={24} />
      </button>
    </div>
  );
}

export default App;