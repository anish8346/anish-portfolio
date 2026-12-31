import { useEffect, useRef } from "react";
import { MdArrowOutward } from "react-icons/md";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { smoother } from "./Navbar";
import "./styles/Contact.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const WORDMARK_TEXT = "Anish Kumar";

const navLinks = [
  { label: "Home", target: "#landingDiv" },
  { label: "About", target: "#about" },
  { label: "Work", target: "#work" },
  { label: "Contact", target: "#contact" },
];

const Contact = () => {
  const footerRef = useRef<HTMLElement>(null);
  const brandStageRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stage = brandStageRef.current;
      if (!stage) return;

      const chars = gsap.utils.toArray<HTMLElement>(".wordmark-char", stage);
      if (!chars.length) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        gsap.set(chars, { yPercent: 0, y: 0, rotation: 0 });
        return;
      }

      const waveState = { amp: 0, phase: 0 };
      let isActive = false;
      let enterTl: gsap.core.Timeline | null = null;

      const ySetters = chars.map((el) => gsap.quickSetter(el, "y", "px"));
      const rotSetters = chars.map((el) =>
        gsap.quickSetter(el, "rotation", "deg")
      );

      const getWaveMetrics = () => {
        const isMobile = window.innerWidth <= 640;
        return {
          maxY: isMobile ? 6 : 12,
          maxRot: isMobile ? 1.1 : 1.5,
          freq: 0.55,
          speed: 2.1,
        };
      };

      const onTick = (_time: number, deltaTime: number) => {
        if (!isActive || waveState.amp <= 0.001) return;
        const { maxY, maxRot, freq, speed } = getWaveMetrics();
        const dt = Math.min(deltaTime, 50) / 1000;
        waveState.phase += dt * speed;

        for (let i = 0; i < chars.length; i++) {
          const angle = waveState.phase - i * freq;
          ySetters[i](Math.sin(angle) * maxY * waveState.amp);
          rotSetters[i](Math.cos(angle) * maxRot * waveState.amp);
        }
      };

      gsap.ticker.add(onTick);

      const resetHidden = () => {
        isActive = false;
        enterTl?.kill();
        gsap.killTweensOf(waveState);
        waveState.amp = 0;
        gsap.set(chars, { yPercent: 165, y: 0, rotation: 0 });
      };

      const playEntrance = () => {
        enterTl?.kill();
        gsap.killTweensOf(waveState);
        waveState.amp = 0;
        waveState.phase = 0;
        isActive = true;

        enterTl = gsap.timeline();
        enterTl
          .fromTo(
            chars,
            { yPercent: 165, y: 0, rotation: 0 },
            {
              yPercent: 0,
              duration: 0.9,
              ease: "power3.out",
              stagger: 0.05,
            },
            0
          )
          .to(
            waveState,
            {
              amp: 1,
              duration: 0.85,
              ease: "sine.inOut",
            },
            0.55
          );
      };

      resetHidden();

      const trigger = ScrollTrigger.create({
        trigger: stage,
        start: "top 95%",
        end: "bottom top",
        onEnter: playEntrance,
        onEnterBack: playEntrance,
        onLeaveBack: resetHidden,
      });

      return () => {
        isActive = false;
        enterTl?.kill();
        gsap.killTweensOf(waveState);
        gsap.ticker.remove(onTick);
        trigger.kill();
      };
    },
    { scope: brandStageRef }
  );

  // Hover: letter under cursor thins out, neighbours follow on a Gaussian curve, all spring back
  useEffect(() => {
    const foot = footerRef.current;
    const el = wordmarkRef.current;
    if (!foot || !el) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const REST = 600;
    const THIN = 100;
    const REACH = 0.085;
    const STIFF = 190;
    const DAMP = 10;

    const letterEls = Array.from(
      el.querySelectorAll<HTMLSpanElement>(".wordmark-char:not(.wordmark-space)")
    );
    if (!letterEls.length) return;

    const all = letterEls.map((l) => ({
      l,
      w: REST,
      v: 0,
      shown: REST,
      x: 0,
    }));

    let px: number | null = null;
    let raf = 0;
    let last = 0;
    let disposed = false;
    let lastMeasuredWidth = -1;

    // Batch writes -> reads -> writes so layout is calculated once, using resting weight positions
    // (offsetLeft/offsetWidth ignore the GSAP wave transform on each letter)
    const measure = () => {
      if (disposed) return;
      all.forEach((a) => {
        a.l.style.fontWeight = String(REST);
      });
      all.forEach((a) => {
        const left =
          a.l.offsetParent === el
            ? a.l.offsetLeft
            : a.l.offsetLeft - el.offsetLeft;
        a.x = left + a.l.offsetWidth / 2;
      });
      all.forEach((a) => {
        a.l.style.fontWeight = String(a.shown);
      });
      lastMeasuredWidth = el.offsetWidth;
    };

    const step = (now: number) => {
      raf = 0;
      const s = el.offsetWidth * REACH;
      if (!s) return;

      const dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60;
      const n = Math.ceil(dt * 240);
      const h = dt / n;
      last = now;
      let moving = false;

      for (const a of all) {
        const goal =
          px === null
            ? REST
            : REST - (REST - THIN) * Math.exp(-(((px - a.x) / s) ** 2) / 2);

        if (calm) {
          a.w = goal;
        } else {
          for (let i = 0; i < n; i++) {
            a.v += (STIFF * (goal - a.w) - DAMP * a.v) * h;
            a.w += a.v * h;
          }
        }

        if (Math.abs(goal - a.w) > 0.5 || Math.abs(a.v) > 2) {
          moving = true;
        } else {
          a.w = goal;
          a.v = 0;
        }

        const show = Math.round(Math.min(900, Math.max(100, a.w)));
        if (show !== a.shown) {
          a.shown = show;
          a.l.style.fontWeight = String(show);
        }
      }

      if (moving) raf = requestAnimationFrame(step);
    };

    const wake = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(step);
      }
    };

    const track = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const on = e.clientY > r.top + r.height * 0.08 && e.clientY < r.bottom;
      const to = on ? e.clientX - r.left : null;
      if (to !== px) {
        px = to;
        wake();
      }
    };

    const off = () => {
      if (px !== null) {
        px = null;
        wake();
      }
    };

    measure();

    const ro = new ResizeObserver(() => {
      if (el.offsetWidth !== lastMeasuredWidth) measure();
    });
    ro.observe(el);
    document.fonts?.ready.then(measure);

    foot.addEventListener("pointermove", track, { passive: true });
    foot.addEventListener("pointerdown", track, { passive: true });
    foot.addEventListener("pointerleave", off);
    foot.addEventListener("pointercancel", off);
    window.addEventListener("scroll", off, { passive: true });

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      foot.removeEventListener("pointermove", track);
      foot.removeEventListener("pointerdown", track);
      foot.removeEventListener("pointerleave", off);
      foot.removeEventListener("pointercancel", off);
      window.removeEventListener("scroll", off);
      all.forEach((a) => {
        a.l.style.fontWeight = "";
      });
    };
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: string
  ) => {
    if (window.innerWidth > 1024 && smoother) {
      e.preventDefault();
      smoother.scrollTo(target, true, "top top");
    }
  };

  return (
    <footer className="contact-section" id="contact" ref={footerRef}>
      <div className="contact-inner">
        <div className="contact-grid">
          <div className="contact-cta">
            <h2>Let&apos;s build together</h2>
            <p className="contact-subtitle">
              Open to internships, full-stack roles, and AI projects. Reach out
              and let&apos;s take it from there.
            </p>
            <a
              href="https://wa.me/919801004533"
              target="_blank"
              rel="noreferrer"
              className="contact-pill-btn"
              data-cursor="disable"
            >
              Message me on WhatsApp
            </a>
          </div>

          <nav className="contact-nav" aria-label="Footer navigation">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.target}
                onClick={(e) => handleNavClick(e, item.target)}
                data-cursor="disable"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="contact-details">
            <div className="contact-detail-group">
              <h4>WhatsApp</h4>
              <a
                href="https://wa.me/919801004533"
                target="_blank"
                rel="noreferrer"
                data-cursor="disable"
              >
                +91 9801004533
              </a>
            </div>

            <div className="contact-detail-group">
              <h4>Email</h4>
              <a href="mailto:kumaranish68346@gmail.com" data-cursor="disable">
                kumaranish68346@gmail.com
              </a>
            </div>

            <div className="contact-detail-group">
              <h4>Connect</h4>
              <div className="contact-social-row">
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="disable"
                >
                  GitHub <MdArrowOutward />
                </a>
                <a
                  href="https://www.linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="disable"
                >
                  LinkedIn <MdArrowOutward />
                </a>
                <a
                  href="https://leetcode.com"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="disable"
                >
                  LeetCode <MdArrowOutward />
                </a>
              </div>
            </div>

            <div className="contact-detail-group">
              <h4>Education</h4>
              <p>B.Tech CSE &apos;27 · Parul Institute of Technology, Vadodara.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="contact-brand-stage" ref={brandStageRef}>
        <div
          className="contact-wordmark"
          aria-label={WORDMARK_TEXT}
          ref={wordmarkRef}
        >
          {Array.from(WORDMARK_TEXT).map((char, index) =>
            char === " " ? (
              <span
                className="wordmark-char wordmark-space"
                aria-hidden="true"
                key={`space-${index}`}
              >
                &nbsp;
              </span>
            ) : (
              <span
                className="wordmark-char"
                aria-hidden="true"
                key={`${char}-${index}`}
              >
                {char}
              </span>
            )
          )}
        </div>
        <img
          src="/images/footer-meadow.webp"
          alt=""
          className="contact-meadow"
          loading="lazy"
          decoding="async"
          aria-hidden="true"
        />
        <p className="contact-copyright">© 2026 Anish Kumar</p>
      </div>
    </footer>
  );
};

export default Contact;
