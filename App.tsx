/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import Header from './components/Header';
import StartScreen from './components/StartScreen';
import ControlPanel from './components/ControlPanel';
import ArtistFinder from './components/ArtistFinder';
import VirtualTryOnPage from './components/VirtualTryOnPage';
// FIX: Changed import to a named import as MyDesignsGallery doesn't have a default export.
import { MyDesignsGallery } from './components/MyDesignsGallery';
import ArtistDashboard from './components/ArtistDashboard';
import AdminDashboard from './components/AdminDashboard';
import { LoginScreen } from './components/LoginScreen';
import InteractiveBackground from './components/InteractiveBackground';
import BookingInquiryModal from './components/BookingInquiryModal';
import ArtistPrivateStudio from './components/ArtistPrivateStudio';
import ClientPrivateStudio from './components/ClientPrivateStudio';
import PermissionsGate from './components/PermissionsGate';


import { 
    View, User, SavedDesign, Inspiration, Artist, Inquiry, 
    TattooTransform, GenerationModelId, ChatMessage, BackgroundMode 
} from './types';
import { 
    initializeBackend, onAuthStateChanged, signOut,
    generateTattoo, getInitialDesigns, 
    authenticateUser, getBackgroundMode, getMaintenanceMode, createNewUser, getInquiryById,
    getAllInquiries, getInquiriesForArtist, saveInquiry
} from './services/geminiService';

const App: React.FC = () => {
    // View & User State
    const [currentView, setCurrentView] = useState<View>('start');
    const [user, setUser] = useState<User | null>(null);
    const [authError, setAuthError] = useState<string | null>(null);
    const [permissionGatePassed, setPermissionGatePassed] = useState(false);
    const [isAuthLoading, setIsAuthLoading] = useState(true);

    // Core Designer State
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [tattooPrompt, setTattooPrompt] = useState<string>('');
    const [generatedTattoos, setGeneratedTattoos] = useState<string[]>([]);
    const [selectedTattoo, setSelectedTattoo] = useState<string | null>(null);
    const [selectedGenModel, setSelectedGenModel] = useState<GenerationModelId>('imagen-4.0-generate-001');
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [isChatLoading, setIsChatLoading] = useState(false);

    // Library & Gallery State
    const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
    const [inspirations, setInspirations] = useState<Inspiration[]>([]);

    // Artist Finder State
    const [foundArtists, setFoundArtists] = useState<Artist[]>([]);
    const [isFindingArtists, setIsFindingArtists] = useState(false);
    const [bookingInquiryData, setBookingInquiryData] = useState<{ artist: Artist, finalImage: string, selectedTattoo: string, tattooPrompt: string, user: User | null} | null>(null);

    // Try-On State
    const [tryOnTattooSrc, setTryOnTattooSrc] = useState<string | null>(null);
    
    // Shared Studio State
    const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

    // Global Settings
    const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>('matrix');
    const [maintenanceMode, setMaintenanceMode] = useState(false);
    
    // Initial data load
    useEffect(() => {
        initializeBackend();
        setSavedDesigns(getInitialDesigns());
        setBackgroundMode(getBackgroundMode());
        setMaintenanceMode(getMaintenanceMode());
        setPermissionGatePassed(localStorage.getItem('permissionGatePassed') === 'true');

        const unsubscribe = onAuthStateChanged(authenticatedUser => {
            setUser(authenticatedUser);
            setIsAuthLoading(false);
            if (!authenticatedUser) {
                const urlParams = new URLSearchParams(window.location.search);
                const portalId = urlParams.get('portal_id');
                if (portalId) {
                    handlePortalLink(portalId);
                } else {
                    setCurrentView('start');
                }
            }
        });
        
        return () => unsubscribe();

    }, []);

    const handlePortalLink = async (projectId: string) => {
        setIsAuthLoading(true);
        const project = await getInquiryById(projectId);
        if (project) {
            // Create a temporary guest user session
            const guestUser: User = {
                uid: project.clientUserId,
                sub: project.clientUserId,
                name: project.clientName,
                email: project.clientEmail || `guest-${project.id}@example.com`,
                picture: `https://i.pravatar.cc/150?u=${project.clientUserId}`,
                permissions: {
                    canManageUsers: false, canManageArtists: false, canViewAnalytics: false,
                    canAccessArtistDashboard: false, canCreateDesigns: true
                }
            };
            setUser(guestUser);
            setActiveProjectId(projectId);
            setCurrentView('clientStudio');
        } else {
            alert("This project link is invalid or has expired.");
        }
        setIsAuthLoading(false);
    }

    // Handlers
    const handleLogin = async (email: string, pass: string) => {
        setAuthError(null);
        try {
            const authenticatedUser = await authenticateUser(email, pass);
            if (authenticatedUser) {
                if (authenticatedUser.permissions.canViewAnalytics) setCurrentView('admin');
                else if (authenticatedUser.permissions.canAccessArtistDashboard) setCurrentView('dashboard');
                else setCurrentView('designer');
            } else {
                setAuthError('Authentication failed. User not found or password incorrect.');
            }
        } catch (e) {
            setAuthError((e as Error).message);
        }
    };
    
    const handleSignUp = async (newUser: Omit<User, 'uid' | 'sub' | 'picture' | 'permissions'>, isArtist: boolean) => {
        setAuthError(null);
        try {
            await createNewUser(newUser, isArtist);
            // onAuthStateChanged will handle navigation
        } catch (e) {
            setAuthError((e as Error).message);
        }
    };

    const handleLogout = async () => {
        await signOut();
        setCurrentView('start');
    };

    const handleNavigate = (view: View) => {
        setActiveProjectId(null); // Exit any active project when navigating normally
        if (!user && view !== 'start') {
            setCurrentView('login');
        } else {
            setCurrentView(view);
        }
    };

    const clearError = () => setError(null);

    const handleReset = () => {
        setIsLoading(false);
        setError(null);
        setTattooPrompt('');
        setGeneratedTattoos([]);
        setSelectedTattoo(null);
    };

    const handleGenerateTattoo = async (prompt: string, model: GenerationModelId) => {
        if (!prompt.trim()) return;
        setIsLoading(true);
        setError(null);
        setSelectedTattoo(null);
        setGeneratedTattoos([]);
        setTattooPrompt(prompt);
        try {
            const images = await generateTattoo(prompt, model);
            setGeneratedTattoos(images);
        } catch (err) {
            handleError(err, 'Failed to generate tattoos');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveDesign = (finalImage: string, tryOnImage: string, transform: TattooTransform) => {
        const newDesign: SavedDesign = {
            id: Date.now(),
            prompt: tattooPrompt,
            finalImageDataUrl: finalImage,
            tryOnImageDataUrl: tryOnImage,
            transform: transform,
            timestamp: Date.now(),
        };
        const updatedDesigns = [...savedDesigns, newDesign];
        setSavedDesigns(updatedDesigns);
        localStorage.setItem('savedDesigns', JSON.stringify(updatedDesigns));
    };

    const handleError = (err: unknown, context = 'An unexpected error occurred') => {
        setIsFindingArtists(false);
        const message = err instanceof Error ? err.message : String(err);
        setError(`${context}: ${message}`);
        console.error(context, err);
    };

    const handleOpenProject = (projectId: string) => {
        setActiveProjectId(projectId);
        setCurrentView('artistStudio');
    };

    const handleDevNavigateToClientPortal = async () => {
        const allInquiries = await getAllInquiries();
        if (allInquiries.length > 0) {
            const project = allInquiries[0];
            handlePortalLink(project.id);
        } else {
            alert("No projects exist. Create one with the artist account first.");
        }
    };

    const handleDevNavigate = async (view: View, userType: 'admin' | 'artist' | 'client', openFirstProject?: boolean) => {
        await handleLogin(
            { admin: 'admin@inkgenius.ai', artist: 'artist@inkgenius.ai', client: 'client@inkgenius.ai' }[userType],
            '12345'
        );
        
        // Use a timeout to allow the user state to update from the auth listener
        setTimeout(async () => {
            if (userType === 'artist' && openFirstProject) {
                // We need to refetch the user from state as the login is async
                const currentUser = await authenticateUser('artist@inkgenius.ai', '12345');
                if (currentUser) {
                    const artistInquiries = await getInquiriesForArtist(currentUser.uid);
                    if (artistInquiries.length > 0) {
                        setActiveProjectId(artistInquiries[0].id);
                        setCurrentView('artistStudio');
                    } else {
                        alert("No projects found for this artist. Create one first.");
                        setCurrentView('dashboard'); // Fallback to dashboard
                    }
                }
            } else {
                setCurrentView(view);
            }
        }, 100);
    };

    const renderView = () => {
        if (isAuthLoading) {
            return null; // Or a full-screen loader
        }

        if (!permissionGatePassed) {
            return <PermissionsGate onComplete={() => {
                localStorage.setItem('permissionGatePassed', 'true');
                setPermissionGatePassed(true);
            }} />;
        }

        if (maintenanceMode && !user?.permissions.canViewAnalytics) {
            return (
                 <div className="w-full flex-grow flex items-center justify-center p-8 text-center">
                    <div>
                        <h1 className="text-4xl font-bold" style={{ fontFamily: "'Cinzel', serif" }}>Under Maintenance</h1>
                        <p className="text-lg text-gray-400 mt-2">We'll be back soon!</p>
                    </div>
                </div>
            )
        }
        
        if (!user) {
            return <LoginScreen 
                onLogin={handleLogin}
                onSignUp={handleSignUp}
                error={authError}
                onDevNavigate={handleDevNavigate}
                onDevNavigateToClientPortal={handleDevNavigateToClientPortal}
            />
        }
        
        const handleBackFromStudio = () => {
            setActiveProjectId(null);
            setCurrentView(user.permissions.canAccessArtistDashboard ? 'dashboard' : 'gallery');
        };

        switch (currentView) {
            case 'start':
                return <StartScreen onStart={() => setCurrentView('designer')} />;
            case 'artistStudio':
                 if (!activeProjectId) { handleBackFromStudio(); return null; }
                 return <ArtistPrivateStudio projectId={activeProjectId} user={user} onBack={handleBackFromStudio} />;
            case 'clientStudio':
                if (!activeProjectId) { handleBackFromStudio(); return null; }
                return <ClientPrivateStudio projectId={activeProjectId} user={user} onBack={handleBackFromStudio} />;
            case 'designer':
                return <ControlPanel
                    tattooPrompt={tattooPrompt}
                    setTattooPrompt={setTattooPrompt}
                    isLoading={isLoading}
                    setIsLoading={setIsLoading}
                    selectedTattoo={selectedTattoo}
                    setSelectedTattoo={setSelectedTattoo}
                    handleGenerateTattoo={handleGenerateTattoo}
                    generatedTattoos={generatedTattoos}
                    onStartTryOn={(tattooUrl) => {
                        setTryOnTattooSrc(tattooUrl);
                        setCurrentView('tryOn');
                    }}
                    onFindArtists={() => setCurrentView('finder')}
                    handleReset={handleReset}
                    error={error}
                    clearError={clearError}
                    chatMessages={chatMessages}
                    onSendChatMessage={() => {}}
                    isChatLoading={isChatLoading}
                    selectedGenModel={selectedGenModel}
                    setSelectedGenModel={setSelectedGenModel}
                 />;
            case 'finder':
                return <ArtistFinder 
                    onClose={() => setCurrentView('designer')}
                    foundArtists={foundArtists}
                    setFoundArtists={setFoundArtists}
                    isFinding={isFindingArtists}
                    setIsFinding={setIsFindingArtists}
                    error={error}
                    handleError={handleError}
                    clearError={clearError}
                    onStartInquiry={(artist) => {
                        if (selectedTattoo && user) {
                             setBookingInquiryData({
                                artist, 
                                finalImage: selectedTattoo, 
                                selectedTattoo: selectedTattoo,
                                tattooPrompt: tattooPrompt,
                                user
                            })
                        } else {
                            alert("Please select or generate a design first.")
                        }
                    }}
// FIX: Added missing savedDesigns and inspirations props to ArtistFinder.
                    savedDesigns={savedDesigns}
                    inspirations={inspirations}
                />;
            case 'tryOn':
                if (!tryOnTattooSrc) {
                    setCurrentView('designer');
                    return null;
                }
                return <VirtualTryOnPage
                    tattooImageSrc={tryOnTattooSrc}
                    onClose={() => setCurrentView('designer')}
                    onSaveDesign={(finalImage, tryOnImage, transform) => {
                        handleSaveDesign(finalImage, tryOnImage, transform);
                        alert("Design saved to your gallery!");
                        setCurrentView('designer');
                    }}
                />;
            case 'gallery':
                return <MyDesignsGallery user={user} onClose={() => setCurrentView('designer')} onOpenProject={(id) => {setActiveProjectId(id); setCurrentView('clientStudio');}} />;
            case 'dashboard':
                return <ArtistDashboard user={user} onOpenProject={handleOpenProject} />;
            case 'admin':
                return <AdminDashboard />;
            default:
                return <StartScreen onStart={() => setCurrentView('designer')} />;
        }
    };

    return (
        <div className="w-screen h-screen bg-gray-900 text-gray-100 flex flex-col font-sans overflow-hidden relative">
            <InteractiveBackground mode={backgroundMode} />
            <div className="absolute inset-0 bg-black/50"></div>
            <div className="relative z-10 flex flex-col h-full">
                <Header 
                    currentView={currentView} 
                    onNavigate={handleNavigate} 
                    user={user} 
                    onLogout={handleLogout} 
                />
                <div className="flex-grow w-full flex items-center justify-center p-4 sm:p-8 overflow-y-auto">
                    {renderView()}
                </div>
            </div>

            <BookingInquiryModal
                isOpen={!!bookingInquiryData}
                onClose={() => setBookingInquiryData(null)}
                data={bookingInquiryData}
// FIX: Removed invalid 'user' prop. The user object is passed within the 'data' prop.
                onInquirySent={(inquiry: Inquiry) => {
                    if (user) {
                        setBookingInquiryData(null);
                        setActiveProjectId(inquiry.id);
                        setCurrentView('clientStudio');
                    }
                }}
            />
        </div>
    );
};

export default App;