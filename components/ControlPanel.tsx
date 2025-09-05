

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
// FIX: Updated icon import path to resolve module conflict.
// FIX: Import XIcon to fix 'Cannot find name' error.
import { ImageIcon, CameraIcon, MapPinIcon, MagicWandIcon, BookmarkIcon, XIcon, SparklesIcon, PaperAirplaneIcon, InkBulbIcon, ChevronDownIcon, StarIcon } from './icons/index';
import AdjustmentPanel from './AdjustmentPanel';
import Editor from './Editor';
// FIX: Corrected import path for types.
import { Inspiration, TattooTransform, ChatMessage, GenerationModelId } from '../types';
import ProgressiveImage from './ProgressiveImage';
import PromptEnhancerModal from './PromptEnhancerModal';

interface ControlPanelProps {
  // State values
  tattooPrompt: string;
  isLoading: boolean;
  selectedTattoo: string | null;
  
  // State setters
  setTattooPrompt: (prompt: string) => void;
  setIsLoading: (loading: boolean) => void;
  setSelectedTattoo: (tattoo: string | null) => void;
  
  // Optional props for full functionality from App.tsx
  chatMessages?: ChatMessage[];
  onSendChatMessage?: (message: string, image?: string) => void;
  isChatLoading?: boolean;
  selectedGenModel?: GenerationModelId;
  setSelectedGenModel?: (model: GenerationModelId) => void;
  handleGenerateTattoo?: (prompt: string, model: GenerationModelId) => void;
  generatedTattoos?: string[];
  onDeselectTattoo?: () => void;
  onSaveInspiration?: (imageDataUrl: string) => void;
  inspirations?: Inspiration[];
  refinementPrompt?: string;
  setRefinementPrompt?: (prompt: string) => void;
  handleGenerateRefinement?: () => void;
  onStartTryOn?: (tattooUrl: string) => void;
  generatedVideoUrl?: string | null;
  onGenerateVideo?: (prompt: string) => void;
  onClearVideo?: () => void;
  onFindArtists?: () => void;
  handleReset?: () => void;
  error?: string | null;
  clearError?: () => void;

  // Props for embedded studio functionality
  finalImage?: string | null;
  setFinalImage?: (image: string | null) => void;
  onSaveDesign?: () => void;
  tryOnImageURL?: string | null;
  handleSelectTryOnImage?: (files: FileList | null) => void;
  tattooTransform?: TattooTransform;
  setTattooTransform?: React.Dispatch<React.SetStateAction<TattooTransform>>;
}


const ControlPanel: React.FC<ControlPanelProps> = (props) => {
  // Destructure all props, providing defaults for optional ones
  const {
    tattooPrompt, setTattooPrompt,
    isLoading, setIsLoading,
    selectedTattoo, setSelectedTattoo,
    chatMessages = [], onSendChatMessage, isChatLoading = false,
    selectedGenModel = 'imagen-4.0-generate-001', setSelectedGenModel = () => {},
    handleGenerateTattoo,
    generatedTattoos = [],
    onDeselectTattoo,
    onSaveInspiration,
    inspirations = [],
    refinementPrompt = '', setRefinementPrompt = () => {}, handleGenerateRefinement,
    onStartTryOn,
    generatedVideoUrl, onGenerateVideo, onClearVideo,
    onFindArtists, handleReset, error, clearError
  } = props;

  // Internal UI state
  const [userInput, setUserInput] = useState('');
  const [animationPrompt, setAnimationPrompt] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isModelSelectorOpen, setIsModelSelectorOpen] = useState(false);
  const selectorRef = useRef<HTMLDivElement>(null);
  const [isEnhancerModalOpen, setIsEnhancerModalOpen] = useState(false);
  const [chatImage, setChatImage] = useState<string | null>(null);
  const chatImageUploaderRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if(selectedTattoo && tattooPrompt && !animationPrompt) {
        setAnimationPrompt(tattooPrompt);
    }
  }, [selectedTattoo, tattooPrompt, animationPrompt]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (selectorRef.current && !selectorRef.current.contains(event.target as Node)) {
            setIsModelSelectorOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [selectorRef]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(scrollToBottom, [chatMessages, isChatLoading]);
  
  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if ((userInput.trim() || chatImage) && !isChatLoading && onSendChatMessage) {
      onSendChatMessage(userInput, chatImage || undefined);
      setUserInput('');
      setChatImage(null);
    }
  };

  const handlePromptSelectedFromEnhancer = (prompt: string) => {
    setTattooPrompt(prompt);
    setIsEnhancerModalOpen(false);
    handleGenerateTattoo?.(prompt, selectedGenModel);
  };

  const handleChatImageSelect = (files: FileList | null) => {
    if (files && files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => {
            setChatImage(e.target?.result as string);
        };
        reader.readAsDataURL(files[0]);
    }
  };

  const QuickSelectButton: React.FC<{term: string}> = ({ term }) => (
    <button
      onClick={() => setUserInput(prev => `${prev} ${term}`.trim())}
      className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-full text-sm transition-colors"
    >
      {term}
    </button>
  );
  
  const renderVisuals = () => {
    if (error) {
       return (
           <div className="w-full h-full flex items-center justify-center p-8">
             <div className="text-center animate-fade-in bg-red-500/10 border border-red-500/20 p-8 rounded-lg max-w-2xl mx-auto flex flex-col items-center gap-4">
              <h2 className="text-2xl font-bold text-red-300">An Error Occurred</h2>
              <p className="text-md text-red-400">{error}</p>
              <button
                  onClick={clearError}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg text-md transition-colors"
                >
                  Try Again
              </button>
            </div>
          </div>
        );
    }

    if (generatedVideoUrl) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center gap-6 p-4 sm:p-8 overflow-y-auto">
                <div className="w-full text-center">
                    <h2 className="text-2xl sm:text-3xl font-bold text-purple-400 tracking-wide">Your Animation is Ready!</h2>
                    <p className="text-gray-400 mt-1">Press play to see your design come to life.</p>
                </div>
                <div className="w-full aspect-square bg-black/20 rounded-lg overflow-hidden flex items-center justify-center mx-auto max-w-xl shadow-2xl">
                    <video 
                        src={generatedVideoUrl} 
                        controls 
                        autoPlay 
                        loop 
                        muted
                        className="max-w-full max-h-full object-contain"
                        key={generatedVideoUrl}
                    >
                        Your browser does not support the video tag.
                    </video>
                </div>
            </div>
        );
    }

    if (generatedTattoos.length > 0) {
      return (
        <div className="w-full h-full p-4 sm:p-8 overflow-y-auto">
            <div className="flex justify-center items-center gap-4 mb-6 animate-fade-in">
                <h3 className="text-2xl sm:text-3xl font-semibold text-gray-200">Select a Concept</h3>
                <button
                    onClick={() => handleGenerateTattoo?.(tattooPrompt, selectedGenModel)}
                    disabled={isLoading}
                    className="flex items-center gap-2 bg-white/10 text-amber-300 font-bold py-2 px-5 rounded-lg transition-all duration-200 hover:bg-white/20 hover:text-amber-200 border border-white/10 hover:border-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Generate new concepts with the same prompt"
                >
                    <MagicWandIcon className="w-5 h-5" />
                    Regenerate
                </button>
            </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-4 md:gap-6 max-w-5xl mx-auto">
            {generatedTattoos.map((tattoo, index) => {
              const isSavedAsInspiration = inspirations.some(i => i.imageDataUrl === tattoo);
              return (
                <div key={index} className="relative group animate-fade-in cursor-pointer" style={{animationDelay: `${index * 50}ms`}} onClick={() => setSelectedTattoo(tattoo)}>
                  <ProgressiveImage
                    src={tattoo}
                    alt={`Generated tattoo ${index + 1}`}
                    className="w-full aspect-square rounded-lg transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-amber-500/20 group-hover:scale-105"
                  />
                  {onSaveInspiration ? (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onSaveInspiration(tattoo);
                        }}
                        title={isSavedAsInspiration ? "Remove from inspirations" : "Save as inspiration"}
                        aria-label={isSavedAsInspiration ? "Remove from inspirations" : "Save as inspiration"}
                        className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white hover:text-amber-300 transition-all duration-200"
                    >
                        <StarIcon className={`w-5 h-5 ${isSavedAsInspiration ? 'fill-amber-400 text-amber-400' : 'text-white'}`} />
                    </button>
                  ) : null}
                  <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-lg">
                    <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedTattoo(tattoo); }}
                        className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-5 rounded-lg transition-colors text-base"
                    >
                        Select
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // Default: Render chat
    return (
        <div className="h-full flex flex-col">
            <div className="flex-grow p-2 sm:p-4 space-y-4 overflow-y-auto">
                {(!chatMessages || chatMessages.length === 0) && !isChatLoading && (
                  <div className="text-center text-gray-500 pt-10">
                    <SparklesIcon className="w-12 h-12 mx-auto mb-2" />
                    <p className="font-semibold">Chat with Genius to design your tattoo.</p>
                    <p className="text-sm">Start by describing an idea or uploading an image.</p>
                  </div>
                )}
                {chatMessages?.map((msg, index) => {
                  let promptVariations: string[] = [];
                  if (msg.role === 'assistant') {
                    try {
                      promptVariations = JSON.parse(msg.content);
                    } catch (e) { /* Not a JSON array, render as plain text */ }
                  }

                  return (
                    <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                      {msg.role === 'assistant' && <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-amber-400"/></div>}
                      <div className={`max-w-md p-3 rounded-xl ${msg.role === 'user' ? 'bg-gray-700 text-gray-200' : 'bg-gray-800 text-gray-300'}`}>
                        {msg.image && (
                          <img src={msg.image} alt="User upload" className="mb-2 rounded-lg max-w-xs max-h-48" />
                        )}
                        {promptVariations.length > 0 ? (
                           <div className="space-y-3">
                             <p className="text-sm font-semibold text-gray-300">Here are a few creative directions. Which one do you like best?</p>
                             {promptVariations.map((prompt, pIndex) => (
                               <div key={pIndex} className="bg-gray-900/50 p-3 rounded-md border border-gray-700/50">
                                 <p className="text-sm text-gray-300 mb-2">{prompt}</p>
                                 <button
                                     onClick={() => handleGenerateTattoo?.(prompt, selectedGenModel)}
                                     disabled={isLoading}
                                     className="w-full text-xs font-bold text-gray-900 bg-gradient-to-br from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 px-3 py-2 rounded-md flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg disabled:from-gray-600 disabled:to-gray-500 disabled:cursor-not-allowed"
                                 >
                                     <MagicWandIcon className="w-4 h-4" />
                                     Generate with this Prompt
                                 </button>
                               </div>
                             ))}
                           </div>
                        ) : (
                           <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
                {isChatLoading && (
                  <div className="flex items-start gap-3 animate-fade-in">
                      <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-amber-400"/></div>
                      <div className="max-w-lg p-3 rounded-xl bg-gray-800 flex items-center gap-2">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                      </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
        </div>
    );
  };
  
  const renderControls = () => {
    if (generatedVideoUrl) {
        return (
            <div className="w-full max-w-4xl mx-auto animate-fade-in flex justify-center gap-4">
                <button onClick={() => onClearVideo?.()} className="flex items-center justify-center gap-3 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors">
                    <ImageIcon className="w-5 h-5" />
                    Back to Design
                </button>
            </div>
        );
    }
    
    if (selectedTattoo) {
        return (
            <div className="w-full max-w-4xl mx-auto animate-fade-in space-y-4">
                 <div className="p-3 bg-gray-800 rounded-lg flex items-center gap-3">
                    <img src={selectedTattoo} alt="Selected tattoo thumbnail" className="w-16 h-16 rounded object-cover" />
                    <div className="flex-1">
                        <h4 className="font-semibold text-gray-200">Refine or Try-On your Design</h4>
                        <p className="text-xs text-gray-400">Use the tools below to perfect your concept.</p>
                    </div>
                    <button onClick={() => onDeselectTattoo ? onDeselectTattoo() : setSelectedTattoo(null)} className="p-2 -mr-1 rounded-full hover:bg-white/10" aria-label="Deselect design">
                        <XIcon className="w-5 h-5 text-gray-400" />
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Refinement Column */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h4 className="text-md font-semibold text-gray-300">Refine Design</h4>
                            {true && (
                                <button
                                    onClick={() => setIsEnhancerModalOpen(true)}
                                    disabled={isLoading || !tattooPrompt.trim()}
                                    className="flex items-center gap-1.5 text-sm text-amber-400 hover:text-amber-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    title="Enhance your instructions with AI"
                                >
                                    <SparklesIcon className="w-4 h-4" />
                                    AI Design Consultant
                                </button>
                            )}
                        </div>
                        <textarea value={refinementPrompt} onChange={(e) => setRefinementPrompt(e.target.value)} placeholder="e.g., 'make the lines thinner'" rows={2} className="bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none transition w-full resize-none" disabled={isLoading}/>
                        <button onClick={handleGenerateRefinement} disabled={isLoading || !refinementPrompt.trim()} className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:bg-gray-600">
                            <MagicWandIcon className="w-5 h-5" />
                            {isLoading ? 'Working...' : 'Apply Refinement'}
                        </button>
                    </div>
                    {/* Try-On Column */}
                    <div className="space-y-3">
                        <h4 className="text-md font-semibold text-gray-300">Virtual Try-On</h4>
                        <p className="text-sm text-gray-400 p-3 bg-gray-900/50 rounded-md border border-gray-700">
                            Take your selected design to our dedicated try-on studio to see how it looks.
                        </p>
                        <button 
                            onClick={() => onStartTryOn?.(selectedTattoo)} 
                            disabled={isLoading}
                            className="w-full bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-4 px-6 rounded-lg transition-all disabled:from-gray-600 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
                        >
                            <SparklesIcon className="w-6 h-6" />
                            Proceed to Virtual Try-On
                        </button>
                    </div>
                </div>

                <div className="pt-4 border-t border-gray-700/50 space-y-3">
                  <h4 className="text-md font-semibold text-gray-300">Animate Design (Experimental)</h4>
                  <textarea 
                      value={animationPrompt} 
                      onChange={(e) => setAnimationPrompt(e.target.value)} 
                      placeholder="e.g., 'The wolf howls and smoke comes out of its mouth'" 
                      rows={2} 
                      className="bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 text-base focus:ring-2 focus:ring-purple-500 focus:outline-none transition w-full resize-none" 
                      disabled={isLoading}
                  />
                  <button 
                      onClick={() => onGenerateVideo?.(animationPrompt)} 
                      disabled={isLoading || !animationPrompt.trim()} 
                      className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:bg-gray-600"
                  >
                      <SparklesIcon className="w-5 h-5" />
                      {isLoading ? 'Animating...' : 'Generate Animation'}
                  </button>
              </div>
            </div>
        )
    }

    // Default: Chat input
    const quickSelects = {
        "Style": ["Fine-Line", "Black & Gray", "Watercolor", "Neo-Traditional", "Geometric"],
        "Subject": ["Dragon", "Rose", "Lion", "Skull", "Compass"],
    };

    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="mb-3 space-y-2">
            {Object.entries(quickSelects).map(([category, terms]) => (
                <div key={category} className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-gray-500 w-14 text-right">{category}:</span>
                    {terms.map(term => <QuickSelectButton key={term} term={term} />)}
                </div>
            ))}
        </div>
        <form onSubmit={handleSend} className="flex items-center gap-3">
            <input
                type="file"
                ref={chatImageUploaderRef}
                className="hidden"
                accept="image/*"
                onChange={(e) => handleChatImageSelect(e.target.files)}
            />
            <button
              type="button"
              onClick={() => chatImageUploaderRef?.current?.click()}
              className="p-3 bg-gray-700 rounded-lg text-gray-200 transition-colors hover:bg-gray-600"
              aria-label="Upload an image"
            >
              <ImageIcon className="w-6 h-6" />
            </button>
            <div className="relative flex-grow">
              <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Describe your idea or add to your image..."
                  className="w-full bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none transition pr-12"
                  disabled={isChatLoading || isLoading}
              />
              {chatImage && (
                <div className="absolute right-1 top-1/2 -translate-y-1/2 p-0.5 bg-gray-900 rounded">
                  <img src={chatImage} alt="preview" className="h-7 w-7 object-cover rounded-sm" />
                   <button
                        onClick={() => setChatImage(null)}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
                        aria-label="Remove image"
                    >
                        <XIcon className="w-2.5 h-2.5" />
                    </button>
                </div>
              )}
            </div>
            <button
                type="submit"
                disabled={isChatLoading || isLoading || (!userInput.trim() && !chatImage)}
                className="p-3 bg-amber-500 rounded-lg text-gray-900 transition-colors hover:bg-amber-400 disabled:bg-gray-600 disabled:cursor-not-allowed"
                aria-label="Send message"
            >
                <PaperAirplaneIcon className="w-6 h-6"/>
            </button>
        </form>
      </div>
    );
  };


  return (
    <>
        <main className="w-full max-w-6xl h-full flex flex-col bg-black/40 border border-amber-500/10 rounded-xl shadow-2xl backdrop-blur-sm overflow-hidden">
            <div className="flex-grow relative bg-black/20">
                {renderVisuals()}
            </div>
            <div className="flex-shrink-0 p-2 sm:p-4 border-t border-amber-500/10 bg-black/30">
                {renderControls()}
            </div>
        </main>
        {true && onSendChatMessage && (
             <PromptEnhancerModal
                isOpen={isEnhancerModalOpen}
                onClose={() => setIsEnhancerModalOpen(false)}
                initialPrompt={tattooPrompt}
                onPromptSelected={handlePromptSelectedFromEnhancer}
             />
        )}
    </>
  );
};

export default ControlPanel;
