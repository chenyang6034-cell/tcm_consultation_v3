import { useState, useRef, useEffect } from 'react';
import APIService from '../services/api';
import { loadSettings, saveSettings, createAudioURL } from '../utils';
import { useTongue } from './useTongue';

export const useApp = () => {
  // ==================== 状态管理 ====================
  const [showLanding, setShowLanding] = useState(true);
  const [messages, setMessages] = useState([]);
  const [patientId, setPatientId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [diagnosis, setDiagnosis] = useState(null);
  const [settings, setSettings] = useState(loadSettings());
  const [showSettings, setShowSettings] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);

  const apiServiceRef = useRef(new APIService(settings.apiUrl));

  // 舌诊相关
  const {
    tongueData,
    tongueImage,
    isUploading,
    uploadTongueImage,
    clearTongueData
  } = useTongue(apiServiceRef.current);

  // ==================== 副作用 ====================
  useEffect(() => {
    apiServiceRef.current.setBaseUrl(settings.apiUrl);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  // ==================== 辅助函数 ====================
  const addMessage = (message) => {
    setMessages(prev => [...prev, { ...message, id: Date.now() + Math.random() }]);
  };

  // ==================== 舌诊处理 ====================
  const handleTongueUpload = async (imageBlob) => {
    // 检查是否已开始会话
    if (!sessionStarted || !patientId) {
      alert('请先开始问诊后再上传舌诊图像');
      throw new Error('请先开始问诊后再上传舌诊图像');
    }

    console.log('📤 handleTongueUpload: 开始处理舌诊上传');

    try {
      const result = await uploadTongueImage(imageBlob, patientId);
      console.log('✅ handleTongueUpload: uploadTongueImage 返回结果:', result);
      
      // 添加系统消息
      addMessage({
        text: '🔸 舌诊照片已上传，分析完成',
        isDoctor: true,
        timestamp: new Date(),
        isSystem: true
      });

      // 如果后端返回了下一个问题和音频，添加到消息中
      if (result.responseData?.doctor_next_question) {
        console.log('💬 添加医生回复消息');
        console.log('  - 文本:', result.responseData.doctor_next_question.substring(0, 50) + '...');
        console.log('  - 音频URL:', result.audioUrl ? '✓' : '✗');
        console.log('  - 音频时长:', result.responseData.audio_duration);
        
        setTimeout(() => {
          addMessage({
            text: result.responseData.doctor_next_question,
            isDoctor: true,
            timestamp: new Date(),
            audioUrl: result.audioUrl,
            audioInfo: result.finalBlob ? {
              duration: result.responseData.audio_duration || 0,
              size: result.finalBlob.size
            } : undefined
          });
        }, 500);
      }

      // 返回格式与其他音频响应一致
      const returnValue = { 
        audioUrl: result.audioUrl, 
        shouldAutoPlay: settings.autoPlay 
      };
      
      console.log('✅ handleTongueUpload: 返回结果');
      console.log('  - audioUrl:', returnValue.audioUrl ? '✓' : '✗');
      console.log('  - shouldAutoPlay:', returnValue.shouldAutoPlay);
      
      return returnValue;
    } catch (error) {
      console.error('❌ handleTongueUpload: 失败:', error);
      alert('舌诊上传失败: ' + error.message);
      throw error;
    }
  };

  // ==================== 核心业务逻辑 ====================
  const handleStartConversation = async (audioBlob) => {
    if (!audioBlob) {
      alert('请先录音');
      return;
    }

    setIsLoading(true);

    try {
      const { audioUrl, responseData, finalBlob } = await apiServiceRef.current.startConversation(audioBlob);

      addMessage({
        text: responseData.patient_input_text || '(患者初始主诉)',
        isDoctor: false,
        timestamp: new Date(),
        audioUrl: createAudioURL(audioBlob)
      });

      setTimeout(() => {
        addMessage({
          text: responseData.doctor_response_text || '医生回复',
          isDoctor: true,
          timestamp: new Date(),
          audioUrl: audioUrl,
          audioInfo: {
            duration: responseData.audio_duration || 0,
            size: finalBlob.size
          }
        });
      }, 500);

      setPatientId(responseData.patient_id);
      setSessionStarted(true);

      return { audioUrl, shouldAutoPlay: settings.autoPlay };

    } catch (error) {
      console.error('开始对话失败:', error);
      alert('开始对话失败: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (audioBlob) => {
    if (!audioBlob || !patientId) return;

    setIsLoading(true);

    try {
      const { audioUrl, responseData, finalBlob } = await apiServiceRef.current.sendMessage(patientId, audioBlob);

      addMessage({
        text: responseData.patient_input_text || '(患者回复)',
        isDoctor: false,
        timestamp: new Date(),
        audioUrl: createAudioURL(audioBlob),
        asrConfidence: responseData.asr_confidence
      });

      setTimeout(() => {
        addMessage({
          text: responseData.doctor_response_text || '医生回复',
          isDoctor: true,
          timestamp: new Date(),
          audioUrl: audioUrl,
          audioInfo: {
            duration: responseData.audio_duration || 0,
            size: finalBlob.size
          }
        });

        if (responseData.is_complete) {
          setTimeout(() => {
            addMessage({
              text: '✅ 问诊信息收集完成,正在生成诊断报告...',
              isDoctor: true,
              timestamp: new Date(),
              isSystem: true
            });
            handleGetDiagnosis();
          }, 1000);
        }
      }, 500);

      return { audioUrl, shouldAutoPlay: settings.autoPlay };

    } catch (error) {
      console.error('发送消息失败:', error);
      alert('发送失败: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetDiagnosis = async () => {
    if (!patientId) return;

    setIsLoading(true);

    try {
      const { audioUrl, responseData, finalBlob } = await apiServiceRef.current.getDiagnosis(patientId);

      setDiagnosis({
        ...responseData.diagnosis,
        completeness_score: responseData.completeness_score,
        patient_info: responseData.patient_info
      });
      
      addMessage({
        text: '📋 诊断报告已生成,您可以查看右侧面板或点击播放收听完整报告',
        isDoctor: true,
        timestamp: new Date(),
        audioUrl: audioUrl,
        audioInfo: {
          duration: responseData.audio_duration || 0,
          size: finalBlob.size
        }
      });

      return { audioUrl, shouldAutoPlay: settings.autoPlay };

    } catch (error) {
      console.error('获取诊断失败:', error);
      alert('获取诊断失败: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  return {
    // 状态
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
    
    // 操作
    setShowLanding,
    setShowSettings,
    setShowSidebar,
    updateSettings,
    handleStartConversation,
    handleSendMessage,
    handleGetDiagnosis,
    handleTongueUpload,
    clearTongueData
  };
};