/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { getDataSummary, exportAllData } from '../../services/geminiService';
import { DataSummary } from '../../types';
import Spinner from '../Spinner';
import { CircleStackIcon, UsersIcon, ShieldCheckIcon, MailIcon } from '../icons/index';

const StatCard: React.FC<{ title: string; value: number; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6 flex items-center gap-4">
        <div className="p-3 bg-amber-500/10 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-100 mt-1">{value}</p>
        </div>
    </div>
);

const AdminDataGatheringTab: React.FC = () => {
    const [summary, setSummary] = useState<DataSummary | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isExporting, setIsExporting] = useState(false);

    useEffect(() => {
        const fetchSummary = async () => {
            setIsLoading(true);
            try {
                const dataSummary = await getDataSummary();
                setSummary(dataSummary);
            } catch (error) {
                console.error("Failed to get data summary", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSummary();
    }, []);

    const handleExport = async () => {
        setIsExporting(true);
        try {
            const allData = await exportAllData();
            const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
                JSON.stringify(allData, null, 2)
            )}`;
            const link = document.createElement("a");
            link.href = jsonString;
            const date = new Date().toISOString().split('T')[0];
            link.download = `inkgenius-export-${date}.json`;
            link.click();
        } catch (error) {
            alert("Failed to export data. Please check the console for errors.");
            console.error(error);
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="animate-fade-in max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-amber-400 mb-2 flex items-center gap-2">
                <CircleStackIcon className="w-6 h-6" />
                Data Gathering & Export
            </h2>
            <p className="text-gray-400 mb-6">Export all application data into a single JSON file for backup, migration, or external analysis.</p>

            <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-200 mb-4">Database Summary</h3>
                {isLoading ? (
                    <div className="flex justify-center p-8"><Spinner /></div>
                ) : summary ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                        <StatCard title="Total Users" value={summary.userCount} icon={<UsersIcon className="w-6 h-6 text-blue-400"/>} />
                        <StatCard title="Artist Profiles" value={summary.artistCount} icon={<ShieldCheckIcon className="w-6 h-6 text-green-400"/>} />
                        <StatCard title="Client Projects" value={summary.projectCount} icon={<MailIcon className="w-6 h-6 text-indigo-400"/>} />
                    </div>
                ) : (
                    <p className="text-gray-500">Could not load data summary.</p>
                )}
                
                <div className="text-center">
                     <button
                        onClick={handleExport}
                        disabled={isExporting}
                        className="flex items-center justify-center gap-2 bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-3 px-6 rounded-lg transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:from-gray-600 disabled:cursor-not-allowed"
                    >
                        {isExporting ? 'Gathering Data...' : 'Export All Data as JSON'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminDataGatheringTab;
