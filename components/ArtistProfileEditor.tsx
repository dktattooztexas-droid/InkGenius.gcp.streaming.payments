/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useRef } from 'react';
// FIX: Corrected import paths for types and services.
import { Artist } from '../types';
import { uploadImage } from '../services/geminiService';
import { TrashIcon, UploadIcon } from './icons/index';
import Spinner from './Spinner';

interface ArtistProfileEditorProps {
    profile: Artist;
    onSave: (updatedProfile: Artist) => void;
}

const InputField: React.FC<{
    label: string;
    id: keyof Artist;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    type?: string;
    placeholder?: string;
}> = ({ label, id, value, onChange, type = 'text', placeholder }) => (
    <div>
        <label htmlFor={id as string} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <input
            type={type}
            id={id as string}
            name={id as string}
            value={value}
            onChange={onChange}
            placeholder={placeholder || `Enter ${label.toLowerCase()}`}
            className="w-full bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
        />
    </div>
);

const ArtistProfileEditor: React.FC<ArtistProfileEditorProps> = ({ profile, onSave }) => {
    const [formData, setFormData] = useState<Artist>(profile);
    const [isUploading, setIsUploading] = useState<string | null>(null); // 'profile' or 'portfolio'
    const profilePicInputRef = useRef<HTMLInputElement>(null);
    const portfolioInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setFormData(profile);
    }, [profile]);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const targetInput = e.target as HTMLInputElement;

        setFormData(prev => ({
            ...prev,
            [name]: targetInput.type === 'number'
                ? (value === '' ? undefined : Number(value))
                : value,
        }));
    };

    const handleSpecialtiesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const specialties = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
        setFormData(prev => ({...prev, specialties}));
    }
    
    const handleProfilePicChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setIsUploading('profile');
            try {
                const imageUrl = await uploadImage(file);
                setFormData(prev => ({ ...prev, profilePictureUrl: imageUrl }));
            } catch (err) {
                alert('Failed to upload profile picture.');
            } finally {
                setIsUploading(null);
            }
        }
    };

    const handlePortfolioChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            setIsUploading('portfolio');
            try {
                const uploadPromises = files.map(file => uploadImage(file));
                const imageUrls = await Promise.all(uploadPromises);
                setFormData(prev => ({
                    ...prev,
                    portfolioImageUrls: [...(prev.portfolioImageUrls || []), ...imageUrls],
                }));
            } catch (err) {
                 alert('Failed to upload one or more portfolio images.');
            } finally {
                setIsUploading(null);
            }
        }
    };

    const handleRemovePortfolioImage = (indexToRemove: number) => {
        setFormData(prev => ({
            ...prev,
            portfolioImageUrls: prev.portfolioImageUrls?.filter((_, index) => index !== indexToRemove),
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="p-4 sm:p-8">
            <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6">
                 <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                        <img 
                            src={formData.profilePictureUrl || 'https://i.pravatar.cc/150'} // Fallback placeholder
                            alt="Artist Profile"
                            className="w-32 h-32 rounded-full object-cover border-4 border-gray-700 shadow-lg"
                        />
                        {isUploading === 'profile' && <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center"><Spinner /></div>}
                    </div>
                    <input 
                        type="file" 
                        ref={profilePicInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleProfilePicChange} 
                    />
                    <button 
                        type="button"
                        onClick={() => profilePicInputRef.current?.click()}
                        disabled={!!isUploading}
                        className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm disabled:opacity-50"
                    >
                        Change Picture
                    </button>
                </div>

                 <InputField label="Artist Name" id="artistName" value={formData.artistName} onChange={handleChange} />
                 <InputField label="Studio Name" id="studioName" value={formData.studioName || ''} onChange={handleChange} />
                 <InputField label="Location" id="location" value={formData.location || ''} onChange={handleChange} placeholder="e.g., Brooklyn, NY"/>
                 <InputField label="Contact Phone Number" id="phoneNumber" value={formData.phoneNumber || ''} onChange={handleChange} type="tel" placeholder="e.g., (555) 123-4567" />
                 
                 <div>
                    <label htmlFor="styleDescription" className="block text-sm font-medium text-gray-300 mb-1">Style Description</label>
                    <textarea
                        id="styleDescription"
                        name="styleDescription"
                        value={formData.styleDescription || ''}
                        onChange={handleChange}
                        rows={4}
                        placeholder="Describe your unique artistic style..."
                        className="w-full bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
                    />
                 </div>
                 
                 <div>
                    <label htmlFor="specialties" className="block text-sm font-medium text-gray-300 mb-1">Specialties (comma-separated)</label>
                    <input
                        type="text"
                        id="specialties"
                        name="specialties"
                        value={formData.specialties?.join(', ') || ''}
                        onChange={handleSpecialtiesChange}
                        placeholder="e.g., Fine Line, Realism, Japanese"
                        className="w-full bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
                    />
                 </div>

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Portfolio Gallery</label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                        {(formData.portfolioImageUrls || []).map((url, index) => (
                            <div key={index} className="relative group aspect-square">
                                <img src={url} alt={`Portfolio image ${index + 1}`} className="w-full h-full object-cover rounded-md" />
                                <button
                                    type="button"
                                    onClick={() => handleRemovePortfolioImage(index)}
                                    disabled={!!isUploading}
                                    className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white hover:bg-red-500/80 transition-colors opacity-0 group-hover:opacity-100 disabled:hidden"
                                    aria-label={`Remove image ${index + 1}`}
                                >
                                    <TrashIcon className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                         <input
                            type="file"
                            multiple
                            ref={portfolioInputRef}
                            className="hidden"
                            accept="image/*"
                            onChange={handlePortfolioChange}
                        />
                        <button
                            type="button"
                            onClick={() => portfolioInputRef.current?.click()}
                            disabled={!!isUploading}
                            className="flex flex-col items-center justify-center aspect-square bg-gray-800 border-2 border-dashed border-gray-600 text-gray-400 rounded-md hover:bg-gray-700 hover:border-amber-500 hover:text-amber-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isUploading === 'portfolio' ? <Spinner/> : <UploadIcon className="w-8 h-8" />}
                            <span className="text-xs font-semibold mt-1">{isUploading === 'portfolio' ? 'Uploading...' : 'Add Images'}</span>
                        </button>
                    </div>
                </div>
                 
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="bookingStatus" className="block text-sm font-medium text-gray-300 mb-1">Booking Status</label>
                        <select
                            id="bookingStatus"
                            name="bookingStatus"
                            value={formData.bookingStatus || ''}
                            onChange={handleChange}
                            className="w-full bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
                        >
                            <option value="Books Open">Books Open</option>
                            <option value="Books Closed">Books Closed</option>
                            <option value="Inquire for availability">Inquire for availability</option>
                        </select>
                    </div>
                    <InputField label="Years of Experience" id="yearsExperience" value={formData.yearsExperience || 0} onChange={handleChange} type="number"/>
                 </div>

                <div className="pt-4 border-t border-gray-700/60">
                    <button
                        type="submit"
                        disabled={!!isUploading}
                        className="w-full bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-4 px-6 rounded-lg transition-all duration-300 ease-in-out shadow-lg shadow-amber-500/20 hover:shadow-xl hover:shadow-amber-500/40 hover:-translate-y-px active:scale-95 active:shadow-inner text-lg disabled:from-gray-600 disabled:cursor-not-allowed"
                    >
                        Save Profile Changes
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ArtistProfileEditor;
