import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { ElectricPlugAnimation } from './ElectricPlugAnimation';
import surveyCircuitBg from '../../assets/images/survey_circuit_bg_1790273705319.jpg';

export const LogoutTransition: React.FC = () => {
  const { isLoggingOut, setIsLoggingOut, setIsAuthenticated } = useApp();

  return (
    <AnimatePresence>
      {isLoggingOut && (
        <motion.div
          key="logout-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8 overflow-hidden select-none bg-slate-900"
        >
          {/* Background survey image matching user reference */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
            <img
              src={surveyCircuitBg}
              alt="Survey workplace session"
              className="w-full h-full object-cover filter contrast-[1.05] brightness-90"
            />
            {/* Soft semi-translucent backdrop gradient overlay for optimal cable contrast */}
            <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px]" />
          </div>

          <div className="relative z-10 w-full max-w-4xl">
            <ElectricPlugAnimation
              mode="disconnect"
              onComplete={() => {
                setIsAuthenticated(false);
                setIsLoggingOut(false);
              }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
