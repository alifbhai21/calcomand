import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * KineticHeroH1 - Animates the main headline and accent word sequentially.
 * Rule 1: Large headline appears. Start: opacity: 0, translateY: 60px, scale: 1.1. End: opacity: 1, translateY: 0, scale: 1. Duration: 700ms. Easing: power4.out.
 * Rule 2: Accent text appears 200ms later. Accent word enters separately.
 */
interface KineticHeroH1Props {
  primaryText: string;
  accentText: string;
  subText?: string;
}

export const KineticHeroH1: React.FC<KineticHeroH1Props> = ({ primaryText, accentText, subText }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titlePartRef = useRef<HTMLSpanElement>(null);
  const accentPartRef = useRef<HTMLSpanElement>(null);
  const subPartRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Reset initial states to avoid any FOUC (Flash of Unstyled Content)
    gsap.set([titlePartRef.current, accentPartRef.current, subPartRef.current], {
      opacity: 0,
      y: 60,
      scale: 1.1,
    });

    const tl = gsap.timeline({ defaults: { ease: 'power4.out', duration: 0.7 } });

    // Headline entrance
    tl.to(titlePartRef.current, {
      opacity: 1,
      y: 0,
      scale: 1,
    });

    // Accent text appears 200ms later
    tl.to(accentPartRef.current, {
      opacity: 1,
      y: 0,
      scale: 1,
    }, '+=0.2');

    if (subText && subPartRef.current) {
      tl.to(subPartRef.current, {
        opacity: 1,
        y: 0,
        scale: 1,
      }, '+=0.15');
    }
  }, [primaryText, accentText, subText]);

  return (
    <div ref={containerRef} className="flex flex-col select-none">
      <h1 className="font-display uppercase text-slate-900 tracking-tighter leading-[0.9] text-[clamp(4rem,10vw,9rem)] font-[800]">
        <span ref={titlePartRef} className="inline-block transform-gpu origin-top">
          {primaryText}
        </span>
        <br />
        <span ref={accentPartRef} className="inline-block text-[#14B8A6] drop-shadow-[0_0_24px_rgba(20,184,166,0.15)] transform-gpu origin-top">
          {accentText}
        </span>
      </h1>
    </div>
  );
};

/**
 * SequentialLinesReveal - Reveals a series of feature listing lines with a stagger.
 * Rule 3: Lines reveal sequentially. Each line appears 120ms after the previous line.
 */
interface SequentialLinesProps {
  lines: string[];
}

export const SequentialLinesReveal: React.FC<SequentialLinesProps> = ({ lines }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const listItems = containerRef.current.querySelectorAll('.seq-reveal-line');
    gsap.set(listItems, { opacity: 0, y: 30 });

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        gsap.to(listItems, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
          stagger: 0.12, // 120ms sequential stagger
        });
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.1 });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [lines]);

  return (
    <div ref={containerRef} className="space-y-4">
      {lines.map((line, idx) => (
        <div key={idx} className="seq-reveal-line flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-[#14B8A6]" />
          <span className="font-mono text-sm uppercase tracking-wider text-slate-550 text-slate-500 font-[500]">
            {line}
          </span>
        </div>
      ))}
    </div>
  );
};

/**
 * RotatingTypography - A rotating text display component for the hero.
 * Rule 4: Cycle through statements. Every 4 seconds, fade out y: -20px, swap, and fade in from y: 20px to 0.
 */
interface RotatingTypographyProps {
  items: string[];
}

export const RotatingTypography: React.FC<RotatingTypographyProps> = ({ items }) => {
  const [index, setIndex] = useState(0);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!textRef.current) return;

      // Animate out
      gsap.to(textRef.current, {
        opacity: 0,
        y: -20,
        duration: 0.5,
        ease: 'power2.inOut',
        onComplete: () => {
          setIndex((prev) => (prev + 1) % items.length);
          // Set initial starting position for animate-in
          gsap.set(textRef.current, { y: 20 });
          // Animate in
          gsap.to(textRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power2.out',
          });
        }
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [items]);

  return (
    <div className="h-[40px] overflow-hidden flex items-center">
      <div ref={textRef} className="text-lg md:text-xl font-mono text-[#0F766E] font-bold tracking-wide uppercase">
        ⚡ {items[index]}
      </div>
    </div>
  );
};

/**
 * ScrollRevealSection - Animated section titles.
 * Rule 5: Label appears first, then heading line 1, then heading line 2, then description. Stagger delay: 120ms.
 */
interface ScrollRevealSectionProps {
  label: string;
  headingLine1: string;
  headingLine2: string;
  description: string;
}

export const ScrollRevealSection: React.FC<ScrollRevealSectionProps> = ({
  label,
  headingLine1,
  headingLine2,
  description
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const line1Ref = useRef<HTMLHeadingElement>(null);
  const line2Ref = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const elements = [labelRef.current, line1Ref.current, line2Ref.current, descRef.current];
    gsap.set(elements, { opacity: 0, y: 30 });

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.6 } });
        tl.to(labelRef.current, { opacity: 1, y: 0 })
          .to(line1Ref.current, { opacity: 1, y: 0 }, '+=0.12')
          .to(line2Ref.current, { opacity: 1, y: 0 }, '+=0.12')
          .to(descRef.current, { opacity: 1, y: 0 }, '+=0.12');

        observer.unobserve(entry.target);
      }
    }, { threshold: 0.1 });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [label, headingLine1, headingLine2, description]);

  return (
    <div ref={containerRef} className="flex flex-col space-y-4 max-w-4xl relative">
      <span ref={labelRef} className="text-xs uppercase font-bold tracking-[0.2em] text-[#14B8A6] inline-block relative z-10">
        {label}
      </span>
      <div className="relative font-display text-[clamp(2.5rem,5vw,5rem)] font-[700] text-[#0F172A] leading-[1] uppercase tracking-tight">
        {/* Subtle blurred teal decorative highlight behind heading text only */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] max-w-[500px] h-[140%] -z-10 bg-[radial-gradient(circle,rgba(20,184,166,0.12),transparent_70%)] pointer-events-none filter blur-xl rounded-full" />
        <h2 ref={line1Ref} className="relative z-10">{headingLine1}</h2>
        <h2 ref={line2Ref} className="relative z-10 text-slate-400">{headingLine2}</h2>
      </div>
      <p ref={descRef} className="text-slate-500 font-sans max-w-2xl text-[15px] font-medium leading-relaxed relative z-10">
        {description}
      </p>
    </div>
  );
};

/**
 * AnimatedStatNumber - Animate counts from 0.
 * Rule 6: Stat number countup in 1 sec. Supports suffixes like '+', '%', or '/'.
 */
interface AnimatedStatNumberProps {
  finalValue: string; // e.g. "30+", "100%", "24/7"
}

export const AnimatedStatNumber: React.FC<AnimatedStatNumberProps> = ({ finalValue }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [displayValue, setDisplayValue] = useState('0');

  useEffect(() => {
    if (!containerRef.current) return;

    // Parse the numerical portion and non-numerical portion
    const match = finalValue.match(/^(\d+)(.*)$/);
    if (!match) {
      setDisplayValue(finalValue);
      return;
    }

    const targetNum = parseInt(match[1], 10);
    const suffix = match[2];

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        const proxy = { val: 0 };
        gsap.to(proxy, {
          val: targetNum,
          duration: 1.0,
          ease: 'power2.out',
          onUpdate: () => {
            setDisplayValue(Math.floor(proxy.val) + suffix);
          }
        });
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.1 });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [finalValue]);

  return (
    <div ref={containerRef} className="font-display text-[clamp(3.5rem,7vw,6.5rem)] font-[800] text-[#14B8A6] select-none leading-none tracking-tight">
      {displayValue}
    </div>
  );
};

/**
 * CTASectionAnimated - Handles Line 1, Line 2, and CTA Button sequence layout.
 * Rule 8: Headline split into lines. Line 1 enters, Line 2 enters, Button enters last.
 */
interface CTASectionAnimatedProps {
  label: string;
  line1: string;
  line2: string;
  description: string;
  onButtonClick: () => void;
  onSecondButtonClick?: () => void;
  buttonText: string;
  secondButtonText?: string;
}

export const CTASectionAnimated: React.FC<CTASectionAnimatedProps> = ({
  label,
  line1,
  line2,
  description,
  onButtonClick,
  onSecondButtonClick,
  buttonText,
  secondButtonText
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const line1Ref = useRef<HTMLHeadingElement>(null);
  const line2Ref = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const btnGroupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    gsap.set([labelRef.current, line1Ref.current, line2Ref.current, descRef.current, btnGroupRef.current], {
      opacity: 0,
      y: 40,
    });

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.6 } });
        tl.to(labelRef.current, { opacity: 1, y: 0 })
          .to(line1Ref.current, { opacity: 1, y: 0 }, '+=0.12')
          .to(line2Ref.current, { opacity: 1, y: 0 }, '+=0.12')
          .to(descRef.current, { opacity: 1, y: 0 }, '+=0.12')
          .to(btnGroupRef.current, { opacity: 1, y: 0 }, '+=0.12');

        observer.unobserve(entry.target);
      }
    }, { threshold: 0.1 });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [label, line1, line2]);

  return (
    <div ref={containerRef} className="max-w-4xl mx-auto bg-white border border-[#E5E7EB] text-[#0F172A] rounded-[2.5rem] p-8 md:p-16 relative overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.04)] select-none">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute -right-10 -top-10 w-48 h-48 bg-[#14B8A6]/5 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-[#14B8A6]/5 rounded-full blur-2xl pointer-events-none" />
      
      <div className="relative z-10 text-center flex flex-col items-center">
        <span ref={labelRef} className="text-xs font-bold text-[#14B8A6] tracking-[0.2em] uppercase block mb-4">
          {label}
        </span>
        
        <h2 className="font-display text-[clamp(2rem,6vw,4.5rem)] font-[800] tracking-tighter leading-[0.95] text-[#0F172A] uppercase max-w-3xl mb-4">
          <div ref={line1Ref} className="transform-gpu">{line1}</div>
          <div ref={line2Ref} className="text-slate-400 transform-gpu">{line2}</div>
        </h2>
 
        <p ref={descRef} className="text-[#64748B] font-sans max-w-2xl text-[14px] leading-relaxed mb-8 opacity-90 font-medium font-sans">
          {description}
        </p>

        <div ref={btnGroupRef} className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md">
          <button
            onClick={onButtonClick}
            className="w-full bg-[#14B8A6] hover:bg-[#0F766E] border border-transparent text-white font-extrabold text-xs uppercase tracking-widest px-8 py-4 rounded-xl select-none cursor-pointer duration-300 shadow-md transform active:scale-95 transition-all"
          >
            {buttonText} &rarr;
          </button>
          
          {secondButtonText && onSecondButtonClick && (
            <button
              onClick={onSecondButtonClick}
              className="w-full bg-white hover:bg-slate-50 border border-slate-205 border-slate-200 text-slate-700 hover:text-slate-900 font-extrabold text-xs uppercase tracking-widest px-8 py-4 rounded-xl select-none cursor-pointer duration-300 transform active:scale-95 transition-all"
            >
              {secondButtonText} &rarr;
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
