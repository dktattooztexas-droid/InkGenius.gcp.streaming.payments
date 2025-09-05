/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
// FIX: Corrected import paths for services and types.
import { addSessionToInquiry } from '../services/geminiService';
// FIX: Added User to import from types.
import { Inquiry, Session, User } from '../types';
// FIX: Updated icon import path to resolve module conflict.
import { CalendarPlusIcon, CalendarDaysIcon, ClockIcon, CurrencyDollarIcon } from './icons/index';

interface SessionManagerProps {
    inquiry: Inquiry;
    onUpdate: (updatedInquiry: Inquiry) => void;
    // FIX: Added user prop for authentication context.
    user: User;
}

const SessionManager: React.FC<SessionManagerProps> = ({ inquiry, onUpdate, user }) => {
    const [showForm, setShowForm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [sessionDate, setSessionDate] = useState('');
    const [sessionTime, setSessionTime] = useState('13:00');
    const [duration, setDuration] = useState(60);
    const [cost, setCost] = useState(150);
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const proposedDate = new Date(`${sessionDate}T${sessionTime}`).getTime();
            const sessionData: Omit<Session, 'id'> = {
                proposedDate,
                durationMinutes: Number(duration),
                cost: Number(cost),
                status: 'proposed'
            };
            // FIX: Pass the user object to addSessionToInquiry.
            const updatedInquiry = await addSessionToInquiry(inquiry.id, sessionData, user);
            onUpdate(updatedInquiry);
            setShowForm(false);
            // Reset form
            setSessionDate('');
            setSessionTime('13:00');
            setDuration(60);
            setCost(150);
        } catch (err) {
            alert('Failed to add session. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };
    
    return (
        <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Sessions</h3>
            <div className="space-y-2">
                {inquiry.sessions.length === 0 && !showForm && (
                     <p className="text-xs text-gray-500 text-center p-2">No sessions proposed yet.</p>
                )}
                {inquiry.sessions.map(session => (
                    <div key={session.id} className="bg-gray-800/60 p-3 rounded-md text-sm">
                        <p className="font-semibold text-gray-200 capitalize flex items-center gap-1.5"><CalendarDaysIcon className="w-4 h-4 text-amber-400"/> Session {session.status}</p>
                        <p className="text-gray-400">{new Date(session.proposedDate).toLocaleString()}</p>
                        <p className="text-gray-400">{session.durationMinutes} minutes - ${session.cost}</p>
                    </div>
                ))}
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="mt-4 p-4 bg-gray-800 rounded-lg space-y-3 border border-gray-700">
                    <h4 className="font-semibold text-gray-200">Propose New Session</h4>
                    <div>
                        <label className="text-xs font-medium text-gray-400">Date & Time</label>
                        <div className="flex gap-2">
                            <input type="date" value={sessionDate} onChange={e => setSessionDate(e.target.value)} required className="flex-1 bg-gray-900 border border-gray-600 rounded p-2 text-sm"/>
                            <input type="time" value={sessionTime} onChange={e => setSessionTime(e.target.value)} required className="bg-gray-900 border border-gray-600 rounded p-2 text-sm"/>
                        </div>
                    </div>
                     <div>
                        <label className="text-xs font-medium text-gray-400">Duration (minutes)</label>
                        <input type="number" value={duration} onChange={e => setDuration(Number(e.target.value))} required className="w-full bg-gray-900 border border-gray-600 rounded p-2 text-sm"/>
                    </div>
                     <div>
                        <label className="text-xs font-medium text-gray-400">Cost ($)</label>
                        <input type="number" value={cost} onChange={e => setCost(Number(e.target.value))} required className="w-full bg-gray-900 border border-gray-600 rounded p-2 text-sm"/>
                    </div>
                    <div className="flex gap-2 pt-2">
                        <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-3 rounded text-sm">Cancel</button>
                        <button type="submit" disabled={isSubmitting} className="flex-1 bg-amber-600 hover:bg-amber-500 text-white font-semibold py-2 px-3 rounded text-sm disabled:opacity-50">
                            {isSubmitting ? 'Saving...' : 'Propose'}
                        </button>
                    </div>
                </form>
            )}

            {!showForm && (
                <button 
                    onClick={() => setShowForm(true)}
                    className="w-full mt-3 flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-3 rounded-lg transition-colors text-sm"
                >
                    <CalendarPlusIcon className="w-4 h-4" />
                    Propose Session
                </button>
            )}
        </div>
    );
};

export default SessionManager;
