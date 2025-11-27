// ==================== 常量定义 ====================

export const DEFAULT_SETTINGS = {
  apiUrl: 'http://localhost:8888',
  darkMode: false,
  autoPlay: true,
  showTimestamp: true
};

export const LANDING_SUBTITLES = [
  '传统医学与现代科技的完美结合',
  '个性化中医健康管理平台',
  '智能辨证 · 精准施治',
  '您的专属中医健康顾问'
];

export const API_ENDPOINTS = {
  START: '/api/v2/conversation/start',
  PROCESS: '/api/v2/conversation/process',
  DIAGNOSIS: '/api/v2/conversation/diagnosis',
  TONGUE_ANALYZE: '/api/tongue/analyze',
  
  // 脉诊端点
  PULSE_CONNECT: '/api/pulse/device/connect',
  PULSE_DISCONNECT: '/api/pulse/device/disconnect',
  PULSE_START: '/api/pulse/recording/start',
  PULSE_STOP: '/api/pulse/recording/stop',
  PULSE_STATUS: '/api/pulse/recording/status',
  PULSE_ANALYZE: '/api/pulse/analyze',
  PULSE_WAVEFORM: '/api/pulse/waveform/:recording_id'
};

// ==================== 格式化函数 ====================

export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

export const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const formatDuration = (seconds) => {
  return seconds.toFixed(1);
};

// ==================== 编码解码 ====================

export const decodeUTF8Base64 = (base64String) => {
  try {
    const binaryString = atob(base64String);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const decoder = new TextDecoder('utf-8');
    return decoder.decode(bytes);
  } catch (e) {
    console.error('UTF-8解码失败:', e);
    try {
      return decodeURIComponent(escape(atob(base64String)));
    } catch (e2) {
      return atob(base64String);
    }
  }
};

// ==================== 音频处理 ====================

export const detectAudioFormat = async (blob) => {
  const arrayBuffer = await blob.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);
  
  if (uint8Array[0] === 0x52 && uint8Array[1] === 0x49) return 'audio/wav';
  if (uint8Array[0] === 0xFF && (uint8Array[1] & 0xE0) === 0xE0) return 'audio/mpeg';
  if (uint8Array[0] === 0x4F && uint8Array[1] === 0x67) return 'audio/ogg';
  
  return null;
};

export const createAudioURL = (blob) => {
  return URL.createObjectURL(blob);
};

export const revokeAudioURL = (url) => {
  if (url) URL.revokeObjectURL(url);
};

// ==================== PDF 导出功能 ====================

// 患者信息字段中文映射
const FIELD_NAME_MAP = {
  'chief_complaint': '主诉',
  'current_symptoms': '现有症状',
  'duration': '持续时间',
  'severity': '严重程度',
  'tongue': '舌象',
  'pulse': '脉象',
  'complexion': '面色',
  'spirit': '精神状态',
  'sleep': '睡眠',
  'appetite': '食欲',
  'stool': '大便',
  'urine': '小便',
  'emotion': '情绪',
  'medical_history': '既往病史',
  'current_medications': '当前用药',
  'family_history': '家族史',
  'additional_info': '补充信息'
};

// 将图片转为 base64
const imageToBase64 = (url) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = url;
  });
};

// 绘制每页的背景和装饰
const drawPageBackground = (doc, pageWidth, pageHeight) => {
  // 淡青色背景
  doc.setFillColor(240, 253, 250);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');
  
  // 顶部装饰带
  doc.setFillColor(204, 251, 241);
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  // 底部装饰带
  doc.setFillColor(236, 253, 245);
  doc.rect(0, pageHeight - 30, pageWidth, 30, 'F');
  
  // 装饰圆圈
  doc.setFillColor(230, 250, 245);
  doc.circle(pageWidth - 30, 50, 40, 'F');
  doc.circle(30, pageHeight - 50, 35, 'F');
  doc.circle(pageWidth / 2, 80, 25, 'F');
};

// 绘制装饰元素
const drawDecorations = (doc, pageWidth) => {
  // 顶部分割线
  doc.setDrawColor(20, 184, 166);
  doc.setLineWidth(0.5);
  doc.line(40, 45, pageWidth - 40, 45);
  
  // 中医符号
  doc.setFillColor(45, 212, 191);
  doc.circle(pageWidth - 30, 30, 5, 'F');
  doc.setFillColor(255, 255, 255);
  doc.circle(pageWidth - 30, 30, 2, 'F');
};

// 绘制页脚
const drawFooter = (doc, pageWidth, pageHeight, pageNum) => {
  doc.setFontSize(7);
  doc.setTextColor(156, 163, 175);
  
  const footer1 = `生成时间: ${new Date().toLocaleString('zh-CN')}`;
  const footer2 = '中医智能问诊系统 | Traditional Chinese Medicine AI Consultation';
  const pageInfo = `第 ${pageNum} 页`;
  
  doc.text(footer1, pageWidth / 2, pageHeight - 15, { align: 'center' });
  doc.text(footer2, pageWidth / 2, pageHeight - 10, { align: 'center' });
  doc.text(pageInfo, pageWidth - 20, pageHeight - 10, { align: 'right' });
};

// 检查是否需要新页
const checkNewPage = (doc, currentY, requiredHeight, pageHeight, margin, pageWidth, pageNum) => {
  if (currentY + requiredHeight > pageHeight - 40) {
    doc.addPage();
    pageNum++;
    drawPageBackground(doc, pageWidth, pageHeight);
    drawDecorations(doc, pageWidth);
    drawFooter(doc, pageWidth, pageHeight, pageNum);
    return { yPos: 55, pageNum };
  }
  return { yPos: currentY, pageNum };
};

// ==================== 主导出函数 ====================

export const exportDiagnosis = async (diagnosis, patientInfo, tongueData) => {
  try {
    // 动态导入 jsPDF
    const { jsPDF } = await import('jspdf');
    
    // 创建 PDF 文档
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      putOnlyUsedFonts: true,
      compress: true
    });
    
    // 使用本地 TTF 字体文件
    const fontUrl = '/fonts/SourceHanSansCN-Normal.ttf';
    
    let fontLoaded = false;
    try {
      console.log('正在加载本地中文字体...');
      const response = await fetch(fontUrl);
      
      if (!response.ok) {
        throw new Error('字体文件加载失败');
      }
      
      const fontArrayBuffer = await response.arrayBuffer();
      const fontUint8Array = new Uint8Array(fontArrayBuffer);
      let binary = '';
      const len = fontUint8Array.byteLength;
      for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(fontUint8Array[i]);
      }
      const fontBase64 = btoa(binary);
      
      doc.addFileToVFS('SourceHanSansCN-Normal.ttf', fontBase64);
      doc.addFont('SourceHanSansCN-Normal.ttf', 'SourceHanSansCN', 'normal');
      doc.setFont('SourceHanSansCN');
      fontLoaded = true;
      console.log('中文字体加载成功！');
    } catch (fontError) {
      console.warn('本地字体加载失败:', fontError);
      alert('字体文件加载失败，请确保 public/fonts/SourceHanSansCN-Normal.ttf 文件存在');
      doc.setFont('courier');
    }
    
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - 2 * margin;
    
    let pageNum = 1;
    
    // 绘制第一页背景
    drawPageBackground(doc, pageWidth, pageHeight);
    drawDecorations(doc, pageWidth);
    
    let yPos = 20;
    
    // ==================== 添加 Logo ====================
    try {
      const logoBase64 = await imageToBase64('/bit.png');
      doc.addImage(logoBase64, 'PNG', margin, yPos, 15, 15);
    } catch (e) {
      console.warn('Logo 加载失败:', e);
    }
    
    // ==================== 标题 ====================
    doc.setFontSize(24);
    doc.setTextColor(15, 118, 110);
    doc.text('中医智能问诊报告', pageWidth / 2, yPos + 10, { align: 'center' });
    
    doc.setFontSize(9);
    doc.setTextColor(107, 114, 128);
    doc.text('Traditional Chinese Medicine AI Diagnosis Report', pageWidth / 2, yPos + 17, { align: 'center' });
    
    yPos = 55;
    
    // 辅助函数：自动分行
    const autoSplit = (text, maxWidth) => {
      if (!text) return ['暂无'];
      if (fontLoaded) {
        return doc.splitTextToSize(text, maxWidth);
      } else {
        const lines = [];
        const maxCharsPerLine = Math.floor(maxWidth / 3);
        for (let i = 0; i < text.length; i += maxCharsPerLine) {
          lines.push(text.substring(i, i + maxCharsPerLine));
        }
        return lines.length > 0 ? lines : ['暂无'];
      }
    };
    
    // ==================== 患者信息卡片（整合舌诊） ====================
    if (patientInfo && Object.keys(patientInfo).length > 0) {
      // 创建一个处理后的患者信息副本
      const processedPatientInfo = { ...patientInfo };
      delete processedPatientInfo.tongue_analysis;  // ← 加这一行
      delete processedPatientInfo.pulse_analysis;   // ← 加这一行
      
      // 如果有舌诊数据，将其整合到舌象字段中
      if (tongueData && tongueData.tcm_description) {
        const tongueDesc = tongueData.tcm_description;
        
        // 如果患者信息中已经有舌象，则追加AI分析结果
        if (processedPatientInfo.tongue) {
          processedPatientInfo.tongue = `${processedPatientInfo.tongue}（AI分析：${tongueDesc}）`;
        } else {
          // 如果没有舌象信息，直接使用AI分析结果
          processedPatientInfo.tongue = `${tongueDesc}（AI舌诊分析）`;
        }
      }
      
      // 计算所需高度
      let infoLines = [];
      Object.entries(processedPatientInfo).forEach(([key, value]) => {
        if (value) {
          const label = FIELD_NAME_MAP[key] || key;
          const displayValue = String(value);
          const text = `${label}: ${displayValue}`;
          const lines = autoSplit(text, contentWidth - 10);
          infoLines.push(...lines);
        }
      });
      
      const infoHeight = Math.max(25, 12 + infoLines.length * 4.5);
      
      // 检查是否需要新页
      const pageCheck = checkNewPage(doc, yPos, infoHeight, pageHeight, margin, pageWidth, pageNum);
      yPos = pageCheck.yPos;
      pageNum = pageCheck.pageNum;
      
      // 绘制患者信息卡片
      doc.setFillColor(239, 246, 255);
      doc.roundedRect(margin, yPos, contentWidth, infoHeight, 3, 3, 'F');
      
      doc.setFontSize(11);
      doc.setTextColor(30, 64, 175);
      doc.text('患者信息', margin + 5, yPos + 7);
      
      doc.setFontSize(7);
      doc.setTextColor(55, 65, 81);
      
      let infoYPos = yPos + 14;
      
      Object.entries(processedPatientInfo).forEach(([key, value]) => {
        if (value) {
          const label = FIELD_NAME_MAP[key] || key;
          const displayValue = String(value);
          const text = `${label}: ${displayValue}`;
          const lines = autoSplit(text, contentWidth - 10);
          
          // 如果是舌象字段且包含AI分析，使用特殊颜色标注
          if (key === 'tongue' && tongueData) {
            doc.setTextColor(120, 53, 15); // 橙色，表示有AI分析
          } else {
            doc.setTextColor(55, 65, 81);
          }
          
          lines.forEach((line) => {
            doc.text(line, margin + 5, infoYPos);
            infoYPos += 4.5;
          });
          
          // 恢复默认颜色
          doc.setTextColor(55, 65, 81);
        }
      });
      
      yPos += infoHeight + 6;
    } else {
      // 如果没有患者信息，显示占位
      const infoHeight = 20;
      const pageCheck = checkNewPage(doc, yPos, infoHeight, pageHeight, margin, pageWidth, pageNum);
      yPos = pageCheck.yPos;
      pageNum = pageCheck.pageNum;
      
      doc.setFillColor(239, 246, 255);
      doc.roundedRect(margin, yPos, contentWidth, infoHeight, 3, 3, 'F');
      
      doc.setFontSize(11);
      doc.setTextColor(30, 64, 175);
      doc.text('患者信息', margin + 5, yPos + 7);
      
      doc.setFontSize(8);
      doc.setTextColor(55, 65, 81);
      doc.text('暂无患者信息', margin + 5, yPos + 14);
      
      yPos += infoHeight + 6;
    }
    
    // ==================== 信息完整度 ====================
    if (diagnosis.completeness_score !== undefined) {
      const scoreHeight = 18;
      const pageCheck = checkNewPage(doc, yPos, scoreHeight, pageHeight, margin, pageWidth, pageNum);
      yPos = pageCheck.yPos;
      pageNum = pageCheck.pageNum;
      
      const score = (diagnosis.completeness_score * 100).toFixed(0);
      
      doc.setFillColor(238, 242, 255);
      doc.roundedRect(margin, yPos, contentWidth, scoreHeight, 3, 3, 'F');
      
      doc.setFontSize(10);
      doc.setTextColor(79, 70, 229);
      doc.text('信息完整度', margin + 5, yPos + 7);
      
      doc.setFontSize(14);
      doc.text(`${score}%`, pageWidth - margin - 15, yPos + 7);
      
      // 进度条
      const barWidth = contentWidth - 15;
      const barHeight = 4;
      const barY = yPos + 10;
      
      doc.setFillColor(224, 231, 255);
      doc.roundedRect(margin + 5, barY, barWidth, barHeight, 2, 2, 'F');
      
      doc.setFillColor(79, 70, 229);
      doc.roundedRect(margin + 5, barY, barWidth * diagnosis.completeness_score, barHeight, 2, 2, 'F');
      
      yPos += scoreHeight + 6;
    }
    
    // ==================== 证候分析 ====================
    if (diagnosis.syndrome_analysis) {
      const syndromeText = diagnosis.syndrome_analysis;
      const syndromeLines = autoSplit(syndromeText, contentWidth - 15);
      const syndromeHeight = Math.max(25, 15 + syndromeLines.length * 4.5);
      
      const pageCheck1 = checkNewPage(doc, yPos, syndromeHeight, pageHeight, margin, pageWidth, pageNum);
      yPos = pageCheck1.yPos;
      pageNum = pageCheck1.pageNum;
      
      doc.setFillColor(240, 253, 250);
      doc.roundedRect(margin, yPos, contentWidth, syndromeHeight, 3, 3, 'F');
      
      doc.setFillColor(20, 184, 166);
      doc.roundedRect(margin, yPos, 4, syndromeHeight, 2, 2, 'F');
      
      doc.setFontSize(11);
      doc.setTextColor(15, 118, 110);
      doc.text('证候分析', margin + 8, yPos + 7);
      
      doc.setFontSize(8);
      doc.setTextColor(55, 65, 81);
      
      syndromeLines.forEach((line, index) => {
        doc.text(line, margin + 8, yPos + 14 + (index * 4.5));
      });
      
      yPos += syndromeHeight + 6;
    }
    
    // ==================== 治疗原则 ====================
    if (diagnosis.treatment_principle) {
      const treatmentText = diagnosis.treatment_principle;
      const treatmentLines = autoSplit(treatmentText, contentWidth - 15);
      const treatmentHeight = Math.max(25, 15 + treatmentLines.length * 4.5);
      
      const pageCheck2 = checkNewPage(doc, yPos, treatmentHeight, pageHeight, margin, pageWidth, pageNum);
      yPos = pageCheck2.yPos;
      pageNum = pageCheck2.pageNum;
      
      doc.setFillColor(250, 245, 255);
      doc.roundedRect(margin, yPos, contentWidth, treatmentHeight, 3, 3, 'F');
      
      doc.setFillColor(168, 85, 247);
      doc.roundedRect(margin, yPos, 4, treatmentHeight, 2, 2, 'F');
      
      doc.setFontSize(11);
      doc.setTextColor(107, 33, 168);
      doc.text('治疗原则', margin + 8, yPos + 7);
      
      doc.setFontSize(8);
      doc.setTextColor(55, 65, 81);
      
      treatmentLines.forEach((line, index) => {
        doc.text(line, margin + 8, yPos + 14 + (index * 4.5));
      });
      
      yPos += treatmentHeight + 6;
    }
    
    // ==================== 生活调理 ====================
    if (diagnosis.lifestyle_advice) {
      const lifestyleText = diagnosis.lifestyle_advice;
      const lifestyleLines = autoSplit(lifestyleText, contentWidth - 15);
      const lifestyleHeight = Math.max(25, 15 + lifestyleLines.length * 4.5);
      
      const pageCheck3 = checkNewPage(doc, yPos, lifestyleHeight, pageHeight, margin, pageWidth, pageNum);
      yPos = pageCheck3.yPos;
      pageNum = pageCheck3.pageNum;
      
      doc.setFillColor(255, 251, 235);
      doc.roundedRect(margin, yPos, contentWidth, lifestyleHeight, 3, 3, 'F');
      
      doc.setFillColor(245, 158, 11);
      doc.roundedRect(margin, yPos, 4, lifestyleHeight, 2, 2, 'F');
      
      doc.setFontSize(11);
      doc.setTextColor(146, 64, 14);
      doc.text('生活调理', margin + 8, yPos + 7);
      
      doc.setFontSize(8);
      doc.setTextColor(55, 65, 81);
      
      lifestyleLines.forEach((line, index) => {
        doc.text(line, margin + 8, yPos + 14 + (index * 4.5));
      });
      
      yPos += lifestyleHeight + 6;
    }
    
    // ==================== 免责声明 ====================
    const disclaimerHeight = 18;
    const pageCheck4 = checkNewPage(doc, yPos, disclaimerHeight, pageHeight, margin, pageWidth, pageNum);
    yPos = pageCheck4.yPos;
    pageNum = pageCheck4.pageNum;
    
    doc.setFillColor(254, 242, 242);
    doc.roundedRect(margin, yPos, contentWidth, disclaimerHeight, 3, 3, 'F');
    
    doc.setFontSize(9);
    doc.setTextColor(153, 27, 27);
    doc.text('⚠ 重要提示', margin + 5, yPos + 6);
    
    doc.setFontSize(7);
    const disclaimer = '本系统仅供参考，不能替代专业医疗诊断。请及时到正规中医医院就诊，遵医嘱进行治疗。';
    const disclaimerLines = autoSplit(disclaimer, contentWidth - 10);
    disclaimerLines.forEach((line, index) => {
      doc.text(line, margin + 5, yPos + 11 + (index * 3.5));
    });
    
    // ==================== 添加所有页的页脚 ====================
    const totalPages = doc.internal.pages.length - 1;
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      drawFooter(doc, pageWidth, pageHeight, i);
    }
    
    // ==================== 保存 PDF ====================
    const fileName = `中医诊断报告_${new Date().getTime()}.pdf`;
    doc.save(fileName);
    
    if (!fontLoaded) {
      alert('提示：中文字体加载失败，PDF 中可能显示乱码。建议检查网络连接后重试。');
    }
    
  } catch (error) {
    console.error('PDF 生成失败:', error);
    alert('PDF 生成失败: ' + error.message);
  }
};

// ==================== 本地存储 ====================

const STORAGE_KEY = 'tcm_settings';

export const loadSettings = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
  } catch (error) {
    console.error('读取设置失败:', error);
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('保存设置失败:', error);
  }
};