import React, { useState, useEffect } from 'react';
import { FaVolumeUp, FaVolumeMute, FaDownload, FaCopy, FaEye, FaEyeSlash } from 'react-icons/fa';

const TranscriptDisplay = ({ 
  transcript = '', 
  audioBlob = null, 
  isVisible = true,
  onToggleVisibility,
  className = ''
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audio, setAudio] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (audioBlob) {
      const audioUrl = URL.createObjectURL(audioBlob);
      const audioElement = new Audio(audioUrl);
      
      audioElement.addEventListener('loadedmetadata', () => {
        setDuration(audioElement.duration);
      });

      audioElement.addEventListener('timeupdate', () => {
        setCurrentTime(audioElement.currentTime);
      });

      audioElement.addEventListener('ended', () => {
        setIsPlaying(false);
        setCurrentTime(0);
      });

      setAudio(audioElement);

      return () => {
        audioElement.pause();
        URL.revokeObjectURL(audioUrl);
      };
    }
  }, [audioBlob]);

  const togglePlayback = () => {
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e) => {
    if (!audio) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newTime = (clickX / rect.width) * duration;
    
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const copyTranscript = async () => {
    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy transcript:', error);
    }
  };

  const downloadTranscript = () => {
    const blob = new Blob([transcript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!transcript && !audioBlob) {
    return null;
  }

  return (
    <div className={`bg-white rounded-xl shadow-lg border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <span>Your Response</span>
          {transcript && (
            <span className="text-sm text-gray-500">
              ({transcript.split(' ').length} words)
            </span>
          )}
        </h3>
        
        <div className="flex items-center gap-2">
          {onToggleVisibility && (
            <button
              onClick={onToggleVisibility}
              className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
              title={isVisible ? "Hide transcript" : "Show transcript"}
            >
              {isVisible ? <FaEyeSlash /> : <FaEye />}
            </button>
          )}
        </div>
      </div>

      {isVisible && (
        <div className="p-4 space-y-4">
          {/* Audio Player */}
          {audioBlob && (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-3">
                <button
                  onClick={togglePlayback}
                  className="flex items-center justify-center w-10 h-10 bg-indigo-500 text-white rounded-full hover:bg-indigo-600 transition-colors"
                >
                  {isPlaying ? <FaVolumeMute /> : <FaVolumeUp />}
                </button>
                
                <div className="flex-1">
                  <div className="text-sm text-gray-600 mb-1">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </div>
                  
                  {/* Progress Bar */}
                  <div 
                    className="h-2 bg-gray-200 rounded-full cursor-pointer"
                    onClick={handleSeek}
                  >
                    <div 
                      className="h-full bg-indigo-500 rounded-full transition-all"
                      style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Transcript Text */}
          {transcript ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Transcript:</span>
                <div className="flex gap-2">
                  <button
                    onClick={copyTranscript}
                    className={`px-3 py-1 text-xs rounded-md transition-colors flex items-center gap-1 ${
                      copied 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <FaCopy />
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  
                  <button
                    onClick={downloadTranscript}
                    className="px-3 py-1 text-xs bg-gray-100 text-gray-600 rounded-md hover:bg-gray-200 transition-colors flex items-center gap-1"
                  >
                    <FaDownload />
                    Download
                  </button>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4 max-h-40 overflow-y-auto">
                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                  {transcript}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>Transcript will appear here after recording</p>
            </div>
          )}

          {/* Word Analysis */}
          {transcript && (
            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-gray-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600">
                  {transcript.split(' ').length}
                </div>
                <div className="text-sm text-gray-600">Words</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600">
                  {transcript.split('.').length - 1}
                </div>
                <div className="text-sm text-gray-600">Sentences</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600">
                  {duration ? Math.round(transcript.split(' ').length / (duration / 60)) : 0}
                </div>
                <div className="text-sm text-gray-600">WPM</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TranscriptDisplay;