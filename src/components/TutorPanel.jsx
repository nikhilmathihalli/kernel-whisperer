import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, CheckCircle2, AlertCircle, XCircle, Download, BookOpen, Sparkles } from 'lucide-react';
import { sessionLogger } from '../lib/sessionLogger';

export default function TutorPanel({ onKernelReceived }) {
  const [mode, setMode] = useState('kernel'); // 'kernel' or 'concept'
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I\'m the Kernel Whisperer AI. I can help you in two ways:\n\n🔧 **Kernel Generator**: Ask me to create kernels (e.g., "Detect vertical edges")\n\n📚 **Concept Tutor**: Ask me conceptual questions (e.g., "What is convolution?" or "How does edge detection work?")',
      interactionId: null,
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const parseJSONResponse = (text) => {
    let cleaned = text.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    }
    
    try {
      const json = JSON.parse(cleaned);
      if (json.kernel && Array.isArray(json.kernel) && json.kernel.length === 3) {
        return json;
      }
    } catch (e) {
      console.error('Failed to parse JSON:', e);
    }
    return null;
  };

  const listAvailableModels = async (apiKey) => {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
      );
      if (response.ok) {
        const data = await response.json();
        // Extract model names and strip "models/" prefix if present
        return data.models?.map(m => {
          const name = m.name || '';
          return name.startsWith('models/') ? name.substring(7) : name;
        }) || [];
      }
    } catch (e) {
      console.error('Failed to list models:', e);
    }
    return [];
  };

  const callGemini = async (prompt, mode) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      return {
        error: 'GEMINI_API_KEY not found in environment variables. Please add it to your .env file.',
      };
    }

    let systemInstruction;
    if (mode === 'kernel') {
      systemInstruction = `You are KernelWhispererAI. ALWAYS respond with ONLY a JSON object containing:
{
  "kernel": [[number, number, number], [number, number, number], [number, number, number]],
  "explanation": "brief explanation of what this kernel does"
}

Rules:
- The kernel must be a 3x3 matrix of numbers
- No markdown formatting
- No prose outside the JSON object
- No code blocks
- Just the raw JSON object`;
    } else {
      systemInstruction = `You are KernelWhispererAI, an educational tutor for image processing and convolution concepts. You help students understand:
- What convolution is and how it works
- Different types of kernels and their effects
- Edge detection, blurring, sharpening concepts
- Mathematical intuition behind kernels
- Common mistakes and misconceptions

Provide clear, educational explanations. Use examples when helpful. If asked about specific kernels, explain the mathematical reasoning and visual intuition.`;
    }

    try {
      // Use available models - prioritize newer models
      // Note: model names from API include "models/" prefix, but we need to strip it for the endpoint
      const attempts = [
        { model: 'gemini-2.5-flash', version: 'v1beta', useSystemInstruction: true },
        { model: 'gemini-2.5-pro', version: 'v1beta', useSystemInstruction: true },
        { model: 'gemini-pro-latest', version: 'v1beta', useSystemInstruction: true },
        { model: 'gemini-2.5-flash', version: 'v1beta', useSystemInstruction: false }, // Fallback: include in contents
      ];
      
      let lastError = null;

      for (const { model, version, useSystemInstruction } of attempts) {
        try {
          // Build request body based on API version support
          let requestBody;
          if (useSystemInstruction) {
            // v1beta format with systemInstruction
            requestBody = {
              systemInstruction: {
                parts: [{ text: systemInstruction }],
              },
              contents: [
                {
                  parts: [{ text: `User request: ${prompt}` }],
                },
              ],
            };
          } else {
            // Fallback: include system instruction as first message in contents
            requestBody = {
              contents: [
                {
                  parts: [{ text: `System: ${systemInstruction}\n\nUser request: ${prompt}` }],
                },
              ],
            };
          }

          const response = await fetch(
            `https://generativelanguage.googleapis.com/${version}/models/${model}:generateContent?key=${apiKey}`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(requestBody),
            }
          );

          if (!response.ok) {
            const errorData = await response.text();
            lastError = `API Error (${model}, ${version}): ${response.status} - ${errorData}`;
            // Try next model if this one fails
            continue;
          }

          const data = await response.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
          return { text };
        } catch (fetchError) {
          lastError = `Network error (${model}, ${version}): ${fetchError.message}`;
          continue;
        }
      }

      // If all models failed, try to get available models for better error message
      const availableModels = await listAvailableModels(apiKey);
      const modelsList = availableModels.length > 0 
        ? `\n\nAvailable models: ${availableModels.join(', ')}`
        : '\n\nTip: Check your API key and ensure you have access to Gemini models.';

      return {
        error: (lastError || 'All model attempts failed.') + modelsList,
      };
    } catch (error) {
      return {
        error: `Network error: ${error.message}`,
      };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);

    // Add user message
    setMessages((prev) => [...prev, { role: 'user', content: userMessage, interactionId: null }]);

    // Log interaction
    const interactionId = sessionLogger.logInteraction('tutor_question', {
      question: userMessage,
      mode,
    });

    // Call Gemini
    const result = await callGemini(userMessage, mode);

    if (result.error) {
      const errorMsg = { role: 'assistant', content: `Error: ${result.error}`, interactionId };
      setMessages((prev) => [...prev, errorMsg]);
      sessionLogger.logInteraction('tutor_question', {
        question: userMessage,
        mode,
        response: result.error,
        error: true,
      });
      setIsLoading(false);
      return;
    }

    // Parse response based on mode
    if (mode === 'kernel') {
      const parsed = parseJSONResponse(result.text);
      
      if (parsed) {
        const responseMsg = {
          role: 'assistant',
          content: `✅ ${parsed.explanation}\n\nKernel applied!`,
          interactionId,
          kernel: parsed.kernel,
        };
        setMessages((prev) => [...prev, responseMsg]);
        
        // Update session log
        sessionLogger.logInteraction('tutor_question', {
          question: userMessage,
          mode,
          response: parsed.explanation,
          kernel: parsed.kernel,
        });
        
        // Apply kernel to editor
        if (onKernelReceived) {
          onKernelReceived(parsed.kernel);
        }
      } else {
        const errorMsg = {
          role: 'assistant',
          content: `I received a response, but couldn't parse it as a valid kernel JSON. Raw response:\n\n${result.text}`,
          interactionId,
        };
        setMessages((prev) => [...prev, errorMsg]);
        sessionLogger.logInteraction('tutor_question', {
          question: userMessage,
          mode,
          response: result.text,
          parseError: true,
        });
      }
    } else {
      // Concept mode - just display the response
      const responseMsg = {
        role: 'assistant',
        content: result.text,
        interactionId,
      };
      setMessages((prev) => [...prev, responseMsg]);
      
      // Update session log
      sessionLogger.logInteraction('tutor_question', {
        question: userMessage,
        mode,
        response: result.text,
      });
    }

    setIsLoading(false);
  };

  const addAnnotation = (interactionId, type, note) => {
    sessionLogger.addAnnotation(interactionId, { type, note });
    // Update message to show annotation
    setMessages((prev) =>
      prev.map((msg) =>
        msg.interactionId === interactionId
          ? { ...msg, annotation: { type, note } }
          : msg
      )
    );
  };

  const exportSession = () => {
    const markdown = sessionLogger.exportMarkdown();
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kernel-whisper-session-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col bg-slate-800 rounded-lg p-2 border border-slate-700" style={{ height: 'calc(100vh - 120px)' }}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-green-400" />
          <h2 className="text-xl font-semibold text-slate-100">The Tutor</h2>
        </div>
        <button
          onClick={exportSession}
          className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors border border-slate-600 flex items-center gap-2 text-sm"
          title="Export learning trace"
        >
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* Mode Selector */}
      <div className="flex gap-1 mb-2 p-0.5 bg-slate-900 rounded border border-slate-700">
        <button
          onClick={() => setMode('kernel')}
          className={`flex-1 flex items-center justify-center gap-1 px-2 py-1 rounded transition-colors text-xs ${
            mode === 'kernel'
              ? 'bg-green-600 text-white'
              : 'bg-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3 h-3" />
          Kernel Generator
        </button>
        <button
          onClick={() => setMode('concept')}
          className={`flex-1 flex items-center justify-center gap-1 px-2 py-1 rounded transition-colors text-xs ${
            mode === 'concept'
              ? 'bg-green-600 text-white'
              : 'bg-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-3 h-3" />
          Concept Tutor
        </button>
      </div>

      <div className="flex-1 flex flex-col gap-2 min-h-0 overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin">
          {messages.map((msg, idx) => (
            <div key={idx}>
              <div
                className={`flex gap-3 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-700 text-slate-100'
                  }`}
                >
                  <div className="whitespace-pre-wrap text-sm">{msg.content}</div>
                </div>
                {msg.role === 'user' && (
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
              
              {/* Annotation UI for assistant messages */}
              {msg.role === 'assistant' && msg.interactionId && (
                <div className="mt-2 ml-9 flex gap-2 items-center">
                  <span className="text-xs text-slate-500">Annotate:</span>
                  <button
                    onClick={() => {
                      const note = prompt('Add note (optional):');
                      addAnnotation(msg.interactionId, 'correct', note || 'Marked as correct');
                    }}
                    className="px-2 py-1 bg-green-900/30 hover:bg-green-900/50 border border-green-700 rounded text-xs text-green-400 flex items-center gap-1"
                    title="Mark as correct"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    Correct
                  </button>
                  <button
                    onClick={() => {
                      const note = prompt('Add note (optional):');
                      addAnnotation(msg.interactionId, 'partial', note || 'Partially correct');
                    }}
                    className="px-2 py-1 bg-yellow-900/30 hover:bg-yellow-900/50 border border-yellow-700 rounded text-xs text-yellow-400 flex items-center gap-1"
                    title="Mark as partially correct"
                  >
                    <AlertCircle className="w-3 h-3" />
                    Partial
                  </button>
                  <button
                    onClick={() => {
                      const note = prompt('Add note explaining the issue:');
                      addAnnotation(msg.interactionId, 'incorrect', note || 'Marked as incorrect');
                    }}
                    className="px-2 py-1 bg-red-900/30 hover:bg-red-900/50 border border-red-700 rounded text-xs text-red-400 flex items-center gap-1"
                    title="Mark as incorrect"
                  >
                    <XCircle className="w-3 h-3" />
                    Incorrect
                  </button>
                  {msg.annotation && (
                    <span className="text-xs text-slate-500 ml-2">
                      {msg.annotation.type === 'correct' && '✅'}
                      {msg.annotation.type === 'partial' && '⚠️'}
                      {msg.annotation.type === 'incorrect' && '❌'}
                      {' '}
                      {msg.annotation.note}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-slate-700 rounded-lg px-4 py-2">
                <div className="text-slate-400 text-sm">Thinking...</div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="flex gap-2 flex-shrink-0">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'kernel'
                ? "Ask for a kernel (e.g., 'Detect vertical edges')..."
                : "Ask a question (e.g., 'What is convolution?')..."
            }
            className="flex-1 px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
