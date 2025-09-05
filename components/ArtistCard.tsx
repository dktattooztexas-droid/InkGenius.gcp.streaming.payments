/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
// FIX: Corrected import path for types.
import { Artist } from '../types';
// FIX: Updated icon import path to resolve module conflict.
import { StarIcon, BriefcaseIcon, CalendarDaysIcon, ExternalLinkIcon } from './icons/index';
import ProgressiveImage from './ProgressiveImage';

interface ArtistCardProps {
    artist: Artist;
    onSelectArtist: (artist: Artist) => void;
    onOpenImagePreview: (url: string) => void;
}

const ArtistCard: React.FC<ArtistCardProps> = ({ artist, onSelectArtist, onOpenImagePreview }) => {
    const bookingStatusLower = artist.bookingStatus?.toLowerCase();
    const isBooksOpen = bookingStatusLower?.includes('open');
    
    // Find a direct booking link if available
    const bookingLink = artist.contactInfo?.find(
        c => c.type.toLowerCase().includes('booking')
    )?.value;

    const mainPortfolioImage = artist.portfolioImageUrls?.[0];

    const BookNowButton = () => {
        const buttonContent = (
            <>
                <CalendarDaysIcon className="w-5 h-5" />
                Book Now
                {bookingLink && <ExternalLinkIcon className="w-4 h-4" />}
            </>
        );

        const buttonClasses = "inline-flex items-center justify-center gap-2 w-full bg-gradient-to-br from-green-500 to-teal-500 text-white font-bold py-4 px-5 rounded-lg transition-all shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/50 hover:-translate-y-px active:scale-95 text-lg animate-pulse-subtle";

        if (bookingLink) {
            return (
                <a 
                    href={bookingLink} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={buttonClasses}
                >
                    {buttonContent}
                </a>
            );
        }
        
        return (
            <button
                onClick={() => onSelectArtist(artist)}
                className={buttonClasses}
            >
                {buttonContent}
            </button>
        );
    };

    return (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-5 flex flex-col h-full animate-fade-in">
            <div className="flex-grow">
                {mainPortfolioImage && (
                    <div 
                        className="mb-4 rounded-md overflow-hidden cursor-pointer group"
                        onClick={() => onOpenImagePreview(mainPortfolioImage)}
                    >
                        <ProgressiveImage 
                            src={mainPortfolioImage} 
                            alt={`${artist.artistName}'s portfolio work`} 
                            className="w-full aspect-video group-hover:scale-110 transition-transform duration-300"
                        />
                    </div>
                )}
                <h5 className="text-xl font-bold text-amber-400">{artist.artistName}</h5>
                <p className="text-sm text-gray-400 mb-3 font-semibold">{artist.studioName}</p>
                
                <div className="flex flex-wrap gap-x-4 gap-y-2 mb-4 text-sm">
                    {artist.bookingStatus && (
                        <div className="flex items-center gap-2 font-semibold" title="Booking Status">
                            <CalendarDaysIcon className="w-5 h-5 text-gray-400" />
                            <span className={isBooksOpen ? 'text-green-400' : 'text-gray-400'}>
                                {artist.bookingStatus}
                            </span>
                        </div>
                    )}
                    {artist.yearsExperience != null && (
                        <div className="flex items-center gap-2 font-semibold" title="Years of Experience">
                            <BriefcaseIcon className="w-5 h-5 text-gray-400" />
                            <span className="text-gray-300">
                                {artist.yearsExperience} {artist.yearsExperience === 1 ? 'year' : 'years'} exp.
                            </span>
                        </div>
                    )}
                </div>

                {artist.specialties?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                        {artist.specialties.map((spec, index) => (
                            <span key={index} className="bg-amber-400/10 text-amber-300 text-xs font-semibold px-2.5 py-1 rounded-full">
                                {spec}
                            </span>
                        ))}
                    </div>
                )}

                <p className="text-gray-300 text-base mb-4">{artist.styleDescription}</p>

                {artist.ratingSummary && (
                    <div className="flex items-start gap-2.5 text-sm text-gray-400 border-t border-gray-700/60 pt-3">
                        <StarIcon className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-px" />
                        <p>{artist.ratingSummary}</p>
                    </div>
                )}
            </div>
            <div className="mt-4 flex flex-col gap-2">
                {isBooksOpen && <BookNowButton />}
                <button
                    onClick={() => onSelectArtist(artist)}
                    className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-5 rounded-lg transition-colors"
                >
                    View Sources & Contact
                </button>
            </div>
        </div>
    );
};

export default ArtistCard;
