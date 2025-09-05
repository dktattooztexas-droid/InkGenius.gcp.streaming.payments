/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { XIcon, CurrencyDollarIcon, CheckCircleIcon } from './icons/index';
import Spinner from './Spinner';

interface TipModalProps {
    isOpen: boolean;
    onClose: () => void;
    artistName: string;
    onConfirmTip: (amount: number) => void;
}

const TipModal: React.FC<TipModalProps> = ({ isOpen, onClose, artistName, onConfirmTip }) => {
    const [amount, setAmount] = useState(20);
    const [customAmount, setCustomAmount] = useState('');
    const [step, setStep] = useState<'selection' | 'processing' | 'success'>('selection');

    if (!isOpen) return null;
    
    const finalAmount = customAmount ? parseFloat(customAmount) : amount;

    const handleTip = () => {
        if (!finalAmount || finalAmount <= 0) return;

        setStep('processing');
        setTimeout(() => {
            onConfirmTip(finalAmount);
            setStep('success');
        }, 2000);
    };

    const handleClose = () => {
        setStep('selection');
        setCustomAmount('');
        setAmount(20);
        onClose();
    };
    
    const renderContent = () => {
        switch(step) {
            case 'selection':
                return (
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-3 gap-3">
                            {[10, 20, 50].map(val => (
                                <button key={val} onClick={() => { setAmount(val); setCustomAmount(''); }} className={`p-4 rounded-lg font-bold text-xl border-2 transition-colors ${amount === val && !customAmount ? 'bg-amber-500/10 border-amber-500 text-amber-400' : 'bg-gray-800 border-gray-700 hover:border-gray-500'}`}>
                                    ${val}
                                </button>
                            ))}
                        </div>
                        <div>
                            <label htmlFor="customAmount" className="text-sm font-medium text-gray-400">Or enter a custom amount:</label>
                            <div className="relative mt-1">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <span className="text-gray-400">$</span>
                                </div>
                                <input
                                    type="number"
                                    id="customAmount"
                                    value={customAmount}
                                    onChange={(e) => { setCustomAmount(e.target.value); if(e.target.value) setAmount(0); }}
                                    placeholder="25"
                                    className="w-full bg-gray-800 border border-gray-600 rounded-lg p-3 pl-7 text-base"
                                />
                            </div>
                        </div>
                        <button
                            onClick={handleTip}
                            disabled={!finalAmount || finalAmount <= 0}
                            className="w-full mt-2 bg-gradient-to-br from-green-500 to-teal-500 text-white font-bold py-4 px-6 rounded-lg transition-all disabled:opacity-50"
                        >
                            Tip ${finalAmount.toFixed(2)}
                        </button>
                    </div>
                );
            case 'processing':
                return (
                    <div className="p-10 flex flex-col items-center justify-center text-center space-y-4 min-h-[250px]">
                        <Spinner />
                        <p className="text-lg text-gray-300">Processing Secure Tip...</p>
                    </div>
                );
            case 'success':
                 return (
                    <div className="p-10 flex flex-col items-center justify-center text-center space-y-4">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                            <CheckCircleIcon className="w-10 h-10 text-green-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-green-400">Thank You!</h3>
                        <p className="text-gray-300 max-w-sm">Your tip has been sent to {artistName}. Your support is greatly appreciated!</p>
                        <button onClick={handleClose} className="w-full mt-4 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-5 rounded-lg">
                            Done
                        </button>
                    </div>
                );
        }
    };
    
    return (
        <div 
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm"
            onClick={handleClose}
        >
            <div 
                className="bg-gray-900 border border-amber-500/20 rounded-xl shadow-2xl w-full max-w-sm flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-4 border-b border-gray-700/50 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-amber-400 flex items-center gap-2">
                        <CurrencyDollarIcon className="w-6 h-6"/>
                        Leave a Tip for {artistName}
                    </h2>
                    <button onClick={handleClose} className="p-2 -m-2 rounded-full hover:bg-white/10" aria-label="Close modal">
                        <XIcon className="w-6 h-6 text-gray-400" />
                    </button>
                </div>
                {renderContent()}
            </div>
        </div>
    );
};

export default TipModal;