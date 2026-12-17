"use client";
import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useMotionDepth } from "@/lib/hooks";

type Props = {
  children?: ReactNode;
  /** Pixels of travel across the element's pass through the viewport. Negative moves against scroll. */
  speed?: number;
  className?: string;
  "aria-hidden"?: boolean;
};

/** Scroll-linked translate via motion values; never touches React state on scroll. */
export function Parallax({ children, speed = 80, className, ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const depth = useMotionDepth();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [speed * depth, -speed * depth]);
  return (
    <motion.div ref={ref} style={{ y }} className={className} {...rest}>
      {children}
    </motion.div>
  );
}
