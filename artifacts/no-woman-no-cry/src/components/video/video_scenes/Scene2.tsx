import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LionOfJudah } from './LionOfJudah';

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 1000),
      setTimeout(() => setPhase(3), 4000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const text = "WOMAN";

  return (
    <motion.div 
      className="absolute inset-0 overflow-hidden flex"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(15px)' }}
      transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
    >
      <div className="w-1/3 h-full relative flex items-center justify-center border-r border-white/10" style={{ backgroundColor: 'rgba(27,77,46,0.5)' }}>
        <LionOfJudah phase={phase} />
      </div>
      <div className="w-2/3 h-full relative flex items-center justify-start pl-10">
        <motion.h1 
          className="text-[25vw] font-black italic leading-none tracking-tight text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {text.split('').map((char, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={{ opacity: 0, x: -100, rotateY: 90 }}
              animate={phase >= 2 ? { opacity: 1, x: 0, rotateY: 0 } : {}}
              transition={{ duration: 0.8, delay: i * 0.1, type: "spring", stiffness: 100 }}
              style={{ transformPerspective: 1000 }}
            >
              {char}
            </motion.span>
          ))}
        </motion.h1>
      </div>
    </motion.div>
  );
}