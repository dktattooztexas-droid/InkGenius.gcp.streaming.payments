/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

type IconProps = { className?: string; };

export const PaletteIcon: React.FC<IconProps> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.82m5.84-2.56a12.025 12.025 0 0 1-8.62 8.62M12 12a6 6 0 0 1 6-6h4.5a2.25 2.25 0 0 1 2.25 2.25v4.5a6 6 0 0 1-6 6m-3-3a2.25 2.25 0 0 0 2.25-2.25V7.5A2.25 2.25 0 0 0 9 5.25v1.5a2.25 2.25 0 0 0-2.25 2.25v1.5a2.25 2.25 0 0 0 2.25 2.25Z" />
    </svg>
);
