/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

type IconProps = { className?: string; };

export const VideoCameraSlashIcon: React.FC<IconProps> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M12 18.75H4.5A2.25 2.25 0 0 1 2.25 16.5V7.5A2.25 2.25 0 0 1 4.5 5.25H9M12 18.75a2.25 2.25 0 0 0 2.25-2.25V13.5m-2.25 5.25v-5.25m0 0a2.25 2.25 0 0 1 2.25-2.25h1.5M12 13.5m-3 0h3m-3 0V7.5m3 6V7.5m0 0h-3m3 0a2.25 2.25 0 0 0-2.25-2.25H9m3 3.75 3.75-3.75m-3.75 0-3.75 3.75m3.75-3.75L9 7.5m3 3.75 3.75 3.75" />
    </svg>
);
