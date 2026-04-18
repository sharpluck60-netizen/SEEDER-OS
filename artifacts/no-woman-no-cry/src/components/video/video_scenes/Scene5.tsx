import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LionOfJudah } from './LionOfJudah';

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 2500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center flex-col overflow-hidden"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, filter: 'blur(20px)', transition: { duration: 1 } }}
      transition={{ duration: 1.5, ease: "easeOut" }}
    >
      <motion.div 
        className="w-64 h-64 opacity-50"
        initial={{ opacity: 0, filter: 'blur(20px)' }}
        animate={phase >= 1 ? { opacity: 0.5, filter: 'blur(0px)' } : {}}
        transition={{ duration: 2 }}
      >
        <LionOfJudah phase={2} />
      </motion.div>
      
      <motion.p
        className="mt-12 text-[2vw] tracking-[0.5em] text-white/50"
        style={{ fontFamily: 'var(--font-body)' }}
        initial={{ opacity: 0, y: 20 }}
        animate={phase >= 1 ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 1, delay: 1 }}
      >
        ETERNAL RETURN
      </motion.p>
    </motion.div>
  );
}