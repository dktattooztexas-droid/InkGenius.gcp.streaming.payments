/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';

const TATTOO_STYLES = [
    'Fine Line', 'Realism', 'Japanese', 'Minimalist', 'American Traditional', 'Blackwork', 'Geometric', 'Watercolor', 'Tribal', 'Neo-Traditional', 'Illustrative', 'Portrait'
];

interface ArtistFilterPanelProps {
    isOpen: boolean;
    filterRef: React.Ref<HTMLDivElement>;
    sortOrder: 'default' | 'experience' | 'rating';
    setSortOrder: (order: 'default' | 'experience' | 'rating') => void;
    bookingStatus: 'all' | 'open' | 'closed';
    setBookingStatus: (status: 'all' | 'open' | 'closed') => void;
    filterStyles: string[];
    onStyleToggle: (style: string) => void;
}

const ArtistFilterPanel: React.FC<ArtistFilterPanelProps> = ({
    isOpen,
    filterRef,
    sortOrder,
    setSortOrder,
    bookingStatus,
    setBookingStatus,
    filterStyles,
    onStyleToggle,
}) => {
    if (!isOpen) {
        return null;
    }

    return (
        <div 
            ref={filterRef} 
            className="absolute top-full mt-2 w-80 bg-gray-900 border border-gray-700 rounded-lg shadow-2xl z-20 p-4 animate-fade-in text-left"
        >
            <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Sort & Filter</h4>
            
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Sort By</label>
                    <select
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value as any)}
                        className="w-full bg-gray-800 border border-gray-600 text-gray-200 rounded-md p-2 focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
                    >
                        <option value="default">Relevance</option>
                        <option value="experience">Experience</option>
                        <option value="rating">Rating</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Booking Status</label>
                    <div className="flex bg-gray-800 rounded-md p-1">
                        {(['all', 'open', 'closed'] as const).map(status => (
                            <button
                                key={status}
                                onClick={() => setBookingStatus(status)}
                                className={`flex-1 text-center capitalize text-sm font-semibold py-1 px-2 rounded transition-colors ${
                                    bookingStatus === status
                                        ? 'bg-amber-500 text-gray-900 shadow'
                                        : 'text-gray-300 hover:bg-gray-700'
                                }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Filter by Style</label>
                    <div className="flex flex-wrap gap-2">
                        {TATTOO_STYLES.map(style => (
                            <button
                                key={style}
                                onClick={() => onStyleToggle(style)}
                                className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                                    filterStyles.includes(style)
                                        ? 'bg-amber-500 text-gray-900'
                                        : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
                                }`}
                            >
                                {style}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ArtistFilterPanel;