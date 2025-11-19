import React from 'react';
import { Stethoscope, Activity, Settings as SettingsIcon, Menu, ArrowUp } from 'lucide-react';
import { useApp } from './hooks/useApp';
import { useAudioRecorder, useAudioPlayer } from './hooks/useAudio';
import Landing from './components/Landing';
import Chat from './components/Chat';
import Sidebar from './components/Sidebar';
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
    tongueData,
    tongueImage,
    isUploading,
    setShowLanding,
    setShowSettings,
    setShowSidebar,
    updateSettings,
    handleStartConversation,
    handleSendMessage,
    handleTongueUpload,
    clearTongueData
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
    stop();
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

  const handleTongueCapture = (imageBlob) => {
    console.log('舌诊图片已捕获');
  };

  // 舌诊上传包装函数 - 处理自动播放
  const handleTongueUploadWithAutoPlay = async (imageBlob) => {
    try {
      console.log('🎯 App: 调用 handleTongueUpload');
      const result = await handleTongueUpload(imageBlob);
      console.log('🎯 App: handleTongueUpload 返回:', result);
      
      // 如果返回了音频且开启了自动播放，则播放
      if (result?.shouldAutoPlay && result?.audioUrl) {
        console.log('🔊 App: 触发自动播放');
        setTimeout(() => {
          autoPlay(result.audioUrl);
        }, 800);
      } else {
        console.log('🔇 App: 不播放音频');
        console.log('  - shouldAutoPlay:', result?.shouldAutoPlay);
        console.log('  - audioUrl:', result?.audioUrl ? '存在' : '不存在');
      }
      
      return result;
    } catch (error) {
      console.error('❌ App: 舌诊上传失败:', error);
      // 错误已在 handleTongueUpload 中处理
      throw error;
    }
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
            <div className="logo-container">
              <img src="/bit.png" alt="Logo" style={{width: '49px', height: '49px', objectFit: 'contain'}} />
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

        {/* 侧边栏(包含舌诊和诊断) */}
        {showSidebar && (
          <Sidebar
            diagnosis={diagnosis}
            tongueData={tongueData}
            sessionStarted={sessionStarted}
            onTongueCapture={handleTongueCapture}
            onTongueUpload={handleTongueUploadWithAutoPlay}
          />
        )}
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