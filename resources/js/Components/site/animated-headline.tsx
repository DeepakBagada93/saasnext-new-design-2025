
import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

type AnimatedHeadlineProps = {
  words: string[];
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  className?: string;
};

export function AnimatedHeadline({ words, prefix, suffix, className }: AnimatedHeadlineProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [words.length]);

  return (
    <h1 className={className}>
      {prefix && <span>{prefix}</span>}
      <span className="inline-flex overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em] mx-2">
        <AnimatePresence mode="wait">
          <motion.span
            key={words[index]}
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: '0%' }}
            exit={{ opacity: 0, y: '-100%' }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="inline-block text-accent will-change-transform"
          >
            {words[index]}
          </motion.span>
        </AnimatePresence>
      </span>
      {suffix && <span>{suffix}</span>}
    </h1>
  );
}
