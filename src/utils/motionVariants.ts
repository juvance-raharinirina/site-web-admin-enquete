import { Variants } from 'motion/react';

// Standardized easing matching modern SaaS design systems (natural spring/cubic)
export const standardEase = [0.25, 1, 0.5, 1] as const;
export const smoothSpring = { type: 'spring', damping: 30, stiffness: 350, mass: 0.8 } as const;

// 🔘 Button Micro-Interactions: hover translateY(-1px) + tap scale(0.97) ~100ms
export const buttonMotion = {
  whileHover: { y: -1 },
  whileTap: { scale: 0.97 },
  transition: { duration: 0.1, ease: 'easeOut' },
};

// ➕ Add Button: scale(1.08) au hover, scale(0.95) au click
export const addButtonMotion = {
  whileHover: { scale: 1.08 },
  whileTap: { scale: 0.95 },
  transition: { duration: 0.12, ease: 'easeOut' },
};

// ✏️ Edit Button: scale(1.08) au hover
export const editButtonMotion = {
  whileHover: { scale: 1.08 },
  whileTap: { scale: 0.95 },
  transition: { duration: 0.12, ease: 'easeOut' },
};

// 🗑️ Delete Button: scale(1.08) au hover
export const deleteButtonMotion = {
  whileHover: { scale: 1.08 },
  whileTap: { scale: 0.95 },
  transition: { duration: 0.12, ease: 'easeOut' },
};

// ⋮ 3 points / actions: rotation légère ou scale(1.05) au hover
export const actionDotsMotion = {
  whileHover: { scale: 1.05, rotate: 6 },
  whileTap: { scale: 0.95 },
  transition: { duration: 0.12, ease: 'easeOut' },
};

// 🃏 Clickable Card: très léger translateY(-2px)
export const clickableCardMotion = {
  whileHover: { y: -2 },
  whileTap: { scale: 0.99 },
  transition: { duration: 0.15, ease: standardEase },
};

// 📂 Dropdown Menu: fade + translateY(-4px → 0)
export const dropdownMenuVariants: Variants = {
  hidden: { opacity: 0, y: -4, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.15, ease: standardEase },
  },
  exit: {
    opacity: 0,
    y: -4,
    scale: 0.98,
    transition: { duration: 0.12, ease: 'easeIn' },
  },
};

// 🔔 Notification Badge: scale + fade
export const badgeVariants: Variants = {
  hidden: { opacity: 0, scale: 0.65 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.18, type: 'spring', damping: 20, stiffness: 450 },
  },
  exit: { opacity: 0, scale: 0.65, transition: { duration: 0.12 } },
};

// 🪟 Modal: fade + scale(0.96 → 1)
export const modalOverlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.18, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: 'easeIn' } },
};

export const modalDialogVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 6 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.2, ease: standardEase },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 6,
    transition: { duration: 0.15, ease: 'easeIn' },
  },
};

// 📄 Drawer: slide depuis la droite/gauche
export const drawerVariants: Variants = {
  hidden: { x: '100%', opacity: 0.95 },
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      damping: 32,
      stiffness: 350,
      mass: 0.85,
    },
  },
  exit: {
    x: '100%',
    opacity: 0.9,
    transition: { duration: 0.2, ease: standardEase },
  },
};

export const drawerLeftVariants: Variants = {
  hidden: { x: '-100%', opacity: 0.95 },
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      damping: 32,
      stiffness: 350,
      mass: 0.85,
    },
  },
  exit: {
    x: '-100%',
    opacity: 0.9,
    transition: { duration: 0.2, ease: standardEase },
  },
};

// 📊 Chart/Card Statistiques: apparition fade + translateY(8px)
export const statCardEntranceVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: standardEase },
  },
};

// ✅ Success: fade + petite apparition de l'icône
export const successPopVariants: Variants = {
  hidden: { opacity: 0, scale: 0.7, y: 2 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', damping: 20, stiffness: 450 },
  },
  exit: { opacity: 0, scale: 0.8, transition: { duration: 0.12 } },
};

// ❌ Error: shake très léger, une seule fois
export const errorShakeVariants: Variants = {
  hidden: { opacity: 0, x: 0 },
  visible: {
    opacity: 1,
    x: [0, -4, 4, -3, 3, -1, 1, 0],
    transition: {
      x: { duration: 0.32, ease: 'easeInOut' },
      opacity: { duration: 0.15 },
    },
  },
};

// Auth Screen & Login Card animation variants
export const authPageVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.45, ease: standardEase },
  },
  exit: {
    opacity: 0,
    scale: 0.985,
    transition: { duration: 0.25, ease: standardEase },
  },
};

// 🌟 App Layout Entrance: progressive staggered reveal for Sidebar, Topbar, and Main view
export const appLayoutContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.25, ease: standardEase },
  },
};

export const layoutSidebarVariants: Variants = {
  hidden: { opacity: 0, x: -24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.04,
      delayChildren: 0.1,
    },
  },
};

export const layoutTopbarVariants: Variants = {
  hidden: { opacity: 0, y: -16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export const layoutMainVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.08,
      delayChildren: 0.15,
    },
  },
};

// 🌟 Progressive Staggered Dashboard Entrance
export const dashboardContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

export const progressiveSectionVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
    },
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
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const staggeredRowItem: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.18, ease: standardEase },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: standardEase },
  },
};

export const staggeredCardItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: standardEase },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: standardEase },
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
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.25, ease: standardEase },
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
  visible: {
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
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.2, ease: standardEase },
  },
};
