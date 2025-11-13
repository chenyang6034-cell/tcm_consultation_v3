import { useState, useRef, useEffect } from 'react';
import APIService from '../services/api';
import { loadSettings, saveSettings, createAudioURL } from '../utils';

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
    
    // 操作
    setShowLanding,
    setShowSettings,
    setShowSidebar,
    updateSettings,
    handleStartConversation,
    handleSendMessage,
    handleGetDiagnosis
  };
};