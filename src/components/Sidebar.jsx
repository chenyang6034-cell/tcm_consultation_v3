import React, { useState } from 'react';
import { FileText, Camera, Activity } from 'lucide-react';
import Diagnosis from './Diagnosis';
import TongueDiagnosis from './TongueDiagnosis';
import PulseDiagnosis from './PulseDiagnosis';  // ← 新增

const Sidebar = ({ 
  diagnosis, 
  tongueData, 
  pulseData,           // ← 新增
  isConnected,         // ← 新增
  isRecording,         // ← 新增
  isAnalyzing,         // ← 新增
  waveformData,        // ← 新增
  recordingTime,       // ← 新增
  recordingId,         // ← 新增
  sessionStarted,
  onTongueCapture,
  onTongueUpload,
  onPulseConnect,      // ← 新增
  onPulseDisconnect,   // ← 新增
  onPulseStart,        // ← 新增
  onPulseStop,         // ← 新增
  onPulseAnalyze       // ← 新增
}) => {
  const [activeTab, setActiveTab] = useState('tongue');

  return (
    <div className="sidebar">
      {/* Tab 切换 */}
      <div className="sidebar-tabs">
        {/* 舌诊标签页 */}
        <button
          className={`sidebar-tab ${activeTab === 'tongue' ? 'active' : ''}`}
          onClick={() => setActiveTab('tongue')}
        >
          <Camera size={18} />
          <span>舌诊分析</span>
          {!sessionStarted && (
            <span className="tab-badge">需问诊</span>
          )}
        </button>
        
        {/* 脉诊标签页（新增）*/}
        <button
          className={`sidebar-tab ${activeTab === 'pulse' ? 'active' : ''}`}
          onClick={() => setActiveTab('pulse')}
        >
          <Activity size={18} />
          <span>脉诊分析</span>
          {!sessionStarted && (
            <span className="tab-badge">需问诊</span>
          )}
        </button>
        
        {/* 问诊报告标签页 */}
        <button
          className={`sidebar-tab ${activeTab === 'diagnosis' ? 'active' : ''}`}
          onClick={() => setActiveTab('diagnosis')}
        >
          <FileText size={18} />
          <span>问诊报告</span>
        </button>
      </div>

      {/* 内容区域 */}
      <div className="sidebar-content-wrapper">
        {activeTab === 'tongue' && (
          <TongueDiagnosis 
            tongueData={tongueData}
            sessionStarted={sessionStarted}
            onCapture={onTongueCapture}
            onUpload={onTongueUpload}
          />
        )}
        
        {activeTab === 'pulse' && (
          <PulseDiagnosis 
            pulseData={pulseData}
            isConnected={isConnected}
            isRecording={isRecording}
            isAnalyzing={isAnalyzing}
            waveformData={waveformData}
            recordingTime={recordingTime}
            recordingId={recordingId}
            sessionStarted={sessionStarted}
            onConnect={onPulseConnect}
            onDisconnect={onPulseDisconnect}
            onStartRecording={onPulseStart}
            onStopRecording={onPulseStop}
            onAnalyze={onPulseAnalyze}
          />
        )}
        
        {activeTab === 'diagnosis' && (
          <Diagnosis diagnosis={diagnosis} tongueData={tongueData} />
        )}
      </div>
    </div>
  );
};

export default Sidebar;