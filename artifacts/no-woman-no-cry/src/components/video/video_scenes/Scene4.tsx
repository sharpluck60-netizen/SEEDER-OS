import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export function Scene4() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 600),
      setTimeout(() => setPhase(3), 1000),
      setTimeout(() => setPhase(4), 1400),
      setTimeout(() => setPhase(5), 3500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(30px)', scale: 1.2 }}
      transition={{ duration: 1 }}
    >
      <motion.h1 
        className="absolute top-[10vh] left-[5vw] text-[15vw] font-black italic tracking-tight text-white/90"
        style={{ fontFamily: 'var(--font-display)' }}
        initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
        animate={phase >= 1 ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        NO
      </motion.h1>
      
      <motion.h1 
        className="absolute top-[30vh] right-[5vw] text-[22vw] font-black italic tracking-tighter text-transparent bg-clip-text"
        style={{ 
          fontFamily: 'var(--font-display)',
          backgroundImage: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))'
        }}
        initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
        animate={phase >= 2 ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        WOMAN
      </motion.h1>
      
      <motion.h1 
        className="absolute bottom-[25vh] left-[15vw] text-[18vw] font-black italic tracking-tight text-white/80"
        style={{ fontFamily: 'var(--font-display)' }}
        initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
        animate={phase >= 3 ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        NO
      </motion.h1>

      <motion.h1 
        className="absolute bottom-[5vh] right-[10vw] text-[25vw] font-black italic tracking-tighter"
        style={{ fontFamily: 'var(--font-display)', color: 'var(--color-primary)' }}
        initial={{ opacity: 0, y: 50, filter: 'blur(10px)' }}
        animate={phase >= 4 ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        CRY
      </motion.h1>
    </motion.div>
  );
}