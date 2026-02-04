


export class AudioRecorder {
  constructor() {
    this.mediaRecorder = null;
    this.audioContext = null;
    this.analyser = null;
    this.mediaStream = null;
    this.audioChunks = [];
    this.isRecording = false;
    this.onChunkReady = null;
    this.onAudioLevel = null;
    this.animationFrameId = null;
  }

  
  async startRecording(options = {}) {
    const {
      onChunkReady = null,
      onAudioLevel = null,
      chunkDuration = 3000, 
      mimeType = null
    } = options;

    try {
      
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false, 
          autoGainControl: false, 
          sampleRate: 16000, 
          channelCount: 1,
        }
      });

      console.log('[MediaRecorder] Microphone access granted');

      
      await this.setupAudioAnalysis();

      
      const bestMimeType = this.getBestMimeType(mimeType);
      
      
      this.mediaRecorder = new MediaRecorder(this.mediaStream, {
        mimeType: bestMimeType,
      });

      console.log('[MediaRecorder] Using MIME type:', bestMimeType);

      this.onChunkReady = onChunkReady;
      this.onAudioLevel = onAudioLevel;
      this.audioChunks = [];

      
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          console.log('[MediaRecorder] Chunk ready, size:', event.data.size);
          this.audioChunks.push(event.data);

          
          if (this.onChunkReady) {
            const chunkBlob = new Blob([event.data], { type: bestMimeType });
            this.onChunkReady(chunkBlob);
          }
        }
      };

      this.mediaRecorder.onerror = (event) => {
        console.error('[MediaRecorder] Error:', event.error);
      };

      this.mediaRecorder.onstop = () => {
        console.log('[MediaRecorder] Stopped');
        this.isRecording = false;
      };

      
      this.mediaRecorder.start(chunkDuration);
      this.isRecording = true;

      console.log('[MediaRecorder] Recording started');

      
      this.startAudioLevelMonitoring();

    } catch (error) {
      console.error('[MediaRecorder] Failed to start recording:', error);
      this.cleanup();
      throw error;
    }
  }

  
  async stopRecording() {
    console.log('[MediaRecorder] Stopping recording');

    if (this.mediaRecorder && this.isRecording) {
      
      this.mediaRecorder.stop();
      
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    this.stopAudioLevelMonitoring();
    this.cleanup();

    
    if (this.audioChunks.length > 0) {
      const mimeType = this.mediaRecorder?.mimeType || 'audio/webm';
      return new Blob(this.audioChunks, { type: mimeType });
    }

    return null;
  }

  
  async setupAudioAnalysis() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioContext();
      this.analyser = this.audioContext.createAnalyser();
      
      const source = this.audioContext.createMediaStreamSource(this.mediaStream);
      source.connect(this.analyser);
      
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.8;

      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      console.log('[MediaRecorder] Audio analysis ready');
    } catch (error) {
      console.warn('[MediaRecorder] Audio analysis setup failed:', error);
    }
  }

  
  startAudioLevelMonitoring() {
    if (!this.analyser || !this.onAudioLevel) return;

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);

    const updateLevel = () => {
      if (!this.isRecording) return;

      this.analyser.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      
      
      const level = Math.min(1, (average / 255) * 8);
      
      if (this.onAudioLevel) {
        this.onAudioLevel(level);
      }

      this.animationFrameId = requestAnimationFrame(updateLevel);
    };

    updateLevel();
  }

  
  stopAudioLevelMonitoring() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    if (this.onAudioLevel) {
      this.onAudioLevel(0);
    }
  }

  
  cleanup() {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => {
        track.stop();
        console.log('[MediaRecorder] Track stopped:', track.label);
      });
      this.mediaStream = null;
    }

    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }

    this.analyser = null;
    this.mediaRecorder = null;
    this.isRecording = false;
  }

  
  getBestMimeType(preferredType) {
    
    const types = [
      preferredType,
      'audio/mp4',                    
      'audio/ogg;codecs=opus',        
      'audio/wav',                    
      'audio/mpeg',                   
      'audio/webm;codecs=opus',       
      'audio/webm',
    ].filter(Boolean);

    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        console.log('[MediaRecorder] Selected MIME type:', type);
        return type;
      }
    }

    console.warn('[MediaRecorder] No preferred MIME type supported, using browser default');
    return ''; 
  }

  
  static isSupported() {
    return !!(navigator.mediaDevices && 
              navigator.mediaDevices.getUserMedia && 
              window.MediaRecorder);
  }
}


export function checkAudioSupport() {
  return {
    mediaRecorder: !!window.MediaRecorder,
    getUserMedia: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
    audioContext: !!(window.AudioContext || window.webkitAudioContext),
    supported: AudioRecorder.isSupported(),
  };
}
