import type { Transition } from 'framer-motion';

export const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SECTION_VIEWPORT = {
  once: true,
  amount: 0.14 as const,
};

export const REVEAL_TRANSITION: Transition = {
  duration: 0.65,
  ease: EASE_EDITORIAL,
};

export const STAGGER_CONTAINER = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};

export const STAGGER_ITEM = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: EASE_EDITORIAL,
    },
  },
};
