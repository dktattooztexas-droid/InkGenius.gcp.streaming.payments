/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
// FIX: Corrected import path for types.
import { Inspiration } from '../types';
import { TrashIcon, InkBulbIcon } from './icons/index';
import ProgressiveImage from './ProgressiveImage';

interface InspirationCardProps {
  inspiration: Inspiration;
  onLoad: (inspiration: Inspiration) => void;
  onDelete: (id: number) => void;
}

const InspirationCard: React.FC<InspirationCardProps> = ({ inspiration, onLoad, onDelete }) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation(); // prevent triggering the onLoad for the whole card
    if (window.confirm('Are you sure you want to remove this inspiration?')) {
      onDelete(inspiration.id);
    }
  };

  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg flex flex-col h-full animate-fade-in group cursor-pointer" onClick={() => onLoad(inspiration)}>
      <div className="relative w-full rounded-t-lg overflow-hidden">
        <ProgressiveImage
          src={inspiration.imageDataUrl}
          alt="Saved inspiration"
          className="aspect-square transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
        <p className="absolute bottom-0 left-0 p-3 text-sm text-gray-200 line-clamp-2">{inspiration.prompt}</p>
        <button
          onClick={handleDelete}
          className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-gray-300 hover:bg-red-500/80 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
          aria-label="Delete inspiration"
        >
          <TrashIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="p-4 bg-gray-800 rounded-b-lg">
        <button
          onClick={() => onLoad(inspiration)}
          className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-gray-900 font-bold py-3 px-5 rounded-lg transition-colors text-center"
        >
            <InkBulbIcon className="w-5 h-5"/>
            Load Inspiration
        </button>
      </div>
    </div>
  );
};

export default InspirationCard;
