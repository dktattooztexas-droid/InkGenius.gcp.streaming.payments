/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
// FIX: Corrected import paths for services and types.
import { addPaymentToInquiry } from '../services/geminiService';
// FIX: Added User to import from types.
import { Inquiry, PaymentRequest, User } from '../types';
// FIX: Updated icon import path to resolve module conflict.
import { CurrencyDollarIcon } from './icons/index';

interface PaymentManagerProps {
    inquiry: Inquiry;
    onUpdate: (updatedInquiry: Inquiry) => void;
    // FIX: Added user prop for authentication context.
    user: User;
}

const PaymentManager: React.FC<PaymentManagerProps> = ({ inquiry, onUpdate, user }) => {
    const [showForm, setShowForm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [amount, setAmount] = useState(100);
    const [description, setDescription] = useState('Tattoo Deposit');
    const [type, setType] = useState<PaymentRequest['type']>('deposit');
    const [dueDate, setDueDate] = useState('');
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const paymentData: Omit<PaymentRequest, 'id' | 'createdTimestamp' | 'status' | 'paidTimestamp'> = {
                amount: Number(amount),
                description,
                type,
                dueDate: dueDate ? new Date(dueDate).getTime() : undefined,
            };
            // FIX: Pass the user object to addPaymentToInquiry.
            const updatedInquiry = await addPaymentToInquiry(inquiry.id, paymentData, user);
            onUpdate(updatedInquiry);
            setShowForm(false);
            // Reset form
            setAmount(100);
            setDescription('Tattoo Deposit');
            setType('deposit');
            setDueDate('');
        } catch (err) {
            alert('Failed to add payment request. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };
    
    return (
        <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Payments</h3>
            <div className="space-y-2">
                {inquiry.paymentRequests.length === 0 && !showForm && (
                     <p className="text-xs text-gray-500 text-center p-2">No payment requests sent.</p>
                )}
                {inquiry.paymentRequests.map(req => (
                    <div key={req.id} className={`p-3 rounded-md text-sm ${req.status === 'paid' ? 'bg-green-500/10' : 'bg-gray-800/60'}`}>
                        <div className="flex justify-between items-start">
                            <p className="font-semibold text-gray-200">${req.amount} - {req.description}</p>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full capitalize ${req.status === 'paid' ? 'bg-green-500/30 text-green-300' : req.status === 'pending' ? 'bg-yellow-500/30 text-yellow-300' : 'bg-gray-500/30 text-gray-300'}`}>
                                {req.status}
                            </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">Type: <span className="capitalize font-semibold">{req.type}</span></p>
                        <p className="text-xs text-gray-400">Requested: {new Date(req.createdTimestamp).toLocaleDateString()}</p>
                    </div>
                ))}
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="mt-4 p-4 bg-gray-800 rounded-lg space-y-3 border border-gray-700">
                    <h4 className="font-semibold text-gray-200">New Payment Request</h4>
                    <div>
                        <label className="text-xs font-medium text-gray-400">Type</label>
                        <select value={type} onChange={e => setType(e.target.value as PaymentRequest['type'])} className="w-full bg-gray-900 border border-gray-600 rounded p-2 text-sm">
                            <option value="deposit">Deposit</option>
                            <option value="partial">Partial Payment</option>
                            <option value="session">Session Fee</option>
                            <option value="full">Full Amount</option>
                        </select>
                    </div>
                     <div>
                        <label className="text-xs font-medium text-gray-400">Description</label>
                        <input type="text" value={description} onChange={e => setDescription(e.target.value)} required className="w-full bg-gray-900 border border-gray-600 rounded p-2 text-sm"/>
                    </div>
                    <div className="flex gap-2">
                        <div className="flex-1">
                            <label className="text-xs font-medium text-gray-400">Amount ($)</label>
                            <input type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} required className="w-full bg-gray-900 border border-gray-600 rounded p-2 text-sm"/>
                        </div>
                        <div className="flex-1">
                            <label className="text-xs font-medium text-gray-400">Due Date (Optional)</label>
                            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full bg-gray-900 border border-gray-600 rounded p-2 text-sm"/>
                        </div>
                    </div>
                    <div className="flex gap-2 pt-2">
                        <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2 px-3 rounded text-sm">Cancel</button>
                        <button type="submit" disabled={isSubmitting} className="flex-1 bg-amber-600 hover:bg-amber-500 text-white font-semibold py-2 px-3 rounded text-sm disabled:opacity-50">
                            {isSubmitting ? 'Sending...' : 'Send Request'}
                        </button>
                    </div>
                </form>
            )}

            {!showForm && (
                <button 
                    onClick={() => setShowForm(true)}
                    className="w-full mt-3 flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-3 rounded-lg transition-colors text-sm"
                >
                    <CurrencyDollarIcon className="w-4 h-4" />
                    Request Payment
                </button>
            )}
        </div>
    );
};

export default PaymentManager;
