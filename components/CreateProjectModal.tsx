/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import { Artist, Inquiry, User } from '../types';
import { createProjectForClient } from '../services/geminiService';
import { XIcon, LinkIcon } from './icons/index';
import Spinner from './Spinner';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  artist: Artist;
  onProjectCreated: (newProject: Inquiry) => void;
  user: User;
}

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({ isOpen, onClose, artist, onProjectCreated, user }) => {
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [initialMessage, setInitialMessage] = useState('');
  const [error, setError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createdProject, setCreatedProject] = useState<Inquiry | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientPhone.trim() && !clientEmail.trim()) {
      setError('Please provide either a client phone number or an email.');
      return;
    }
    setError('');
    setIsCreating(true);
    try {
// FIX: Corrected arguments for createProjectForClient, passing the user object as the second argument.
      const newProject = await createProjectForClient({
        artist,
        clientName,
        clientEmail,
        clientPhone,
        initialMessage,
      }, user);
      setCreatedProject(newProject);
      onProjectCreated(newProject);
    } catch (err) {
      setError('Failed to create project. Please try again.');
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleClose = () => {
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setInitialMessage('');
    setError('');
    setIsCreating(false);
    setCreatedProject(null);
    onClose();
  };
  
  const getInvitationLink = () => {
      if (!createdProject) return '';
      return `${window.location.origin}${window.location.pathname}?portal_id=${createdProject.id}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm" onClick={handleClose}>
      <div className="bg-gray-900 border border-amber-500/20 rounded-xl shadow-2xl w-full max-w-md flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b border-gray-700/50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-amber-400">Create New Client Project</h2>
          <button onClick={handleClose} className="p-2 -m-2 rounded-full hover:bg-white/10" aria-label="Close modal">
            <XIcon className="w-6 h-6 text-gray-400" />
          </button>
        </div>
        
        {createdProject ? (
            <div className="p-6 text-center space-y-4">
                <h3 className="text-lg font-semibold text-green-400">Project Created & Invitation Sent via SMS!</h3>
                <p className="text-sm text-gray-400">You can also share this private studio link directly with your client:</p>
                <div className="p-3 bg-gray-800 rounded-lg flex items-center gap-2">
                    <LinkIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <input type="text" readOnly value={getInvitationLink()} className="bg-transparent text-gray-300 w-full text-sm outline-none" />
                </div>
                <button onClick={() => { navigator.clipboard.writeText(getInvitationLink()); alert('Link copied!'); }} className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg">
                    Copy Link
                </button>
                <button onClick={handleClose} className="w-full mt-2 bg-amber-600 hover:bg-amber-500 text-white font-bold py-2 px-4 rounded-lg">
                    Done
                </button>
            </div>
        ) : (
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <input type="text" value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Client's Full Name" required className="w-full bg-gray-800 border border-gray-600 rounded p-3" />
                <div>
                    <input type="tel" value={clientPhone} onChange={e => setClientPhone(e.target.value)} placeholder="Client's Phone Number (for SMS)" className="w-full bg-gray-800 border border-gray-600 rounded p-3" />
                     <p className="text-xs text-center text-gray-500 py-2">OR</p>
                    <input type="email" value={clientEmail} onChange={e => setClientEmail(e.target.value)} placeholder="Client's Email" className="w-full bg-gray-800 border border-gray-600 rounded p-3" />
                </div>
                <textarea value={initialMessage} onChange={e => setInitialMessage(e.target.value)} rows={3} placeholder="Initial welcome message (optional)..." className="w-full bg-gray-800 border border-gray-600 rounded p-3" />
                
                {error && <p className="text-red-400 text-sm">{error}</p>}
                
                <button type="submit" disabled={isCreating} className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 px-4 rounded-lg disabled:opacity-50">
                    {isCreating ? <Spinner /> : 'Create Project & Send Invite'}
                </button>
            </form>
        )}

      </div>
    </div>
  );
};

export default CreateProjectModal;