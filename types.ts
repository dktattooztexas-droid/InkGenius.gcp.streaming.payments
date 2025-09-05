/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

// Core Navigation and User Types
export type View = 'start' | 'login' | 'designer' | 'finder' | 'tryOn' | 'gallery' | 'dashboard' | 'admin' | 'artistStudio' | 'clientStudio';

export interface UserPermissions {
    canManageUsers: boolean;
    canManageArtists: boolean;
    canViewAnalytics: boolean;
    canAccessArtistDashboard: boolean;
    canCreateDesigns: boolean;
}

export interface User {
    uid: string;
    sub: string;
    name: string;
    email: string;
    picture: string;
    passwordHash?: string; // For mock auth only
    permissions: UserPermissions;
}

// AI Designer & Chat Types
export type GenerationModelId = 'imagen-4.0-generate-001' | 'dall-e-3' | 'stable-diffusion-xl';

export interface TattooTransform {
    x: number;
    y: number;
    scale: number;
    rotation: number;
    opacity: number;
}

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    image?: string;
}

// Library & Gallery Types
export interface SavedDesign {
    id: number;
    prompt: string;
    finalImageDataUrl: string;
    tryOnImageDataUrl: string;
    transform: TattooTransform;
    timestamp: number;
}

export interface Inspiration {
    id: number;
    prompt: string;
    imageDataUrl: string;
}

// Artist & Inquiry (Project) Types
export interface ArtistContactInfo {
    type: 'email' | 'instagram' | 'website' | 'phone' | 'booking' | 'x.com';
    value: string;
}

export interface Artist {
    artistId: string;
    artistName: string;
    profilePictureUrl: string;
    studioName?: string;
    location?: string;
    specialties?: string[];
    styleDescription?: string;
    yearsExperience?: number;
    bookingStatus?: 'Books Open' | 'Books Closed' | 'Inquire for availability';
    ratingSummary?: string;
    portfolioImageUrls?: string[];
    contactInfo?: ArtistContactInfo[];
    phoneNumber?: string;
    depositAmount?: number;
    presence?: { [userId: string]: 'online' | 'offline' };
}

export interface InquiryChatMessage {
    sender: 'artist' | 'client';
    content: string;
    timestamp: number;
}

export interface Session {
    id: number;
    proposedDate: number;
    durationMinutes: number;
    cost: number;
    status: 'proposed' | 'confirmed' | 'completed' | 'cancelled';
}

export interface PaymentRequest {
    id: number;
    type: 'deposit' | 'partial' | 'session' | 'full' | 'tip';
    description: string;
    amount: number;
    status: 'pending' | 'paid' | 'cancelled';
    createdTimestamp: number;
    paidTimestamp?: number;
    dueDate?: number;
}

export interface ActivityLog {
    timestamp: number;
    actor: string; // 'Artist' or Client's Name
    action: string;
}

export interface SharedStudioState {
    prompt: string;
    generatedTattoos: string[];
    selectedTattoo: string | null;
    tryOnImage: string | null;
    tattooTransform: TattooTransform;
    finalImage: string | null;
}

export interface LiveSessionState {
    isActive: boolean;
    participants: {
        artist?: { micOn: boolean; cameraOn: boolean };
        client?: { micOn: boolean; cameraOn: boolean };
    };
}

export interface LiveStreamState {
    isActive: boolean;
}

export interface Inquiry {
    id: string; // Firestore document ID
    artistId: string;
    clientUserId: string;
    clientName: string;
    clientEmail?: string;
    clientPhone?: string;
    smsOptIn: boolean;
    timestamp: number;
    designPrompt: string;
    finalImageDataUrl: string | null;
    selectedTattooDataUrl: string | null;
    message: string;
    status: InquiryStatus;
    chatHistory: InquiryChatMessage[];
    sessions: Session[];
    paymentRequests: PaymentRequest[];
    activityLog: ActivityLog[];
    presence: { [userId: string]: 'online' | 'offline' };
    sharedState: SharedStudioState;
    liveSession: LiveSessionState;
    liveStream: LiveStreamState;
}

export type InquiryStatus = 'new' | 'accepted' | 'declined' | 'info_requested' | 'completed';

// Artist Scout Types
export interface GroundingChunk {
    web?: {
        uri?: string;
        title?: string;
    };
}

export interface LiveBuzz {
    summary: string;
    recentMentions: { text: string; url: string }[];
}


// Payouts
export type PayoutMethod = 'paypal' | 'venmo' | 'cashapp' | 'bank';
export interface Payout {
    id: number;
    timestamp: number;
    amount: number;
    method: PayoutMethod;
    destination: string;
    status: 'pending' | 'completed' | 'failed';
}

// Admin Types
export type ArtistTabId = 'assistant' | 'projects' | 'profile' | 'payments';
export type AdminTabId = 'assistant' | 'users' | 'artists' | 'inquiries' | 'credentials' | 'controlPanel' | 'dataGathering';

export interface ApiCredentials {
    firebaseConfig: string;
    geminiApiKey: string;
    huggingFaceToken: string;
    stripePublicKey: string;
    stripeSecretKey: string;
    googleCloud: {
        projectId: string;
        apiKey: string;
        serviceAccountKeyJson: string;
        cloudStorageBucket: string;
    }
}

export type BackgroundMode = 'matrix' | 'nebula' | 'orbs' | 'off';

export interface DataSummary {
    userCount: number;
    artistCount: number;
    projectCount: number;
}

// Agent Zero Types
export interface AgentThought {
    timestamp: number;
    agentName: string;
    content: string;
    type: 'info' | 'error';
}

export interface AgentAction {
    type: 'NAVIGATE_TO_TAB' | 'VIEW_INQUIRY_DETAIL';
    label: string;
    data: {
        tabId?: AdminTabId | ArtistTabId;
        inquiryId?: string;
    };
}

export interface AgentReport {
    briefing: string;
    actions: AgentAction[];
}