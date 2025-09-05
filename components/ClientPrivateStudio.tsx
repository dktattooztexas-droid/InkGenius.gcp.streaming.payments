/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useCallback } from 'react';
import { getInquiryById, getArtistProfile, updateProjectSharedState, setLiveSessionState, toggleMic, toggleCamera, sendTip, setSmsOptIn, updateUserPresence } from '../services/geminiService';
import { Inquiry, User, Artist, SharedStudioState, PaymentRequest } from '../types';
import Spinner from './Spinner';
import { UserCircleIcon, VideoCameraIcon, VideoCameraSlashIcon, MicrophoneIcon, PhoneXMarkIcon, RssIcon, MailIcon, InformationCircleIcon, ClockIcon } from './icons/index';
import ControlPanel from './ControlPanel';
import ChatPane from './ChatPane';
import TipModal from './TipModal';
import ClientPaymentModal from './ClientPaymentModal';
import SmsOptInModal from './SmsOptInModal';

interface ClientPrivateStudioProps {
    projectId: string;
    user: User;
    onBack: () => void;
}

const ClientPrivateStudio: React.FC<ClientPrivateStudioProps> = ({ projectId, user, onBack }) => {
    const [inquiry, setInquiry] = useState<Inquiry | null>(null);
    const [artist, setArtist] = useState<Artist | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'details' | 'messages' | 'activity'>('details');
    const [isTipModalOpen, setIsTipModalOpen] = useState(false);
    const [paymentToProcess, setPaymentToProcess] = useState<PaymentRequest | null>(null);
    const [showSmsOptIn, setShowSmsOptIn] = useState(false);

    const loadData = useCallback(async (isInitialLoad = false) => {
        if (isInitialLoad) setIsLoading(true);
        try {
            const data = await getInquiryById(projectId);
            setInquiry(data);
            if (data && !artist) {
                const artistData = await getArtistProfile(data.artistId);
                setArtist(artistData);
            }
            if (data && isInitialLoad && !data.smsOptIn && data.clientPhone) {
                // Show SMS opt-in only once
                if(sessionStorage.getItem(`smsOptInShown_${projectId}`) !== 'true') {
                    setShowSmsOptIn(true);
                    sessionStorage.setItem(`smsOptInShown_${projectId}`, 'true');
                }
            }
        } catch (error) {
            console.error("Failed to load studio data", error);
        } finally {
            if (isInitialLoad) setIsLoading(false);
        }
    }, [projectId, artist]);

    useEffect(() => {
        loadData(true);
        updateUserPresence(projectId, user.uid, 'online', user);
        const intervalId = setInterval(() => loadData(false), 3000); // Poll for updates

        const handleBeforeUnload = () => {
             updateUserPresence(projectId, user.uid, 'offline', user);
        };
        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            clearInterval(intervalId);
            updateUserPresence(projectId, user.uid, 'offline', user);
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [loadData, projectId, user]);

    const handleStudioStateUpdate = async (newState: Partial<SharedStudioState>, actionLog: string) => {
        if (!inquiry) return;
        const updatedInquiry = await updateProjectSharedState(inquiry.id, newState, user, actionLog);
        setInquiry(updatedInquiry);
    };
    
    const handleLiveSessionToggle = async () => {
        if (!inquiry) return;
        const isActive = !inquiry.liveSession.isActive;
        const currentParticipants = inquiry.liveSession.participants || {};
        const participants = isActive 
            ? { ...currentParticipants, client: { micOn: true, cameraOn: true } } 
            : { ...currentParticipants, client: undefined };
        const updatedInquiry = await setLiveSessionState(inquiry.id, { isActive, participants }, user, isActive ? 'joined the live session.' : 'left the live session.');
        setInquiry(updatedInquiry);
    };
    
    const handleMicToggle = async () => {
        if (!inquiry?.liveSession.participants.client) return;
        const updatedInquiry = await toggleMic(inquiry.id, user);
        if(updatedInquiry) setInquiry(updatedInquiry);
    };
    
    const handleCameraToggle = async () => {
        if (!inquiry?.liveSession.participants.client) return;
        const updatedInquiry = await toggleCamera(inquiry.id, user);
        if(updatedInquiry) setInquiry(updatedInquiry);
    };
    
    const handleSendTip = async (amount: number) => {
        if (!inquiry) return;
        const updatedInquiry = await sendTip(inquiry.id, amount, user);
        setInquiry(updatedInquiry);
        setIsTipModalOpen(false);
    };

    const handleSmsOptIn = async () => {
        if (!inquiry) return;
        const updatedInquiry = await setSmsOptIn(inquiry.id, true, user);
        setInquiry(updatedInquiry);
    };

    const TabButton: React.FC<{ tabId: 'details' | 'messages' | 'activity', label: string, icon: React.FC<{className?: string}> }> = ({ tabId, label, icon: Icon }) => (
        <button onClick={() => setActiveTab(tabId)} className={`flex-1 flex items-center justify-center gap-2 py-3 px-2 text-sm font-semibold border-b-2 transition-all ${activeTab === tabId ? 'border-amber-400 text-amber-400' : 'border-transparent text-gray-400 hover:text-white'}`}><Icon className="w-5 h-5"/><span>{label}</span></button>
    );

    const renderCollaborationPanel = () => {
        if (!inquiry || !artist) return null;
        return (
            <div className="flex flex-col h-full">
                <div className="flex-shrink-0 border-b border-amber-500/10 bg-black/20 flex items-center justify-around">
                    <TabButton tabId="details" label="Details" icon={InformationCircleIcon} />
                    <TabButton tabId="messages" label="Messages" icon={MailIcon} />
                    <TabButton tabId="activity" label="Activity" icon={ClockIcon} />
                </div>
                <div className="flex-grow overflow-y-auto">
                    {activeTab === 'details' && (
                        <div className="p-4 space-y-4">
                            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Payment Requests</h3>
                            {inquiry.paymentRequests.length > 0 ? inquiry.paymentRequests.map(req => (
                                 <div key={req.id} className={`p-3 rounded-md flex items-center justify-between gap-2 text-sm ${req.status === 'paid' ? 'bg-green-500/10' : 'bg-gray-800/60'}`}><div><p className="font-semibold text-gray-200">${req.amount.toFixed(2)} - {req.description}</p><p className="text-xs text-gray-400 mt-1 capitalize">{req.type} | {new Date(req.createdTimestamp).toLocaleDateString()}</p></div>
                                    {req.status === 'pending' && <button onClick={() => setPaymentToProcess(req)} className="bg-green-600 hover:bg-green-500 text-white font-bold py-1.5 px-3 rounded text-xs">Pay Now</button>}
                                    {req.status === 'paid' && <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-500/20 text-green-300">Paid</span>}
                                </div>
                            )) : <p className="text-xs text-gray-500 text-center p-2">No payment requests yet.</p>}
                            <div className="text-center pt-2"><button onClick={() => setIsTipModalOpen(true)} className="text-amber-400 hover:text-amber-300 text-sm font-semibold">Send a Tip</button></div>
                        </div>
                    )}
                    {activeTab === 'messages' && <ChatPane inquiry={inquiry} onMessageSent={setInquiry} user={user} />}
                    {activeTab === 'activity' && <div className="p-4 space-y-2">{inquiry.activityLog.map((log, index) => <div key={index} className="text-xs p-2 bg-gray-800/60 rounded-md"><p className="text-gray-300"><span className="font-semibold">{log.actor}</span> {log.action}</p><p className="text-gray-500 text-right">{new Date(log.timestamp).toLocaleTimeString()}</p></div>)}</div>}
                </div>
            </div>
        );
    };

    if (isLoading) return <div className="w-full h-full flex items-center justify-center"><Spinner /></div>;
    if (!inquiry || !artist) return <div className="w-full h-full flex items-center justify-center text-red-400">Project Not Found</div>;

    const { sharedState, liveSession, liveStream } = inquiry;
    const clientInSession = liveSession.participants.client;
    const artistInSession = liveSession.participants.artist;

    return (
      <>
        <div className="w-full h-full flex flex-col animate-fade-in bg-gray-900/40">
            <header className="flex-shrink-0 p-4 flex items-center justify-between gap-4 border-b border-amber-500/10 bg-black/20">
                <div className="flex items-center gap-3">
                    <button onClick={onBack} className="p-2 -m-2 rounded-full hover:bg-white/10" aria-label="Back"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg></button>
                    <div><h2 className="text-xl font-bold text-gray-100">Project with {artist.artistName}</h2><div className="flex items-center gap-2 text-xs text-gray-400"><UserCircleIcon className={`w-4 h-4 ${artist.presence && artist.presence[artist.artistId] === 'online' ? 'text-green-400' : 'text-gray-600'}`} /><span>{artist.presence && artist.presence[artist.artistId] === 'online' ? 'Artist is in the studio' : 'Artist is offline'}</span></div></div>
                </div>
                <div className="flex items-center gap-2">
                    {liveSession.isActive ? (
                        clientInSession ?
                            <div className="flex items-center gap-2 p-2 bg-gray-700/50 rounded-lg"><button onClick={handleMicToggle} className={clientInSession.micOn ? 'text-green-400' : 'text-gray-400'}><MicrophoneIcon className="w-5 h-5"/></button><button onClick={handleCameraToggle} className={clientInSession.cameraOn ? 'text-green-400' : 'text-gray-400'}><VideoCameraIcon className="w-5 h-5"/></button><button onClick={handleLiveSessionToggle} className="text-red-400"><PhoneXMarkIcon className="w-5 h-5"/></button></div>
                            : <button onClick={handleLiveSessionToggle} className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg"><VideoCameraIcon className="w-5 h-5" />Join Live Session</button>
                    ) : <button onClick={handleLiveSessionToggle} className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg">Start Live Session</button>}
                </div>
            </header>
            <div className="flex-grow flex overflow-hidden">
                <main className="flex-1 flex flex-col bg-black/30 overflow-hidden relative">
                    {liveStream.isActive ? <div className="h-full flex flex-col items-center justify-center text-center bg-gray-900"><div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/20 text-red-300 rounded-md text-sm font-semibold mb-4"><RssIcon className="w-4 h-4 animate-pulse" /><span>ARTIST IS LIVE</span></div><h3 className="text-2xl font-bold text-gray-200">{artist.artistName} is streaming their design process.</h3><div className="mt-4 p-4 border-2 border-dashed border-gray-700 rounded-lg w-full max-w-lg aspect-video"><p className="text-sm text-gray-500">Live stream would appear here.</p></div></div> :
                        <ControlPanel
                            tattooPrompt={sharedState.prompt} setTattooPrompt={prompt => handleStudioStateUpdate({ prompt }, "updated the design prompt.")}
                            isLoading={false} setIsLoading={() => {}}
                            selectedTattoo={sharedState.selectedTattoo} setSelectedTattoo={selectedTattoo => handleStudioStateUpdate({ selectedTattoo }, "selected a new tattoo concept.")}
                            generatedTattoos={sharedState.generatedTattoos}
                        />}
                    {liveSession.isActive && <div className="absolute top-4 right-4 space-y-2">{artistInSession && <div className="w-40 h-32 bg-black rounded-lg border border-gray-600 p-2 text-white text-sm">{artist.artistName}<span className="text-xs block">{artistInSession.micOn ? 'Mic On' : 'Muted'} | {artistInSession.cameraOn ? 'Cam On' : 'Cam Off'}</span></div>}{clientInSession && <div className="w-40 h-32 bg-black rounded-lg border border-green-500 p-2 text-white text-sm">You<span className="text-xs block">{clientInSession.micOn ? 'Mic On' : 'Muted'} | {clientInSession.cameraOn ? 'Cam On' : 'Cam Off'}</span></div>}</div>}
                </main>
                <aside className="w-1/4 max-w-sm flex-shrink-0 bg-black/20 border-l border-amber-500/10 flex flex-col">{renderCollaborationPanel()}</aside>
            </div>
        </div>
        <TipModal isOpen={isTipModalOpen} onClose={() => setIsTipModalOpen(false)} artistName={artist.artistName} onConfirmTip={handleSendTip} />
        <ClientPaymentModal isOpen={!!paymentToProcess} onClose={() => setPaymentToProcess(null)} paymentRequest={paymentToProcess} onPaymentSuccess={() => { if (inquiry && paymentToProcess) setInquiry({ ...inquiry, paymentRequests: inquiry.paymentRequests.map(p => p.id === paymentToProcess.id ? { ...p, status: 'paid' as 'paid' } : p) }); setPaymentToProcess(null); }} />
        <SmsOptInModal isOpen={showSmsOptIn} onClose={() => setShowSmsOptIn(false)} onConfirm={handleSmsOptIn} artistName={artist.artistName} />
      </>
    );
};

export default ClientPrivateStudio;