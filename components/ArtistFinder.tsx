/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useRef } from 'react';
// FIX: Corrected import paths for types and services.
import { Artist, SavedDesign, Inspiration, GroundingChunk } from '../types';
import { findArtists, getLiveBuzzForArtist } from '../services/geminiService';
import { XIcon, MapPinIcon, ChevronDownIcon } from './icons/index';
import Spinner from './Spinner';
import ArtistCard from './ArtistCard';
import { ArtistDossierModal } from './ArtistDossierModal';
import GrokChatModal from './GrokChatModal';
import ArtistFilterPanel from './ArtistFilterPanel';

interface ArtistFinderProps {
  onClose: () => void;
  foundArtists: Artist[];
  setFoundArtists: (artists: Artist[]) => void;
  isFinding: boolean;
  setIsFinding: (isFinding: boolean) => void;
  error: string | null;
  handleError: (err: any, context?: string) => void;
  clearError: () => void;
  onStartInquiry: (artist: Artist) => void;
  savedDesigns: SavedDesign[];
  inspirations: Inspiration[];
}

const ArtistFinder: React.FC<ArtistFinderProps> = ({
  onClose,
  foundArtists,
  setFoundArtists,
  isFinding,
  setIsFinding,
  error,
  handleError,
  clearError,
  onStartInquiry,
  savedDesigns,
  inspirations,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [isGrokChatOpen, setIsGrokChatOpen] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  // Filtering & Sorting State
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const [sortOrder, setSortOrder] = useState<'default' | 'experience' | 'rating'>('default');
  const [bookingStatus, setBookingStatus] = useState<'all' | 'open' | 'closed'>('all');
  const [filterStyles, setFilterStyles] = useState<string[]>([]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
            setIsFilterOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [filterRef]);
  
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    if (!searchQuery.trim()) return;

    setIsFinding(true);
    setFoundArtists([]);
    try {
      const designContext = { savedDesigns, inspirations };
      const artists = await findArtists(searchQuery, designContext);
      setFoundArtists(artists);
    } catch (err) {
      handleError(err, 'Failed to find artists');
    } finally {
      setIsFinding(false);
    }
  };

  const handleSelectArtist = (artist: Artist) => {
    setSelectedArtist(artist);
    setIsDossierOpen(true);
  };
  
  const handleGrokPromptSelect = (prompt: string) => {
      setSearchQuery(prompt);
      setIsGrokChatOpen(false);
  }
  
  const toggleStyleFilter = (style: string) => {
    setFilterStyles(prev => 
      prev.includes(style) ? prev.filter(s => s !== style) : [...prev, style]
    );
  }

  const filteredAndSortedArtists = React.useMemo(() => {
    let artists = [...foundArtists];

    // Filter by booking status
    if (bookingStatus !== 'all') {
      artists = artists.filter(artist => {
        const status = artist.bookingStatus?.toLowerCase() || '';
        if (bookingStatus === 'open') return status.includes('open');
        if (bookingStatus === 'closed') return status.includes('closed');
        return true;
      });
    }

    // Filter by styles
    if (filterStyles.length > 0) {
      artists = artists.filter(artist => 
        filterStyles.every(style => 
          artist.specialties?.some(s => s.toLowerCase().includes(style.toLowerCase()))
        )
      );
    }

    // Sort
    if (sortOrder === 'experience') {
      artists.sort((a, b) => (b.yearsExperience || 0) - (a.yearsExperience || 0));
    }
    
    // Note: Rating sort is not implemented as rating is a string summary.
    // A more robust system would have a numeric rating.

    return artists;
  }, [foundArtists, sortOrder, bookingStatus, filterStyles]);

  return (
    <>
      <div className="w-full h-full flex flex-col animate-fade-in bg-gray-900/40">
        <header className="flex-shrink-0 p-4 sm:p-6 flex items-center justify-between gap-4 border-b border-amber-500/10 bg-black/20">
            <div className="flex items-center gap-3">
                <MapPinIcon className="w-7 h-7 sm:w-8 sm:h-8 text-amber-400" />
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-100">Artist Scout</h2>
                    <p className="text-gray-400">Find the perfect artist for your vision.</p>
                </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Close artist finder">
                <XIcon className="w-6 h-6 text-gray-400" />
            </button>
        </header>

        <main className="flex-grow p-4 sm:p-8 flex flex-col gap-6 overflow-y-auto">
          <div className="w-full max-w-3xl mx-auto space-y-4">
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
                  <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g., 'fine line, botanical artist in Brooklyn, NY'"
                      className="flex-grow w-full bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-4 text-lg focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
                      disabled={isFinding}
                  />
                  <button
                      type="submit"
                      disabled={isFinding || !searchQuery.trim()}
                      className="w-full sm:w-auto flex items-center justify-center gap-3 bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-4 px-8 text-lg rounded-lg transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:from-gray-600 disabled:cursor-not-allowed"
                  >
                      {isFinding ? 'Scouting...' : 'Find Artists'}
                  </button>
              </form>
              <div className="text-center">
                  <button onClick={() => setIsGrokChatOpen(true)} className="text-amber-400 hover:text-amber-300 font-semibold text-sm">
                      Need ideas? Brainstorm with Genius
                  </button>
              </div>
          </div>
          
          <div className="relative w-full max-w-3xl mx-auto">
              <button 
                onClick={() => setIsFilterOpen(prev => !prev)}
                className="flex items-center gap-2 text-sm bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold py-2 px-4 rounded-md transition-colors"
              >
                  Sort & Filter
                  <ChevronDownIcon className={`w-4 h-4 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
              </button>
              <ArtistFilterPanel 
                isOpen={isFilterOpen}
                filterRef={filterRef}
                sortOrder={sortOrder}
                setSortOrder={setSortOrder}
                bookingStatus={bookingStatus}
                setBookingStatus={setBookingStatus}
                filterStyles={filterStyles}
                onStyleToggle={toggleStyleFilter}
              />
          </div>

          <div className="flex-grow">
              {isFinding && (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                      <Spinner />
                      <p className="mt-4 text-lg text-amber-300 font-semibold">Scouting the web for artists...</p>
                      <p className="text-gray-400">This may take a moment.</p>
                  </div>
              )}
              {error && (
                  <div className="text-center text-red-400 bg-red-500/10 p-4 rounded-md">
                      <p>{error}</p>
                      <button onClick={clearError} className="mt-2 text-sm font-semibold">Try again</button>
                  </div>
              )}
              {filteredAndSortedArtists.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredAndSortedArtists.map((artist, index) => (
                          <ArtistCard 
                            key={artist.artistId || index} 
                            artist={artist} 
                            onSelectArtist={handleSelectArtist}
                            onOpenImagePreview={setImagePreviewUrl}
                          />
                      ))}
                  </div>
              )}
              {!isFinding && foundArtists.length > 0 && filteredAndSortedArtists.length === 0 && (
                  <div className="text-center text-gray-500 py-16">
                      <h3 className="text-xl font-semibold">No artists match your filters</h3>
                      <p>Try adjusting your sort and filter options.</p>
                  </div>
              )}
          </div>
        </main>
      </div>
      
      <ArtistDossierModal 
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        artist={selectedArtist}
        onStartInquiry={onStartInquiry}
        getLiveBuzz={getLiveBuzzForArtist}
      />
      
      <GrokChatModal
        isOpen={isGrokChatOpen}
        onClose={() => setIsGrokChatOpen(false)}
        onSelectPrompt={handleGrokPromptSelect}
        initialPrompt={searchQuery || "Help me find a tattoo artist. I'm looking for someone who does..."}
      />

      {imagePreviewUrl && (
          <div 
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm"
            onClick={() => setImagePreviewUrl(null)}
          >
              <img src={imagePreviewUrl} alt="Portfolio preview" className="max-w-full max-h-full object-contain rounded-lg" />
              <button 
                  onClick={() => setImagePreviewUrl(null)} 
                  className="absolute top-4 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20"
                  aria-label="Close image preview"
              >
                  <XIcon className="w-6 h-6 text-white" />
              </button>
          </div>
      )}
    </>
  );
};

export default ArtistFinder;
