/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

type IconProps = { className?: string; };

export const UsersIcon: React.FC<IconProps> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m-7.5-2.962c.57-1.036 1.396-1.928 2.38-2.625a10.862 10.862 0 0 1 6.862-2.264M12 12a5.25 5.25 0 1 1-10.5 0 5.25 5.25 0 0 1 10.5 0Zm-2.25 5.25a3.375 3.375 0 0 1-6.75 0 3.375 3.375 0 0 1 6.75 0Z" />
    </svg>
);
