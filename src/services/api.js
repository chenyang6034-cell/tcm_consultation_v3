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

  // ✅ 问诊中的舌诊分析（支持音频响应）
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
    formData.append('response_format', 'audio'); // ✅ 明确请求音频格式
    
    console.log('✅ FormData准备完成，包含:');
    console.log('  - image: tongue.jpg');
    console.log('  - patient_id:', patientId);
    console.log('  - response_format: audio');

    const response = await fetch(`${this.baseUrl}${API_ENDPOINTS.TONGUE_ANALYZE}`, {
      method: 'POST',
      body: formData,
    });

    console.log('📡 收到响应，状态码:', response.status);

    if (!response.ok) {
      console.error('❌ 响应错误:', response.status);
      throw new Error(`舌诊分析失败: ${response.status}`);
    }

    // ✅ 检查响应类型
    const contentType = response.headers.get('content-type');
    console.log('📄 响应Content-Type:', contentType);
    
    if (contentType && contentType.includes('audio')) {
      console.log('🎵 检测到音频响应，使用processResponse处理');
      // ✅ 音频响应 - 使用统一的 processResponse 方法
      const result = await this.processResponse(response);
      console.log('✅ 音频响应处理完成');
      console.log('  - audioUrl:', result.audioUrl ? '✓' : '✗');
      console.log('  - doctor_next_question:', result.responseData?.doctor_next_question?.substring(0, 50) + '...');
      console.log('  - audio_duration:', result.responseData?.audio_duration);
      console.log('='.repeat(60));
      return result;
    } else {
      console.log('📝 检测到JSON响应，解析JSON');
      // JSON响应（降级）
      const result = await response.json();
      console.log('✅ JSON响应解析完成');
      console.log('  - success:', result.success);
      console.log('  - doctor_next_question:', result.doctor_next_question?.substring(0, 50) + '...');
      console.log('='.repeat(60));
      
      if (!result.success) {
        throw new Error(result.error || '舌诊分析失败');
      }

      // 返回和音频响应一致的格式
      return {
        audioUrl: null,
        responseData: result,
        finalBlob: null
      };
    }
  }
}

export default APIService;