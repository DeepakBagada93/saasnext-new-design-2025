
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { cn } from '@/lib/utils';

interface CreativeSectionHeaderProps {
  title: string;
  subtitle: string;
  className?: string;
}

export function CreativeSectionHeader({ title, subtitle, className }: CreativeSectionHeaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.18, 0.85, 1], [0.25, 1, 1, 0.35]);
  const y = useTransform(scrollYProgress, [0, 0.25], [28, 0]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.3], [0, 0.15]);

  return (
    <div ref={containerRef} className={cn("relative py-20 overflow-hidden", className)}>
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <motion.div
          style={{ opacity: glowOpacity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,var(--primary)_0%,transparent_70%)] blur-[100px] transform-gpu"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>

      <motion.div
        style={{ opacity, y }}
        className="max-w-4xl mx-auto text-center px-4 will-change-transform"
      >
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block mb-4 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono uppercase tracking-widest"
        >
          The Next Generation
        </motion.div>

        <h2 className="font-headline text-5xl md:text-7xl font-extrabold tracking-tighter mb-8 leading-tight">
          {title.split(" ").map((word, i) => (
            <span
              key={`${word}-${i}`}
              className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em] mr-3 last:mr-0"
            >
              <motion.span
                initial={{ opacity: 0, y: '105%' }}
                whileInView={{ opacity: 1, y: '0%' }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.58,
                  delay: i * 0.055,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="inline-block bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40 will-change-transform"
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h2>

        <div className="relative">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute -top-4 left-1/2 -translate-x-1/2 w-24 h-px bg-gradient-to-r from-transparent via-primary to-transparent origin-center"
          />
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto leading-relaxed will-change-transform"
          >
            {subtitle}
          </motion.p>
        </div>
      </motion.div>

      {/* Floating particles or decorative shapes */}
      <motion.div
        animate={{
          y: [0, -18, 0],
          opacity: [0.2, 0.45, 0.2],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 right-[10%] w-24 h-24 rounded-full bg-primary/20 blur-2xl -z-10 transform-gpu"
      />
      <motion.div
        animate={{
          y: [0, 18, 0],
          opacity: [0.1, 0.28, 0.1],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-20 left-[10%] w-32 h-32 rounded-full bg-accent/10 blur-3xl -z-10 transform-gpu"
      />
    </div>
  );
}
