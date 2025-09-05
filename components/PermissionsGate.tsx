/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { VideoCameraIcon, BellIcon } from './icons/index';

interface PermissionsGateProps {
  onComplete: () => void;
}

const PermissionsGate: React.FC<PermissionsGateProps> = ({ onComplete }) => {
  const handleAllow = async () => {
    // Request Camera & Mic
    try {
      // Check for mediaDevices support
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      } else {
        console.warn("getUserMedia is not supported by this browser.");
      }
    } catch (err) {
      console.warn("Camera/Mic permission denied or unavailable:", err);
    }

    // Request Notifications
    try {
      if ('Notification' in window && Notification.permission !== 'granted') {
        await Notification.requestPermission();
      }
    } catch (err) {
      console.warn("Notification permission denied:", err);
    }
    
    // Proceed into the app regardless of permission status
    onComplete();
  };

  return (
    <div className="w-full flex-grow flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-lg mx-auto text-center bg-gray-800/50 border border-gray-700/50 rounded-lg p-8 animate-fade-in backdrop-blur-sm">
        <h1 
          className="text-3xl font-bold text-gray-100 mb-2"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          Enhance Your Studio Experience
        </h1>
        <p className="text-gray-400 mb-8">
          To enable all interactive features, please allow the following permissions.
        </p>

        <div className="space-y-6 text-left mb-8">
          {/* Live Video Calls Section */}
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-500/10 rounded-full flex-shrink-0">
              <VideoCameraIcon className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-200">Live Video Calls</h2>
              <p className="text-sm text-gray-400">
                Enable your camera and microphone to have live, face-to-face design sessions with your artist directly in the private studio.
              </p>
            </div>
          </div>
          {/* Push Notifications Section */}
          <div className="flex items-start gap-4">
            <div className="p-3 bg-green-500/10 rounded-full flex-shrink-0">
              <BellIcon className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-200">Project Alerts</h2>
              <p className="text-sm text-gray-400">
                Receive instant push notifications for new messages and important project updates from your artist.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleAllow}
          className="w-full bg-gradient-to-br from-amber-500 to-yellow-500 text-gray-900 font-bold py-3 px-10 text-lg rounded-lg transition-all duration-300 ease-in-out shadow-lg shadow-amber-500/20 hover:shadow-2xl hover:shadow-amber-500/40 hover:-translate-y-1 active:scale-95"
        >
          Allow Access & Continue
        </button>
         <p className="text-xs text-gray-500 mt-4">
          We respect your privacy. You can manage these permissions in your browser settings at any time.
        </p>
      </div>
    </div>
  );
};

export default PermissionsGate;