

const GROQ_API_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';
const MAX_RETRIES = 3;
const RETRY_DELAY_BASE = 1000; 


export async function transcribeAudio(audioBlob, options = {}) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;

  if (!apiKey) {
    throw new Error('GROQ_API_KEY_MISSING');
  }

  const {
    language = 'en',
    temperature = 0.0,
    retryCount = 0
  } = options;

  try {
    
    let filename = 'audio.webm';
    if (audioBlob.type) {
      if (audioBlob.type.includes('webm')) {
        filename = 'audio.webm';
      } else if (audioBlob.type.includes('mp4')) {
        filename = 'audio.mp4';
      } else if (audioBlob.type.includes('mp3')) {
        filename = 'audio.mp3';
      } else if (audioBlob.type.includes('wav')) {
        filename = 'audio.wav';
      } else if (audioBlob.type.includes('ogg')) {
        filename = 'audio.ogg';
      }
    }
    
    console.log('[Whisper] Audio MIME type:', audioBlob.type, 'filename:', filename);
    
    
    const formData = new FormData();
    formData.append('file', audioBlob, filename);
    formData.append('model', 'whisper-large-v3');
    formData.append('language', language);
    formData.append('temperature', temperature.toString());
    formData.append('response_format', 'json');

    console.log('[Whisper] Sending audio for transcription, size:', audioBlob.size, 'bytes');

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = 'Transcription failed';

      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.error?.message || errorMessage;
      } catch (e) {
        errorMessage = errorText || `HTTP ${response.status}`;
      }

      console.error('[Whisper] API Error:', response.status, errorMessage);

      
      if (response.status === 401) {
        throw new Error('INVALID_API_KEY');
      } else if (response.status === 429) {
        throw new Error('RATE_LIMIT_EXCEEDED');
      } else if (response.status >= 500) {
        throw new Error('SERVER_ERROR');
      }

      throw new Error(`API_ERROR: ${errorMessage}`);
    }

    const result = await response.json();
    const transcription = result.text?.trim() || '';

    console.log('[Whisper] Transcription successful:', transcription.substring(0, 100));

    return transcription;

  } catch (error) {
    console.error('[Whisper] Transcription error:', error);

    // Retry logic for network errors and server errors
    if (
      retryCount < MAX_RETRIES &&
      (error.message.includes('SERVER_ERROR') || 
       error.message.includes('Failed to fetch') ||
       error.name === 'NetworkError')
    ) {
      const delay = RETRY_DELAY_BASE * Math.pow(2, retryCount);
      console.log(`[Whisper] Retrying in ${delay}ms... (attempt ${retryCount + 1}/${MAX_RETRIES})`);

      await new Promise(resolve => setTimeout(resolve, delay));
      return transcribeAudio(audioBlob, { ...options, retryCount: retryCount + 1 });
    }

    
    throw error;
  }
}


export function isWhisperAvailable() {
  return !!import.meta.env.VITE_GROQ_API_KEY;
}


export function getErrorMessage(error) {
  const errorMap = {
    'GROQ_API_KEY_MISSING': 'Groq API key not configured. Using browser speech recognition instead.',
    'INVALID_API_KEY': 'Invalid Groq API key. Please check your configuration.',
    'RATE_LIMIT_EXCEEDED': 'Rate limit exceeded. Please try again in a moment.',
    'SERVER_ERROR': 'Transcription service temporarily unavailable. Please try again.',
  };

  for (const [key, message] of Object.entries(errorMap)) {
    if (error.message.includes(key)) {
      return message;
    }
  }

  return 'Transcription failed. Please try speaking again.';
}
