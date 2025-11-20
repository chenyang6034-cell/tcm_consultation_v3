import React, { useState } from 'react';
import { FileText, Camera } from 'lucide-react';
import Diagnosis from './Diagnosis';
import TongueDiagnosis from './TongueDiagnosis';

const Sidebar = ({ 
  diagnosis, 
  tongueData, 
  sessionStarted,
  onTongueCapture,
  onTongueUpload 
}) => {
  // ✅ 修改默认标签页为 'tongue'（舌诊）
  const [activeTab, setActiveTab] = useState('tongue');

  return (
    <div className="sidebar">
      {/* Tab 切换 - 调整顺序，舌诊在前 */}
      <div className="sidebar-tabs">
        {/* ✅ 舌诊标签页放在第一位 */}
        <button
          className={`sidebar-tab ${activeTab === 'tongue' ? 'active' : ''}`}
          onClick={() => setActiveTab('tongue')}
        >
          <Camera size={18} />
          <span>舌诊分析</span>
          {!sessionStarted && (
            <span className="tab-badge">需问诊</span>
          )}
        </button>
        
        {/* ✅ 问诊报告标签页放在第二位 */}
        <button
          className={`sidebar-tab ${activeTab === 'diagnosis' ? 'active' : ''}`}
          onClick={() => setActiveTab('diagnosis')}
        >
          <FileText size={18} />
          <span>问诊报告</span>
        </button>
      </div>

      {/* 内容区域 - 根据activeTab显示对应内容 */}
      <div className="sidebar-content-wrapper">
        {activeTab === 'tongue' ? (
          <TongueDiagnosis 
            tongueData={tongueData}
            sessionStarted={sessionStarted}
            onCapture={onTongueCapture}
            onUpload={onTongueUpload}
          />
        ) : (
          <Diagnosis diagnosis={diagnosis} tongueData={tongueData} />
        )}
      </div>
    </div>
  );
};

export default Sidebar;