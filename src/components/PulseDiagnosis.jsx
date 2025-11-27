import React, { useRef, useEffect } from 'react';
import { Activity, Play, Square, Loader, CheckCircle2, AlertCircle, Lock } from 'lucide-react';

const PulseDiagnosis = ({ 
  pulseData, 
  isConnected,
  isRecording,
  isAnalyzing,
  waveformData,
  recordingTime,
  recordingId,
  sessionStarted,
  onConnect,
  onDisconnect,
  onStartRecording,
  onStopRecording,
  onAnalyze
}) => {
  const canvasRef = useRef(null);

  // 绘制波形
  useEffect(() => {
    if (!canvasRef.current || waveformData.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // 清空画布
    ctx.fillStyle = '#f0fdfa';
    ctx.fillRect(0, 0, width, height);

    // 绘制网格
    ctx.strokeStyle = 'rgba(20, 184, 166, 0.1)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i < height; i += 20) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
      ctx.stroke();
    }

    for (let i = 0; i < width; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }

    // 绘制波形
    if (waveformData.length > 1) {
      ctx.strokeStyle = '#14b8a6';
      ctx.lineWidth = 2;
      ctx.beginPath();

      const step = width / Math.min(waveformData.length, 200);
      const dataToShow = waveformData.slice(-200);

      dataToShow.forEach((point, index) => {
        const x = index * step;
        const y = height - (point.value / 100 * height);
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();
    }

    // 绘制中心线
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    ctx.setLineDash([]);

  }, [waveformData]);

  // 格式化时间
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 检查是否可以操作
  const canOperate = sessionStarted;

  // ✅ 新增：判断是否录制已完成（有 recordingId 但不在录制中）
  const isRecordingCompleted = recordingId && !isRecording;

  return (
    <div className="pulse-diagnosis-container">
      {/* 上半部分：波形显示区域 */}
      <div className="pulse-waveform-section">
        {/* 未开始会话的锁定状态 */}
        {!canOperate && !recordingId && (
          <div className="pulse-locked-state">
            <Lock size={48} className="lock-icon" />
            <p className="lock-message">请先开始问诊</p>
            <p className="lock-hint">完成初始症状描述后即可进行脉诊</p>
          </div>
        )}

        {/* 已开始会话但未录制 */}
        {canOperate && !recordingId && !isRecording && (
          <div className="pulse-preview-placeholder">
            <Activity size={48} className="pulse-icon" />
            <p className="pulse-hint">准备开始脉诊检测</p>
            {!isConnected && (
              <p className="pulse-sub-hint">首先需要连接脉诊设备</p>
            )}
          </div>
        )}

        {/* 波形显示 */}
        {(isRecording || recordingId) && (
          <div className="pulse-waveform-display">
            <canvas 
              ref={canvasRef}
              width={600}
              height={240}
              className="pulse-canvas"
            />
            
            {/* ✅ 修复：只在录制中显示录制指示器 */}
            {isRecording && (
              <div className="pulse-recording-overlay">
                <div className="recording-indicator">
                  <div className="recording-dot"></div>
                  <span>录制中</span>
                </div>
                <div className="recording-time">{formatTime(recordingTime)}</div>
              </div>
            )}

            {/* ✅ 新增：录制完成提示 */}
            {isRecordingCompleted && !pulseData && !isAnalyzing && (
              <div className="pulse-recording-overlay">
                <div className="recording-time" style={{
                  background: 'rgba(16, 185, 129, 0.9)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.5rem'
                }}>
                  <CheckCircle2 size={20} />
                  <span>录制完成 · {formatTime(recordingTime)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 控制按钮 */}
        <div className="pulse-actions">
          {/* 连接/断开设备 */}
          {!isRecording && !recordingId && (
            <>
              {!isConnected ? (
                <button 
                  className={`btn ${canOperate ? 'btn-primary' : 'btn-disabled'}`}
                  onClick={onConnect}
                  disabled={!canOperate}
                >
                  <Activity size={20} />
                  {canOperate ? '连接设备' : '连接设备(需先问诊)'}
                </button>
              ) : (
                <button 
                  className="btn btn-secondary"
                  onClick={onDisconnect}
                >
                  断开设备
                </button>
              )}
            </>
          )}

          {/* 开始/停止录制 */}
          {isConnected && !recordingId && (
            <>
              {!isRecording ? (
                <button 
                  className="btn btn-primary"
                  onClick={onStartRecording}
                >
                  <Play size={20} />
                  开始录制
                </button>
              ) : (
                <button 
                  className="btn btn-danger"
                  onClick={onStopRecording}
                >
                  <Square size={20} />
                  停止录制
                </button>
              )}
            </>
          )}

          {/* ✅ 修复：录制完成后显示分析按钮 */}
          {isRecordingCompleted && !pulseData && !isAnalyzing && (
            <>
              <button 
                className="btn btn-primary"
                onClick={onAnalyze}
              >
                <Activity size={20} />
                开始分析
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  // 重新录制
                  window.location.reload(); // 简单方式，或者调用 clearPulseData
                }}
              >
                重新录制
              </button>
            </>
          )}

          {/* 分析中提示 */}
          {isAnalyzing && (
            <div className="pulse-analyzing">
              <Loader size={20} className="spin-icon" />
              <span>分析中...</span>
            </div>
          )}
        </div>
      </div>

      {/* 下半部分：引导或分析结果 */}
      <div className="pulse-info-section">
        {isAnalyzing ? (
          <div className="pulse-processing">
            <div className="loading-spinner"></div>
            <p>正在分析脉象数据...</p>
          </div>
        ) : pulseData ? (
          <PulseAnalysisResult data={pulseData} />
        ) : (
          <PulseGuide 
            sessionStarted={canOperate} 
            isConnected={isConnected}
            isRecordingCompleted={isRecordingCompleted}
          />
        )}
      </div>
    </div>
  );
};

// 脉诊引导组件
const PulseGuide = ({ sessionStarted, isConnected, isRecordingCompleted }) => (
  <div className="pulse-guide">
    <div className="guide-header">
      <AlertCircle size={20} />
      <h3>脉诊指南</h3>
    </div>
    
    {!sessionStarted && (
      <div className="guide-notice">
        <Lock size={24} />
        <p>请先开始问诊，完成初始症状描述后再进行脉诊</p>
      </div>
    )}

    {sessionStarted && !isConnected && (
      <div className="guide-notice" style={{
        background: 'linear-gradient(135deg, rgba(254, 243, 199, 0.8), rgba(253, 230, 138, 0.8))',
        borderColor: 'rgba(251, 191, 36, 0.3)'
      }}>
        <Activity size={24} />
        <p>请先连接脉诊设备，确保设备正常工作</p>
      </div>
    )}

    {isRecordingCompleted && (
      <div className="guide-notice" style={{
        background: 'linear-gradient(135deg, rgba(236, 253, 245, 0.8), rgba(209, 250, 229, 0.8))',
        borderColor: 'rgba(16, 185, 129, 0.3)'
      }}>
        <CheckCircle2 size={24} />
        <p>录制已完成！点击"开始分析"按钮查看脉诊结果</p>
      </div>
    )}

    <div className="guide-tips">
      <div className="guide-tip">
        <CheckCircle2 size={16} />
        <span>保持手臂放松，手腕平放</span>
      </div>
      <div className="guide-tip">
        <CheckCircle2 size={16} />
        <span>将手指轻轻放在脉诊设备上</span>
      </div>
      <div className="guide-tip">
        <CheckCircle2 size={16} />
        <span>保持安静，避免说话和移动</span>
      </div>
      <div className="guide-tip">
        <CheckCircle2 size={16} />
        <span>录制时长建议60秒以上</span>
      </div>
    </div>

    <div className="guide-animation">
      <div className="pulse-wave-demo">
        <div className="wave-line"></div>
        <div className="wave-line"></div>
        <div className="wave-line"></div>
      </div>
    </div>
  </div>
);

// 脉诊分析结果组件
const PulseAnalysisResult = ({ data }) => {
  console.log('📊 PulseAnalysisResult 收到数据:', data);

  // 检查数据是否有效
  if (!data) {
    return (
      <div className="pulse-analysis-result">
        <div className="analysis-header">
          <AlertCircle size={20} />
          <h3>暂无分析结果</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="pulse-analysis-result">
      <div className="analysis-header">
        <CheckCircle2 size={20} className="success-icon" />
        <h3>脉象分析完成</h3>
      </div>

      {data.pulse_type && (
        <div className="analysis-card primary">
          <h4>脉象类型</h4>
          <p className="pulse-type-name">{data.pulse_type}</p>
        </div>
      )}

      {data.tcm_description && (
        <div className="analysis-card">
          <h4>中医描述</h4>
          <p>{data.tcm_description}</p>
        </div>
      )}

      {/* 脉象特征 */}
      {(data.pulse_position || data.pulse_rate || data.pulse_strength || data.pulse_shape) && (
        <div className="pulse-features-grid">
          {data.pulse_position && (
            <div className="feature-item">
              <span className="feature-label">脉位</span>
              <span className="feature-value">{data.pulse_position}</span>
            </div>
          )}
          {data.pulse_rate && (
            <div className="feature-item">
              <span className="feature-label">脉率</span>
              <span className="feature-value">{data.pulse_rate}</span>
            </div>
          )}
          {data.pulse_strength && (
            <div className="feature-item">
              <span className="feature-label">脉力</span>
              <span className="feature-value">{data.pulse_strength}</span>
            </div>
          )}
          {data.pulse_shape && (
            <div className="feature-item">
              <span className="feature-label">脉形</span>
              <span className="feature-value">{data.pulse_shape}</span>
            </div>
          )}
        </div>
      )}

      {/* 临床意义 */}
      {data.clinical_analysis && (
        <>
          {data.clinical_analysis.possible_syndromes && 
           data.clinical_analysis.possible_syndromes.length > 0 && (
            <div className="analysis-card syndrome">
              <h4>推测证型</h4>
              <div className="syndrome-list">
                {data.clinical_analysis.possible_syndromes.slice(0, 3).map((syndrome, idx) => (
                  <div key={idx} className="syndrome-tag">
                    {typeof syndrome === 'string' ? syndrome : syndrome.name || syndrome}
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.clinical_analysis.health_advice && 
           data.clinical_analysis.health_advice.length > 0 && (
            <div className="analysis-card advice">
              <h4>调理建议</h4>
              <ul>
                {data.clinical_analysis.health_advice.map((advice, idx) => (
                  <li key={idx}>{advice}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {/* 量化指标 */}
      {data.metrics && (
        <div className="analysis-stats">
          {data.metrics.heart_rate && (
            <div className="stat-item">
              <span className="stat-label">心率</span>
              <span className="stat-value">{data.metrics.heart_rate.toFixed(0)} bpm</span>
            </div>
          )}
          {data.metrics.heart_rate_variability && (
            <div className="stat-item">
              <span className="stat-label">HRV</span>
              <span className="stat-value">{data.metrics.heart_rate_variability.toFixed(1)} ms</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PulseDiagnosis;