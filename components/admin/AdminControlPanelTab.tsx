/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { getBackgroundMode, setBackgroundMode, getMaintenanceMode, setMaintenanceMode } from '../../services/geminiService';
import { BackgroundMode } from '../../types';
import { SwitchHorizontalIcon, InformationCircleIcon } from '../icons/index';

const AdminControlPanelTab: React.FC = () => {
    const [backgroundMode, setBgMode] = useState<BackgroundMode>('matrix');
    const [maintenanceMode, setMaintMode] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    useEffect(() => {
        setBgMode(getBackgroundMode());
        setMaintMode(getMaintenanceMode());
    }, []);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setBackgroundMode(backgroundMode);
        setMaintenanceMode(maintenanceMode);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
    };

    const SettingCard: React.FC<{title: string, description: string, children: React.ReactNode}> = ({ title, description, children }) => (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-200">{title}</h3>
            <p className="text-sm text-gray-400 mb-4">{description}</p>
            {children}
        </div>
    );

    return (
        <div className="animate-fade-in max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-amber-400 mb-2 flex items-center gap-2">
                <SwitchHorizontalIcon className="w-6 h-6" />
                Application Control Panel
            </h2>
            <p className="text-gray-400 mb-6">Manage global settings for the entire application.</p>
            
             <div className="bg-blue-900/20 border border-blue-500/30 text-blue-200 text-sm rounded-lg p-4 mb-6 flex items-start gap-3">
                <InformationCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p>Changes saved here will affect all users. A page refresh may be required for some settings to apply universally.</p>
            </div>
            
            <form onSubmit={handleSave} className="space-y-6">
                <SettingCard 
                    title="Interactive Background Mode" 
                    description="Select the animated background style for the entire website."
                >
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {(['matrix', 'nebula', 'orbs', 'off'] as BackgroundMode[]).map(mode => (
                            <label key={mode} className={`block p-4 rounded-lg text-center cursor-pointer border-2 transition-colors ${
                                backgroundMode === mode 
                                ? 'bg-amber-500/10 border-amber-500 text-amber-400' 
                                : 'bg-gray-900/50 border-gray-700 hover:border-gray-500'
                            }`}>
                                <input 
                                    type="radio" 
                                    name="backgroundMode" 
                                    value={mode} 
                                    checked={backgroundMode === mode}
                                    onChange={() => setBgMode(mode)}
                                    className="sr-only"
                                />
                                <span className="font-semibold capitalize">{mode}</span>
                            </label>
                        ))}
                    </div>
                </SettingCard>
                
                <SettingCard 
                    title="Maintenance Mode" 
                    description="When enabled, only administrators can access the site. All other users will see a maintenance page."
                >
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            onClick={() => setMaintMode(!maintenanceMode)}
                            className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${
                                maintenanceMode ? 'bg-amber-500' : 'bg-gray-600'
                            }`}
                        >
                            <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                                maintenanceMode ? 'translate-x-8' : 'translate-x-1'
                            }`}/>
                        </button>
                        <span className={`font-semibold ${maintenanceMode ? 'text-amber-400' : 'text-gray-400'}`}>
                            {maintenanceMode ? 'Enabled' : 'Disabled'}
                        </span>
                    </div>
                </SettingCard>

                <div className="pt-4 flex items-center gap-4">
                    <button
                        type="submit"
                        className="flex items-center justify-center gap-2 bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-3 px-6 rounded-lg transition-all shadow-lg hover:shadow-xl active:scale-95"
                    >
                        Save Controls
                    </button>
                    {saveSuccess && <span className="text-green-400 animate-fade-in font-semibold">Settings Saved!</span>}
                </div>
            </form>
        </div>
    );
};

export default AdminControlPanelTab;
