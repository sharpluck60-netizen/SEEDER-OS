import { motion, AnimatePresence } from 'framer-motion';
import { useVideoPlayer } from '@/lib/video';
import { Scene1 } from './video_scenes/Scene1';
import { Scene2 } from './video_scenes/Scene2';
import { Scene3 } from './video_scenes/Scene3';
import { Scene4 } from './video_scenes/Scene4';
import { Scene5 } from './video_scenes/Scene5';

const SCENE_DURATIONS = {
  dawn: 4500,
  lyric: 5000,
  wave: 4000,
  warmth: 4500,
  outro: 4000
};

export default function VideoTemplate() {
  const { currentScene } = useVideoPlayer({ durations: SCENE_DURATIONS });

  return (
    <div className="w-full h-screen overflow-hidden relative" style={{ backgroundColor: 'var(--color-bg-dark)' }}>
      {/* Persistent Background: Ocean Gradient + Grain */}
      <div className="absolute inset-0 pointer-events-none mix-blend-screen opacity-10" 
           style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
           
      <motion.div 
        className="absolute inset-0"
        animate={{
          background: [
            'linear-gradient(to top, rgba(212,128,10,0.2) 0%, rgba(26,10,0,1) 50%)',
            'linear-gradient(to top, rgba(27,77,46,0.3) 0%, rgba(26,10,0,1) 60%)',
            'linear-gradient(to top, rgba(192,57,43,0.3) 0%, rgba(26,10,0,1) 70%)',
            'linear-gradient(to top, rgba(240,192,64,0.4) 0%, rgba(26,10,0,1) 80%)',
            'linear-gradient(to top, rgba(212,128,10,0.1) 0%, rgba(26,10,0,1) 100%)'
          ][currentScene]
        }}
        transition={{ duration: 2, ease: "easeInOut" }}
      />
      
      {/* Persistent Ocean Waves Motion */}
      <motion.div 
        className="absolute bottom-0 left-0 right-0 h-[40vh] opacity-30"
        style={{
          background: 'linear-gradient(to bottom, transparent, var(--color-secondary))',
          filter: 'blur(20px)'
        }}
        animate={{
          y: [20, -10, 20],
          scaleY: [1, 1.2, 1]
        }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Sun/Orb Element */}
      <motion.div
        className="absolute rounded-full blur-[40px] mix-blend-screen"
        style={{ backgroundColor: 'var(--color-primary)' }}
        animate={{
          width: ['60vw', '40vw', '100vw', '80vw', '20vw'][currentScene],
          height: ['60vw', '40vw', '100vw', '80vw', '20vw'][currentScene],
          left: ['20vw', '60vw', '-10vw', '10vw', '40vw'][currentScene],
          bottom: ['-20vh', '10vh', '-30vh', '-10vh', '40vh'][currentScene],
          opacity: [0.6, 0.4, 0.7, 0.8, 0.3][currentScene]
        }}
        transition={{ duration: 2, ease: [0.25, 1, 0.5, 1] }}
      />

      <AnimatePresence mode="popLayout">
        {currentScene === 0 && <Scene1 key="dawn" />}
        {currentScene === 1 && <Scene2 key="lyric" />}
        {currentScene === 2 && <Scene3 key="wave" />}
        {currentScene === 3 && <Scene4 key="warmth" />}
        {currentScene === 4 && <Scene5 key="outro" />}
      </AnimatePresence>
    </div>
  );
}