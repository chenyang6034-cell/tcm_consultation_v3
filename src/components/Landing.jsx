import React, { useState, useEffect } from 'react';
import { Stethoscope, Sparkles, Heart, ChevronDown } from 'lucide-react';
import { LANDING_SUBTITLES } from '../utils';

const Landing = ({ onEnter }) => {
  const [subtitleIndex, setSubtitleIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSubtitleIndex((prev) => (prev + 1) % LANDING_SUBTITLES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleWheel = (e) => {
      if (e.deltaY > 0) {
        onEnter();
      }
    };
    window.addEventListener('wheel', handleWheel);
    return () => window.removeEventListener('wheel', handleWheel);
  }, [onEnter]);

  return (
    <div className="landing-container">
      <div className="decorative-circle circle-1" />
      <div className="decorative-circle circle-2" />
      <div className="decorative-circle circle-3" />
      
      <div className="landing-content">
        {/* <div className="landing-logo">
          <Stethoscope size={60} />
        </div> */}
        <div className="landing-logo">
        <img 
            src="/bit.png" 
            alt="中医问诊Logo" 
            style={{
            width: '120px', 
            height: '120px',
            objectFit: 'contain'  // 保持图片比例
            }} 
        />
        </div>
        
        <h1 className="landing-title">中医智能问诊</h1>
        
        <div className="subtitle-container">
          <p className="landing-subtitle" key={subtitleIndex}>
            {LANDING_SUBTITLES[subtitleIndex]}
          </p>
        </div>
        
        <div className="landing-features">
          <div className="feature-card">
            <div className="feature-icon">
              <Sparkles size={30} />
            </div>
            <h3 className="feature-title">智能诊断</h3>
            <p className="feature-desc">基于深度学习的中医辨证论治系统,精准分析症状</p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">
              <Heart size={30} />
            </div>
            <h3 className="feature-title">个性化方案</h3>
            <p className="feature-desc">根据个人体质提供专属调理建议和治疗方案</p>
          </div>
        </div>
        
        <div className="scroll-hint" onClick={onEnter}>
          <span className="scroll-hint-text">向下滑动开始探索</span>
          <ChevronDown size={24} />
        </div>
      </div>

      <div className="social-links">
        <a href="https://github.com/chenyang6034-cell" target="_blank" rel="noopener noreferrer" className="social-link">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
          </svg>
        </a>
        {/* <a href="15386816034@163.com" className="social-link"> */}
        <a href="mailto:15386816034@163.com?subject=中医智能问诊系统咨询" className="social-link">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
            <polyline points="22,6 12,13 2,6"/>
          </svg>
        </a>
      </div>
    </div>
  );
};

export default Landing;