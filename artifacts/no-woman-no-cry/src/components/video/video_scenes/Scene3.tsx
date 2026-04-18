import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 100),
      setTimeout(() => setPhase(2), 3000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      initial={{ clipPath: 'circle(0% at 50% 50%)' }}
      animate={{ clipPath: 'circle(150% at 50% 50%)' }}
      exit={{ opacity: 0, scale: 1.2, filter: 'blur(20px)' }}
      transition={{ duration: 1.5, ease: [0.25, 1, 0.5, 1] }}
    >
      <div className="absolute inset-0">
        {/* Smoke Wisps */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full blur-[30px] opacity-40 mix-blend-screen"
            style={{ 
              backgroundColor: i % 2 === 0 ? 'var(--color-primary)' : 'var(--color-accent)',
              width: '40vw', height: '40vh' 
            }}
            initial={{ x: `${i * 20}vw`, y: '100vh' }}
            animate={phase >= 1 ? { y: '-50vh', x: `${i * 20 + (Math.random() * 20 - 10)}vw` } : {}}
            transition={{ duration: 4 + Math.random() * 2, ease: "linear" }}
          />
        ))}
      </div>

      <motion.h1 
        className="text-[20vw] font-black italic tracking-tighter absolute left-10 text-white"
        style={{ fontFamily: 'var(--font-display)' }}
        initial={{ opacity: 0, x: 100 }}
        animate={phase >= 1 ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 1, type: "spring", bounce: 0.4 }}
      >
        NO
      </motion.h1>

      <motion.h1 
        className="text-[20vw] font-black italic tracking-tighter absolute right-10"
        style={{ fontFamily: 'var(--font-display)', color: 'var(--color-primary)' }}
        initial={{ opacity: 0, x: -100 }}
        animate={phase >= 1 ? { opacity: 1, x: 0 } : {}}
        transition={{ duration: 1, type: "spring", bounce: 0.4, delay: 0.2 }}
      >
        CRY
      </motion.h1>
    </motion.div>
  );
}