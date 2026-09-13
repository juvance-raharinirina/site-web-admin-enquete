import { Variants } from 'motion/react';

// Standardized easing matching modern SaaS design systems (natural spring/cubic)
export const standardEase = [0.25, 1, 0.5, 1] as const;
export const smoothSpring = { type: 'spring', damping: 30, stiffness: 350, mass: 0.8 } as const;

// Auth Screen & Login Card animation variants
export const authPageVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.35, ease: standardEase },
  },
  exit: {
    opacity: 0,
    scale: 0.985,
    transition: { duration: 0.25, ease: standardEase },
  },
};

export const loginCardVariants: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: standardEase,
      staggerChildren: 0.06,
      delayChildren: 0.08,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.98,
    transition: { duration: 0.22, ease: standardEase },
  },
};

export const loginItemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: standardEase },
  },
};

export const loginLogoVariants: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.35, ease: standardEase },
  },
};

// Page transitions for the main views in App.tsx
export const pageVariants = {
  // Enquêtes: fade-in + subtle slide-up
  enquetes: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: { duration: 0.22, ease: standardEase },
  },
  // Questionnaires: fade-in + subtle scale
  questionnaires: {
    initial: { opacity: 0, scale: 0.985 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.99 },
    transition: { duration: 0.2, ease: standardEase },
  },
  // Synchronisation: smooth slide transition
  synchronisation: {
    initial: { opacity: 0, x: -14 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 14 },
    transition: { duration: 0.22, ease: standardEase },
  },
  // Détection des doublons: fade-in + subtle scale
  doublons: {
    initial: { opacity: 0, scale: 0.985 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.99 },
    transition: { duration: 0.2, ease: standardEase },
  },
  // Utilisateurs: slide-up with subtle staggered rows
  utilisateurs: {
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: { duration: 0.22, ease: standardEase },
  },
  // Statistiques (Dashboard / Rapports): fade-in with chart entrance
  statistiques: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: { duration: 0.2, ease: standardEase },
  },
  // Profil & Paramètres: subtle fade + scale
  parametres: {
    initial: { opacity: 0, scale: 0.985 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.99 },
    transition: { duration: 0.2, ease: standardEase },
  },
};

// Container variants with subtle staggered children for lists & tables
export const staggeredContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.035,
      delayChildren: 0.02,
    },
  },
};

export const staggeredRowItem: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: standardEase },
  },
};

export const staggeredCardItem: Variants = {
  hidden: { opacity: 0, scale: 0.97, y: 6 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.2, ease: standardEase },
  },
};

// Questions: smooth slide-from-right
export const questionSlideItem: Variants = {
  hidden: { opacity: 0, x: 18 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.22, ease: standardEase },
  },
};

// Options: fade-in with a small stagger effect
export const optionsContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

export const optionItem: Variants = {
  hidden: { opacity: 0, x: -6 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.16, ease: standardEase },
  },
};

// Modal & Dialog animation variants
export const modalOverlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.18, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: 'easeIn' } },
};

export const modalDialogVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 8 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.22, ease: standardEase },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 6,
    transition: { duration: 0.16, ease: 'easeIn' },
  },
};

// Right-side Drawer animation variants
export const drawerVariants: Variants = {
  hidden: { x: '100%', opacity: 0.95 },
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      damping: 32,
      stiffness: 340,
      mass: 0.85,
    },
  },
  exit: {
    x: '100%',
    opacity: 0.9,
    transition: { duration: 0.2, ease: standardEase },
  },
};
