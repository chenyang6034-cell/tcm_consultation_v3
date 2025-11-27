import React from 'react';
import { Stethoscope, Activity, Settings as SettingsIcon, Menu, ArrowUp } from 'lucide-react';
import { useApp } from './hooks/useApp';
import { useAudioRecorder, useAudioPlayer } from './hooks/useAudio';
import Landing from './components/Landing';
import Chat from './components/Chat';
import Sidebar from './components/Sidebar';
import Settings from './components/Settings';

function App() {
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
    pulseData,           // ← 新增
    recordingId,         // ← 新增
    isConnected,         // ← 新增
    isRecording,         // ← 新增
    isAnalyzing,         // ← 新增
    waveformData,        // ← 新增
    recordingTime,       // ← 新增
    setShowLanding,
    setShowSettings,
    setShowSidebar,
    updateSettings,
    handleStartConversation,
    handleSendMessage,
    handleTongueUpload,
    clearTongueData,
    handlePulseConnect,      // ← 新增
    handlePulseDisconnect,   // ← 新增
    handlePulseStart,        // ← 新增
    handlePulseStop,         // ← 新增
    handlePulseAnalyze,      // ← 新增
    clearPulseData           // ← 新增
  } = useApp();

  const {
    isRecording: isAudioRecording,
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

  const handleTongueUploadWithAutoPlay = async (imageBlob) => {
    try {
      const result = await handleTongueUpload(imageBlob);
      
      if (result?.shouldAutoPlay && result?.audioUrl) {
        setTimeout(() => {
          autoPlay(result.audioUrl);
        }, 800);
      }
      
      return result;
    } catch (error) {
      console.error('❌ 舌诊上传失败:', error);
      throw error;
    }
  };

  // 脉诊分析带自动播放
  const handlePulseAnalyzeWithAutoPlay = async () => {
    try {
      const result = await handlePulseAnalyze();
      
      if (result?.shouldAutoPlay && result?.audioUrl) {
        setTimeout(() => {
          autoPlay(result.audioUrl);
        }, 800);
      }
      
      return result;
    } catch (error) {
      console.error('❌ 脉诊分析失败:', error);
    }
  };

  if (showLanding) {
    return <Landing onEnter={() => setShowLanding(false)} />;
  }

  return (
    <div className="app-container">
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

      <main className="main-content">
        <Chat
          messages={messages}
          isLoading={isLoading}
          sessionStarted={sessionStarted}
          showTimestamp={settings.showTimestamp}
          isRecording={isAudioRecording}
          audioBlob={audioBlob}
          playingId={playingId}
          onStartRecording={handleRecord}
          onStopRecording={stopRecording}
          onSend={handleSend}
          onClearAudio={clearAudio}
          onTogglePlay={handleTogglePlay}
        />

        {showSidebar && (
          <Sidebar
            diagnosis={diagnosis}
            tongueData={tongueData}
            pulseData={pulseData}
            isConnected={isConnected}
            isRecording={isRecording}
            isAnalyzing={isAnalyzing}
            waveformData={waveformData}
            recordingTime={recordingTime}
            recordingId={recordingId}
            sessionStarted={sessionStarted}
            onTongueCapture={handleTongueCapture}
            onTongueUpload={handleTongueUploadWithAutoPlay}
            onPulseConnect={handlePulseConnect}
            onPulseDisconnect={handlePulseDisconnect}
            onPulseStart={handlePulseStart}
            onPulseStop={handlePulseStop}
            onPulseAnalyze={handlePulseAnalyzeWithAutoPlay}
          />
        )}
      </main>

      <Settings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onUpdate={updateSettings}
      />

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