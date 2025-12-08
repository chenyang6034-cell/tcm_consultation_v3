import { useState, useCallback, useRef, useEffect } from 'react';

export const usePulse = (apiService) => {
  const [pulseData, setPulseData] = useState(null);
  const [recordingId, setRecordingId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [waveformData, setWaveformData] = useState([]);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const timerRef = useRef(null);
  const pollingRef = useRef(null);
  const autoStopTimerRef = useRef(null); // 新增：自动停止定时器

  // 清理定时器
  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
  }, []);

  // 连接设备
  const connectDevice = useCallback(async () => {
    console.log('🔌 连接脉诊设备...');
    try {
      const result = await apiService.connectPulseDevice();
      if (result.success) {
        setIsConnected(true);
        console.log('✅ 设备连接成功');
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ 设备连接失败:', error);
      throw error;
    }
  }, [apiService]);

  // 断开设备
  const disconnectDevice = useCallback(async () => {
    console.log('🔌 断开脉诊设备...');
    clearTimers();
    try {
      await apiService.disconnectPulseDevice();
      setIsConnected(false);
      setIsRecording(false);
      setRecordingTime(0);
      console.log('✅ 设备已断开');
    } catch (error) {
      console.error('❌ 设备断开失败:', error);
    }
  }, [apiService, clearTimers]);

  // 开始录制
  const startRecording = useCallback(async (patientId, duration = 60) => {
    if (!patientId) {
      throw new Error('请先开始问诊后再进行脉诊');
    }

    console.log('🎙️ 开始脉诊录制...');
    setRecordingTime(0);
    setWaveformData([]);

    try {
      const result = await apiService.startPulseRecording(patientId, duration);
      
      if (result.success) {
        setRecordingId(result.recording_id);
        setIsRecording(true);

        // 启动计时器
        timerRef.current = setInterval(() => {
          setRecordingTime(prev => {
            const newTime = prev + 1;
            // 如果达到最大时长，自动停止（前端保护）
            if (newTime >= duration) {
              console.log('⏰ 达到最大录制时长，准备停止');
            }
            return newTime;
          });
        }, 1000);

        // 启动波形数据轮询
        pollingRef.current = setInterval(async () => {
          try {
            const status = await apiService.getPulseRecordingStatus();
            if (status.is_recording && status.data_points > 0) {
              // 模拟波形数据（实际应该从API获取）
              const newPoint = {
                time: status.elapsed_time || 0,
                value: 50 + Math.sin(Date.now() / 500) * 30 + Math.random() * 10
              };
              setWaveformData(prev => [...prev.slice(-200), newPoint]);
            }
          } catch (err) {
            console.warn('轮询波形数据失败:', err);
          }
        }, 100);

        // 新增：设置自动停止定时器（在 duration 秒后自动停止录制）
        autoStopTimerRef.current = setTimeout(async () => {
          console.log('⏰ 录制时间到，自动停止录制');
          
          // 先清理定时器，避免重复触发
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
            pollingRef.current = null;
          }
          
          const maxRetries = 3;
          let retryCount = 0;
          let stopSuccess = false;
          
          // 重试机制
          while (retryCount < maxRetries && !stopSuccess) {
            try {
              console.log(`🔄 尝试停止录制 (${retryCount + 1}/${maxRetries})...`);
              await apiService.stopPulseRecording();
              stopSuccess = true;
              console.log('✅ 自动停止录制成功');
            } catch (error) {
              retryCount++;
              console.error(`❌ 停止录制失败 (${retryCount}/${maxRetries}):`, error);
              
              if (retryCount < maxRetries) {
                // 等待一段时间后重试（指数退避）
                const delay = Math.min(1000 * Math.pow(2, retryCount - 1), 5000);
                console.log(`⏳ ${delay}ms 后重试...`);
                await new Promise(resolve => setTimeout(resolve, delay));
              }
            }
          }
          
          // 无论成功与否，都强制更新前端状态，确保用户可以继续操作
          setIsRecording(false);
          console.log('📍 前端录制状态已重置');
          
          if (!stopSuccess) {
            console.warn('⚠️ 停止录制API调用失败，但前端状态已重置，用户可以继续操作');
          }
        }, duration * 1000);

        console.log('✅ 录制已开始:', result.recording_id);
        return result;
      }
    } catch (error) {
      console.error('❌ 开始录制失败:', error);
      clearTimers(); // 失败时也要清理定时器
      throw error;
    }
  }, [apiService, clearTimers]);

  // 停止录制
  const stopRecording = useCallback(async () => {
    console.log('⏹️ 停止脉诊录制...');
    clearTimers(); // 立即清理所有定时器

    try {
      const result = await apiService.stopPulseRecording();
      
      if (result.success) {
        setIsRecording(false);
        console.log('✅ 录制已停止:', result);
        return result;
      }
    } catch (error) {
      console.error('❌ 停止录制失败:', error);
      setIsRecording(false);
      throw error;
    }
  }, [apiService, clearTimers]);

  // 分析脉诊数据 - 修复版本
  const analyzePulse = useCallback(async (patientId, recordingId) => {
    if (!patientId || !recordingId) {
      throw new Error('缺少必要参数');
    }

    console.log('📊 分析脉诊数据...');
    
    // ✅ 关键修复：在开始分析前清理所有定时器
    console.log('🧹 清理录制定时器...');
    clearTimers();
    
    // 确保录制状态被重置
    if (isRecording) {
      setIsRecording(false);
      console.log('📍 重置录制状态');
    }
    
    setIsAnalyzing(true);

    try {
      const result = await apiService.analyzePulseData(patientId, recordingId);
      
      console.log('📦 收到分析结果:', result);

      // 处理响应数据
      if (result.responseData) {
        // 有 responseData 说明是标准响应格式
        const data = result.responseData;
        
        // 检查是否有分析结果
        if (data.analysis) {
          console.log('✅ 找到分析数据:', data.analysis);
          setPulseData(data.analysis);
        } else if (data.pulse_type || data.tcm_description) {
          // 直接在 responseData 中包含脉诊信息
          console.log('✅ 使用 responseData 中的脉诊信息');
          setPulseData(data);
        } else {
          console.warn('⚠️ 未找到分析数据，但请求成功');
        }

        console.log('✅ 脉诊分析完成');
        return result;
      } else {
        // 没有 responseData，可能是直接返回的分析数据
        console.log('✅ 直接使用返回数据');
        setPulseData(result);
        return result;
      }
    } catch (error) {
      console.error('❌ 脉诊分析失败:', error);
      throw error;
    } finally {
      setIsAnalyzing(false);
    }
  }, [apiService, clearTimers, isRecording]);

  // 清理脉诊数据
  const clearPulseData = useCallback(() => {
    console.log('🧹 清理脉诊数据');
    clearTimers(); // 清理数据时也清理定时器
    setPulseData(null);
    setRecordingId(null);
    setWaveformData([]);
    setRecordingTime(0);
    setIsRecording(false);
  }, [clearTimers]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      console.log('🧹 组件卸载，清理所有定时器');
      clearTimers();
    };
  }, [clearTimers]);

  return {
    pulseData,
    recordingId,
    isConnected,
    isRecording,
    isAnalyzing,
    waveformData,
    recordingTime,
    connectDevice,
    disconnectDevice,
    startRecording,
    stopRecording,
    analyzePulse,
    clearPulseData
  };
};