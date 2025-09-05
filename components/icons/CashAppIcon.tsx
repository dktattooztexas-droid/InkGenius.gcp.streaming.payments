/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';

type IconProps = { className?: string; };

export const CashAppIcon: React.FC<IconProps> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className={className}>
    <path d="M7.426 15.356v-2.012H2.983L2.97 5.093l17.91 3.555v2.858h-2.906v-1.87h-2.91v4.46h-2.062v-4.46H9.489v2.012H7.426ZM9.489 9.61h3.543V7.74H9.489v1.87Z" />
    <path d="M2.97 15.356h17.91v3.555L2.97 15.356Z"/>
  </svg>
);