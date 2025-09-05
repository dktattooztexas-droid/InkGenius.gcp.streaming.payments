/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { ShieldCheckIcon, XIcon } from './icons/index';

interface SmsOptInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  artistName: string;
}

const SmsOptInModal: React.FC<SmsOptInModalProps> = ({ isOpen, onClose, onConfirm, artistName }) => {
  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true">
      <div className="bg-gray-900 border border-amber-500/20 rounded-xl shadow-2xl w-full max-w-md flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b border-gray-700/50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-amber-400">SMS Notifications</h2>
          <button onClick={onClose} className="p-2 -m-2 rounded-full hover:bg-white/10" aria-label="Close modal">
            <XIcon className="w-6 h-6 text-gray-400" />
          </button>
        </div>
        <div className="p-6 text-center space-y-4">
          <ShieldCheckIcon className="w-16 h-16 mx-auto text-blue-400" />
          <h3 className="text-lg font-semibold text-gray-200">Stay Updated on Your Project with {artistName}</h3>
          <p className="text-gray-400 text-sm">Would you like to receive SMS notifications for new messages and important project updates? Standard messaging rates may apply.</p>
          <div className="flex gap-4 pt-4">
            <button onClick={onClose} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-5 rounded-lg transition-colors">
              No, Thanks
            </button>
            <button onClick={handleConfirm} className="flex-1 bg-gradient-to-br from-blue-500 to-indigo-500 text-white font-bold py-3 px-5 rounded-lg transition-all shadow-lg">
              Yes, Notify Me
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmsOptInModal;
