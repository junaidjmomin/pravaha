"use client";

import { ReactNode, CSSProperties, useEffect, useState } from "react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

interface AnimatedSectionProps {
  children: ReactNode;
  animation?: "fade-up" | "fade-down" | "fade-left" | "fade-right" | "scale" | "blur";
  delay?: number;
  duration?: number;
  className?: string;
  style?: CSSProperties;
  threshold?: number;
}

const animations = {
  "fade-up": {
    hidden: { opacity: 0, transform: "translateY(60px)" },
    visible: { opacity: 1, transform: "translateY(0)" },
  },
  "fade-down": {
    hidden: { opacity: 0, transform: "translateY(-60px)" },
    visible: { opacity: 1, transform: "translateY(0)" },
  },
  "fade-left": {
    hidden: { opacity: 0, transform: "translateX(-60px)" },
    visible: { opacity: 1, transform: "translateX(0)" },
  },
  "fade-right": {
    hidden: { opacity: 0, transform: "translateX(60px)" },
    visible: { opacity: 1, transform: "translateX(0)" },
  },
  scale: {
    hidden: { opacity: 0, transform: "scale(0.8)" },
    visible: { opacity: 1, transform: "scale(1)" },
  },
  blur: {
    hidden: { opacity: 0, filter: "blur(10px)", transform: "translateY(20px)" },
    visible: { opacity: 1, filter: "blur(0)", transform: "translateY(0)" },
  },
};

export function AnimatedSection({
  children,
  animation = "fade-up",
  delay = 0,
  duration = 0.7,
  className = "",
  style = {},
  threshold = 0.1,
}: AnimatedSectionProps) {
  const [ref, isInView] = useScrollAnimation<HTMLDivElement>({ threshold });
  const anim = animations[animation];

  const animStyle: CSSProperties = isInView
    ? { ...anim.visible, transition: `all ${duration}s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s` }
    : { ...anim.hidden, transition: `all ${duration}s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s` };

  return (
    <div ref={ref} className={className} style={{ ...style, ...animStyle }}>
      {children}
    </div>
  );
}

interface StaggeredChildrenProps {
  children: ReactNode[];
  animation?: "fade-up" | "fade-down" | "fade-left" | "fade-right" | "scale" | "blur";
  staggerDelay?: number;
  duration?: number;
  className?: string;
  childClassName?: string;
}

export function StaggeredChildren({
  children,
  animation = "fade-up",
  staggerDelay = 0.1,
  duration = 0.6,
  className = "",
  childClassName = "",
}: StaggeredChildrenProps) {
  const [ref, isInView] = useScrollAnimation<HTMLDivElement>({ threshold: 0.1 });

  return (
    <div ref={ref} className={className}>
      {children.map((child, index) => {
        const anim = animations[animation];
        const delay = index * staggerDelay;
        const animStyle: CSSProperties = isInView
          ? { ...anim.visible, transition: `all ${duration}s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s` }
          : { ...anim.hidden, transition: `all ${duration}s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s` };

        return (
          <div key={index} className={childClassName} style={animStyle}>
            {child}
          </div>
        );
      })}
    </div>
  );
}

interface CountUpProps {
  end: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}

export function CountUp({ end, duration = 2, suffix = "", prefix = "", className = "" }: CountUpProps) {
  const [ref, isInView] = useScrollAnimation<HTMLSpanElement>({ threshold: 0.5 });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    let startTime: number | null = null;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [isInView, end, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}{count}{suffix}
    </span>
  );
}
