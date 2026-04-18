import { motion } from 'framer-motion';

export function LionOfJudah({ phase }: { phase: number }) {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full p-8" fill="none" stroke="var(--color-primary)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      <motion.path 
        d="M50 10 C30 10 10 30 10 50 C10 70 30 90 50 90 C70 90 90 70 90 50 C90 30 70 10 50 10 Z" 
        initial={{ pathLength: 0, opacity: 0 }}
        animate={phase >= 1 ? { pathLength: 1, opacity: 1 } : {}}
        transition={{ duration: 2, ease: "easeInOut" }}
      />
      <motion.path 
        d="M30 40 L40 30 L60 30 L70 40 L65 60 L50 70 L35 60 Z" 
        initial={{ pathLength: 0, opacity: 0 }}
        animate={phase >= 1 ? { pathLength: 1, opacity: 1 } : {}}
        transition={{ duration: 2, delay: 0.5, ease: "easeInOut" }}
      />
      <motion.circle 
        cx="40" cy="45" r="3" 
        initial={{ scale: 0, opacity: 0 }}
        animate={phase >= 1 ? { scale: 1, opacity: 1 } : {}}
        transition={{ duration: 0.5, delay: 1.5 }}
      />
      <motion.circle 
        cx="60" cy="45" r="3" 
        initial={{ scale: 0, opacity: 0 }}
        animate={phase >= 1 ? { scale: 1, opacity: 1 } : {}}
        transition={{ duration: 0.5, delay: 1.6 }}
      />
      <motion.path 
        d="M45 55 Q50 60 55 55" 
        initial={{ pathLength: 0, opacity: 0 }}
        animate={phase >= 1 ? { pathLength: 1, opacity: 1 } : {}}
        transition={{ duration: 1, delay: 1.8 }}
      />
    </svg>
  );
}