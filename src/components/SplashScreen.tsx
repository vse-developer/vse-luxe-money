import {motion} from 'motion/react';
import React from 'react';

export const SplashScreen: React.FC<{onSkip: () => void}> = ({onSkip}) => {
  return (
    <motion.div
      initial={{opacity: 1}}
      exit={{opacity: 0}}
      transition={{duration: 0.35, ease: [0.16, 1, 0.3, 1]}}
      onClick={onSkip}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#09090C] text-[#F4F1EA] px-6 select-none cursor-pointer"
    >
      <div className="absolute w-72 h-72 rounded-full bg-[#D4AF37]/12 blur-3xl pointer-events-none" />

      <motion.div
        initial={{scale: 0.9, opacity: 0}}
        animate={{scale: 1, opacity: 1}}
        transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
        className="relative flex flex-col items-center text-center"
      >
        <div className="w-20 h-20 rounded-3xl p-0.5 bg-gradient-to-br from-[#F3D574]/70 via-[#D4AF37]/30 to-transparent shadow-2xl shadow-[#D4AF37]/20">
          <img
            src={`${import.meta.env.BASE_URL}icon.svg`}
            alt="VSE LUXE MONEY"
            className="w-full h-full rounded-[22px]"
          />
        </div>

        <h1 className="mt-6 font-display text-2xl sm:text-3xl font-semibold tracking-[0.06em] text-[#F7F4EC]">
          VSE LUXE MONEY
        </h1>
        <p className="mt-2 text-xs font-semibold tracking-[0.22em] text-[#D4AF37]">
          by VSE DEVELOPER
        </p>

        <div className="mt-8 w-36 h-0.5 rounded-full bg-white/[0.08] overflow-hidden">
          <motion.div
            initial={{x: '-100%'}}
            animate={{x: '100%'}}
            transition={{duration: 0.95, ease: 'easeInOut', repeat: Infinity}}
            className="w-20 h-full bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
          />
        </div>
      </motion.div>
    </motion.div>
  );
};
