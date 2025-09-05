/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import { SparklesIcon, UsersIcon, ShieldCheckIcon, MailIcon, KeyIcon, SwitchHorizontalIcon, CircleStackIcon } from './icons/index';
import AdminAssistantTab from './admin/AdminAssistantTab';
import UserManagementTab from './admin/UserManagementTab';
import ArtistManagementTab from './admin/ArtistManagementTab';
import InquiryManagementTab from './admin/InquiryManagementTab';
import CredentialsManagementTab from './admin/CredentialsManagementTab';
import AdminControlPanelTab from './admin/AdminControlPanelTab';
// FIX: Corrected import path for types.
import { AdminTabId } from '../types';
import AdminDataGatheringTab from './admin/AdminDataGatheringTab';

const AdminDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState<AdminTabId>('assistant');

    const renderContent = () => {
        switch (activeTab) {
            case 'assistant':
                return <AdminAssistantTab onNavigate={setActiveTab} />;
            case 'users':
                return <UserManagementTab />;
            case 'artists':
                return <ArtistManagementTab />;
            case 'inquiries':
                return <InquiryManagementTab />;
            case 'credentials':
                return <CredentialsManagementTab />;
            case 'controlPanel':
                return <AdminControlPanelTab />;
            case 'dataGathering':
                return <AdminDataGatheringTab />;
            default:
                return null;
        }
    };
    
    const TabButton: React.FC<{
        tabName: AdminTabId,
        label: string,
        icon: React.FC<{className?: string}>
    }> = ({ tabName, label, icon: Icon }) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`flex items-center gap-2 py-3 px-4 font-semibold border-b-2 transition-all ${
                activeTab === tabName 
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
                    Admin Panel
                </h1>
                <p className="text-gray-400">Platform oversight and management tools.</p>
            </header>

            <div className="flex-shrink-0 px-6 border-b border-amber-500/10 bg-black/20 flex items-center gap-2 overflow-x-auto">
                <TabButton tabName="assistant" label="AI Assistant" icon={SparklesIcon} />
                <TabButton tabName="users" label="User Management" icon={UsersIcon} />
                <TabButton tabName="artists" label="Artist Management" icon={ShieldCheckIcon} />
                <TabButton tabName="inquiries" label="All Inquiries" icon={MailIcon} />
                <TabButton tabName="credentials" label="Credentials" icon={KeyIcon} />
                <TabButton tabName="controlPanel" label="Control Panel" icon={SwitchHorizontalIcon} />
                <TabButton tabName="dataGathering" label="Data Gathering" icon={CircleStackIcon} />
            </div>

            <main className="flex-grow overflow-y-auto bg-black/10 p-4 sm:p-8">
                {renderContent()}
            </main>
        </div>
    );
};

export default AdminDashboard;
