import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

// Hides text visually while keeping it for screen readers.
const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

export default function AnimatedCounter({ end, suffix = '', prefix = '', duration = 2 }) {
  const prefersReduced = useReducedMotion();
  const [count, setCount] = useState(prefersReduced ? end : 0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (prefersReduced) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [isVisible, prefersReduced]);

  useEffect(() => {
    // Visitors who turn off animations see the final number straight away.
    if (prefersReduced) {
      setCount(end);
      return;
    }
    if (!isVisible) return;

    let startTime;
    let frame;
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      setCount(Math.floor(progress * end));

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [isVisible, end, duration, prefersReduced]);

  const finalText = `${prefix}${end}${suffix}`;

  return (
    <motion.span
      ref={ref}
      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true, margin: '-100px' }}
    >
      {/* Screen readers always get the final value, never the counting digits. */}
      <span style={visuallyHidden}>{finalText}</span>
      <span aria-hidden="true">
        {prefix}
        {count}
        {suffix}
      </span>
    </motion.span>
  );
}
