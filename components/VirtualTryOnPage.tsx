

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef } from 'react';
import { TattooTransform, SavedDesign } from '../types';
import { performVirtualTryOn } from '../services/geminiService';
import Editor from './Editor';
import Spinner from './Spinner';
import { XIcon, ImageIcon, CameraIcon, SparklesIcon, BookmarkIcon } from './icons/index';

interface VirtualTryOnPageProps {
  tattooImageSrc: string;
  onClose: () => void;
  onSaveDesign: (finalImage: string, tryOnImage: string, transform: TattooTransform) => void;
}

const VirtualTryOnPage: React.FC<VirtualTryOnPageProps> = ({ tattooImageSrc, onClose, onSaveDesign }) => {
    const [tryOnImage, setTryOnImage] = useState<File | null>(null);
    const [tryOnImageURL, setTryOnImageURL] = useState<string | null>(null);
    const [tryOnImageDimensions, setTryOnImageDimensions] = useState<{width: number, height: number} | null>(null);
    const [tattooTransform, setTattooTransform] = useState<TattooTransform>({ x: 150, y: 150, scale: 0.5, rotation: 0, opacity: 1 });
    const [finalImage, setFinalImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [saveButtonText, setSaveButtonText] = useState('Save Design');

    const tryOnUploaderRef = useRef<HTMLInputElement>(null);
    const editorContainerRef = useRef<HTMLDivElement>(null);

    const handleSelectTryOnImage = (files: FileList | null) => {
        if (files && files[0]) {
            const file = files[0];
            setTryOnImage(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                const url = e.target?.result as string;
                setTryOnImageURL(url);
                const img = new Image();
                img.onload = () => {
                    setTryOnImageDimensions({ width: img.width, height: img.height });
                };
                img.src = url;
            };
            reader.readAsDataURL(file);
        }
    };

    const handleVirtualTryOn = async () => {
        if (!tryOnImageURL || !tattooImageSrc || !editorContainerRef.current) return;
        setIsLoading(true);
        setError(null);
        setFinalImage(null);
        try {
            const finalImageResult = await performVirtualTryOn({
                userImage: tryOnImageURL,
                tattooImage: tattooImageSrc,
                transform: tattooTransform,
                containerRef: editorContainerRef,
            });
            setFinalImage(finalImageResult);
        } catch (err) {
            setError('Failed during virtual try-on.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = () => {
        if (finalImage && tryOnImageURL) {
            onSaveDesign(finalImage, tryOnImageURL, tattooTransform);
            setSaveButtonText('Saved!');
        }
    };

    const renderContent = () => {
        if (finalImage) {
            return (
                 <div className="w-full h-full flex flex-col items-center justify-center gap-6 p-4 sm:p-8 overflow-y-auto">
                    <div className="w-full text-center">
                        <h2 className="text-2xl sm:text-3xl font-bold text-green-400 tracking-wide">Your Tattoo is Ready!</h2>
                        <p className="text-gray-400 mt-1">Here's your virtual try-on. You can now save it to your designs.</p>
                    </div>
                    <div className="w-full aspect-square bg-black/20 rounded-lg overflow-hidden flex items-center justify-center mx-auto max-w-xl shadow-2xl">
                        <img src={finalImage} alt="Final tattoo try-on" className="max-w-full max-h-full object-contain" />
                    </div>
                </div>
            );
        }

        if (tryOnImageURL) {
            return (
                <div ref={editorContainerRef} className="w-full h-full bg-black/20 flex items-center justify-center overflow-hidden p-4">
                    <Editor 
                        userImageSrc={tryOnImageURL}
                        tattooImageSrc={tattooImageSrc}
                        transform={tattooTransform}
                        setTransform={setTattooTransform}
                        imageDimensions={tryOnImageDimensions}
                    />
                </div>
            );
        }

        return (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-8">
                <h3 className="text-2xl font-bold text-gray-200">Step 1: Upload Your Photo</h3>
                <p className="text-gray-400 mt-2 max-w-md">
                    Upload a clear, well-lit photo of the area where you want the tattoo.
                </p>
                <input type="file" ref={tryOnUploaderRef} className="hidden" accept="image/*" onChange={(e) => handleSelectTryOnImage(e.target.files)} />
                <div className="flex gap-4 mt-6">
                    <button onClick={() => { tryOnUploaderRef?.current?.removeAttribute('capture'); tryOnUploaderRef?.current?.click(); }} className="flex-1 flex items-center justify-center gap-3 bg-gray-700 hover:bg-gray-600 text-white font-bold py-4 px-8 rounded-lg transition-colors text-lg">
                        <ImageIcon className="w-6 h-6"/> Upload Photo
                    </button>
                    <button onClick={() => { tryOnUploaderRef?.current?.setAttribute('capture', 'environment'); tryOnUploaderRef?.current?.click(); }} className="flex-1 flex items-center justify-center gap-3 bg-gray-700 hover:bg-gray-600 text-white font-bold py-4 px-8 rounded-lg transition-colors text-lg">
                        <CameraIcon className="w-6 h-6"/> Use Camera
                    </button>
                </div>
            </div>
        );
    };
    
    const renderControls = () => {
         if (finalImage) {
            return (
                <div className="w-full max-w-md mx-auto flex gap-4">
                    <button 
                        onClick={() => setFinalImage(null)}
                        className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-5 rounded-lg transition-colors"
                    >
                        Re-adjust
                    </button>
                    <button 
                        onClick={handleSave}
                        disabled={saveButtonText !== 'Save Design'}
                        className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-3 px-5 rounded-lg transition-all disabled:from-green-600 disabled:to-green-500 disabled:text-white"
                    >
                        <BookmarkIcon className="w-5 h-5"/> {saveButtonText}
                    </button>
                </div>
            );
        }
        if (tryOnImageURL) {
            return (
                 <div className="w-full max-w-md mx-auto text-center">
                    <p className="text-sm text-gray-400 mb-3">Step 2: Position, scale, and rotate the tattoo on your photo.</p>
                    <button 
                        onClick={handleVirtualTryOn} 
                        disabled={isLoading}
                        className="w-full bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-4 px-6 rounded-lg transition-all disabled:from-gray-600 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
                    >
                        <SparklesIcon className="w-6 h-6" />
                        {isLoading ? 'Blending with AI...' : 'Step 3: Render AI Try-On'}
                    </button>
                </div>
            );
        }
        return null;
    }

    return (
        <div className="w-full h-full flex flex-col animate-fade-in bg-gray-900/40">
            <header className="flex-shrink-0 p-4 sm:p-6 flex items-center justify-between gap-4 border-b border-amber-500/10 bg-black/20">
                <div className="flex items-center gap-3">
                    <ImageIcon className="w-7 h-7 sm:w-8 sm:h-8 text-amber-400" />
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-100">Virtual Try-On Studio</h2>
                        <p className="text-gray-400">See how your design looks on your skin.</p>
                    </div>
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Close studio">
                    <XIcon className="w-6 h-6 text-gray-400" />
                </button>
            </header>
            
            <main className="flex-grow flex flex-col bg-black/20 relative">
                {isLoading && <div className="absolute inset-0 bg-black/50 z-10 flex flex-col items-center justify-center"><Spinner /><p className="mt-2">Rendering...</p></div>}
                {error && <p className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-500 text-white p-3 rounded-md z-20">{error}</p>}
                {renderContent()}
            </main>
            
            <footer className="flex-shrink-0 p-4 border-t border-amber-500/10 bg-black/30">
                {renderControls()}
            </footer>
        </div>
    );
};

export default VirtualTryOnPage;
