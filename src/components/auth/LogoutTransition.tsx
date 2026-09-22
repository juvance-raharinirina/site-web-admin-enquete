import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { ElectricPlugAnimation } from './ElectricPlugAnimation';

export const LogoutTransition: React.FC = () => {
  const { isLoggingOut, setIsLoggingOut, setIsAuthenticated, showToast } = useApp();

  return (
    <AnimatePresence>
      {isLoggingOut && (
        <motion.div
          key="logout-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8 overflow-hidden select-none bg-white"
        >
          <ElectricPlugAnimation
            mode="disconnect"
            onComplete={() => {
              setIsAuthenticated(false);
              setIsLoggingOut(false);
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
