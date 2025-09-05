/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useCallback } from 'react';
import { getInquiryById, updateProjectSharedState, setLiveSessionState, toggleMic, toggleCamera, setLiveStreamState, updateUserPresence } from '../services/geminiService';
import { Inquiry, User, SharedStudioState } from '../types';
import Spinner from './Spinner';
import { UserCircleIcon, VideoCameraIcon, VideoCameraSlashIcon, MicrophoneIcon, PhoneXMarkIcon, RssIcon, MailIcon, InformationCircleIcon, ClockIcon } from './icons/index';
import ControlPanel from './ControlPanel';
import ChatPane from './ChatPane';
import SessionManager from './SessionManager';
import PaymentManager from './PaymentManager';

interface ArtistPrivateStudioProps {
    projectId: string;
    user: User;
    onBack: () => void;
}

const ArtistPrivateStudio: React.FC<ArtistPrivateStudioProps> = ({ projectId, user, onBack }) => {
    const [inquiry, setInquiry] = useState<Inquiry | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'details' | 'messages' | 'activity'>('details');

    const loadData = useCallback(async (isInitialLoad = false) => {
        if (isInitialLoad) setIsLoading(true);
        try {
            const data = await getInquiryById(projectId);
            setInquiry(data);
        } catch (error) {
            console.error("Failed to load studio data", error);
        } finally {
            if (isInitialLoad) setIsLoading(false);
        }
    }, [projectId]);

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
    
    const handleInquiryUpdate = (updatedInquiry: Inquiry) => {
        setInquiry(updatedInquiry);
    };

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
            ? { ...currentParticipants, artist: { micOn: true, cameraOn: true } } 
            : { ...currentParticipants, artist: undefined };
        const updatedInquiry = await setLiveSessionState(inquiry.id, { isActive, participants }, user, isActive ? 'started a live session.' : 'left the live session.');
        setInquiry(updatedInquiry);
    };
    
    const handleMicToggle = async () => {
        if (!inquiry?.liveSession.participants.artist) return;
        const updatedInquiry = await toggleMic(inquiry.id, user);
        if(updatedInquiry) setInquiry(updatedInquiry);
    };
    
    const handleCameraToggle = async () => {
        if (!inquiry?.liveSession.participants.artist) return;
        const updatedInquiry = await toggleCamera(inquiry.id, user);
        if(updatedInquiry) setInquiry(updatedInquiry);
    };

    const handleStreamToggle = async () => {
        if (!inquiry) return;
        const isActive = !inquiry.liveStream.isActive;
        const updatedInquiry = await setLiveStreamState(inquiry.id, isActive, user);
        setInquiry(updatedInquiry);
    };

    const TabButton: React.FC<{ tabId: 'details' | 'messages' | 'activity', label: string, icon: React.FC<{className?: string}> }> = ({ tabId, label, icon: Icon }) => (
        <button
           onClick={() => setActiveTab(tabId) }
           className={`flex-1 flex items-center justify-center gap-2 py-3 px-2 text-sm font-semibold border-b-2 transition-all ${
               activeTab === tabId ? 'border-amber-400 text-amber-400' : 'border-transparent text-gray-400 hover:text-white'
           }`}
       >
           <Icon className="w-5 h-5"/>
           <span>{label}</span>
       </button>
   );

    const renderCollaborationPanel = () => {
        if (!inquiry) return null;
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
                            <SessionManager inquiry={inquiry} onUpdate={handleInquiryUpdate} user={user} />
                            <PaymentManager inquiry={inquiry} onUpdate={handleInquiryUpdate} user={user} />
                        </div>
                    )}
                    {activeTab === 'messages' && <ChatPane inquiry={inquiry} onMessageSent={handleInquiryUpdate} user={user} />}
                    {activeTab === 'activity' && (
                         <div className="p-4 space-y-2">
                             {inquiry.activityLog.map((log, index) => (
                                <div key={index} className="text-xs p-2 bg-gray-800/60 rounded-md">
                                    <p className="text-gray-300"><span className="font-semibold">{log.actor}</span> {log.action}</p>
                                    <p className="text-gray-500 text-right">{new Date(log.timestamp).toLocaleTimeString()}</p>
                                </div>
                            ))}
                         </div>
                    )}
                </div>
            </div>
        );
    };
    
    if (isLoading) {
        return <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
    }

    if (!inquiry) {
        return <div className="w-full h-full flex items-center justify-center text-red-400">Project Not Found</div>;
    }
    
    const { sharedState, liveSession, liveStream } = inquiry;
    const clientInSession = liveSession.participants.client;
    const artistInSession = liveSession.participants.artist;
    
    return (
        <div className="w-full h-full flex flex-col animate-fade-in bg-gray-900/40">
            <header className="flex-shrink-0 p-4 flex items-center justify-between gap-4 border-b border-amber-500/10 bg-black/20">
                <div className="flex items-center gap-3">
                    <button onClick={onBack} className="p-2 -m-2 rounded-full hover:bg-white/10" aria-label="Back to dashboard">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
                    </button>
                    <div>
                        <h2 className="text-xl font-bold text-gray-100">Project with {inquiry.clientName}</h2>
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                             <UserCircleIcon className={`w-4 h-4 ${inquiry.presence[inquiry.clientUserId] === 'online' ? 'text-green-400' : 'text-gray-600'}`} />
                            <span>{inquiry.presence[inquiry.clientUserId] === 'online' ? 'Client is in the studio' : 'Client is offline'}</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {liveStream.isActive && <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/20 text-red-300 rounded-md text-sm font-semibold"><RssIcon className="w-4 h-4 animate-pulse" /><span>LIVE</span></div>}
                     <button onClick={handleStreamToggle} className={`p-2 rounded-full text-white transition-colors ${liveStream.isActive ? 'bg-red-600 hover:bg-red-500' : 'bg-gray-700 hover:bg-gray-600'}`} title={liveStream.isActive ? 'End Live Stream' : 'Go Live'}>
                        <RssIcon className="w-5 h-5"/>
                    </button>
                    {liveSession.isActive && artistInSession ? (
                        <div className="flex items-center gap-2 p-2 bg-gray-700/50 rounded-lg">
                            <button onClick={handleMicToggle} className={artistInSession.micOn ? 'text-green-400' : 'text-gray-400'}><MicrophoneIcon className="w-5 h-5"/></button>
                            <button onClick={handleCameraToggle} className={artistInSession.cameraOn ? 'text-green-400' : 'text-gray-400'}><VideoCameraIcon className="w-5 h-5"/></button>
                            <button onClick={handleLiveSessionToggle} className="text-red-400"><PhoneXMarkIcon className="w-5 h-5"/></button>
                        </div>
                    ) : (
                         <button onClick={handleLiveSessionToggle} className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg"><VideoCameraIcon className="w-5 h-5" />Start Live Session</button>
                    )}
                </div>
            </header>
            <div className="flex-grow flex overflow-hidden">
                <main className="flex-1 flex flex-col bg-black/30 overflow-hidden relative">
                     {liveStream.isActive ? (
                         <div className="h-full flex flex-col items-center justify-center text-center bg-gray-900"><h3 className="text-2xl font-bold text-red-400">You are Live Streaming</h3><p className="text-gray-400">The client can now see your design process.</p><div className="mt-4 p-4 border-2 border-dashed border-red-500/50 rounded-lg"><p className="text-sm">In a real app, this panel would show your screen or camera feed.</p></div></div>
                     ) : (
                        <ControlPanel
                            tattooPrompt={sharedState.prompt} setTattooPrompt={prompt => handleStudioStateUpdate({ prompt }, "updated the design prompt.")}
                            isLoading={false} setIsLoading={() => {}}
                            selectedTattoo={sharedState.selectedTattoo} setSelectedTattoo={selectedTattoo => handleStudioStateUpdate({ selectedTattoo }, "selected a new tattoo concept.")}
                            generatedTattoos={sharedState.generatedTattoos}
                        />
                     )}
                     {liveSession.isActive && (
                         <div className="absolute top-4 right-4 space-y-2">
                             {artistInSession && <div className="w-40 h-32 bg-black rounded-lg border border-green-500 p-2 text-white text-sm">You<span className="text-xs block">{artistInSession.micOn ? 'Mic On' : 'Muted'} | {artistInSession.cameraOn ? 'Cam On' : 'Cam Off'}</span></div>}
                             {clientInSession && <div className="w-40 h-32 bg-black rounded-lg border border-gray-600 p-2 text-white text-sm">{inquiry.clientName}<span className="text-xs block">{clientInSession.micOn ? 'Mic On' : 'Muted'} | {clientInSession.cameraOn ? 'Cam On' : 'Cam Off'}</span></div>}
                         </div>
                     )}
                </main>
                <aside className="w-1/4 max-w-sm flex-shrink-0 bg-black/20 border-l border-amber-500/10 flex flex-col">
                    {renderCollaborationPanel()}
                </aside>
            </div>
        </div>
    );
};

export default ArtistPrivateStudio;