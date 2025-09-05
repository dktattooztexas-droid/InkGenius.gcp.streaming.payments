/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

type IconProps = { className?: string; };

export const PayPalIcon: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className={className}>
    <path d="M10.42 15.21c-.13.63-.73 1.05-1.4 1.05H6.6c-.6 0-1.07-.33-1.21-.92L4.1 7.21C4 6.66 4.39 6.2 4.93 6.2h2.95c.66 0 1.21.46 1.34 1.18l.38 2.3h.02c.2-.66.8-1.09 1.47-1.09h1.6c1.33 0 2.33.91 2.14 2.43-.16 1.28-.9 1.99-2.04 1.99h-.93c-.63 0-1.15-.36-1.31-1.02l-.26-1.3c-.09-.43-.45-.73-.89-.73h-.79c-.53 0-.96.42-1.01.95l-.46 2.29Z" />
    <path d="M14.61 15.3c-.11.53-.55.88-1.09.88h-1.25c-.53 0-.96-.42-1.01-.95L10.8 12.9c-.1-.5.3-1 .82-1h.9c.56 0 1.03.38 1.16.99l.83 4.31Z" />
  </svg>
);
