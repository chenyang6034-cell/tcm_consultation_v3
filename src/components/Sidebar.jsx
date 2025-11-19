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
  const [activeTab, setActiveTab] = useState('diagnosis');

  return (
    <div className="sidebar">
      {/* Tab 切换 */}
      <div className="sidebar-tabs">
        <button
          className={`sidebar-tab ${activeTab === 'diagnosis' ? 'active' : ''}`}
          onClick={() => setActiveTab('diagnosis')}
        >
          <FileText size={18} />
          <span>问诊报告</span>
        </button>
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
      </div>

      {/* 内容区域 */}
      <div className="sidebar-content-wrapper">
        {activeTab === 'diagnosis' ? (
          <Diagnosis diagnosis={diagnosis} tongueData={tongueData} />
        ) : (
          <TongueDiagnosis 
            tongueData={tongueData}
            sessionStarted={sessionStarted}
            onCapture={onTongueCapture}
            onUpload={onTongueUpload}
          />
        )}
      </div>
    </div>
  );
};

export default Sidebar;