/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useMemo } from 'react';
// FIX: Corrected import paths for services and types.
import { Inquiry, PaymentRequest, Payout, User } from '../types';
import { updatePaymentRequestStatus } from '../services/geminiService';
import { CurrencyDollarIcon, TrendingUpIcon, ShieldCheckIcon, ShareIcon } from './icons/index';
import WithdrawalModal from './WithdrawalModal';

interface ArtistPaymentsTabProps {
    inquiries: Inquiry[];
    onUpdateInquiry: (updatedInquiry: Inquiry) => void;
    // FIX: Added user prop for authentication context.
    user: User;
}

type PaymentWithClientInfo = PaymentRequest & {
    clientName: string;
    // FIX: Changed type from number to string to match data model.
    inquiryId: string;
};

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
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


export const ArtistPaymentsTab: React.FC<ArtistPaymentsTabProps> = ({ inquiries, onUpdateInquiry, user }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [payouts, setPayouts] = useState<Payout[]>([]);

    useEffect(() => {
        const savedPayouts = localStorage.getItem('artistPayouts');
        if (savedPayouts) {
            setPayouts(JSON.parse(savedPayouts));
        }
    }, []);

    const allPayments: PaymentWithClientInfo[] = useMemo(() => inquiries.flatMap(inquiry => 
        inquiry.paymentRequests.map(pr => ({
            ...pr,
            clientName: inquiry.clientName,
            inquiryId: inquiry.id,
        }))
    ).sort((a, b) => b.createdTimestamp - a.createdTimestamp), [inquiries]);

    const totalRevenue = useMemo(() => allPayments
        .filter(p => p.status === 'paid')
        .reduce((sum, p) => sum + p.amount, 0), [allPayments]);

    const pendingRevenue = useMemo(() => allPayments
        .filter(p => p.status === 'pending')
        .reduce((sum, p) => sum + p.amount, 0), [allPayments]);

    const totalDeposits = useMemo(() => allPayments
        .filter(p => p.status === 'paid' && p.type === 'deposit')
        .reduce((sum, p) => sum + p.amount, 0), [allPayments]);

    const totalPaidOut = useMemo(() => payouts
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0), [payouts]);
        
    const availableForPayout = totalRevenue - totalPaidOut;
        
    // FIX: Changed inquiryId type from number to string.
    const handleUpdateStatus = async (inquiryId: string, paymentId: number, status: 'paid' | 'cancelled') => {
        if (status === 'paid') {
             if (!window.confirm('This will simulate the client completing their payment. Mark as paid?')) {
                return;
            }
        }
        if (status === 'cancelled' && !window.confirm('Are you sure you want to cancel this payment request?')) {
            return;
        }
        try {
            // FIX: Pass the user object to updatePaymentRequestStatus.
            const updatedInquiry = await updatePaymentRequestStatus(inquiryId, paymentId, status, user);
            onUpdateInquiry(updatedInquiry);
        } catch (err) {
            alert('Failed to update payment status. Please try again.');
            console.error(err);
        }
    };
    
    const getStatusBadge = (status: PaymentRequest['status']) => {
        switch (status) {
            case 'paid':
                return <span className="px-2 py-1 text-xs font-bold rounded-full bg-green-500/20 text-green-300">Paid</span>;
            case 'pending':
                return <span className="px-2 py-1 text-xs font-bold rounded-full bg-yellow-500/20 text-yellow-300">Pending</span>;
            case 'cancelled':
                return <span className="px-2 py-1 text-xs font-bold rounded-full bg-gray-500/20 text-gray-300">Cancelled</span>;
            default:
                return null;
        }
    }

    const handleConfirmWithdrawal = (payout: Omit<Payout, 'id' | 'timestamp' | 'status'>) => {
        const newPayout: Payout = {
            ...payout,
            id: Date.now(),
            timestamp: Date.now(),
            status: 'completed'
        };
        const updatedPayouts = [...payouts, newPayout];
        setPayouts(updatedPayouts);
        localStorage.setItem('artistPayouts', JSON.stringify(updatedPayouts));
    };

    const getPayoutMethodName = (method: Payout['method']) => {
        switch (method) {
            case 'paypal': return 'PayPal';
            case 'venmo': return 'Venmo';
            case 'cashapp': return 'Cash App';
            case 'bank': return 'Bank Transfer';
        }
    };

    return (
        <>
            <div className="animate-fade-in space-y-8 p-4 sm:p-8">
                <h2 className="text-2xl font-bold text-amber-400">Payment Overview</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard 
                        title="Total Revenue (Lifetime)" 
                        value={`$${totalRevenue.toFixed(2)}`} 
                        icon={<TrendingUpIcon className="w-6 h-6 text-indigo-400" />}
                    />
                    <StatCard 
                        title="Pending Revenue" 
                        value={`$${pendingRevenue.toFixed(2)}`}
                        icon={<CurrencyDollarIcon className="w-6 h-6 text-yellow-400" />}
                    />
                    <StatCard 
                        title="Total Deposits Received" 
                        value={`$${totalDeposits.toFixed(2)}`}
                        icon={<ShieldCheckIcon className="w-6 h-6 text-blue-400" />}
                    />
                    <StatCard 
                        title="Available for Payout" 
                        value={`$${availableForPayout.toFixed(2)}`}
                        icon={<CurrencyDollarIcon className="w-6 h-6 text-green-400" />}
                    />
                </div>

                <div className="text-center">
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        disabled={availableForPayout <= 0}
                        className="bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-3 px-8 text-lg rounded-lg transition-all duration-300 ease-in-out shadow-lg shadow-amber-500/20 hover:shadow-2xl hover:shadow-amber-500/40 hover:-translate-y-1 active:scale-95 active:shadow-inner disabled:from-gray-600 disabled:to-gray-500 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed disabled:transform-none"
                    >
                        Withdraw Funds
                    </button>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div>
                        <h3 className="text-xl font-bold text-gray-200 mb-4">Payment History</h3>
                        <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg overflow-hidden">
                            {allPayments.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left min-w-[600px]">
                                        <thead className="bg-gray-900/50">
                                            <tr>
                                                <th className="p-4 text-sm font-semibold text-gray-300">Client</th>
                                                <th className="p-4 text-sm font-semibold text-gray-300">Type</th>
                                                <th className="p-4 text-sm font-semibold text-gray-300">Amount</th>
                                                <th className="p-4 text-sm font-semibold text-gray-300">Status</th>
                                                <th className="p-4 text-sm font-semibold text-gray-300">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-700/50">
                                            {allPayments.map(payment => (
                                                <tr key={payment.id} className="hover:bg-gray-800">
                                                    <td className="p-4 text-gray-200">{payment.clientName}<br/><span className="text-xs text-gray-500">On {new Date(payment.createdTimestamp).toLocaleDateString()}</span></td>
                                                    <td className="p-4 text-gray-300 capitalize">{payment.type}</td>
                                                    <td className="p-4 text-gray-200 font-semibold">${payment.amount.toFixed(2)}</td>
                                                    <td className="p-4">{getStatusBadge(payment.status)}</td>
                                                    <td className="p-4">
                                                        {payment.status === 'pending' && (
                                                            <div className="flex items-center gap-2">
                                                                <button onClick={() => handleUpdateStatus(payment.inquiryId, payment.id, 'paid')} className="text-xs font-medium bg-green-500/20 text-green-300 hover:bg-green-500/40 px-2 py-1 rounded" title="Simulate client paying via secure link">
                                                                    Simulate Client Payment
                                                                </button>
                                                                <button onClick={() => alert('Payment link copied to clipboard!')} className="p-1.5 rounded text-gray-400 hover:bg-gray-700 hover:text-white" title="Copy payment link">
                                                                    <ShareIcon className="w-4 h-4" />
                                                                </button>
                                                                <button onClick={() => handleUpdateStatus(payment.inquiryId, payment.id, 'cancelled')} className="text-xs font-medium bg-red-500/20 text-red-300 hover:bg-red-500/40 px-2 py-1 rounded">
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                 <div className="text-center text-gray-500 py-16">
                                    <CurrencyDollarIcon className="w-16 h-16 mx-auto mb-2 text-gray-700/80" />
                                    <p className="font-semibold">No payment requests found.</p>
                                    <p className="text-sm">Requests you send to clients will appear here.</p>
                                 </div>
                            )}
                        </div>
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-200 mb-4">Payout History</h3>
                        <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg overflow-hidden">
                           {payouts.length > 0 ? (
                                <div className="overflow-x-auto">
                                <table className="w-full text-left min-w-[600px]">
                                    <thead className="bg-gray-900/50">
                                        <tr>
                                            <th className="p-4 text-sm font-semibold text-gray-300">Date</th>
                                            <th className="p-4 text-sm font-semibold text-gray-300">Amount</th>
                                            <th className="p-4 text-sm font-semibold text-gray-300">Method</th>
                                            <th className="p-4 text-sm font-semibold text-gray-300">Destination</th>
                                            <th className="p-4 text-sm font-semibold text-gray-300">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-700/50">
                                        {payouts.sort((a,b) => b.timestamp - a.timestamp).map(payout => (
                                            <tr key={payout.id} className="hover:bg-gray-800">
                                                <td className="p-4 text-gray-400">{new Date(payout.timestamp).toLocaleDateString()}</td>
                                                <td className="p-4 text-gray-200 font-semibold">${payout.amount.toFixed(2)}</td>
                                                <td className="p-4 text-gray-300">{getPayoutMethodName(payout.method)}</td>
                                                <td className="p-4 text-gray-400 truncate max-w-[150px]">{payout.destination}</td>
                                                <td className="p-4">
                                                     <span className="px-2 py-1 text-xs font-bold rounded-full bg-green-500/20 text-green-300 capitalize">{payout.status}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                </div>
                            ) : (
                                 <div className="text-center text-gray-500 py-16">
                                    <TrendingUpIcon className="w-16 h-16 mx-auto mb-2 text-gray-700/80" />
                                    <p className="font-semibold">No payouts have been made.</p>
                                    <p className="text-sm">Withdraw your funds to see your payout history.</p>
                                 </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <WithdrawalModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                availableBalance={availableForPayout}
                onConfirmWithdrawal={handleConfirmWithdrawal}
            />
        </>
    );
};
