/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

type IconProps = { className?: string; };

export const GooglePayIcon: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className={className}>
    <path d="M20.62 9.38h-3.44V6.75h-2.12v2.63H9V5.62c0-1 .82-1.82 1.82-1.82h5.04c1 0 1.82.82 1.82 1.82v3.76ZM11.1 18.23c-1 0-1.82-.82-1.82-1.82V10.5h9.34v5.91c0 1-.82 1.82-1.82 1.82H11.1Zm-2.73-9.56V12h-3.5c-1 0-1.82-.82-1.82-1.82v-1.3c0-1 .82-1.82 1.82-1.82h3.5Z" />
    <path d="M4.85 13.78h3.53v3.64c0 1 .82 1.82 1.82 1.82h.02c-1.12 1.2-2.8 1.94-4.63 1.94-2.88 0-5.22-2.34-5.22-5.22 0-2.45 1.7-4.52 4-5.08v3.64c0 .54.44.98.98.98Z" />
  </svg>
);