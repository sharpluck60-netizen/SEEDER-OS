import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 3500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const text = "NO";

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.2, filter: 'blur(20px)' }}
      transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="absolute inset-0 z-0">
        {/* Dust Particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-[#F0C040] mix-blend-screen blur-[2px]"
            initial={{ 
              x: '50vw', y: '50vh', opacity: 0 
            }}
            animate={phase >= 1 ? {
              x: `${10 + Math.random() * 80}vw`,
              y: `${10 + Math.random() * 80}vh`,
              opacity: [0, 0.8, 0],
              scale: [0, 1.5, 0]
            } : {}}
            transition={{ duration: 2 + Math.random() * 2, ease: "easeOut" }}
          />
        ))}
      </div>

      <motion.h1 
        className="text-[35vw] font-black italic leading-none tracking-tighter text-transparent bg-clip-text relative z-10"
        style={{ 
          fontFamily: 'var(--font-display)',
          backgroundImage: 'linear-gradient(to bottom, #F0C040, #D4800A)',
          WebkitTextStroke: '2px rgba(255,255,255,0.2)'
        }}
      >
        {text.split('').map((char, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ opacity: 0, y: 100, filter: 'blur(10px)' }}
            animate={phase >= 1 ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
            transition={{ duration: 1, delay: i * 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {char}
          </motion.span>
        ))}
      </motion.h1>
    </motion.div>
  );
}