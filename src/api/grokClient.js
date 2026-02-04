


const getProviderInfo = (key) => {
  if (!key) return null;
  
  if (key.startsWith('xai-')) {
    return {
      name: 'xAI',
      
      url: '/api/xai/chat/completions',
      model: 'grok-beta'
    };
  }
  
  if (key.startsWith('gsk_')) {
    return {
      name: 'Groq',
      
      url: '/api/groq/chat/completions',
      model: 'llama-3.3-70b-versatile'
    };
  }

  
  return {
    name: 'xAI',
    url: '/api/xai/chat/completions',
    model: 'grok-beta'
  };
};

export const grok = {
  integrations: {
    Core: {
      InvokeLLM: async ({ prompt, response_json_schema }) => {
        const apiKey = import.meta.env.VITE_XAI_API_KEY;
        
        if (!apiKey) {
          console.error('[LLM] VITE_XAI_API_KEY is not set');
          throw new Error('API key is missing. Please set VITE_XAI_API_KEY in .env.local');
        }

        const provider = getProviderInfo(apiKey);

        console.log(`[LLM] Invoking ${provider.name} (${provider.model}) via proxy...`);

        const messages = [
          { role: 'user', content: prompt }
        ];

        const body = {
          model: provider.model,
          messages,
          temperature: 0.7,
        };

        if (response_json_schema) {
          body.response_format = { type: 'json_object' };
          messages[0].content += '\n\nIMPORTANT: Your response must be a valid JSON object matching the requested schema. No other text.';
        }

        try {
          const response = await fetch(provider.url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(body)
          });

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.error?.message || response.statusText;
            console.error(`[LLM] ${provider.name} Error:`, errorMessage);
            throw new Error(`${provider.name} Error: ${errorMessage}`);
          }

          const data = await response.json();
          const content = data.choices[0]?.message?.content;

          if (!content) throw new Error('Empty response from AI');

          if (response_json_schema) {
            try {
              const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
              return JSON.parse(cleanContent);
            } catch (e) {
              console.error('[LLM] JSON Parse Error:', content);
              throw new Error('Invalid JSON from AI');
            }
          }

          return content;
        } catch (error) {
          console.error('[LLM] Fatal Error:', error);
          throw error;
        }
      }
    }
  }
};

export default grok;
