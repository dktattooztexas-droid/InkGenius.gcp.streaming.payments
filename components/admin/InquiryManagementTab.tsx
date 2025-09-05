/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
// FIX: Corrected import paths for services and types.
import { getAllInquiries, getAllArtists, getUsers } from '../../services/geminiService';
import { Inquiry, Artist, User } from '../../types';
import Spinner from '../Spinner';

const InquiryManagementTab: React.FC = () => {
    const [inquiries, setInquiries] = useState<Inquiry[]>([]);
    const [users, setUsers] = useState<Map<string, User>>(new Map());
    const [artists, setArtists] = useState<Map<string, Artist>>(new Map());
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [inqs, allUsers, allArtists] = await Promise.all([
                    getAllInquiries(),
                    getUsers(),
                    getAllArtists(),
                ]);
                setInquiries(inqs);
                setUsers(new Map(allUsers.map(u => [u.sub, u])));
                setArtists(new Map(allArtists.map(a => [a.artistId, a])));
            } catch (error) {
                console.error("Failed to load admin inquiry data", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const getStatusBadge = (status: Inquiry['status']) => {
        switch (status) {
            case 'new': return <span className="px-2 py-1 text-xs font-bold rounded-full bg-blue-500/20 text-blue-300">New</span>;
            case 'accepted': return <span className="px-2 py-1 text-xs font-bold rounded-full bg-green-500/20 text-green-300">Accepted</span>;
            case 'declined': return <span className="px-2 py-1 text-xs font-bold rounded-full bg-red-500/20 text-red-300">Declined</span>;
            case 'info_requested': return <span className="px-2 py-1 text-xs font-bold rounded-full bg-yellow-500/20 text-yellow-300">Info Requested</span>;
            default: return <span className="px-2 py-1 text-xs font-bold rounded-full bg-gray-500/20 text-gray-300 capitalize">{status}</span>;
        }
    };

    if (isLoading) {
        return <div className="flex justify-center p-8"><Spinner /></div>;
    }
    
    return (
        <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-amber-400 mb-6">All Inquiries</h2>
             <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[600px]">
                        <thead className="bg-gray-900/50">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-gray-300">Client</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Artist</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Date Received</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Status</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700/50">
                            {inquiries.map(inquiry => (
                                <tr key={inquiry.id} className="hover:bg-gray-800">
                                    <td className="p-4 text-gray-200">{users.get(inquiry.clientUserId)?.name || inquiry.clientName}</td>
                                    <td className="p-4 text-gray-400">{artists.get(inquiry.artistId)?.artistName || 'Unknown Artist'}</td>
                                    <td className="p-4 text-gray-300">{new Date(inquiry.timestamp).toLocaleDateString()}</td>
                                    <td className="p-4">{getStatusBadge(inquiry.status)}</td>
                                    <td className="p-4">
                                        <button className="text-sm font-medium text-amber-400 hover:text-amber-300">View Details</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default InquiryManagementTab;
