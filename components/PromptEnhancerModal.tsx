/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { suggestTattooStyles, suggestBodyParts, generatePromptVariations } from '../services/geminiService';
import { XIcon, SparklesIcon } from './icons/index';
import Spinner from './Spinner';

interface PromptEnhancerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt: string;
  onPromptSelected: (prompt: string) => void;
}

type Step = 'styles' | 'body_parts' | 'variations' | 'error';

const PromptEnhancerModal: React.FC<PromptEnhancerModalProps> = ({ isOpen, onClose, initialPrompt, onPromptSelected }) => {
  const [step, setStep] = useState<Step>('styles');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [styles, setStyles] = useState<string[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  
  const [bodyParts, setBodyParts] = useState<string[]>([]);
  const [selectedBodyPart, setSelectedBodyPart] = useState<string | null>(null);
  
  const [promptVariations, setPromptVariations] = useState<string[]>([]);

  useEffect(() => {
    const runSequence = async () => {
        if (!isOpen) return;
        
        // Reset state on open
        setIsLoading(true);
        setError(null);
        setStep('styles');
        setSelectedStyle(null);
        setSelectedBodyPart(null);

        try {
            // Step 1: Fetch Styles
            const suggestedStyles = await suggestTattooStyles(initialPrompt);
            setStyles(suggestedStyles);
            setIsLoading(false);
        } catch (err) {
            const message = err instanceof Error ? err.message : "An unknown error occurred";
            setError(`Failed to get style suggestions: ${message}`);
            setStep('error');
            setIsLoading(false);
        }
    };
    runSequence();
  }, [isOpen, initialPrompt]);

  useEffect(() => {
    const fetchBodyParts = async () => {
        if (selectedStyle) {
            setIsLoading(true);
            setStep('body_parts');
            try {
                const suggestedParts = await suggestBodyParts(initialPrompt, selectedStyle);
                setBodyParts(suggestedParts);
            } catch (err) {
                const message = err instanceof Error ? err.message : "An unknown error occurred";
                setError(`Failed to get body part suggestions: ${message}`);
                setStep('error');
            } finally {
                setIsLoading(false);
            }
        }
    };
    fetchBodyParts();
  }, [selectedStyle, initialPrompt]);

  useEffect(() => {
    const fetchVariations = async () => {
        if (selectedStyle && selectedBodyPart) {
            setIsLoading(true);
            setStep('variations');
            try {
                const variations = await generatePromptVariations(initialPrompt, selectedStyle, selectedBodyPart);
                setPromptVariations(variations);
            } catch (err) {
                const message = err instanceof Error ? err.message : "An unknown error occurred";
                setError(`Failed to generate prompt variations: ${message}`);
                setStep('error');
            } finally {
                setIsLoading(false);
            }
        }
    };
    fetchVariations();
  }, [selectedBodyPart, selectedStyle, initialPrompt]);

  const handleSelectPrompt = (prompt: string) => {
    onPromptSelected(prompt);
  };

  const getStepTitle = () => {
    switch (step) {
        case 'styles': return "First, let's pick a style.";
        case 'body_parts': return `Great! Where on the body will this ${selectedStyle} tattoo go?`;
        case 'variations': return `Perfect. Here are three creative prompts for you to choose from.`;
        case 'error': return "Something went wrong.";
        default: return "AI Design Consultant";
    }
  }

  const renderContent = () => {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-64">
                <Spinner />
                <p className="mt-4 text-gray-400">Consultant is thinking...</p>
            </div>
        );
    }

    if (step === 'error') {
        return (
            <div className="p-8 text-center text-red-400 bg-red-500/10 rounded-b-lg">
                <p>{error}</p>
                <button onClick={onClose} className="mt-4 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg">Close</button>
            </div>
        );
    }
    
    if (step === 'styles') {
        return (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {styles.map(style => (
                    <button key={style} onClick={() => setSelectedStyle(style)} className="p-4 bg-gray-800 hover:bg-amber-600/50 rounded-lg text-lg font-semibold transition-colors text-gray-200">
                        {style}
                    </button>
                ))}
            </div>
        );
    }

    if (step === 'body_parts') {
        return (
             <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {bodyParts.map(part => (
                    <button key={part} onClick={() => setSelectedBodyPart(part)} className="p-4 bg-gray-800 hover:bg-amber-600/50 rounded-lg text-lg font-semibold transition-colors text-gray-200">
                        {part}
                    </button>
                ))}
            </div>
        );
    }

    if (step === 'variations') {
        return (
            <div className="space-y-4">
                {promptVariations.map((prompt, index) => (
                    <div key={index} className="bg-gray-800/60 p-4 rounded-lg flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <p className="flex-grow text-gray-300">{prompt}</p>
                        <button onClick={() => handleSelectPrompt(prompt)} className="flex-shrink-0 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-5 rounded-lg transition-colors">
                            Select this Prompt
                        </button>
                    </div>
                ))}
            </div>
        );
    }

    return null;
  }
  
  if (!isOpen) return null;

  return (
    <div 
        className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="enhancer-title"
    >
      <div 
        className="bg-gray-900 border border-amber-500/20 rounded-xl shadow-2xl w-full max-w-4xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-gray-700/50 flex justify-between items-center flex-shrink-0">
            <div className="flex items-center gap-3">
                <SparklesIcon className="w-7 h-7 text-amber-400" />
                <div>
                    <h2 id="enhancer-title" className="text-xl font-bold text-amber-400">AI Design Consultant</h2>
                    <p className="text-sm text-gray-400">{getStepTitle()}</p>
                </div>
            </div>
            <button onClick={onClose} className="p-2 -m-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Close modal">
                <XIcon className="w-6 h-6 text-gray-400" />
            </button>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[70vh]">
            {renderContent()}
        </div>

      </div>
    </div>
  );
};

export default PromptEnhancerModal;