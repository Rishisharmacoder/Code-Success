import { motion } from "framer-motion";

export const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export const stagger = {
  animate: { transition: { staggerChildren: 0.06 } },
};

export const cardHover = { whileHover: { scale: 1.02, transition: { duration: 0.2 } }, whileTap: { scale: 0.98 } };
export const btnTap = { whileTap: { scale: 0.95 } };

export default function PageTransition({ children, className }) {
  return (
    <motion.div variants={fadeUp} initial="initial" animate="animate" className={className}>
      {children}
    </motion.div>
  );
}
