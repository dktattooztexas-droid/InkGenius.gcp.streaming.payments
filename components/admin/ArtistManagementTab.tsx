/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
// FIX: Corrected import paths for services and types.
import { getAllArtists } from '../../services/geminiService';
import { Artist } from '../../types';
import Spinner from '../Spinner';


const ArtistManagementTab: React.FC = () => {
    const [artists, setArtists] = useState<Artist[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchArtists = async () => {
            setIsLoading(true);
            const allArtists = await getAllArtists();
            setArtists(allArtists);
            setIsLoading(false);
        };
        fetchArtists();
    }, []);

    if (isLoading) {
        return <div className="flex justify-center p-8"><Spinner /></div>;
    }
    
    return (
        <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-amber-400 mb-6">Artist Management</h2>
             <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[600px]">
                        <thead className="bg-gray-900/50">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-gray-300">Artist Name</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Studio</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Location</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Verification Status</th>
                                <th className="p-4 text-sm font-semibold text-gray-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700/50">
                            {artists.map(artist => (
                                <tr key={artist.artistId} className="hover:bg-gray-800">
                                    <td className="p-4 text-gray-200">{artist.artistName}</td>
                                    <td className="p-4 text-gray-400">{artist.studioName || 'N/A'}</td>
                                    <td className="p-4 text-gray-300">{artist.location || 'N/A'}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 text-xs font-bold rounded-full bg-green-500/20 text-green-300`}>
                                            Verified
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <button className="text-sm font-medium text-amber-400 hover:text-amber-300 mr-4">View Profile</button>
                                         <button className="text-sm font-medium text-blue-400 hover:text-blue-300">Manage</button>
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

export default ArtistManagementTab;
