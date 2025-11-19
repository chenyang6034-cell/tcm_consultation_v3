import React, { useRef, useState } from 'react';
import { Camera, Upload, Eye, EyeOff, AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import CameraModal from './CameraModal';

const TongueDiagnosis = ({ tongueData, onCapture, onUpload, sessionStarted }) => {
  const fileInputRef = useRef(null);
  
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [isImageVisible, setIsImageVisible] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // 检查是否可以操作
  const checkCanOperate = () => {
    if (!sessionStarted) {
      alert('请先开始问诊后再上传舌诊图像');
      return false;
    }
    return true;
  };

  // 打开摄像头弹窗
  const openCameraModal = () => {
    if (!checkCanOperate()) return;
    setShowCameraModal(true);
  };

  // 关闭摄像头弹窗
  const closeCameraModal = () => {
    setShowCameraModal(false);
  };

  // 处理拍照完成
  const handleCameraCapture = (imageBlob) => {
    console.log('📸 收到拍照结果');
    setCapturedImage(imageBlob);
    setIsImageVisible(false);
    // 自动上传
    handleUpload(imageBlob);
  };

  // 上传图片
  const handleUpload = async (imageBlob) => {
    if (!checkCanOperate()) return;

    console.log('📤 TongueDiagnosis: 开始上传');
    setIsProcessing(true);
    
    try {
      await onUpload(imageBlob);
      console.log('✅ TongueDiagnosis: 上传成功');
    } catch (error) {
      console.error('❌ TongueDiagnosis: 上传失败:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  // 文件选择上传
  const handleFileUpload = (e) => {
    if (!checkCanOperate()) {
      e.target.value = '';
      return;
    }

    const file = e.target.files?.[0];
    if (file) {
      setCapturedImage(file);
      setIsImageVisible(false);
      handleUpload(file);
    }
  };

  // 触发文件选择
  const triggerFileSelect = () => {
    if (!checkCanOperate()) return;
    fileInputRef.current?.click();
  };

  // 重新拍摄
  const resetCapture = () => {
    setCapturedImage(null);
    setIsImageVisible(false);
    if (onCapture) onCapture(null);
  };

  return (
    <div className="tongue-diagnosis-container">
      {/* 上半部分：图像显示区域 */}
      <div className="tongue-capture-section">
        {/* 未开始会话的锁定状态 */}
        {!sessionStarted && !capturedImage && (
          <div className="tongue-locked-state">
            <Lock size={48} className="lock-icon" />
            <p className="lock-message">请先开始问诊</p>
            <p className="lock-hint">完成初始症状描述后即可上传舌诊图像</p>
          </div>
        )}

        {/* 已开始会话但未拍照 */}
        {sessionStarted && !capturedImage && (
          <div className="tongue-preview-placeholder">
            <Camera size={48} className="tongue-icon" />
            <p className="tongue-hint">点击下方按钮开始拍摄</p>
          </div>
        )}

        {/* 已拍照图片 */}
        {capturedImage && (
          <div className="tongue-image-container">
            {!isImageVisible ? (
              <div className="tongue-privacy-cover" onClick={() => setIsImageVisible(true)}>
                <EyeOff size={40} />
                <p>点击查看图片</p>
                <span className="privacy-hint">图片已隐藏</span>
              </div>
            ) : (
              <div className="tongue-image-wrapper">
                <img 
                  src={URL.createObjectURL(capturedImage)} 
                  alt="舌诊照片"
                  className="tongue-image"
                />
                <button 
                  className="tongue-hide-btn"
                  onClick={() => setIsImageVisible(false)}
                >
                  <Eye size={20} />
                  隐藏
                </button>
              </div>
            )}
          </div>
        )}

        {/* 操作按钮 */}
        <div className="tongue-actions">
          {!capturedImage && (
            <>
              <button 
                className={`btn ${sessionStarted ? 'btn-primary' : 'btn-disabled'}`}
                onClick={openCameraModal}
                disabled={!sessionStarted}
              >
                <Camera size={20} />
                {sessionStarted ? '开始拍照' : '开始拍照(需先问诊)'}
              </button>
              <button 
                className={`btn ${sessionStarted ? 'btn-secondary' : 'btn-disabled'}`}
                onClick={triggerFileSelect}
                disabled={!sessionStarted}
              >
                <Upload size={20} />
                {sessionStarted ? '上传照片' : '上传照片(需先问诊)'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </>
          )}

          {capturedImage && !isProcessing && (
            <button className="btn btn-secondary" onClick={resetCapture}>
              重新拍摄
            </button>
          )}
        </div>
      </div>

      {/* 下半部分：引导或诊断结果 */}
      <div className="tongue-info-section">
        {isProcessing ? (
          <div className="tongue-processing">
            <div className="loading-spinner"></div>
            <p>正在分析舌诊图像...</p>
          </div>
        ) : tongueData ? (
          <TongueAnalysisResult data={tongueData} />
        ) : (
          <TongueGuide sessionStarted={sessionStarted} />
        )}
      </div>

      {/* 摄像头弹窗 */}
      <CameraModal
        isOpen={showCameraModal}
        onClose={closeCameraModal}
        onCapture={handleCameraCapture}
      />
    </div>
  );
};

// 舌诊引导组件
const TongueGuide = ({ sessionStarted }) => (
  <div className="tongue-guide">
    <div className="guide-header">
      <AlertCircle size={20} />
      <h3>拍摄指南</h3>
    </div>
    
    {!sessionStarted && (
      <div className="guide-notice">
        <Lock size={24} />
        <p>请先开始问诊，完成初始症状描述后再上传舌诊图像</p>
      </div>
    )}

    <div className="guide-animation">
      <img 
        src="/tongue-guide.gif" 
        alt="舌诊拍摄示意图"
        className="guide-gif"
        onError={(e) => {
          e.target.style.display = 'none';
          e.target.nextSibling.style.display = 'flex';
        }}
      />
      <div className="guide-placeholder" style={{ display: 'none' }}>
        <div className="tongue-outline"></div>
        <p>舌头位置示意</p>
      </div>
    </div>

    <div className="guide-tips">
      <div className="guide-tip">
        <CheckCircle2 size={16} />
        <span>在自然光线下拍摄</span>
      </div>
      <div className="guide-tip">
        <CheckCircle2 size={16} />
        <span>伸出舌头，尽量平展</span>
      </div>
      <div className="guide-tip">
        <CheckCircle2 size={16} />
        <span>保证舌面清晰可见</span>
      </div>
      <div className="guide-tip">
        <CheckCircle2 size={16} />
        <span>避免舌头过于紧张</span>
      </div>
    </div>
  </div>
);

// 舌诊分析结果组件
const TongueAnalysisResult = ({ data }) => (
  <div className="tongue-analysis-result">
    <div className="analysis-header">
      <CheckCircle2 size={20} className="success-icon" />
      <h3>分析完成</h3>
    </div>

    {data.tcm_description && (
      <div className="analysis-card primary">
        <h4>中医描述</h4>
        <p>{data.tcm_description}</p>
      </div>
    )}

    {data.features && Object.keys(data.features).length > 0 && (
      <div className="analysis-card">
        <h4>检测特征</h4>
        <div className="feature-tags">
          {Object.entries(data.features).map(([category, items]) => (
            items.map((item, idx) => (
              <span key={`${category}-${idx}`} className="feature-tag">
                {item.class_name_zh}
              </span>
            ))
          ))}
        </div>
      </div>
    )}

    {data.clinical_analysis?.possible_syndromes && (
      <div className="analysis-card syndrome">
        <h4>推测证型</h4>
        {data.clinical_analysis.possible_syndromes.slice(0, 3).map((syndrome, idx) => (
          <div key={idx} className="syndrome-item">
            <span className="syndrome-name">{syndrome.syndrome}</span>
            <span className="syndrome-confidence">{(syndrome.confidence * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>
    )}

    {data.clinical_analysis?.health_advice && (
      <div className="analysis-card advice">
        <h4>调理建议</h4>
        <ul>
          {data.clinical_analysis.health_advice.map((advice, idx) => (
            <li key={idx}>{advice}</li>
          ))}
        </ul>
      </div>
    )}

    <div className="analysis-stats">
      <div className="stat-item">
        <span className="stat-label">检测特征数</span>
        <span className="stat-value">{data.detection_count || 0}</span>
      </div>
      <div className="stat-item">
        <span className="stat-label">置信度阈值</span>
        <span className="stat-value">{((data.confidence_threshold || 0.25) * 100).toFixed(0)}%</span>
      </div>
    </div>
  </div>
);

export default TongueDiagnosis;