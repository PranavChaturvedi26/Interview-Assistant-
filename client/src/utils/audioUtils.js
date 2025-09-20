// Audio utility functions for validation and processing

export const AudioValidation = {
  // Supported audio formats
  SUPPORTED_FORMATS: ['audio/wav', 'audio/mp3', 'audio/mpeg', 'audio/webm', 'audio/ogg'],
  
  // Size limits (in bytes)
  MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
  MIN_DURATION: 1, // 1 second
  MAX_DURATION: 300, // 5 minutes
  
  // Quality settings
  SAMPLE_RATE: 44100,
  BIT_RATE: 128000,

  /**
   * Validate audio blob
   * @param {Blob} audioBlob 
   * @returns {Promise<{isValid: boolean, error?: string}>}
   */
  async validateAudioBlob(audioBlob) {
    if (!audioBlob) {
      return { isValid: false, error: 'No audio file provided' };
    }

    // Check file size
    if (audioBlob.size > this.MAX_FILE_SIZE) {
      return { 
        isValid: false, 
        error: `File size too large. Maximum allowed: ${this.MAX_FILE_SIZE / (1024 * 1024)}MB` 
      };
    }

    if (audioBlob.size === 0) {
      return { isValid: false, error: 'Audio file is empty' };
    }

    // Check file type
    if (!this.SUPPORTED_FORMATS.includes(audioBlob.type)) {
      return { 
        isValid: false, 
        error: `Unsupported audio format: ${audioBlob.type}. Supported formats: ${this.SUPPORTED_FORMATS.join(', ')}` 
      };
    }

    // Check duration using audio element
    try {
      const duration = await this.getAudioDuration(audioBlob);
      
      if (duration < this.MIN_DURATION) {
        return { 
          isValid: false, 
          error: `Audio too short. Minimum duration: ${this.MIN_DURATION} seconds` 
        };
      }

      if (duration > this.MAX_DURATION) {
        return { 
          isValid: false, 
          error: `Audio too long. Maximum duration: ${this.MAX_DURATION} seconds` 
        };
      }

    } catch (error) {
      return { isValid: false, error: 'Unable to validate audio duration' };
    }

    return { isValid: true };
  },

  /**
   * Get audio duration from blob
   * @param {Blob} audioBlob 
   * @returns {Promise<number>} Duration in seconds
   */
  getAudioDuration(audioBlob) {
    return new Promise((resolve, reject) => {
      const audio = new Audio();
      const url = URL.createObjectURL(audioBlob);
      
      audio.addEventListener('loadedmetadata', () => {
        URL.revokeObjectURL(url);
        resolve(audio.duration);
      });

      audio.addEventListener('error', () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load audio metadata'));
      });

      audio.src = url;
    });
  },

  /**
   * Format audio duration for display
   * @param {number} seconds 
   * @returns {string} Formatted duration (MM:SS)
   */
  formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  },

  /**
   * Check microphone permissions
   * @returns {Promise<{hasPermission: boolean, error?: string}>}
   */
  async checkMicrophonePermission() {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return { 
          hasPermission: false, 
          error: 'Media devices not supported in this browser' 
        };
      }

      // Check permission status if available
      if (navigator.permissions) {
        const permission = await navigator.permissions.query({ name: 'microphone' });
        
        if (permission.state === 'denied') {
          return { 
            hasPermission: false, 
            error: 'Microphone access denied. Please enable microphone permissions in your browser settings.' 
          };
        }
      }

      return { hasPermission: true };
    } catch (error) {
      return { 
        hasPermission: false, 
        error: 'Unable to check microphone permissions' 
      };
    }
  },

  /**
   * Request microphone access
   * @returns {Promise<{stream?: MediaStream, error?: string}>}
   */
  async requestMicrophoneAccess() {
    try {
      const permissionCheck = await this.checkMicrophonePermission();
      if (!permissionCheck.hasPermission && permissionCheck.error) {
        return { error: permissionCheck.error };
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: this.SAMPLE_RATE
        } 
      });

      return { stream };
    } catch (error) {
      let errorMessage = 'Failed to access microphone';
      
      if (error.name === 'NotAllowedError') {
        errorMessage = 'Microphone access denied. Please allow microphone access to record your response.';
      } else if (error.name === 'NotFoundError') {
        errorMessage = 'No microphone found. Please connect a microphone and try again.';
      } else if (error.name === 'NotReadableError') {
        errorMessage = 'Microphone is already in use by another application.';
      }

      return { error: errorMessage };
    }
  },

  /**
   * Convert audio blob to base64
   * @param {Blob} audioBlob 
   * @returns {Promise<string>}
   */
  blobToBase64(audioBlob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(audioBlob);
    });
  },

  /**
   * Get audio waveform data for visualization
   * @param {Blob} audioBlob 
   * @returns {Promise<number[]>} Array of amplitude values
   */
  async getWaveformData(audioBlob) {
    try {
      const arrayBuffer = await audioBlob.arrayBuffer();
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      
      const channelData = audioBuffer.getChannelData(0);
      const samples = 100; // Number of samples for visualization
      const blockSize = Math.floor(channelData.length / samples);
      const waveform = [];

      for (let i = 0; i < samples; i++) {
        const start = i * blockSize;
        let sum = 0;
        
        for (let j = 0; j < blockSize; j++) {
          sum += Math.abs(channelData[start + j] || 0);
        }
        
        waveform.push(sum / blockSize);
      }

      return waveform;
    } catch (error) {
      console.error('Failed to generate waveform:', error);
      return Array(100).fill(0.1); // Return default waveform
    }
  }
};

export default AudioValidation;