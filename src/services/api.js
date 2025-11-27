import { API_ENDPOINTS, decodeUTF8Base64, detectAudioFormat, createAudioURL } from '../utils';

class APIService {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  setBaseUrl(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async processResponse(response) {
    if (!response.ok) {
      throw new Error(`HTTP 错误! 状态: ${response.status}`);
    }

    const audioBlob = await response.blob();
    const detectedFormat = await detectAudioFormat(audioBlob);
    
    let finalBlob = audioBlob;
    if (detectedFormat && detectedFormat !== audioBlob.type) {
      const arrayBuffer = await audioBlob.arrayBuffer();
      finalBlob = new Blob([arrayBuffer], { type: detectedFormat });
    }
    
    const audioUrl = createAudioURL(finalBlob);
    const responseDataBase64 = response.headers.get('X-Response-Data');
    
    if (!responseDataBase64) {
      throw new Error('服务器未返回响应数据');
    }
    
    const responseDataJson = decodeUTF8Base64(responseDataBase64);
    const responseData = JSON.parse(responseDataJson);
    
    return { audioUrl, responseData, finalBlob };
  }

  async startConversation(audioBlob) {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'initial.wav');

    const response = await fetch(`${this.baseUrl}${API_ENDPOINTS.START}`, {
      method: 'POST',
      body: formData,
    });

    return this.processResponse(response);
  }

  async sendMessage(patientId, audioBlob) {
    const formData = new FormData();
    formData.append('patient_id', patientId);
    formData.append('audio', audioBlob, 'response.wav');

    const response = await fetch(`${this.baseUrl}${API_ENDPOINTS.PROCESS}`, {
      method: 'POST',
      body: formData,
    });

    return this.processResponse(response);
  }

  async getDiagnosis(patientId) {
    const response = await fetch(
      `${this.baseUrl}${API_ENDPOINTS.DIAGNOSIS}?patient_id=${patientId}`
    );

    return this.processResponse(response);
  }

  // 舌诊分析
  async analyzeTongue(imageBlob, patientId) {
    console.log('='.repeat(60));
    console.log('📸 前端：开始舌诊上传');
    console.log('📋 患者ID:', patientId);
    
    if (!patientId) {
      console.error('❌ 患者ID为空');
      throw new Error('请先开始问诊后再上传舌诊图像');
    }

    const formData = new FormData();
    formData.append('image', imageBlob, 'tongue.jpg');
    formData.append('patient_id', patientId);
    formData.append('response_format', 'audio');
    
    const response = await fetch(`${this.baseUrl}${API_ENDPOINTS.TONGUE_ANALYZE}`, {
      method: 'POST',
      body: formData,
    });

    console.log('📡 收到响应，状态码:', response.status);

    if (!response.ok) {
      throw new Error(`舌诊分析失败: ${response.status}`);
    }

    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('audio')) {
      const result = await this.processResponse(response);
      console.log('='.repeat(60));
      return result;
    } else {
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || '舌诊分析失败');
      }

      return {
        audioUrl: null,
        responseData: result,
        finalBlob: null
      };
    }
  }

  // ==================== 脉诊相关API ====================

  // 连接脉诊设备
  async connectPulseDevice() {
    const response = await fetch(`${this.baseUrl}${API_ENDPOINTS.PULSE_CONNECT}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!response.ok) {
      throw new Error('设备连接失败');
    }

    return await response.json();
  }

  // 断开脉诊设备
  async disconnectPulseDevice() {
    const response = await fetch(`${this.baseUrl}${API_ENDPOINTS.PULSE_DISCONNECT}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!response.ok) {
      throw new Error('设备断开失败');
    }

    return await response.json();
  }

  // 开始脉诊录制
  async startPulseRecording(patientId, duration = 60) {
    const response = await fetch(`${this.baseUrl}${API_ENDPOINTS.PULSE_START}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patient_id: patientId, duration })
    });

    if (!response.ok) {
      throw new Error('开始录制失败');
    }

    return await response.json();
  }

  // 停止脉诊录制
  async stopPulseRecording() {
    const response = await fetch(`${this.baseUrl}${API_ENDPOINTS.PULSE_STOP}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!response.ok) {
      throw new Error('停止录制失败');
    }

    return await response.json();
  }

  // 获取录制状态
  async getPulseRecordingStatus() {
    const response = await fetch(`${this.baseUrl}${API_ENDPOINTS.PULSE_STATUS}`, {
      method: 'GET'
    });

    if (!response.ok) {
      throw new Error('获取录制状态失败');
    }

    return await response.json();
  }

  // 分析脉诊数据 - 修复版本
  async analyzePulseData(patientId, recordingId) {
    console.log('='.repeat(60));
    console.log('📊 前端：开始脉诊分析');
    console.log('📋 患者ID:', patientId);
    console.log('🎵 录制ID:', recordingId);

    const response = await fetch(`${this.baseUrl}${API_ENDPOINTS.PULSE_ANALYZE}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        patient_id: patientId, 
        recording_id: recordingId 
      })
    });

    console.log('📡 收到响应，状态码:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ 脉诊分析失败:', errorText);
      throw new Error(`脉诊分析失败: ${response.status}`);
    }

    const contentType = response.headers.get('content-type');
    console.log('📦 响应类型:', contentType);

    // 检查是否返回音频响应
    if (contentType && contentType.includes('audio')) {
      console.log('🔊 收到音频响应，使用 processResponse 处理');
      const result = await this.processResponse(response);
      console.log('✅ 音频响应处理完成');
      console.log('='.repeat(60));
      return result;
    } else {
      // JSON 响应
      console.log('📄 收到 JSON 响应');
      const result = await response.json();
      console.log('📊 响应数据:', result);
      console.log('='.repeat(60));
      
      // 返回统一格式
      return {
        audioUrl: null,
        responseData: result,
        finalBlob: null
      };
    }
  }

  // 获取波形数据
  async getPulseWaveform(recordingId, startTime, endTime) {
    let url = `${this.baseUrl}${API_ENDPOINTS.PULSE_WAVEFORM.replace(':recording_id', recordingId)}`;
    
    const params = new URLSearchParams();
    if (startTime !== undefined) params.append('start_time', startTime);
    if (endTime !== undefined) params.append('end_time', endTime);
    
    if (params.toString()) {
      url += '?' + params.toString();
    }

    const response = await fetch(url, { method: 'GET' });

    if (!response.ok) {
      throw new Error('获取波形数据失败');
    }

    return await response.json();
  }
}

export default APIService;