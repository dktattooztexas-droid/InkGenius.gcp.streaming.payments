/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
// FIX: Corrected import path for types.
import { User, View } from '../types';

interface HeaderProps {
  currentView: View;
  onNavigate: (view: View) => void;
  user: User | null; 
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, onNavigate, user, onLogout }) => {
  return (
    <header className="w-full flex-shrink-0 p-4 flex justify-between items-center z-20">
      <div 
        className="flex items-center gap-3 cursor-pointer" 
        onClick={() => onNavigate('start')}
        title="Go to Home"
      >
        <span 
          className="text-2xl font-bold tracking-wider text-gray-100"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          AI TATTOO STUDIO
        </span>
      </div>

      <nav className="flex items-center gap-2 sm:gap-4">
        {currentView !== 'start' && user && (
          <>
            <button
                onClick={() => onNavigate('designer')}
                className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors ${currentView === 'designer' ? 'text-amber-400' : 'text-gray-300 hover:bg-white/10'}`}
            >
                Designer
            </button>
            <button
                onClick={() => onNavigate('gallery')}
                className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors ${currentView === 'gallery' ? 'text-amber-400' : 'text-gray-300 hover:bg-white/10'}`}
            >
                Client Portal
            </button>
            <button
                onClick={() => onNavigate('finder')}
                className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors ${currentView === 'finder' ? 'text-amber-400' : 'text-gray-300 hover:bg-white/10'}`}
            >
                Artist Scout
            </button>
          </>
        )}
        
        {user && (
            <div className="group relative">
                <button className="flex items-center gap-2">
                    <img src={user.picture} alt="User profile" className="w-8 h-8 rounded-full border-2 border-amber-500/50" />
                </button>
                <div className="absolute top-full right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-md shadow-lg z-20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
                    <div className="p-2 text-sm text-gray-300 border-b border-gray-700">{user.name}</div>
                    {user.permissions.canAccessArtistDashboard && <button onClick={() => onNavigate('dashboard')} className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-amber-600/50">Artist Dashboard</button>}
                    {user.permissions.canViewAnalytics && <button onClick={() => onNavigate('admin')} className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-amber-600/50">Admin Panel</button>}
                    <button onClick={onLogout} className="w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-amber-600/50">Logout</button>
                </div>
            </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
