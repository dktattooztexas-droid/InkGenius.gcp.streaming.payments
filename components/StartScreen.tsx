/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
// FIX: Updated icon import path to resolve module conflict.
import { InkBulbIcon, ImageIcon, PaletteIcon, MapPinIcon } from './icons/index';

interface StartScreenProps {
  onStart: () => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <div className="w-full flex-grow flex items-center justify-center p-4 sm:p-8 md:p-16">
      <div className="w-full max-w-3xl mx-auto text-center">
        <div className="flex flex-col items-center gap-6 animate-fade-in">
          <h1 
              className="text-4xl font-bold tracking-wider text-gray-100 sm:text-6xl md:text-7xl"
              style={{ fontFamily: "'Cinzel', serif", textShadow: '0 0 15px rgba(217, 119, 6, 0.5)' }}
            >
              The AI Tattoo <span className="animated-gradient-text">Studio</span>
          </h1>
          <p className="max-w-xl text-lg text-gray-400 sm:text-xl">
            From creative spark to final design. Generate unique concepts, try them on with your camera, and connect with the perfect artist to bring your vision to life.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-x-4 gap-y-2 my-4">
              <div className="flex items-center justify-center gap-2 text-gray-300">
                  <PaletteIcon className="w-5 h-5 text-amber-400" />
                  <span>AI Concept Generation</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-gray-300">
                  <ImageIcon className="w-5 h-5 text-amber-400" />
                  <span>Virtual Try-On</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-gray-300">
                  <MapPinIcon className="w-5 h-5 text-amber-400" />
                  <span>Artist Discovery</span>
              </div>
          </div>
          <button
              onClick={onStart}
              className="flex items-center justify-center gap-4 bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-4 px-10 text-xl rounded-lg transition-all duration-300 ease-in-out shadow-lg shadow-amber-500/20 hover:shadow-2xl hover:shadow-amber-500/40 hover:-translate-y-1 active:scale-95 active:shadow-inner animate-pulse-subtle"
            >
              <InkBulbIcon className="w-7 h-7" />
              Start Designing
          </button>
        </div>
      </div>
    </div>
  );
};

export default StartScreen;