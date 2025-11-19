import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, AlertCircle } from 'lucide-react';

const CameraModal = ({ isOpen, onClose, onCapture }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(null);

  // 启动摄像头
  useEffect(() => {
    if (!isOpen) {
      // 关闭弹窗时清理资源
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setIsReady(false);
      setError(null);
      return;
    }

    // 打开弹窗时启动摄像头
    const startCamera = async () => {
      try {
        console.log('🎥 弹窗：请求摄像头权限...');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });

        console.log('✅ 弹窗：摄像头权限获取成功');
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          
          videoRef.current.onloadedmetadata = async () => {
            console.log('📊 弹窗：视频元数据已加载');
            try {
              await videoRef.current.play();
              console.log('▶️ 弹窗：视频开始播放');
              setIsReady(true);
            } catch (playError) {
              console.error('❌ 弹窗：视频播放失败:', playError);
              setError('视频播放失败');
            }
          };
        }
      } catch (err) {
        console.error('❌ 弹窗：摄像头启动失败:', err);
        setError(err.message || '无法访问摄像头');
      }
    };

    startCamera();

    // 清理函数
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen]);

  // 拍照
  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) {
      console.error('❌ 弹窗：视频或画布引用不存在');
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video.videoWidth === 0 || video.videoHeight === 0) {
      console.error('❌ 弹窗：视频尺寸无效');
      alert('摄像头画面未就绪，请稍后再试');
      return;
    }

    console.log('📸 弹窗：开始拍照');
    console.log('视频尺寸:', video.videoWidth, 'x', video.videoHeight);

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        console.log('✅ 弹窗：照片捕获成功');
        onCapture(blob);
        handleClose();
      } else {
        console.error('❌ 弹窗：照片捕获失败');
        alert('照片捕获失败，请重试');
      }
    }, 'image/jpeg', 0.9);
  };

  // 关闭弹窗
  const handleClose = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsReady(false);
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="camera-modal-overlay" onClick={handleClose}>
      <div className="camera-modal" onClick={(e) => e.stopPropagation()}>
        {/* 头部 */}
        <div className="camera-modal-header">
          <div className="camera-modal-title">
            <Camera size={24} />
            <h2>舌诊拍照</h2>
          </div>
          <button onClick={handleClose} className="camera-modal-close">
            <X size={24} />
          </button>
        </div>

        {/* 视频区域 */}
        <div className="camera-modal-video-container">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="camera-modal-video"
          />
          
          {/* 对准框 */}
          {isReady && (
            <div className="camera-modal-overlay-frame">
              <div className="camera-frame"></div>
              <p className="camera-hint">请将舌头对准框内</p>
            </div>
          )}

          {/* 加载提示 */}
          {!isReady && !error && (
            <div className="camera-loading">
              <div className="loading-spinner"></div>
              <p>正在启动摄像头...</p>
            </div>
          )}

          {/* 错误提示 */}
          {error && (
            <div className="camera-error-overlay">
              <AlertCircle size={48} />
              <p>{error}</p>
              <button onClick={handleClose} className="btn btn-secondary">
                关闭
              </button>
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        {isReady && !error && (
          <div className="camera-modal-footer">
            <button onClick={handleClose} className="btn btn-secondary">
              取消
            </button>
            <button onClick={handleCapture} className="btn btn-primary btn-large">
              <Camera size={20} />
              拍摄
            </button>
          </div>
        )}

        {/* 隐藏的画布 */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  );
};

export default CameraModal;