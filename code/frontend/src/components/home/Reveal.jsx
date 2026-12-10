import { m } from "framer-motion";

// Apparition douce d'une section au scroll. Respecte prefers-reduced-motion
// via le <MotionConfig reducedMotion="user"> posé dans Home
// (m + LazyMotion/domAnimation : bundle plus léger que motion).
export default function Reveal({ children, className = "" }) {
  return (
    <m.section
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {children}
    </m.section>
  );
}
