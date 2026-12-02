import { motion } from 'framer-motion';
import { Link } from '@inertiajs/react';
import { Button } from '@/Components/site/ui/button';
import { ArrowRight } from 'lucide-react';

export function CTASection() {
    return (
        <section className="relative py-24 md:py-32 overflow-hidden bg-primary text-primary-foreground">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
                <svg className="w-full h-full" width="100%" height="100%" aria-hidden="true">
                    <pattern id="dot-pattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                        <circle cx="2" cy="2" r="1" fill="currentColor" />
                    </pattern>
                    <rect width="100%" height="100%" fill="url(#dot-pattern)" />
                </svg>
            </div>

            {/* Animated Shapes */}
            <motion.div
                className="transform-gpu will-change-transform absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"
                animate={{
                    x: [0, 100, 0],
                    y: [0, 50, 0],
                }}
                transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />
            <motion.div
                className="transform-gpu will-change-transform absolute bottom-0 right-0 w-96 h-96 bg-black/10 rounded-full blur-3xl"
                animate={{
                    x: [0, -50, 0],
                    y: [0, -100, 0],
                }}
                transition={{
                    duration: 15,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />

            <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    viewport={{ once: true, amount: 0.2 }}
                >
                    <h2 className="font-headline text-4xl md:text-6xl lg:text-7xl font-bold mb-8 leading-tight">
                        Ready to put AI <br className="hidden md:block" /> to work?
                    </h2>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                    viewport={{ once: true, amount: 0.2 }}
                >
                    <p className="text-xl md:text-2xl mb-12 max-w-3xl mx-auto opacity-90 leading-relaxed">
                        Start with the AI Opportunity Audit, or bring a workflow you want to fix.
                        We will tell you what is worth building — and what is not.
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 14, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.55, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    viewport={{ once: true, amount: 0.2 }}
                >
                    <Button
                        asChild
                        size="lg"
                        className="text-lg px-10 py-8 bg-white text-primary hover:bg-white/90 shadow-2xl hover:shadow-xl transition-all hover:-translate-y-1"
                    >
                        <Link href="/contact" className="flex items-center gap-2">
                            Book a fit call
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </Button>
                </motion.div>
            </div>
        </section>
    );
}
