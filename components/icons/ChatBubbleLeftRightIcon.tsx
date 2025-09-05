/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

type IconProps = { className?: string; };

export const ChatBubbleLeftRightIcon: React.FC<IconProps> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193l-3.722.534a.75.75 0 0 1-.806-.748l.005-.86a.75.75 0 0 0-.748-.805l-.862.005a.75.75 0 0 1-.748-.806l.534-3.722c.09-.63.533-1.158 1.193-1.414l2.098-.824c.424-.168.84-.26 1.258-.26h.286c.418 0 .836.092 1.258.26l2.098.824Zm-11.432 4.518c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193l-3.722.534a.75.75 0 0 1-.806-.748l.005-.86a.75.75 0 0 0-.748-.805l-.862.005a.75.75 0 0 1-.748-.806l.534-3.722c.09-.63.533-1.158 1.193-1.414l2.098-.824c.424-.168.84-.26 1.258-.26h.286c.418 0 .836.092 1.258.26l2.098.824Z" />
    </svg>
);