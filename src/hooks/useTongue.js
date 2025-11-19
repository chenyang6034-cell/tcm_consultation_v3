import { useState, useCallback } from 'react';

export const useTongue = (apiService) => {
  const [tongueData, setTongueData] = useState(null);
  const [tongueImage, setTongueImage] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const uploadTongueImage = useCallback(async (imageBlob, patientId) => {
    console.log('📸 useTongue: 开始上传舌诊图像');
    
    if (!imageBlob) {
      console.error('❌ 图片数据为空');
      throw new Error('图片数据为空');
    }

    if (!patientId) {
      console.error('❌ 患者ID为空');
      throw new Error('请先开始问诊后再上传舌诊图像');
    }

    setIsUploading(true);

    try {
      // ✅ 调用API，返回 { audioUrl, responseData, finalBlob }
      const result = await apiService.analyzeTongue(imageBlob, patientId);
      console.log('✅ useTongue: API调用成功');
      
      // ✅ 保存舌诊分析数据
      if (result.responseData?.analysis) {
        console.log('💾 保存舌诊分析数据');
        setTongueData(result.responseData.analysis);
        setTongueImage(imageBlob);
      }

      // ✅ 返回完整结果（包括audioUrl）
      console.log('✅ useTongue: 上传完成');
      return result;
    } catch (error) {
      console.error('❌ useTongue: 上传失败:', error);
      throw error;
    } finally {
      setIsUploading(false);
    }
  }, [apiService]);

  const clearTongueData = useCallback(() => {
    setTongueData(null);
    setTongueImage(null);
  }, []);

  return {
    tongueData,
    tongueImage,
    isUploading,
    uploadTongueImage,
    clearTongueData
  };
};