/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
// FIX: Corrected import paths for services and types.
import { saveInquiry } from '../services/geminiService';
import { Artist, Inquiry, InquiryStatus, User } from '../types';
import { XIcon, PaperAirplaneIcon, ExternalLinkIcon } from './icons/index';
import Spinner from './Spinner';

interface BookingInquiryData {
    artist: Artist;
    finalImage: string;
    selectedTattoo: string;
    tattooPrompt: string;
    user: User | null;
}

interface BookingInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: BookingInquiryData | null;
  onInquirySent: (inquiry: Inquiry) => void;
}

const BookingInquiryModal: React.FC<BookingInquiryModalProps> = ({ isOpen, onClose, data, onInquirySent }) => {
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [sentInquiry, setSentInquiry] = useState<Inquiry | null>(null);
  
  useEffect(() => {
    const generateMessage = async () => {
        if (isOpen && data) {
            setSentInquiry(null);
            setIsSending(false);
            setIsGenerating(true);
            setInquiryMessage('');
            // The AI message generation would be a cloud function call
            // For now, we use a template.
            setInquiryMessage(`Hello ${data.artist.artistName},\n\nI'm interested in getting a tattoo based on my design: "${data.tattooPrompt}". Let me know your availability!`);
            setIsGenerating(false);
        }
    };
    generateMessage();
  }, [isOpen, data]);

  if (!isOpen || !data || !data.user) return null;
  
  const handleSendInquiry = async () => {
    setIsSending(true);
    try {
        const newInquiryData = {
            artistId: data.artist.artistId!,
            clientUserId: data.user!.uid,
            clientName: data.user!.name,
            clientEmail: data.user!.email,
            designPrompt: data.tattooPrompt,
            finalImageDataUrl: data.finalImage,
            selectedTattooDataUrl: data.selectedTattoo,
            message: inquiryMessage,
            status: 'new' as InquiryStatus,
        };

        // FIX: Pass the user object as the second argument to saveInquiry.
        const savedInquiry = await saveInquiry(newInquiryData, data.user!);
        setSentInquiry(savedInquiry);
    } catch (err) {
        alert('There was an error sending your inquiry. Please try again.');
        console.error(err);
    } finally {
        setIsSending(false);
    }
  };

  const { artist, finalImage, selectedTattoo } = data;

  return (
    <div 
        className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-inquiry-title"
    >
        <div 
            className="bg-gray-900 border border-amber-500/20 rounded-xl shadow-2xl w-full max-w-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="p-6 border-b border-gray-700/50 flex justify-between items-start">
                <div>
                    <h2 id="booking-inquiry-title" className="text-2xl font-bold text-amber-400">Booking Inquiry for {artist.artistName}</h2>
                    <p className="text-md text-gray-400">{sentInquiry ? 'Inquiry Sent Successfully!' : 'Review and send your inquiry.'}</p>
                </div>
                <button onClick={onClose} className="p-2 -m-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Close modal">
                    <XIcon className="w-6 h-6 text-gray-400" />
                </button>
            </div>
            
            <div className="p-6 flex-grow overflow-y-auto max-h-[70vh] flex flex-col md:flex-row gap-6">
                {sentInquiry ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                            <svg className="w-10 h-10 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        </div>
                        <h3 className="text-xl font-bold text-green-300">Your inquiry has been sent!</h3>
                        <p className="text-gray-400 mt-2 max-w-md">The artist has been notified. They will review your design and get back to you soon. You can view this project in your new Private Studio.</p>
                        
                        <div className="mt-6 w-full p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                            <h4 className="text-sm font-semibold text-gray-300">What's Next?</h4>
                            <p className="text-xs text-gray-400 mt-1 mb-3">Click the button below to go to your private studio where you can message the artist and handle payments.</p>
                            <button
                                onClick={() => onInquirySent(sentInquiry)}
                                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-lg transition-colors"
                            >
                                <ExternalLinkIcon className="w-5 h-5" />
                                Go to Private Studio
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="flex-1 space-y-4">
                            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Your Message</h3>
                            {isGenerating ? (
                                <div className="h-48 flex flex-col items-center justify-center text-center bg-gray-800/50 rounded-lg">
                                <Spinner />
                                <p className="mt-2 text-gray-400">Drafting your message...</p>
                                </div>
                            ) : (
                                <textarea
                                    value={inquiryMessage}
                                    onChange={(e) => setInquiryMessage(e.target.value)}
                                    rows={10}
                                    className="w-full bg-gray-800 border border-gray-600 text-gray-300 rounded-lg p-3 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none resize-none"
                                />
                            )}
                            <button
                                onClick={handleSendInquiry}
                                disabled={isGenerating || isSending}
                                className="w-full flex items-center justify-center gap-2 bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-3 px-5 rounded-lg transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:from-gray-600 disabled:cursor-not-allowed"
                            >
                                <PaperAirplaneIcon className="w-5 h-5"/>
                                {isSending ? 'Sending...' : 'Send Inquiry to Artist'}
                            </button>
                        </div>
                        <div className="w-full md:w-48 flex-shrink-0 space-y-4">
                            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider text-center">Your Design</h3>
                            <div className="space-y-2">
                                {finalImage && (
                                    <div>
                                        <p className="text-xs text-center text-gray-500 mb-1">Final Try-On</p>
                                        <img src={finalImage} alt="Final tattoo try-on" className="w-full rounded-md aspect-square object-cover bg-black/20" />
                                    </div>
                                )}
                                {selectedTattoo && (
                                    <div>
                                        <p className="text-xs text-center text-gray-500 mb-1">Original Concept</p>

                                        <img src={selectedTattoo} alt="Original tattoo concept" className="w-full rounded-md aspect-square object-cover bg-black/20" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    </div>
  );
};

export default BookingInquiryModal;
