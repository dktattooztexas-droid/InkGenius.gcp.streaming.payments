/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { getCredentials, saveCredentials } from '../../services/geminiService';
import { ApiCredentials } from '../../types';
import Spinner from '../Spinner';
import { KeyIcon, InformationCircleIcon, EyeIcon, EyeSlashIcon, CloudIcon } from '../icons/index';

const CredentialsManagementTab: React.FC = () => {
    const [credentials, setCredentials] = useState<ApiCredentials>({
        firebaseConfig: '',
        geminiApiKey: '',
        huggingFaceToken: '',
        stripePublicKey: '',
        stripeSecretKey: '',
        googleCloud: {
            projectId: '',
            apiKey: '',
            serviceAccountKeyJson: '',
            cloudStorageBucket: '',
        },
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [showKeys, setShowKeys] = useState({
        gemini: false,
        hf: false,
        stripePub: false,
        stripeSec: false,
        gcpApiKey: false,
        gcpServiceAccount: false,
        firebaseConfig: false,
    });

    useEffect(() => {
        const fetchCredentials = async () => {
            setIsLoading(true);
            const savedCreds = await getCredentials();
            // Ensure googleCloud object exists
            savedCreds.googleCloud = savedCreds.googleCloud || { projectId: '', apiKey: '', serviceAccountKeyJson: '', cloudStorageBucket: '' };
            setCredentials(savedCreds);
            setIsLoading(false);
        };
        fetchCredentials();
    }, []);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (name.startsWith('googleCloud.')) {
            const gcpKey = name.split('.')[1] as keyof ApiCredentials['googleCloud'];
            setCredentials(prev => ({
                ...prev,
                googleCloud: {
                    ...prev.googleCloud,
                    [gcpKey]: value
                }
            }));
        } else {
            setCredentials(prev => ({ ...prev, [name]: value as any }));
        }
    };
    
    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setSaveSuccess(false);
        try {
            await saveCredentials(credentials);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch (error) {
            alert('Failed to save credentials.');
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    const toggleShowKey = (key: keyof typeof showKeys) => {
        setShowKeys(prev => ({ ...prev, [key]: !prev[key] }));
    };
    
    const ApiKeyInput: React.FC<{
        label: string;
        id: keyof ApiCredentials | string;
        value: string;
        show: boolean;
        onToggle: () => void;
    }> = ({ label, id, value, show, onToggle }) => (
        <div className="relative">
            <label htmlFor={id as string} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
            <input
                type={show ? 'text' : 'password'}
                id={id as string}
                name={id as string}
                value={value}
                onChange={handleChange}
                className="w-full bg-gray-900/70 border border-gray-600/50 text-gray-200 rounded-lg p-3 pr-10"
            />
            <button type="button" onClick={onToggle} className="absolute right-3 top-9 text-gray-400 hover:text-white">
                {show ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
            </button>
        </div>
    );

    if (isLoading) {
        return <div className="flex justify-center p-8"><Spinner /></div>;
    }

    return (
        <div className="animate-fade-in max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-amber-400 mb-2 flex items-center gap-2">
                <KeyIcon className="w-6 h-6" />
                API Credentials Management
            </h2>
            <p className="text-gray-400 mb-6">Manage API keys for third-party services.</p>
            
            <div className="bg-blue-900/20 border border-blue-500/30 text-blue-200 text-sm rounded-lg p-4 mb-6 flex items-start gap-3">
                <InformationCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p>These keys are stored in your browser's local storage for this demo. In a production app, client-side keys (like Firebase config) are safe, but server-side keys (Gemini, Stripe Secret, etc.) must be moved to a secure backend (e.g., Google Cloud Functions with Secret Manager).</p>
            </div>

            <form onSubmit={handleSave} className="space-y-8">
                {/* Firebase */}
                <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6 space-y-4">
                     <h3 className="text-lg font-semibold text-gray-200 flex items-center gap-2">Firebase (Client-Side)</h3>
                     <div>
                        <label htmlFor="firebaseConfig" className="block text-sm font-medium text-gray-300 mb-1">Firebase Web Config (JSON)</label>
                        <textarea
                            id="firebaseConfig"
                            name="firebaseConfig"
                            value={credentials.firebaseConfig}
                            onChange={handleChange}
                            rows={6}
                            placeholder='{ "apiKey": "...", "authDomain": "...", ... }'
                            className="w-full bg-gray-900/70 border border-gray-600/50 text-gray-200 rounded-lg p-3 font-mono text-xs"
                        />
                    </div>
                </div>

                {/* GCP */}
                 <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6 space-y-4">
                     <h3 className="text-lg font-semibold text-gray-200 flex items-center gap-2"><CloudIcon className="w-6 h-6"/> Google Cloud Platform (Backend)</h3>
                     <div>
                        <label htmlFor="googleCloud.projectId" className="block text-sm font-medium text-gray-300 mb-1">Project ID</label>
                        <input id="googleCloud.projectId" name="googleCloud.projectId" value={credentials.googleCloud.projectId} onChange={handleChange} className="w-full bg-gray-900/70 border border-gray-600/50 text-gray-200 rounded-lg p-3"/>
                    </div>
                    <ApiKeyInput label="GCP API Key" id="googleCloud.apiKey" value={credentials.googleCloud.apiKey} show={showKeys.gcpApiKey} onToggle={() => toggleShowKey('gcpApiKey')} />
                    <div>
                        <label htmlFor="googleCloud.cloudStorageBucket" className="block text-sm font-medium text-gray-300 mb-1">Cloud Storage Bucket</label>
                        <input id="googleCloud.cloudStorageBucket" name="googleCloud.cloudStorageBucket" value={credentials.googleCloud.cloudStorageBucket} onChange={handleChange} className="w-full bg-gray-900/70 border border-gray-600/50 text-gray-200 rounded-lg p-3"/>
                    </div>
                    <div>
                        <label htmlFor="googleCloud.serviceAccountKeyJson" className="block text-sm font-medium text-gray-300 mb-1">Service Account Key (JSON)</label>
                        <textarea
                            id="googleCloud.serviceAccountKeyJson"
                            name="googleCloud.serviceAccountKeyJson"
                            value={credentials.googleCloud.serviceAccountKeyJson}
                            onChange={handleChange}
                            rows={6}
                            className="w-full bg-gray-900/70 border border-gray-600/50 text-gray-200 rounded-lg p-3 font-mono text-xs"
                        />
                    </div>
                 </div>


                {/* Other APIs */}
                <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6 space-y-4">
                     <h3 className="text-lg font-semibold text-gray-200">Third-Party APIs (Backend)</h3>
                    <ApiKeyInput label="Google AI (Gemini) API Key" id="geminiApiKey" value={credentials.geminiApiKey} show={showKeys.gemini} onToggle={() => toggleShowKey('gemini')} />
                    <ApiKeyInput label="Hugging Face API Token" id="huggingFaceToken" value={credentials.huggingFaceToken} show={showKeys.hf} onToggle={() => toggleShowKey('hf')} />
                </div>

                {/* Stripe */}
                <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6 space-y-4">
                     <h3 className="text-lg font-semibold text-gray-200">Stripe Payments</h3>
                    <ApiKeyInput label="Stripe Public Key" id="stripePublicKey" value={credentials.stripePublicKey} show={showKeys.stripePub} onToggle={() => toggleShowKey('stripePub')} />
                    <ApiKeyInput label="Stripe Secret Key (Backend)" id="stripeSecretKey" value={credentials.stripeSecretKey} show={showKeys.stripeSec} onToggle={() => toggleShowKey('stripeSec')} />
                </div>
                
                <div className="pt-4 flex items-center gap-4">
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="flex items-center justify-center gap-2 bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-3 px-6 rounded-lg transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:from-gray-600"
                    >
                        {isSaving ? 'Saving...' : 'Save All Credentials'}
                    </button>
                    {saveSuccess && <span className="text-green-400 animate-fade-in font-semibold">Credentials Saved! Refresh may be required.</span>}
                </div>
            </form>
        </div>
    );
};

export default CredentialsManagementTab;
