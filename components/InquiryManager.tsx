/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
// FIX: Corrected import path for types.
import { Inquiry, Artist, InquiryStatus, User } from '../types';
import { MailIcon, CalendarPlusIcon } from './icons/index';
import CreateProjectModal from './CreateProjectModal';

interface InquiryManagerProps {
    inquiries: Inquiry[];
    artist: Artist;
    onUpdateStatus: (inquiryId: string, status: InquiryStatus) => void;
    onSelectInquiry: (inquiryId: string) => void;
    onProjectCreated: (newProject: Inquiry) => void;
    // FIX: Added user prop to pass down to child components.
    user: User;
}

const InquiryManager: React.FC<InquiryManagerProps> = ({ inquiries, artist, onUpdateStatus, onSelectInquiry, onProjectCreated, user }) => {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const getStatusSelectClass = (status: InquiryStatus) => {
        switch (status) {
            case 'new': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
            case 'accepted': return 'bg-green-500/20 text-green-300 border-green-500/30';
            case 'declined': return 'bg-red-500/20 text-red-300 border-red-500/30';
            case 'info_requested': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
            case 'completed': return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';
            default: return 'bg-gray-700 text-gray-300 border-gray-600';
        }
    }

    return (
        <div className="p-4 sm:p-8">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-amber-400">Client Projects</h2>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white font-bold py-2 px-4 rounded-lg transition-colors shadow-md"
                >
                    <CalendarPlusIcon className="w-5 h-5" />
                    Create New Project
                </button>
            </div>

            <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[700px]">
                        <thead className="bg-gray-900/50">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-gray-300">Client</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Project</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Date</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Status</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700/50">
                            {inquiries.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center text-gray-500 py-16">
                                        <MailIcon className="w-16 h-16 mx-auto mb-2 text-gray-700/80" />
                                        <p className="font-semibold">No active projects.</p>
                                        <p className="text-sm">Create a new project to get started.</p>
                                    </td>
                                </tr>
                            ) : (
                                inquiries.map(inquiry => (
                                    <tr key={inquiry.id} className="hover:bg-gray-800">
                                        <td className="p-4 text-gray-200">{inquiry.clientName}</td>
                                        <td className="p-4 text-gray-400 truncate max-w-xs">{inquiry.designPrompt || "New Project"}</td>
                                        <td className="p-4 text-gray-300">{new Date(inquiry.timestamp).toLocaleDateString()}</td>
                                        <td className="p-4">
                                            <select
                                                value={inquiry.status}
                                                onChange={(e) => onUpdateStatus(inquiry.id, e.target.value as InquiryStatus)}
                                                className={`text-xs font-bold rounded p-1.5 border capitalize transition-colors focus:ring-2 focus:ring-amber-500 focus:outline-none ${getStatusSelectClass(inquiry.status)}`}
                                            >
                                                <option value="new">New</option>
                                                <option value="accepted">Accepted</option>
                                                <option value="info_requested">Info Requested</option>
                                                <option value="completed">Completed</option>
                                                <option value="declined">Declined</option>
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            <button
                                                onClick={() => onSelectInquiry(inquiry.id)}
                                                className="text-sm font-medium text-amber-400 hover:text-amber-300"
                                            >
                                                Open Studio
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <CreateProjectModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                artist={artist}
                onProjectCreated={onProjectCreated}
                user={user}
            />
        </div>
    );
};

export default InquiryManager;
