'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { ReactNode, useState } from 'react';

// Fades the new route in after client-side navigation. No exit animation: the
// App Router swaps children immediately, so an exit would fade out the *new*
// page and then fade it back in (visible double flash).
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  // Skip the fade on the first loaded page so hard loads render instantly.
  const [initialPathname] = useState(pathname);
  const animate = !reducedMotion && pathname !== initialPathname;

  return (
    <motion.div
      key={pathname}
      initial={animate ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
