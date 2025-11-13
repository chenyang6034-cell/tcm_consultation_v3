import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, X, Server, Moon, Sun, Volume2, Clock } from 'lucide-react';

const Settings = ({ isOpen, onClose, settings, onUpdate }) => {
  const [localSettings, setLocalSettings] = useState(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdate(localSettings);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <div className="modal-header-left">
            <SettingsIcon size={24} />
            <h2>设置</h2>
          </div>
          <button onClick={onClose} className="modal-close">
            <X size={24} />
          </button>
        </div>
        
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">
              <Server size={16} />
              服务器地址
            </label>
            <input
              type="text"
              value={localSettings.apiUrl}
              onChange={(e) => setLocalSettings({ ...localSettings, apiUrl: e.target.value })}
              className="form-input"
              placeholder="http://localhost:8888"
            />
          </div>

          <div className="toggle-group">
            <div className="toggle-label">
              {localSettings.darkMode ? <Moon size={20} /> : <Sun size={20} />}
              <span>暗夜模式</span>
            </div>
            <button
              onClick={() => setLocalSettings({ ...localSettings, darkMode: !localSettings.darkMode })}
              className={`toggle-switch ${localSettings.darkMode ? 'on' : 'off'}`}
            >
              <div className="toggle-thumb" />
            </button>
          </div>

          <div className="toggle-group">
            <div className="toggle-label">
              <Volume2 size={20} />
              <span>自动播放</span>
            </div>
            <button
              onClick={() => setLocalSettings({ ...localSettings, autoPlay: !localSettings.autoPlay })}
              className={`toggle-switch ${localSettings.autoPlay ? 'on' : 'off'}`}
            >
              <div className="toggle-thumb" />
            </button>
          </div>

          <div className="toggle-group">
            <div className="toggle-label">
              <Clock size={20} />
              <span>显示时间戳</span>
            </div>
            <button
              onClick={() => setLocalSettings({ ...localSettings, showTimestamp: !localSettings.showTimestamp })}
              className={`toggle-switch ${localSettings.showTimestamp ? 'on' : 'off'}`}
            >
              <div className="toggle-thumb" />
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="btn btn-cancel">
            取消
          </button>
          <button onClick={handleSave} className="btn btn-save">
            保存
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;