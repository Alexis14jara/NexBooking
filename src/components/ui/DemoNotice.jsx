import React from 'react';
import { Info } from 'lucide-react';

export function DemoNotice({ children }) {
  return (
    <div className="demo-notice" role="note">
      <Info size={16} className="demo-notice-icon" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
