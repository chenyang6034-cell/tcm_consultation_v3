import { API_ENDPOINTS, decodeUTF8Base64, detectAudioFormat, createAudioURL } from '../utils';

// ==================== API 服务类 ====================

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
}

export default APIService;