/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect } from 'react';
// FIX: Corrected import path for types.
import { Payout, PayoutMethod } from '../types';
import { XIcon, LockClosedIcon, PayPalIcon, CashAppIcon, VenmoIcon, BankIcon, CheckCircleIcon } from './icons/index';
import Spinner from './Spinner';

type ModalStep = 'selection' | 'processing' | 'success';

interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableBalance: number;
  onConfirmWithdrawal: (payout: Omit<Payout, 'id' | 'timestamp' | 'status'>) => void;
}

const PaymentButton: React.FC<{
    Icon: React.FC<{className?: string}>;
    label: string;
    onClick: () => void;
    isSelected: boolean;
}> = ({ Icon, label, onClick, isSelected }) => (
    <button
        type="button"
        onClick={onClick}
        className={`w-full flex items-center gap-4 p-4 rounded-lg transition-colors text-left border-2 ${
            isSelected 
            ? 'bg-amber-500/10 border-amber-500'
            : 'bg-gray-800 border-gray-700 hover:bg-gray-700/80'
        }`}
    >
        <Icon className="w-8 h-8 flex-shrink-0" />
        <span className="font-semibold text-gray-200 text-lg flex-1">{label}</span>
         {isSelected && <CheckCircleIcon className="w-6 h-6 text-amber-500" />}
    </button>
);

const WithdrawalModal: React.FC<WithdrawalModalProps> = ({ isOpen, onClose, availableBalance, onConfirmWithdrawal }) => {
  const [step, setStep] = useState<ModalStep>('selection');
  const [selectedMethod, setSelectedMethod] = useState<PayoutMethod>('paypal');
  const [amount, setAmount] = useState(availableBalance);
  const [destination, setDestination] = useState('');
  const [error, setError] = useState('');

  // Reset state when modal is opened or balance changes
  useEffect(() => {
    if (isOpen) {
      setStep('selection');
      setAmount(availableBalance);
      setDestination('');
      setError('');
    }
  }, [isOpen, availableBalance]);
  
  if (!isOpen) return null;
  
  const handleWithdrawalSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (amount <= 0 || amount > availableBalance) {
        setError(`Amount must be between $0.01 and $${availableBalance.toFixed(2)}.`);
        return;
    }
    if (!destination.trim()) {
        setError('Please enter a destination.');
        return;
    }
    setError('');
    setStep('processing');
    
    // Simulate API call
    setTimeout(() => {
      onConfirmWithdrawal({ amount, method: selectedMethod, destination });
      setStep('success');
    }, 2500); 
  };
  
  const getDestinationInfo = () => {
      switch (selectedMethod) {
          case 'paypal': return { label: 'PayPal Email', placeholder: 'your-email@example.com' };
          case 'venmo': return { label: 'Venmo Username', placeholder: '@username' };
          case 'cashapp': return { label: 'Cash App $Cashtag', placeholder: '$cashtag' };
          case 'bank': return { label: 'Account & Routing Number', placeholder: 'Acct: 123... Rtg: 012...' };
      }
  };
  const { label: destinationLabel, placeholder: destinationPlaceholder } = getDestinationInfo();

  const renderContent = () => {
    switch (step) {
      case 'selection':
        return (
            <form onSubmit={handleWithdrawalSubmit} className="p-6 space-y-4">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">1. Select Payout Method</h3>
                <div className="space-y-2">
                    <PaymentButton Icon={PayPalIcon} label="PayPal" onClick={() => setSelectedMethod('paypal')} isSelected={selectedMethod === 'paypal'} />
                    <PaymentButton Icon={VenmoIcon} label="Venmo" onClick={() => setSelectedMethod('venmo')} isSelected={selectedMethod === 'venmo'}/>
                    <PaymentButton Icon={CashAppIcon} label="Cash App" onClick={() => setSelectedMethod('cashapp')} isSelected={selectedMethod === 'cashapp'}/>
                    <PaymentButton Icon={BankIcon} label="Direct Bank Transfer" onClick={() => setSelectedMethod('bank')} isSelected={selectedMethod === 'bank'}/>
                </div>
                
                <div className="pt-2">
                    <label htmlFor="amount" className="block text-sm font-medium text-gray-300 mb-1">2. Enter Amount</label>
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                           <span className="text-gray-400">$</span>
                        </div>
                        <input 
                            type="number" 
                            id="amount" 
                            value={amount}
                            onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                            max={availableBalance}
                            step="0.01"
                            className="w-full bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 pl-7 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
                        />
                        <button type="button" onClick={() => setAmount(availableBalance)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs font-semibold text-amber-400 hover:text-amber-300">
                           MAX
                        </button>
                    </div>
                </div>

                <div>
                    <label htmlFor="destination" className="block text-sm font-medium text-gray-300 mb-1">3. {destinationLabel}</label>
                    <input 
                        type="text" 
                        id="destination" 
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder={destinationPlaceholder}
                        className="w-full bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
                        required
                    />
                </div>
                
                {error && <p className="text-red-400 text-sm">{error}</p>}
                
                <button
                    type="submit"
                    className="w-full mt-2 bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-4 px-6 rounded-lg transition-all duration-300 ease-in-out shadow-lg shadow-amber-500/20 hover:shadow-xl hover:shadow-amber-500/40 hover:-translate-y-px active:scale-95 active:shadow-inner text-lg flex items-center justify-center gap-3"
                >
                    <LockClosedIcon className="w-5 h-5"/>
                    Withdraw ${amount.toFixed(2)}
                </button>
            </form>
        );
      case 'processing':
         return (
             <div className="p-10 flex flex-col items-center justify-center text-center space-y-4 min-h-[300px]">
                <Spinner />
                <p className="text-lg text-gray-300">Processing Secure Withdrawal...</p>
            </div>
        );
      case 'success':
        return (
            <div className="p-10 flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                    <CheckCircleIcon className="w-10 h-10 text-green-400" />
                </div>
                <h3 className="text-2xl font-bold text-green-400">Withdrawal Initiated!</h3>
                <p className="text-gray-300 max-w-sm">${amount.toFixed(2)} is on its way to your account. It may take 1-3 business days to process.</p>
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
        aria-labelledby="withdrawal-title"
    >
      <div 
        className="bg-gray-900 border border-amber-500/20 rounded-xl shadow-2xl w-full max-w-md flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-700/50 flex justify-between items-start">
            <div>
                <h2 id="withdrawal-title" className="text-2xl font-bold text-amber-400">Withdraw Funds</h2>
                <p className="text-md text-gray-400">Available: <span className="font-bold">${availableBalance.toFixed(2)}</span></p>
            </div>
            <button onClick={onClose} className="p-2 -m-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Close modal">
                <XIcon className="w-6 h-6 text-gray-400" />
            </button>
        </div>
        {renderContent()}
      </div>
    </div>
  );
};

export default WithdrawalModal;