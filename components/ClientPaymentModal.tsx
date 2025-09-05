/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
import { PaymentRequest } from '../types';
import { XIcon, LockClosedIcon, CheckCircleIcon } from './icons/index';
import Spinner from './Spinner';

interface ClientPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  paymentRequest: PaymentRequest | null;
  onPaymentSuccess: () => void;
}

const ClientPaymentModal: React.FC<ClientPaymentModalProps> = ({ isOpen, onClose, paymentRequest, onPaymentSuccess }) => {
    const [step, setStep] = useState<'confirmation' | 'processing' | 'success'>('confirmation');

    useEffect(() => {
        if (isOpen) {
            setStep('confirmation');
        }
    }, [isOpen]);

    if (!isOpen || !paymentRequest) return null;

    const handleConfirmPayment = () => {
        setStep('processing');
        // Simulate payment processing
        setTimeout(() => {
            onPaymentSuccess();
            setStep('success');
        }, 2500);
    };
    
    const renderContent = () => {
        switch (step) {
            case 'confirmation':
                return (
                    <div className="p-6 text-center space-y-4">
                        <h3 className="text-lg font-semibold text-gray-200">Confirm Payment</h3>
                        <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700 text-left">
                            <p className="text-sm text-gray-400">You are about to pay:</p>
                            <p className="text-3xl font-bold text-amber-400">${paymentRequest.amount.toFixed(2)}</p>
                            <p className="text-gray-300 mt-2">{paymentRequest.description}</p>
                        </div>
                        <p className="text-xs text-gray-500 flex items-center justify-center gap-2">
                           <LockClosedIcon className="w-4 h-4"/> This is a secure, simulated transaction.
                        </p>
                        <button
                            onClick={handleConfirmPayment}
                            className="w-full mt-2 bg-gradient-to-br from-green-500 to-teal-500 text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 ease-in-out shadow-lg shadow-green-500/20 hover:shadow-xl hover:shadow-green-500/40 hover:-translate-y-px active:scale-95 active:shadow-inner text-lg flex items-center justify-center gap-3"
                        >
                            Confirm & Pay
                        </button>
                    </div>
                );
            case 'processing':
                return (
                    <div className="p-10 flex flex-col items-center justify-center text-center space-y-4 min-h-[250px]">
                        <Spinner />
                        <p className="text-lg text-gray-300">Processing Secure Payment...</p>
                    </div>
                );
            case 'success':
                return (
                    <div className="p-10 flex flex-col items-center justify-center text-center space-y-4">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                            <CheckCircleIcon className="w-10 h-10 text-green-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-green-400">Payment Successful!</h3>
                        <p className="text-gray-300 max-w-sm">The artist has been notified. Thank you!</p>
                        <button onClick={onClose} className="w-full mt-4 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-5 rounded-lg transition-colors">
                            Done
                        </button>
                    </div>
                );
        }
    };

    return (
        <div 
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-title"
        >
            <div 
                className="bg-gray-900 border border-amber-500/20 rounded-xl shadow-2xl w-full max-w-sm flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-4 border-b border-gray-700/50 flex justify-between items-center">
                    <h2 id="payment-title" className="text-xl font-bold text-amber-400">Client Payment</h2>
                    <button onClick={onClose} className="p-2 -m-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Close modal">
                        <XIcon className="w-6 h-6 text-gray-400" />
                    </button>
                </div>
                {renderContent()}
            </div>
        </div>
    );
};

export default ClientPaymentModal;
