import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import "../../styles/authEditorial.css";

const DEPTHS = [10, 18, 8, 22, 14];

const EditorialAuthLayout = ({
  mode = "login",
  artworks = [],
  titleLines = [],
  kicker,
  subtitle,
  editionLabel,
  children,
}) => {
  const galleryRef = useRef(null);
  const cursorRef = useRef(null);
  const pieceRefs = useRef([]);
  const quickXRef = useRef([]);
  const quickYRef = useRef([]);
  const cursorQuickRef = useRef({ x: null, y: null });

  const [hoveredPiece, setHoveredPiece] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e) => setReducedMotion(e.matches);
    motionQuery.addEventListener("change", onChange);
    return () => motionQuery.removeEventListener("change", onChange);
  }, []);

  // GSAP mask-based image reveals, staggered typography, and parallax quickTo setup
  useEffect(() => {
    const galleryEl = galleryRef.current;
    if (!galleryEl) return undefined;

    if (reducedMotion) {
      quickXRef.current = [];
      quickYRef.current = [];
      return undefined;
    }

    const ctx = gsap.context(() => {
      const frames = galleryEl.querySelectorAll(".ed-art-frame");
      const imgs = galleryEl.querySelectorAll(".ed-art-frame img");
      const captions = galleryEl.querySelectorAll(".ed-art-caption");
      const titleEls = galleryEl.querySelectorAll(".ed-title-line-inner");
      const asideEl = galleryEl.querySelector(".ed-hero-aside");

      gsap.fromTo(
        frames,
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.05,
          stagger: 0.1,
          ease: "power3.out",
        }
      );

      gsap.fromTo(
        imgs,
        { scale: 1.14 },
        {
          scale: 1,
          duration: 1.25,
          stagger: 0.1,
          ease: "power3.out",
        }
      );

      gsap.fromTo(
        captions,
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          delay: 0.35,
          ease: "power2.out",
        }
      );

      gsap.fromTo(
        titleEls,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.12,
          delay: 0.15,
          ease: "power3.out",
        }
      );

      if (asideEl) {
        gsap.fromTo(
          asideEl,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.8, delay: 0.35, ease: "power2.out" }
        );
      }

      quickXRef.current = pieceRefs.current.map((el) =>
        el ? gsap.quickTo(el, "x", { duration: 0.75, ease: "power3.out" }) : null
      );
      quickYRef.current = pieceRefs.current.map((el) =>
        el ? gsap.quickTo(el, "y", { duration: 0.75, ease: "power3.out" }) : null
      );

      if (cursorRef.current) {
        cursorQuickRef.current = {
          x: gsap.quickTo(cursorRef.current, "left", { duration: 0.25, ease: "power3.out" }),
          y: gsap.quickTo(cursorRef.current, "top", { duration: 0.25, ease: "power3.out" }),
        };
      }
    }, galleryEl);

    return () => ctx.revert();
  }, [mode, reducedMotion]);

  const handleMouseMove = (event) => {
    if (reducedMotion || !galleryRef.current) return;
    const rect = galleryRef.current.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;

    quickXRef.current.forEach((fn, idx) => {
      if (fn) fn(nx * (DEPTHS[idx] || 12));
    });
    quickYRef.current.forEach((fn, idx) => {
      if (fn) fn(ny * (DEPTHS[idx] || 12) * 0.7);
    });

    if (cursorQuickRef.current.x && cursorQuickRef.current.y) {
      cursorQuickRef.current.x(event.clientX);
      cursorQuickRef.current.y(event.clientY - 26);
    }
  };

  const handleMouseLeave = () => {
    setHoveredPiece(null);
    quickXRef.current.forEach((fn) => fn && fn(0));
    quickYRef.current.forEach((fn) => fn && fn(0));
  };

  return (
    <div className="ed-shell">
      {/* Custom Cursor Pill on Artwork Hover */}
      <div
        ref={cursorRef}
        className={`ed-cursor-badge ${hoveredPiece && !reducedMotion ? "is-visible" : ""}`}
        aria-hidden="true"
      >
        {hoveredPiece ? `${hoveredPiece.index} · ${hoveredPiece.medium}` : ""}
      </div>

      {/* LEFT 65%: Asymmetric Curated Artwork Collage & Editorial Typography */}
      <section
        ref={galleryRef}
        className="ed-gallery"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label="Curated Exhibition"
      >
        <header className="ed-masthead">
          <div className="ed-brand-mark">
            <span className="ed-brand-title">ARTISTIC HANDY</span>
            <span className="ed-issue-tag">Curated Archive</span>
          </div>
          <span className="ed-edition-meta">{editionLabel}</span>
        </header>

        <div className={`ed-collage-stage ed-collage-${mode}`}>
          {artworks.map((piece, idx) => (
            <figure
              key={piece.id}
              ref={(el) => {
                pieceRefs.current[idx] = el;
              }}
              className={`ed-art-piece ed-slot-${idx + 1}`}
              onMouseEnter={() => setHoveredPiece(piece)}
              onMouseLeave={() => setHoveredPiece(null)}
            >
              <div className="ed-art-frame">
                <img
                  src={piece.src}
                  alt={piece.alt}
                  loading={idx === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
              </div>
              <figcaption className="ed-art-caption">
                <span>
                  <strong>{piece.index}</strong> / {piece.title}
                </span>
                <span>{piece.medium}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="ed-headline-block">
          <h1 className="ed-hero-title">
            {titleLines.map((line, i) => (
              <span key={i} className="ed-title-line">
                <span className="ed-title-line-inner" style={{ display: "block" }}>
                  {line.italic ? <em>{line.text}</em> : line.text}
                </span>
              </span>
            ))}
          </h1>

          <div className="ed-hero-aside">
            <span className="ed-hero-kicker">{kicker}</span>
            <p className="ed-hero-subtitle">{subtitle}</p>
          </div>
        </div>
      </section>

      {/* RIGHT 35%: Integrated Editorial Authentication Column */}
      <main className="ed-auth-column">
        <div className="ed-auth-topbar">
          <span>Collector &amp; Artist Entry</span>
          <span className="ed-auth-topbar-accent">
            {mode === "register" ? "02 / Membership" : "01 / Sign In"}
          </span>
        </div>

        <motion.div
          key={mode}
          className="ed-auth-body"
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>

        <div className="ed-auth-footer">
          <span>Artistic Handy Studio</span>
          <span>Independent Creators &amp; Originals</span>
        </div>
      </main>
    </div>
  );
};

export default EditorialAuthLayout;
