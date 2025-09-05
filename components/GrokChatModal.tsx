/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
// FIX: Corrected import paths for services and types.
import { getGeminiChatCompletion } from '../services/geminiService';
import { ChatMessage } from '../types';
// FIX: Updated icon import path to resolve module conflict.
import { XIcon, SparklesIcon, PaperAirplaneIcon } from './icons/index';

interface GrokChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPrompt: (prompt: string) => void;
  initialPrompt: string;
}

const GrokChatModal: React.FC<GrokChatModalProps> = ({ isOpen, onClose, onSelectPrompt, initialPrompt }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const handleSendMessage = async (messageContent?: string) => {
    const content = (messageContent || userInput).trim();
    if (!content || isLoading) return;

    const newUserMessage: ChatMessage = { role: 'user', content };
    // If we are sending a new message from the input, add it to state immediately
    // If we are sending the initial prompt, the state is already set, so we use that
    const currentMessages = messageContent ? messages : [...messages, newUserMessage];
    if(!messageContent) {
        setMessages(currentMessages);
        setUserInput('');
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const assistantResponse = await getGeminiChatCompletion(currentMessages);
      setMessages(prev => [...prev, { role: 'assistant', content: assistantResponse }]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Assistant is unavailable. ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const initialMessages: ChatMessage[] = [];
      if (initialPrompt.trim()) {
        const userMessage: ChatMessage = { role: 'user', content: initialPrompt };
        initialMessages.push(userMessage);
        setMessages([userMessage]); // Set messages before calling handleSend
        // Automatically get a response for the initial prompt
        handleSendMessage(initialPrompt);
      } else {
        setMessages([]);
      }
      setError(null);
      setUserInput('');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialPrompt]);

  useEffect(scrollToBottom, [messages, isLoading]);
  
  if (!isOpen) return null;

  return (
    <div 
        className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="grok-chat-title"
    >
      <div 
        className="bg-gray-900 border border-amber-500/20 rounded-xl shadow-2xl w-full max-w-2xl flex flex-col h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-gray-700/50 flex justify-between items-center flex-shrink-0">
            <div className="flex items-center gap-3">
                <SparklesIcon className="w-7 h-7 text-amber-400" />
                <div>
                    <h2 id="grok-chat-title" className="text-xl font-bold text-amber-400">Brainstorm with Genius</h2>
                    <p className="text-sm text-gray-400">Your witty AI tattoo design assistant.</p>
                </div>
            </div>
            <button onClick={onClose} className="p-2 -m-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Close modal">
                <XIcon className="w-6 h-6 text-gray-400" />
            </button>
        </div>
        
        <div className="flex-grow p-4 space-y-4 overflow-y-auto">
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'assistant' && <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-amber-400"/></div>}
              <div className={`max-w-lg p-3 rounded-xl ${msg.role === 'user' ? 'bg-gray-700 text-gray-200' : 'bg-gray-800 text-gray-300'}`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
                {msg.role === 'assistant' && (
                    <button 
                        onClick={() => onSelectPrompt(msg.content)}
                        className="text-xs font-bold text-amber-400 hover:text-amber-300 mt-2 bg-amber-500/10 hover:bg-amber-500/20 px-2 py-1 rounded"
                    >
                        Use this idea
                    </button>
                )}
              </div>
            </div>
          ))}
          {isLoading && messages.length > 0 && messages[messages.length-1].role === 'user' &&(
            <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-amber-400"/></div>
                <div className="max-w-lg p-3 rounded-xl bg-gray-800 flex items-center gap-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                </div>
            </div>
          )}
          {error && <p className="text-red-400 text-center">{error}</p>}
          <div ref={messagesEndRef} />
        </div>
        
        <div className="p-4 border-t border-gray-700/50 flex-shrink-0">
            <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex items-center gap-3">
                <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Tell me another idea..."
                    className="flex-grow bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={isLoading || !userInput.trim()}
                    className="p-3 bg-amber-500 rounded-lg text-gray-900 transition-colors hover:bg-amber-400 disabled:bg-gray-600 disabled:cursor-not-allowed"
                    aria-label="Send message"
                >
                    <PaperAirplaneIcon className="w-6 h-6"/>
                </button>
            </form>
        </div>
      </div>
    </div>
  );
};

export default GrokChatModal;
