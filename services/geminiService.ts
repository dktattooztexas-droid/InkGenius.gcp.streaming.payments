/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { GoogleGenAI, GenerateContentResponse, Type, Modality } from "@google/genai";
import { HfInference } from "@huggingface/inference";
import html2canvas from 'html2canvas';

import { 
    Artist, User, SavedDesign, Inquiry, InquiryChatMessage, Session, 
    PaymentRequest, LiveBuzz, AgentThought, AgentReport, ApiCredentials, BackgroundMode, DataSummary, InquiryStatus, SharedStudioState, LiveSessionState, LiveStreamState,
// FIX: Imported ChatMessage type to resolve 'Cannot find name' error.
    ChatMessage
} from '../types';
import { initialArtists, initialUsers } from './mockData';

// --- INITIALIZATION & MOCK DATABASE SETUP ---
let ai: GoogleGenAI;
let hf: HfInference;
let isHuggingFaceAvailable = false;

// Mock database (simulates Firestore)
let db = {
    users: new Map<string, User>(),
    artists: new Map<string, Artist>(),
    inquiries: new Map<string, Inquiry>(),
    settings: {
        backgroundMode: 'matrix' as BackgroundMode,
        maintenanceMode: false,
    },
    credentials: {} as ApiCredentials,
};

// Mock Firebase Auth state
let currentUser: User | null = null;
let authStateListener: ((user: User | null) => void) | null = null;

// This function initializes the entire "backend"
export const initializeBackend = async () => {
    const creds = await getCredentials();
    if (creds.geminiApiKey) {
        ai = new GoogleGenAI({ apiKey: creds.geminiApiKey });
    }
    if (creds.huggingFaceToken) {
        hf = new HfInference(creds.huggingFaceToken);
        isHuggingFaceAvailable = true;
    }
    dbInit(); // Load data from localStorage or mockData
};

// Populates the mock DB
const dbInit = () => {
    const loadTable = <T extends { uid?: string; artistId?: string; id?: string }>(key: 'users' | 'artists' | 'inquiries', initialData: T[]) => {
        const storedData = localStorage.getItem(`db_${key}`);
        if (storedData) {
            try {
                return new Map<string, T>(JSON.parse(storedData));
            } catch {
                return new Map(initialData.map((item: T) => [item.uid || item.artistId || item.id || '', item]));
            }
        }
        return new Map(initialData.map((item: T) => [item.uid || item.artistId || item.id || '', item]));
    };

    db.users = loadTable('users', initialUsers);
    db.artists = loadTable('artists', initialArtists);
    db.inquiries = loadTable('inquiries', []);

    if (db.inquiries.size === 0) {
        const artist = initialUsers.find(u => u.permissions.canAccessArtistDashboard);
        const client = initialUsers.find(u => !u.permissions.canAccessArtistDashboard && !u.permissions.canViewAnalytics);
        const artistProfile = initialArtists.find(a => a.artistId === artist?.uid);
        if (artist && client && artistProfile) {
            createProjectForClient({
                artist: artistProfile,
                clientName: client.name,
                clientEmail: client.email,
                clientPhone: '555-0101',
                initialMessage: "This is a sample project for development.",
            }, artist);
        }
    }
    
    db.settings.backgroundMode = getBackgroundMode();
    db.settings.maintenanceMode = getMaintenanceMode();
    persistDb();
};

const persistDb = () => {
    localStorage.setItem('db_users', JSON.stringify(Array.from(db.users.entries())));
    localStorage.setItem('db_artists', JSON.stringify(Array.from(db.artists.entries())));
    localStorage.setItem('db_inquiries', JSON.stringify(Array.from(db.inquiries.entries())));
};

const addActivityLog = (inquiry: Inquiry, actor: string, action: string): Inquiry => {
    const newLogEntry = { timestamp: Date.now(), actor, action };
    inquiry.activityLog = [newLogEntry, ...inquiry.activityLog].slice(0, 50); // Keep last 50
    return inquiry;
};

// --- AUTHENTICATION (MOCK FIREBASE AUTH) ---

export const onAuthStateChanged = (callback: (user: User | null) => void) => {
    authStateListener = callback;
    authStateListener(currentUser);
    return () => { authStateListener = null; };
};

const notifyAuthStateChanged = () => {
    if (authStateListener) {
        authStateListener(currentUser);
    }
};

export const authenticateUser = async (email: string, pass: string): Promise<User | null> => {
    const user = Array.from(db.users.values()).find(u => u.email === email && u.passwordHash === pass);
    currentUser = user || null;
    notifyAuthStateChanged();
    return currentUser;
};

export const createNewUser = async (userData: Omit<User, 'uid' | 'sub' | 'picture' | 'permissions'>, isArtist: boolean): Promise<User> => {
    if (Array.from(db.users.values()).some(u => u.email === userData.email)) {
        throw new Error("An account with this email already exists.");
    }
    const uid = `user_${Date.now()}`;
    const newUser: User = {
        ...userData,
        uid,
        sub: uid,
        picture: `https://i.pravatar.cc/150?u=${uid}`,
        permissions: {
            canManageUsers: false, canManageArtists: false, canViewAnalytics: false,
            canAccessArtistDashboard: isArtist, canCreateDesigns: true,
        },
    };
    db.users.set(uid, newUser);

    if (isArtist) {
        const newArtistProfile: Artist = {
            artistId: uid, artistName: newUser.name, profilePictureUrl: newUser.picture,
            specialties: [], portfolioImageUrls: [], contactInfo: [{ type: 'email', value: newUser.email }],
        };
        db.artists.set(uid, newArtistProfile);
    }
    currentUser = newUser;
    persistDb();
    notifyAuthStateChanged();
    return newUser;
};

export const signOut = async () => {
    currentUser = null;
    notifyAuthStateChanged();
};

// --- DATA FETCHING & MUTATION ---

export const getUsers = async (): Promise<User[]> => Array.from(db.users.values());
export const getArtistProfile = async (artistId: string): Promise<Artist | null> => db.artists.get(artistId) || null;
export const getAllArtists = async (): Promise<Artist[]> => Array.from(db.artists.values());
export const updateArtistProfile = async (profile: Artist): Promise<Artist> => {
    if (!db.artists.has(profile.artistId)) throw new Error("Artist not found");
    db.artists.set(profile.artistId, profile);
    persistDb();
    return profile;
};
export const getInquiryById = async (id: string): Promise<Inquiry | null> => db.inquiries.get(id) || null;
export const getInquiriesForArtist = async (artistId: string): Promise<Inquiry[]> => Array.from(db.inquiries.values()).filter(i => i.artistId === artistId);
export const getInquiriesForClient = async (clientEmail: string): Promise<Inquiry[]> => Array.from(db.inquiries.values()).filter(i => i.clientEmail === clientEmail);
export const getAllInquiries = async (): Promise<Inquiry[]> => Array.from(db.inquiries.values());

export const updateInquiry = async (inquiryId: string, updates: Partial<Inquiry>, user: User, activityLogAction?: string): Promise<Inquiry> => {
    const inquiry = db.inquiries.get(inquiryId);
    if (!inquiry) throw new Error("Inquiry not found");
    let updatedInquiry = { ...inquiry, ...updates };
    if (activityLogAction) {
        updatedInquiry = addActivityLog(updatedInquiry, user.name, activityLogAction);
    }
    db.inquiries.set(inquiryId, updatedInquiry);
    persistDb();
    return updatedInquiry;
};

export const addMessageToInquiry = async (inquiryId: string, message: Omit<InquiryChatMessage, 'timestamp'>, user: User): Promise<Inquiry> => {
    const inquiry = db.inquiries.get(inquiryId);
    if (!inquiry) throw new Error("Inquiry not found");
    inquiry.chatHistory.push({ ...message, timestamp: Date.now() });
    return updateInquiry(inquiryId, {}, user, `sent a message.`);
};

export const addSessionToInquiry = async (inquiryId: string, sessionData: Omit<Session, 'id'>, user: User): Promise<Inquiry> => {
    const inquiry = db.inquiries.get(inquiryId);
    if (!inquiry) throw new Error("Inquiry not found");
    inquiry.sessions.push({ ...sessionData, id: Date.now() });
    return updateInquiry(inquiryId, {}, user, `proposed a new session.`);
};

export const addPaymentToInquiry = async (inquiryId: string, paymentData: Omit<PaymentRequest, 'id' | 'createdTimestamp' | 'status'>, user: User): Promise<Inquiry> => {
    const inquiry = db.inquiries.get(inquiryId);
    if (!inquiry) throw new Error("Inquiry not found");
    inquiry.paymentRequests.push({ ...paymentData, id: Date.now(), createdTimestamp: Date.now(), status: 'pending' });
    return updateInquiry(inquiryId, {}, user, `requested a payment of $${paymentData.amount}.`);
};

export const updatePaymentRequestStatus = async (inquiryId: string, paymentId: number, status: 'paid' | 'cancelled', user: User): Promise<Inquiry> => {
    const inquiry = db.inquiries.get(inquiryId);
    if (!inquiry) throw new Error("Inquiry not found");
    const payment = inquiry.paymentRequests.find(p => p.id === paymentId);
    if (payment) {
        payment.status = status;
        if (status === 'paid') payment.paidTimestamp = Date.now();
    }
    return updateInquiry(inquiryId, {}, user, `marked payment for "${payment?.description}" as ${status}.`);
};

export const updateInquiryStatus = async (inquiryId: string, status: InquiryStatus, user: User): Promise<Inquiry> => {
  return updateInquiry(inquiryId, { status }, user, `changed project status to ${status}.`);
};

export const updateProjectSharedState = async (inquiryId: string, state: Partial<SharedStudioState>, user: User, activityLogAction: string): Promise<Inquiry> => {
    const inquiry = db.inquiries.get(inquiryId);
    if (!inquiry) throw new Error("Inquiry not found");
    inquiry.sharedState = { ...inquiry.sharedState, ...state };
    return updateInquiry(inquiryId, {}, user, activityLogAction);
};

export const createProjectForClient = async (data: { artist: Artist, clientName: string, clientEmail?: string, clientPhone?: string, initialMessage: string }, artistUser: User): Promise<Inquiry> => {
    const id = `proj_${Date.now()}`;
    const newInquiry: Inquiry = {
        id, artistId: data.artist.artistId, clientUserId: `client_${Date.now()}`,
        clientName: data.clientName, clientEmail: data.clientEmail || `${data.clientPhone}@sms.inkgenius.ai`,
        clientPhone: data.clientPhone, smsOptIn: false, timestamp: Date.now(), designPrompt: '',
        finalImageDataUrl: null, selectedTattooDataUrl: null, message: data.initialMessage,
        status: 'new',
        chatHistory: data.initialMessage ? [{ sender: 'artist', content: data.initialMessage, timestamp: Date.now() }] : [],
        sessions: [], paymentRequests: [], activityLog: [], presence: {},
        sharedState: {
            prompt: '', generatedTattoos: [], selectedTattoo: null, tryOnImage: null,
            tattooTransform: { x: 150, y: 150, scale: 0.5, rotation: 0, opacity: 1 }, finalImage: null,
        },
        liveSession: { isActive: false, participants: {} },
        liveStream: { isActive: false },
    };
    const loggedInquiry = addActivityLog(newInquiry, artistUser.name, 'created the project.');
    db.inquiries.set(id, loggedInquiry);
    persistDb();
    return loggedInquiry;
};

export const saveInquiry = async (inquiryData: Omit<Inquiry, 'id' | 'timestamp' | 'chatHistory' | 'sessions' | 'paymentRequests' | 'activityLog' | 'presence' | 'sharedState' | 'liveSession' | 'liveStream' | 'smsOptIn'| 'clientPhone'>, user: User): Promise<Inquiry> => {
     const id = `proj_${Date.now()}`;
     const newInquiry: Inquiry = {
         ...inquiryData, id, timestamp: Date.now(), smsOptIn: false, clientPhone: '',
         chatHistory: inquiryData.message ? [{ sender: 'client', content: inquiryData.message, timestamp: Date.now() }] : [],
         sessions: [], paymentRequests: [], activityLog: [], presence: {},
         sharedState: {
            prompt: inquiryData.designPrompt, generatedTattoos: inquiryData.selectedTattooDataUrl ? [inquiryData.selectedTattooDataUrl] : [],
            selectedTattoo: inquiryData.selectedTattooDataUrl, tryOnImage: inquiryData.finalImageDataUrl,
            tattooTransform: { x: 150, y: 150, scale: 0.5, rotation: 0, opacity: 1 }, finalImage: inquiryData.finalImageDataUrl,
        },
        liveSession: { isActive: false, participants: {} },
        liveStream: { isActive: false },
     };
     const loggedInquiry = addActivityLog(newInquiry, user.name, "created the project with a new design.");
     db.inquiries.set(id, loggedInquiry);
     persistDb();
     return loggedInquiry;
};

export const uploadImage = async (file: File): Promise<string> => new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.readAsDataURL(file);
});

// --- AI SERVICE CALLS ---

export const generateTattoo = async (prompt: string, model: string): Promise<string[]> => {
    if (!ai && !hf) throw new Error("AI services not configured.");
    if (model === 'imagen-4.0-generate-001' && ai) {
        const response = await ai.models.generateImages({ model, prompt, config: { numberOfImages: 4 } });
        return response.generatedImages.map(img => `data:image/png;base64,${img.image.imageBytes}`);
    } else if (hf) {
        const promises = Array(4).fill(0).map(async () => {
            const result = await hf.textToImage({ model: model, inputs: prompt });
            return new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
// FIX: Cast `result` to Blob to resolve TypeScript error, as the library is expected to return a Blob.
                reader.readAsDataURL(result as Blob);
            });
        });
        return Promise.all(promises);
    }
    throw new Error(`Model ${model} is not available.`);
};

export const performVirtualTryOn = async ({ userImage, tattooImage, transform, containerRef }: { userImage: string; tattooImage: string; transform: any; containerRef: React.RefObject<HTMLDivElement>; }): Promise<string> => {
    if (!ai) throw new Error("Gemini AI service not configured.");
    if (!containerRef.current) throw new Error("Editor container not found.");
    
    const canvas = await html2canvas(containerRef.current, { backgroundColor: null, logging: false, useCORS: true });
    const composedImage = canvas.toDataURL('image/png');
    const mimeType = composedImage.split(';')[0].split(':')[1];
    const data = composedImage.split(',')[1];
    
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: [{ inlineData: { mimeType, data } }, { text: "Realistically blend the tattoo onto the skin, matching lighting, texture, and contours. Remove the dashed border." }] },
        config: { responseModalities: [Modality.IMAGE, Modality.TEXT] }
    });
    
    const imagePart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
    if (!imagePart?.inlineData) throw new Error("AI blending failed.");
    
    return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
};

// --- SETTINGS ---

export const getBackgroundMode = (): BackgroundMode => (localStorage.getItem('backgroundMode') as BackgroundMode) || 'matrix';
export const setBackgroundMode = (mode: BackgroundMode) => { db.settings.backgroundMode = mode; localStorage.setItem('backgroundMode', mode); };
export const getMaintenanceMode = (): boolean => localStorage.getItem('maintenanceMode') === 'true';
export const setMaintenanceMode = (isEnabled: boolean) => { db.settings.maintenanceMode = isEnabled; localStorage.setItem('maintenanceMode', String(isEnabled)); };

// --- CREDENTIALS, DATA GATHERING, ETC. ---

export const getCredentials = async (): Promise<ApiCredentials> => {
    const stored = localStorage.getItem('apiCredentials');
    return stored ? JSON.parse(stored) : { 
        firebaseConfig: '', geminiApiKey: process.env.API_KEY || '', huggingFaceToken: '', 
        stripePublicKey: '', stripeSecretKey: '',
        googleCloud: { projectId: '', apiKey: '', serviceAccountKeyJson: '', cloudStorageBucket: '' }
    };
};
export const saveCredentials = async (creds: ApiCredentials) => { db.credentials = creds; localStorage.setItem('apiCredentials', JSON.stringify(creds)); };
export const getDataSummary = async (): Promise<DataSummary> => ({ userCount: db.users.size, artistCount: db.artists.size, projectCount: db.inquiries.size });
export const exportAllData = async () => ({ users: Array.from(db.users.values()), artists: Array.from(db.artists.values()), inquiries: Array.from(db.inquiries.values()), settings: db.settings });

// --- LIVE STUDIO FEATURES ---

export const updateUserPresence = async (projectId: string, userId: string, status: 'online' | 'offline', user: User) => {
    const inquiry = db.inquiries.get(projectId);
    if (!inquiry) return;
    inquiry.presence[userId] = status;
    db.inquiries.set(projectId, inquiry);
    persistDb();
};

export const setLiveSessionState = async (projectId: string, state: Partial<LiveSessionState>, user: User, activityLogAction: string) => {
    const inquiry = db.inquiries.get(projectId);
    if (!inquiry) throw new Error("Project not found");
    inquiry.liveSession = { ...inquiry.liveSession, ...state };
    if (Object.values(inquiry.liveSession.participants).every(p => !p)) inquiry.liveSession.isActive = false;
    return updateInquiry(projectId, {}, user, activityLogAction);
};

export const toggleMic = async (projectId: string, user: User) => {
    const inquiry = db.inquiries.get(projectId);
    if (!inquiry?.liveSession.isActive) return;
    const key = user.permissions.canAccessArtistDashboard ? 'artist' : 'client';
    const participant = inquiry.liveSession.participants[key];
    if (participant) {
        participant.micOn = !participant.micOn;
        return updateInquiry(projectId, {}, user, `turned their microphone ${participant.micOn ? 'on' : 'off'}.`);
    }
};

export const toggleCamera = async (projectId: string, user: User) => {
    const inquiry = db.inquiries.get(projectId);
    if (!inquiry?.liveSession.isActive) return;
    const key = user.permissions.canAccessArtistDashboard ? 'artist' : 'client';
    const participant = inquiry.liveSession.participants[key];
    if (participant) {
        participant.cameraOn = !participant.cameraOn;
        return updateInquiry(projectId, {}, user, `turned their camera ${participant.cameraOn ? 'on' : 'off'}.`);
    }
};

export const setLiveStreamState = async (projectId: string, isActive: boolean, user: User) => {
    const inquiry = db.inquiries.get(projectId);
    if (!inquiry) throw new Error("Project not found");
    inquiry.liveStream.isActive = isActive;
    return updateInquiry(projectId, {}, user, isActive ? 'started a live design stream.' : 'ended the live stream.');
};

export const sendTip = async (projectId: string, amount: number, user: User) => {
    return addPaymentToInquiry(projectId, { amount, description: "Client Tip", type: 'tip' }, user);
};

export const setSmsOptIn = async (projectId: string, optIn: boolean, user: User) => {
    return updateInquiry(projectId, { smsOptIn: optIn }, user, `opted ${optIn ? 'in to' : 'out of'} SMS notifications.`);
};

export const shareDesignViaSms = async (projectId: string, user: User) => {
    const inquiry = db.inquiries.get(projectId);
    if (!inquiry) throw new Error("Project not found");
    return updateInquiry(projectId, {}, user, `shared the latest design via SMS.`);
};

export const getInitialDesigns = (): SavedDesign[] => {
    const designs = localStorage.getItem('savedDesigns');
    return designs ? JSON.parse(designs) : [];
};

// --- DUMMY & MOCK FUNCTIONS TO AVOID ERRORS ---
// These were likely part of other feature branches and are not fully implemented.
// We provide simple mocks to prevent the app from crashing.
export const findArtists = async (query: string, designContext?: any): Promise<Artist[]> => [initialArtists[0]];
export const getLiveBuzzForArtist = async (artistName: string, location?: string): Promise<LiveBuzz | null> => ({ summary: 'Highly regarded artist.', recentMentions: [] });
export const getGeminiChatCompletion = async (messages: ChatMessage[]): Promise<string> => "This is a mock chat response.";
export const runAdminAgent = async (onThought: (thought: AgentThought) => void): Promise<AgentReport> => ({ briefing: 'Admin report.', actions: [] });
export const runArtistAgent = async (artistId: string, onThought: (thought: AgentThought) => void): Promise<AgentReport> => ({ briefing: 'Artist report.', actions: [] });
export const getAssistantFollowUp = async (context: string, question: string): Promise<string> => "This is a follow-up answer.";
export const suggestTattooStyles = async (prompt: string): Promise<string[]> => ['Fine-Line', 'Realism'];
export const suggestBodyParts = async (prompt: string, style: string): Promise<string[]> => ['Forearm', 'Bicep'];
export const generatePromptVariations = async (prompt: string, style: string, bodyPart: string): Promise<string[]> => [`A ${style} ${prompt} on the ${bodyPart}.`];
export { isHuggingFaceAvailable };