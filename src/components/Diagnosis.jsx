import React from 'react';
import { FileText, Download } from 'lucide-react';
import { exportDiagnosis } from '../utils';

const Diagnosis = ({ diagnosis, tongueData }) => {
  if (!diagnosis) {
    return (
      <div className="diagnosis-empty-wrapper">
        <div className="diagnosis-empty">
          <FileText size={48} />
          <p>问诊完成后将显示诊断报告</p>
        </div>
      </div>
    );
  }

  const handleExport = () => {
    exportDiagnosis(diagnosis, diagnosis.patient_info, tongueData);
  };

  return (
    <div className="diagnosis-content-wrapper">
      <div className="diagnosis-content">
        {/* 信息完整度 */}
        {diagnosis.completeness_score !== undefined && (
          <div className="diagnosis-card completeness-card">
            <div className="completeness-header">
              <span className="completeness-label">信息完整度</span>
              <span className="completeness-score">
                {(diagnosis.completeness_score * 100).toFixed(0)}%
              </span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${diagnosis.completeness_score * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* 证候分析 */}
        {diagnosis.syndrome_analysis && (
          <div className="info-card teal">
            <h3>证候分析</h3>
            <p>{diagnosis.syndrome_analysis}</p>
          </div>
        )}

        {/* 治疗原则 */}
        {diagnosis.treatment_principle && (
          <div className="info-card purple">
            <h3>治疗原则</h3>
            <p>{diagnosis.treatment_principle}</p>
          </div>
        )}

        {/* 生活调理 */}
        {diagnosis.lifestyle_advice && (
          <div className="info-card amber">
            <h3>生活调理</h3>
            <p>{diagnosis.lifestyle_advice}</p>
          </div>
        )}

        {/* 导出按钮 */}
        <button onClick={handleExport} className="export-button">
          <Download size={20} />
          导出完整报告
        </button>

        {/* 免责声明 */}
        <div className="disclaimer">
          ⚠️ 本系统仅供参考,不能替代专业医疗诊断,请及时到正规中医医院就诊
        </div>
      </div>
    </div>
  );
};

export default Diagnosis;