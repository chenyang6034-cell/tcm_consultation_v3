import { useState, useRef, useCallback, useEffect } from 'react';
import { createAudioURL } from '../utils';

// ==================== 音频录制 Hook ====================

export const useAudioRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/wav' });
        setAudioBlob(blob);
        
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('录音失败:', error);
      alert('无法访问麦克风,请检查权限设置');
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  const clearAudio = useCallback(() => {
    setAudioBlob(null);
  }, []);

  return {
    isRecording,
    audioBlob,
    startRecording,
    stopRecording,
    clearAudio
  };
};

// ==================== 音频播放 Hook ====================

export const useAudioPlayer = () => {
  const [playingId, setPlayingId] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    audioRef.current = new Audio();
    
    const handleEnded = () => setPlayingId(null);
    audioRef.current.addEventListener('ended', handleEnded);

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('ended', handleEnded);
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const play = useCallback(async (id, url) => {
    if (!audioRef.current) return;

    try {
      if (playingId === id) {
        audioRef.current.pause();
        setPlayingId(null);
      } else {
        audioRef.current.src = url;
        await audioRef.current.play();
        setPlayingId(id);
      }
    } catch (error) {
      console.error('播放失败:', error);
      setPlayingId(null);
    }
  }, [playingId]);

  const stop = useCallback(() => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setPlayingId(null);
    }
  }, []);

  const autoPlay = useCallback(async (url) => {
    if (!audioRef.current) return;

    try {
      audioRef.current.src = url;
      await audioRef.current.play();
    } catch (error) {
      console.warn('自动播放失败:', error);
    }
  }, []);

  return { playingId, play, stop, autoPlay };
};