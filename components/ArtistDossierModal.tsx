/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { Artist, LiveBuzz } from '../types';
import { XIcon, StarIcon, BriefcaseIcon, CalendarDaysIcon, MailIcon, PhoneIcon, LinkIcon, XSocialIcon, AtSymbolIcon, ExternalLinkIcon, SparklesIcon } from './icons/index';
import Spinner from './Spinner';

interface ArtistDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  artist: Artist | null;
  onStartInquiry: (artist: Artist) => void;
  getLiveBuzz: (artistName: string, location?: string) => Promise<LiveBuzz | null>;
}

export const ArtistDossierModal: React.FC<ArtistDossierModalProps> = ({ isOpen, onClose, artist, onStartInquiry, getLiveBuzz }) => {
  const [liveBuzz, setLiveBuzz] = useState<LiveBuzz | null>(null);
  const [isBuzzLoading, setIsBuzzLoading] = useState(false);

  useEffect(() => {
    if (isOpen && artist) {
      setLiveBuzz(null);
      setIsBuzzLoading(true);
      getLiveBuzz(artist.artistName, artist.location)
        .then(buzz => setLiveBuzz(buzz))
        .catch(err => console.error("Failed to get live buzz:", err))
        .finally(() => setIsBuzzLoading(false));
    }
  }, [isOpen, artist, getLiveBuzz]);

  if (!isOpen || !artist) return null;

  const bookingStatusLower = artist.bookingStatus?.toLowerCase();
  const isBooksOpen = bookingStatusLower?.includes('open');

  const getContactIcon = (type: string) => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes('email')) return <MailIcon className="w-5 h-5 text-gray-400" />;
    if (lowerType.includes('phone')) return <PhoneIcon className="w-5 h-5 text-gray-400" />;
    if (lowerType.includes('x.com') || lowerType.includes('twitter')) return <XSocialIcon className="w-5 h-5 text-gray-400" />;
    if (lowerType.includes('instagram')) return <AtSymbolIcon className="w-5 h-5 text-gray-400" />;
    return <LinkIcon className="w-5 h-5 text-gray-400" />;
  };

  return (
    <div 
        className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="artist-dossier-title"
    >
        <div 
            className="bg-gray-900 border border-amber-500/20 rounded-xl shadow-2xl w-full max-w-4xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="p-6 border-b border-gray-700/50 flex justify-between items-start">
                <div className="flex items-center gap-4">
                    <img src={artist.profilePictureUrl} alt={artist.artistName} className="w-16 h-16 rounded-full object-cover border-2 border-amber-500/50" />
                    <div>
                        <h2 id="artist-dossier-title" className="text-2xl font-bold text-amber-400">{artist.artistName}</h2>
                        <p className="text-md text-gray-400">{artist.studioName} - {artist.location}</p>
                    </div>
                </div>
                <button onClick={onClose} className="p-2 -m-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Close modal">
                    <XIcon className="w-6 h-6 text-gray-400" />
                </button>
            </div>
            
            <div className="p-6 flex-grow overflow-y-auto max-h-[70vh] grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="md:col-span-1 space-y-5">
                    <p className="text-gray-300 text-base">{artist.styleDescription}</p>

                    {artist.specialties && artist.specialties.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {artist.specialties.map((spec, index) => (
                                <span key={index} className="bg-amber-400/10 text-amber-300 text-sm font-semibold px-3 py-1 rounded-full">{spec}</span>
                            ))}
                        </div>
                    )}
                    
                    <div className="space-y-3 text-sm border-t border-gray-700/60 pt-4">
                         {artist.bookingStatus && (
                            <div className="flex items-center gap-3 font-semibold">
                                <CalendarDaysIcon className="w-5 h-5 text-gray-400" />
                                <span className={isBooksOpen ? 'text-green-400' : 'text-gray-400'}>{artist.bookingStatus}</span>
                            </div>
                        )}
                        {artist.yearsExperience != null && (
                            <div className="flex items-center gap-3 font-semibold">
                                <BriefcaseIcon className="w-5 h-5 text-gray-400" />
                                <span className="text-gray-300">{artist.yearsExperience} {artist.yearsExperience === 1 ? 'year' : 'years'} experience</span>
                            </div>
                        )}
                        {artist.ratingSummary && (
                            <div className="flex items-start gap-3">
                                <StarIcon className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-px" />
                                <p className="text-gray-400">{artist.ratingSummary}</p>
                            </div>
                        )}
                    </div>
                     {artist.contactInfo && artist.contactInfo.length > 0 && (
                        <div className="space-y-2 border-t border-gray-700/60 pt-4">
                            <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Contact & Links</h4>
                            {artist.contactInfo.map((info, index) => (
                                <a href={info.value.startsWith('@') ? `https://instagram.com/${info.value.substring(1)}` : (info.type === 'email' ? `mailto:${info.value}` : info.value)}
                                   key={index} 
                                   target="_blank" 
                                   rel="noopener noreferrer"
                                   className="flex items-center gap-3 text-amber-300 hover:text-amber-200 break-all"
                                >
                                    {getContactIcon(info.type)}
                                    <span className="truncate">{info.value}</span>
                                    <ExternalLinkIcon className="w-4 h-4 flex-shrink-0" />
                                </a>
                            ))}
                        </div>
                    )}
                     {isBooksOpen && (
                        <div className="pt-4 border-t border-gray-700/60">
                            <button
                                onClick={() => onStartInquiry(artist)}
                                className="w-full bg-gradient-to-br from-green-500 to-teal-500 text-white font-bold py-3 px-5 rounded-lg transition-all shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/50 hover:-translate-y-px active:scale-95 text-lg"
                            >
                                Start Booking Inquiry
                            </button>
                        </div>
                    )}
                </div>

                {/* Right Column */}
                <div className="md:col-span-2 space-y-5">
                    <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50">
                        <h3 className="text-lg font-bold text-amber-400 flex items-center gap-2 mb-2">
                            <SparklesIcon className="w-6 h-6" />
                            AI-Powered Live Buzz
                        </h3>
                        {isBuzzLoading ? (
                             <div className="flex flex-col items-center justify-center text-center p-8">
                                <Spinner />
                                <p className="mt-2 text-gray-400 text-sm">Searching for the latest artist info...</p>
                            </div>
                        ) : liveBuzz ? (
                            <div className="space-y-3">
                                <p className="text-gray-300">{liveBuzz.summary}</p>
                                <div className="space-y-2">
                                    {liveBuzz.recentMentions.map((mention, index) => (
                                        <a href={mention.url} key={index} target="_blank" rel="noopener noreferrer" className="block text-sm p-2 bg-black/20 rounded-md hover:bg-black/40">
                                            <p className="text-indigo-400 truncate">{mention.text}</p>
                                            <p className="text-xs text-gray-500 truncate">{mention.url}</p>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-500 text-sm">Could not find any recent buzz for this artist.</p>
                        )}
                    </div>
                    {artist.portfolioImageUrls && artist.portfolioImageUrls.length > 0 && (
                        <div>
                            <h3 className="text-lg font-bold text-gray-200 mb-2">Portfolio</h3>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {artist.portfolioImageUrls.map((url, index) => (
                                    <img key={index} src={url} alt={`Portfolio work ${index+1}`} className="w-full aspect-square object-cover rounded-md bg-gray-800" />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
};
