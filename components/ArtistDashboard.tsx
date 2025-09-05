/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
// FIX: Corrected import paths for services and types.
import { getArtistProfile, getInquiriesForArtist, updateArtistProfile, updateInquiryStatus } from '../services/geminiService';
import { User, Artist, Inquiry, InquiryStatus, ArtistTabId } from '../types';
import Spinner from './Spinner';
import ArtistProfileEditor from './ArtistProfileEditor';
import InquiryManager from './InquiryManager';
import { ArtistPaymentsTab } from './ArtistPaymentsTab';
import ArtistAssistantTab from './artist/ArtistAssistantTab';

import { SparklesIcon, UserCircleIcon, MailIcon, CurrencyDollarIcon } from './icons/index';

interface ArtistDashboardProps {
    user: User;
    onOpenProject: (projectId: string) => void;
}

const ArtistDashboard: React.FC<ArtistDashboardProps> = ({ user, onOpenProject }) => {
    const [profile, setProfile] = useState<Artist | null>(null);
    const [inquiries, setInquiries] = useState<Inquiry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<ArtistTabId>('assistant');

    useEffect(() => {
        const loadDashboardData = async () => {
            setIsLoading(true);
            try {
                // Assuming the user's UID maps to the artistId for simplicity
                const artistProfile = await getArtistProfile(user.uid);
                if (artistProfile) {
                    setProfile(artistProfile);
                    const artistInquiries = await getInquiriesForArtist(artistProfile.artistId);
                    setInquiries(artistInquiries);
                } else {
                    // Handle case where artist profile doesn't exist for the user
                    console.error("No artist profile found for user:", user.uid);
                }
            } catch (error) {
                console.error("Failed to load artist dashboard data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadDashboardData();
    }, [user]);

    const handleSaveProfile = async (updatedProfile: Artist) => {
        if (!profile) return;
        try {
            const savedProfile = await updateArtistProfile(updatedProfile);
            setProfile(savedProfile);
            alert("Profile updated successfully!");
        } catch (error) {
            alert("Failed to update profile.");
        }
    };
    
    const handleUpdateInquiryStatus = async (inquiryId: string, status: InquiryStatus) => {
        try {
            // FIX: Pass the user object to the status update function.
            const updatedInquiry = await updateInquiryStatus(inquiryId, status, user);
            setInquiries(prev => prev.map(inq => inq.id === inquiryId ? updatedInquiry : inq));
        } catch (error) {
            alert("Failed to update inquiry status.");
        }
    };
    
    const handleUpdateInquiry = (updatedInquiry: Inquiry) => {
        setInquiries(prev => prev.map(inq => inq.id === updatedInquiry.id ? updatedInquiry : inq));
    };

    const renderContent = () => {
        if (isLoading) {
            return <div className="flex items-center justify-center h-full"><Spinner /></div>;
        }
        if (!profile) {
            return <div className="text-center p-8">Could not load artist profile. Please contact support.</div>;
        }

        switch (activeTab) {
            case 'assistant':
                return <ArtistAssistantTab artistId={profile.artistId} onNavigate={setActiveTab} onSelectInquiry={onOpenProject} />;
            case 'projects':
                return <InquiryManager 
                    inquiries={inquiries}
                    artist={profile}
                    onUpdateStatus={handleUpdateInquiryStatus}
                    onSelectInquiry={onOpenProject}
                    onProjectCreated={(newProject) => setInquiries(prev => [newProject, ...prev])}
                    user={user}
                />;
            case 'profile':
                return <ArtistProfileEditor profile={profile} onSave={handleSaveProfile} />;
            case 'payments':
                // FIX: Pass the user prop to ArtistPaymentsTab.
                return <ArtistPaymentsTab inquiries={inquiries} onUpdateInquiry={handleUpdateInquiry} user={user} />;
            default:
                return null;
        }
    };
    
    const TabButton: React.FC<{ tabId: ArtistTabId, label: string, icon: React.FC<{className?: string}> }> = ({ tabId, label, icon: Icon }) => (
         <button
            onClick={() => setActiveTab(tabId) }
            className={`flex items-center gap-2 py-3 px-4 font-semibold border-b-2 transition-all ${
                activeTab === tabId
                ? 'border-amber-400 text-amber-400' 
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
        >
            <Icon className="w-5 h-5"/>
            {label}
        </button>
    );

    return (
        <div className="w-full max-w-7xl mx-auto h-full flex flex-col bg-gray-900/40 border-t border-amber-500/10">
            <header className="flex-shrink-0 p-4 sm:p-6 border-b border-amber-500/10 bg-black/20">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-100" style={{ fontFamily: "'Cinzel', serif" }}>
                    Artist Dashboard
                </h1>
                <p className="text-gray-400">Manage your profile, projects, and payments.</p>
            </header>

            <div className="flex-shrink-0 px-6 border-b border-amber-500/10 bg-black/20 flex items-center gap-2 overflow-x-auto">
                 <TabButton tabId="assistant" label="AI Assistant" icon={SparklesIcon} />
                 <TabButton tabId="projects" label="Client Projects" icon={MailIcon} />
                 <TabButton tabId="profile" label="My Profile" icon={UserCircleIcon} />
                 <TabButton tabId="payments" label="Payments" icon={CurrencyDollarIcon} />
            </div>

            <main className="flex-grow overflow-y-auto bg-black/10">
                {renderContent()}
            </main>
        </div>
    );
};

export default ArtistDashboard;
