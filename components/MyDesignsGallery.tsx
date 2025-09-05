

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
// FIX: Corrected import paths for types and services.
import { User, Inquiry, PaymentRequest, Artist } from '../types';
// FIX: Imported missing `updatePaymentRequestStatus` function.
import { getInquiriesForClient, getArtistProfile, addMessageToInquiry, updatePaymentRequestStatus, updateInquiry } from '../services/geminiService';
import Spinner from './Spinner';
import ClientPaymentModal from './ClientPaymentModal';
import ControlPanel from './ControlPanel'; // To embed the AI Studio
// FIX: Corrected import path for icons.
import { BookmarkIcon, XIcon, MailIcon, ImageIcon, CurrencyDollarIcon, PaperAirplaneIcon, ChatBubbleLeftRightIcon, SparklesIcon } from './icons/index';

interface MyDesignsGalleryProps {
  user: User | null;
  onClose: () => void;
// FIX: Added onOpenProject to props to match what is passed in App.tsx.
  onOpenProject: (id: string) => void;
}

export const MyDesignsGallery: React.FC<MyDesignsGalleryProps> = ({ user, onClose }) => {
    const [inquiries, setInquiries] = useState<Inquiry[]>([]);
    const [artistProfiles, setArtistProfiles] = useState<{[id: string]: Artist}>({});
    const [isLoading, setIsLoading] = useState(true);
    const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
    const [activePortalTab, setActivePortalTab] = useState<'studio' | 'messages' | 'payments'>('studio');
    
    // Messaging state
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Payment state
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [paymentToProcess, setPaymentToProcess] = useState<PaymentRequest | null>(null);

    // AI Studio State - This is a simplified version of App.tsx state
    const [studioIsLoading, setStudioIsLoading] = useState(false);
    const [finalImage, setFinalImage] = useState<string | null>(null);
    const [selectedTattoo, setSelectedTattoo] = useState<string | null>(null);
    const [tattooPrompt, setTattooPrompt] = useState<string>('');

    useEffect(() => {
        const loadPortalData = async () => {
            if (!user) {
                setIsLoading(false);
                return;
            }
            setIsLoading(true);
            try {
                // Fetch by email to link guest sessions to projects
                const clientInquiries = await getInquiriesForClient(user.email);
                setInquiries(clientInquiries);
                
                // FIX: Explicitly cast artistIds to string[] to prevent type error.
                const artistIds = [...new Set(clientInquiries.map(i => i.artistId))] as string[];
                const profiles: {[id: string]: Artist} = {};
                for (const id of artistIds) {
                    const profile = await getArtistProfile(id);
                    if (profile) {
                        profiles[id] = profile;
                    }
                }
                setArtistProfiles(profiles);

                // Select the most recent project by default
                if (clientInquiries.length > 0) {
                    const mostRecentInquiry = clientInquiries.sort((a,b) => b.timestamp - a.timestamp)[0];
                    setSelectedInquiry(mostRecentInquiry);
                }

            } catch (error) {
                console.error("Failed to load client portal data", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadPortalData();
    }, [user]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [selectedInquiry?.chatHistory, isSending]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedInquiry || isSending || !user) return;

        setIsSending(true);
        try {
            const updatedInquiry = await addMessageToInquiry(selectedInquiry.id, {
                sender: 'client',
                content: newMessage
            }, user);
            const updateInquiryInList = (inq: Inquiry) => inq.id === updatedInquiry.id ? updatedInquiry : inq;
            setInquiries(prev => prev.map(updateInquiryInList));
            setSelectedInquiry(updatedInquiry);
            setNewMessage('');
        } catch (error) {
            alert('Failed to send message.');
        } finally {
            setIsSending(false);
        }
    };
    
    const handlePayNow = (payment: PaymentRequest) => {
        setPaymentToProcess(payment);
        setPaymentModalOpen(true);
    };

    const handlePaymentSuccess = async () => {
        if (!selectedInquiry || !paymentToProcess || !user) return;
        try {
            // FIX: Pass the user object to updatePaymentRequestStatus.
            const updatedInquiry = await updatePaymentRequestStatus(selectedInquiry.id, paymentToProcess.id, 'paid', user);
            const updateInquiryInList = (inq: Inquiry) => inq.id === updatedInquiry.id ? updatedInquiry : inq;
            setInquiries(prev => prev.map(updateInquiryInList));
            setSelectedInquiry(updatedInquiry);
        } catch (error) {
            alert('There was an issue updating payment status.');
        } finally {
            setPaymentModalOpen(false);
            setPaymentToProcess(null);
        }
    };

    const handleSaveDesignToProject = async () => {
        if (!finalImage || !selectedTattoo || !tattooPrompt || !selectedInquiry || !user) {
            alert("Please finalize a design before saving.");
            return;
        }
        setStudioIsLoading(true);
        try {
            // FIX: Pass the user object and an activity log message to updateInquiry.
            const updatedInquiry = await updateInquiry(selectedInquiry.id, {
                finalImageDataUrl: finalImage,
                selectedTattooDataUrl: selectedTattoo,
                designPrompt: tattooPrompt,
            }, user, 'updated and shared a new design concept.');
            if (updatedInquiry) {
                setSelectedInquiry(updatedInquiry);
                setInquiries(prev => prev.map(i => i.id === updatedInquiry.id ? updatedInquiry : i));
                alert("Design saved and shared with your artist!");
            }
        } catch (error) {
            alert("Failed to save design to project.");
        } finally {
            setStudioIsLoading(false);
        }
    };

    const renderDetailContent = () => {
        if (!selectedInquiry) {
             return (
                <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                    <MailIcon className="w-20 h-20 text-gray-700/50 mb-4" />
                    <h3 className="text-2xl font-bold text-gray-400">Select a project</h3>
                    <p className="mt-1">Your conversations, designs, and payments will appear here.</p>
                </div>
            )
        }
        
        const artist = artistProfiles[selectedInquiry.artistId];

        switch (activePortalTab) {
            case 'studio': return (
                <div className="h-full flex flex-col p-4">
                    <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50 mb-4 flex-shrink-0">
                        <h3 className="font-bold text-amber-400">AI Design Studio</h3>
                        <p className="text-sm text-gray-400">Use the studio below to create your tattoo concept. When you're happy with the virtual try-on, click "Save & Share with Artist" to add it to this project.</p>
                    </div>
                     <ControlPanel
                        // Pass minimal, controlled props to the embedded studio
                        tattooPrompt={tattooPrompt}
                        setTattooPrompt={setTattooPrompt}
                        isLoading={studioIsLoading}
                        setIsLoading={setStudioIsLoading}
                        selectedTattoo={selectedTattoo}
                        setSelectedTattoo={setSelectedTattoo}
                        // Overwrite find artist functionality
                        onFindArtists={() => alert("You are already in a private portal with your artist.")}
                     />
                </div>
            );
            case 'messages': return (
                <div className="flex flex-col h-full bg-gray-900/50">
                    <div className="flex-grow p-4 space-y-4 overflow-y-auto">
                        {selectedInquiry.chatHistory.map((msg, index) => (
                            <div key={index} className={`flex items-start gap-3 ${msg.sender === 'client' ? 'justify-end' : ''}`}>
                                {msg.sender === 'artist' && <img src={artist?.profilePictureUrl} alt={artist?.artistName} className="w-8 h-8 rounded-full flex-shrink-0" />}
                                <div className={`max-w-md p-3 rounded-xl ${msg.sender === 'client' ? 'bg-amber-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                                    <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                                    <p className="text-xs opacity-60 text-right mt-1">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                    <div className="p-4 border-t border-gray-700/50 bg-gray-900">
                        <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                            <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder={`Message ${artist.artistName}...`}
                                className="flex-grow bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none transition" disabled={isSending} />
                            <button type="submit" disabled={isSending || !newMessage.trim()}
                                className="p-3 bg-amber-500 rounded-lg text-gray-900 transition-colors hover:bg-amber-400 disabled:bg-gray-600 disabled:cursor-not-allowed">
                                <PaperAirplaneIcon className="w-6 h-6"/>
                            </button>
                        </form>
                    </div>
                </div>
            );
            case 'payments': return (
                <div className="p-6 space-y-4">
                    <h3 className="text-xl font-bold text-gray-200">Payment Requests from {artist.artistName}</h3>
                    {selectedInquiry.paymentRequests.length > 0 ? (
                        selectedInquiry.paymentRequests.map(req => (
                             <div key={req.id} className={`p-4 rounded-lg flex items-center justify-between gap-4 ${req.status === 'paid' ? 'bg-green-500/10' : 'bg-gray-800/60'}`}>
                                <div>
                                    <p className="font-semibold text-gray-200 text-lg">${req.amount.toFixed(2)} - {req.description}</p>
                                    <p className="text-xs text-gray-400 mt-1">Type: <span className="capitalize font-semibold">{req.type}</span> | Requested: {new Date(req.createdTimestamp).toLocaleDateString()}</p>
                                </div>
                                {req.status === 'pending' && <button onClick={() => handlePayNow(req)} className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-5 rounded-lg transition-colors">Pay Now</button>}
                                {req.status === 'paid' && <span className="text-sm font-bold px-3 py-1.5 rounded-full bg-green-500/20 text-green-300">Paid</span>}
                                {req.status === 'cancelled' && <span className="text-sm font-bold px-3 py-1.5 rounded-full bg-gray-500/20 text-gray-300">Cancelled</span>}
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-500 text-center pt-8">No payment requests for this project yet.</p>
                    )}
                </div>
            );
        }
    };
    
    if (isLoading) {
        return <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
    }
  
    return (
        <div className="w-full h-full flex flex-col animate-fade-in bg-gray-900/40">
            <header className="flex-shrink-0 p-4 sm:p-6 flex items-center justify-between gap-4 border-b border-amber-500/10 bg-black/20">
                <div className="flex items-center gap-3">
                    <BookmarkIcon className="w-7 h-7 sm:w-8 sm:h-8 text-amber-400" />
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-100">Client Portal</h2>
                        <p className="text-gray-400">Your projects, messages, and payments.</p>
                    </div>
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Close client portal">
                    <XIcon className="w-6 h-6 text-gray-400" />
                </button>
            </header>

            <div className="flex-grow flex overflow-hidden">
                <aside className="w-1/4 flex-shrink-0 bg-black/20 border-r border-amber-500/10 flex flex-col">
                    <h3 className="p-4 text-sm font-semibold text-gray-400 uppercase tracking-wider flex-shrink-0">Your Projects</h3>
                    <div className="flex-grow overflow-y-auto">
                        {inquiries.length > 0 ? inquiries.map(inq => {
                            const artist = artistProfiles[inq.artistId];
                            return (
                                <button key={inq.id} onClick={() => setSelectedInquiry(inq)}
                                    className={`w-full text-left p-4 flex items-center gap-3 border-l-4 transition-colors ${selectedInquiry?.id === inq.id ? 'bg-amber-500/10 border-amber-500' : 'border-transparent hover:bg-white/5'}`}>
                                    <img src={artist?.profilePictureUrl} alt={artist?.artistName} className="w-10 h-10 rounded-full flex-shrink-0"/>
                                    <div>
                                        <p className="font-semibold text-gray-200">{artist?.artistName}</p>
                                        <p className="text-xs text-gray-400 truncate">{inq.designPrompt || "New Project"}</p>
                                    </div>
                                </button>
                            );
                        }) : (
                            <p className="p-4 text-sm text-gray-500">No projects yet.</p>
                        )}
                    </div>
                </aside>
                <main className="flex-1 flex flex-col bg-black/30 overflow-hidden">
                    {renderDetailContent()}
                </main>
            </div>

             <ClientPaymentModal 
                isOpen={!!paymentToProcess}
                onClose={() => setPaymentToProcess(null)}
                paymentRequest={paymentToProcess}
                onPaymentSuccess={handlePaymentSuccess}
            />
        </div>
    );
};
