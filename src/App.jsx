import { useState, useEffect, useRef, useCallback } from "react";

/* ── Design Tokens ── */
const GOLD = "#D4AF37";
const GOLD_LIGHT = "#F0D060";
const GOLD_DARK = "#A07820";
const DEEP = "#0A0704";
const RICH_BLACK = "#0D0B08";
const HALDI_GOLD = "#FFB300";
const HALDI_WARM = "#FF8C00";
const NIKAH_DEEP = "#0A0A14";

const NIKAH_DATE = new Date("2026-04-07T00:00:00");

/* ══════════════════════════════════════
   AUDIO ENGINE
   Uses Web Audio API to synthesize sounds
   without needing external audio files
══════════════════════════════════════ */
const AudioEngine = (() => {
  const createAudio = (src, volume = 1, loop = false) => {
    const audio = new Audio(src);
    audio.volume = volume;
    audio.loop = loop;

    audio.addEventListener("error", () => {
      console.warn(`Audio failed to load: ${src}`);
    });

    return audio;
  };

  const tap = createAudio("/audio/tap.mp3", 0.8);
  const wax = createAudio("/audio/wax-crack.mp3", 0.9);
  const bismillah = createAudio("/audio/bismillah.mp3", 0.7);
  const celebration = createAudio("/audio/celebration.mp3", 0.9);
  const ambient = createAudio("/audio/ambient.mp3", 0.15, true);

  const safePlay = (audio) => {
    if (!audio) return;

    audio.currentTime = 0;

    audio.play().catch((err) => {
      console.warn("Playback blocked:", err);
    });
  };

  const playTap = () => {
    safePlay(tap);
  };

  const playWaxCrack = () => {
    safePlay(wax);
  };

  const playBismillah = () => {
    safePlay(bismillah);

    setTimeout(() => {
      safePlay(ambient);
    }, 1000);
  };

  const playCelebration = () => {
    safePlay(celebration);
  };

  const stopAmbient = () => {
    ambient.pause();
  };

  return {
    playTap,
    playWaxCrack,
    playBismillah,
    playCelebration,
    stopAmbient,
  };
})();
/* ══════════════════════════════════════
   CONFETTI + FIREWORKS ENGINE
══════════════════════════════════════ */
function ConfettiCanvas({ active }) {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const colors = [GOLD, GOLD_LIGHT, "#fff", "#FFD700", "#FFF8DC", "#FF69B4", GOLD_DARK];
    particles.current = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: -20,
      vx: (Math.random() - 0.5) * 6,
      vy: Math.random() * 4 + 2,
      size: Math.random() * 8 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      shape: Math.random() > 0.5 ? "rect" : "circle",
      alpha: 1,
      decay: Math.random() * 0.008 + 0.005,
    }));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.current = particles.current.filter((p) => p.alpha > 0.01);
      particles.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.vx *= 0.99;
        p.rotation += p.rotSpeed;
        p.alpha -= p.decay;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        if (p.shape === "rect") {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
      if (particles.current.length > 0) rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 50,
      }}
    />
  );
}

/* Firework sparkle burst at a point */
function SparkBurst({ x, y, active }) {
  if (!active) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, pointerEvents: "none", zIndex: 51 }}>
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * 360;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 3,
              height: 3,
              borderRadius: "50%",
              background: GOLD_LIGHT,
              animation: `spark-fly-${i} 0.9s ease-out forwards`,
              transformOrigin: "0 0",
            }}
          />
        );
      })}
      <style>{Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * 2 * Math.PI;
        const dist = 40 + Math.random() * 40;
        return `@keyframes spark-fly-${i} {
          0%{transform:translate(0,0) scale(1);opacity:1}
          100%{transform:translate(${Math.cos(angle)*dist}px,${Math.sin(angle)*dist}px) scale(0);opacity:0}
        }`;
      }).join("")}</style>
    </div>
  );
}

/* ══════════════════════════════════════
   FLOATING PARTICLES
══════════════════════════════════════ */
function Particles({ count = 40, burst = false }) {
  const particles = useRef(
    Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      speed: Math.random() * 0.3 + 0.1,
      opacity: Math.random() * 0.6 + 0.2,
      delay: Math.random() * 8,
    }))
  );
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {particles.current.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute",
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${GOLD_LIGHT}, ${GOLD})`,
            opacity: burst ? 0.9 : p.opacity,
            boxShadow: `0 0 ${p.size * 2}px ${GOLD}`,
            animation: burst
              ? `burst-particle ${0.8 + p.delay * 0.1}s ease-out ${p.delay * 0.04}s forwards`
              : `float-particle ${6 / p.speed}s ease-in-out ${p.delay}s infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}

/* ══════════════════════════════════════
   CINEMATIC SECTION WRAPPER
   — fade up + blur + zoom on mount
══════════════════════════════════════ */
function CinematicSection({ children, style = {}, delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.08 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transition: `opacity 1s ease ${delay}s, transform 1s ease ${delay}s, filter 1s ease ${delay}s`,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0) scale(1)" : "translateY(40px) scale(0.97)",
        filter: visible ? "blur(0)" : "blur(6px)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ══════════════════════════════════════
   ISLAMIC GEOMETRIC SVG
══════════════════════════════════════ */
function IslamicGeometry({ size = 80, opacity = 0.3 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" style={{ opacity }}>
      <defs>
        <pattern id="geo" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
          <polygon points="10,0 20,5 20,15 10,20 0,15 0,5" fill="none" stroke={GOLD} strokeWidth="0.5" />
          <polygon points="10,4 16,7 16,13 10,16 4,13 4,7" fill="none" stroke={GOLD_LIGHT} strokeWidth="0.3" />
        </pattern>
      </defs>
      <rect width="80" height="80" fill="url(#geo)" />
      <circle cx="40" cy="40" r="30" fill="none" stroke={GOLD} strokeWidth="0.5" />
      <circle cx="40" cy="40" r="20" fill="none" stroke={GOLD_LIGHT} strokeWidth="0.3" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
        <line key={i} x1="40" y1="40"
          x2={40 + 28 * Math.cos(a * Math.PI / 180)}
          y2={40 + 28 * Math.sin(a * Math.PI / 180)}
          stroke={GOLD} strokeWidth="0.4" opacity="0.6"
        />
      ))}
    </svg>
  );
}

/* ══════════════════════════════════════
   CINEMATIC WEDDING IMAGES (CSS Art)
   Royal Muslim wedding aesthetic panels
══════════════════════════════════════ */
function CinematicImagePanel({ bg, overlay, symbol, title, subtitle, warmGrade = false }) {
  return (
    <div style={{
      position: "relative",
      borderRadius: 12,
      overflow: "hidden",
      height: 200,
      background: bg,
      border: `1px solid rgba(212,175,55,0.3)`,
    }}>
      {/* Cinematic grain overlay */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
        opacity: 0.6,
        pointerEvents: "none",
      }} />
      {/* Warm gold grade */}
      {warmGrade && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(212,175,55,0.15) 0%, transparent 60%)", pointerEvents: "none" }} />}
      {/* Vignette */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.7) 100%)", pointerEvents: "none" }} />
      {/* Blur overlay */}
      <div style={{ position: "absolute", inset: 0, backdropFilter: "blur(0.5px)", pointerEvents: "none" }} />
      {/* Islamic pattern */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <IslamicGeometry size={180} opacity={0.05} />
      </div>
      {/* Content */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: 24, textAlign: "center",
      }}>
        <div style={{ fontSize: 48, marginBottom: 10, filter: `drop-shadow(0 0 20px ${GOLD})`, animation: "sway 5s ease-in-out infinite" }}>{symbol}</div>
        <div style={{ color: GOLD_LIGHT, fontSize: 18, fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, marginBottom: 4, textShadow: `0 0 20px ${GOLD}` }}>{title}</div>
        <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, fontFamily: "'Cinzel', serif", letterSpacing: 2, fontStyle: "italic" }}>{subtitle}</div>
      </div>
      {/* Gold border top/bottom */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(to right, transparent, ${GOLD}, transparent)` }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: `linear-gradient(to right, transparent, ${GOLD}, transparent)` }} />
    </div>
  );
}

/* ══════════════════════════════════════
   ROYAL ENVELOPE SCENE
══════════════════════════════════════ */
function EnvelopeScene({ onOpen }) {
  const [state, setState] = useState("idle");
  const [showSparks, setShowSparks] = useState(false);
  const [crackLines, setCrackLines] = useState([]);

  const handleTap = () => {
  if (state !== "idle") return;

  // Tap sound
  AudioEngine.playTap();

  // Wax crack sound
  setTimeout(() => {
    AudioEngine.playWaxCrack();
  }, 150);

  // Start opening animation
  setState("cracking");
  setCrackLines([1, 2, 3]);
  setShowSparks(true);

  setTimeout(() => {
    setShowSparks(false);
  }, 800);

  setTimeout(() => {
    setState("opening");
  }, 700);

  // Final reveal + Bismillah music
  setTimeout(() => {
    setState("done");

    // THIS is the important fix
    AudioEngine.playBismillah();

    setTimeout(() => {
      onOpen();
    }, 1200);

  }, 1800);
};
  return (
    <div
      onClick={handleTap}
      style={{
        minHeight: "100vh",
        background: `radial-gradient(ellipse 80% 80% at 50% 50%, #1a1005 0%, ${DEEP} 60%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        cursor: "pointer",
        fontFamily: "'Cinzel', serif",
      }}
    >
      <Particles count={60} />

      {/* Background radial glow */}
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(212,175,55,0.1) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
      {/* Cinematic vignette */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.8) 100%)", pointerEvents: "none" }} />

      {/* Bismillah text */}
      <div style={{
        color: GOLD, fontSize: 22, letterSpacing: 4, marginBottom: 40,
        fontFamily: "'Scheherazade New', serif", textAlign: "center",
        textShadow: `0 0 30px rgba(212,175,55,0.7)`,
        animation: "glow-text 3s ease-in-out infinite alternate",
        zIndex: 2,
      }}>
        بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم
      </div>

      {/* ── 3D Royal Envelope ── */}
      <div style={{
        position: "relative",
        width: 300,
        zIndex: 2,
        transition: "all 1.4s cubic-bezier(0.4,0,0.2,1)",
        transform: state === "done"
          ? "translateY(-80px) scale(0.75) rotateX(10deg)"
          : state === "cracking"
          ? "scale(1.04)"
          : "translateY(0) scale(1)",
        opacity: state === "done" ? 0 : 1,
        filter: state === "cracking"
          ? `drop-shadow(0 0 50px ${GOLD}) drop-shadow(0 0 20px ${GOLD_LIGHT})`
          : `drop-shadow(0 0 20px rgba(212,175,55,0.5)) drop-shadow(0 4px 20px rgba(0,0,0,0.8))`,
      }}>
        {/* Envelope body — paper texture layers */}
        <div style={{
          width: 300, height: 210,
          background: `linear-gradient(160deg, #1e1508 0%, #0f0c06 35%, #1a1208 65%, #110e07 100%)`,
          borderRadius: 6,
          border: `2px solid ${GOLD}`,
          position: "relative",
          overflow: "hidden",
          boxShadow: `
            0 20px 60px rgba(0,0,0,0.8),
            0 0 60px rgba(212,175,55,0.15),
            inset 0 0 80px rgba(212,175,55,0.04),
            inset 0 1px 0 rgba(212,175,55,0.3)
          `,
        }}>
          {/* Paper texture lines */}
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} style={{
              position: "absolute",
              left: 0, right: 0,
              top: `${(i + 1) * 12}%`,
              height: 1,
              background: `linear-gradient(to right, transparent 10%, rgba(212,175,55,0.06) 50%, transparent 90%)`,
            }} />
          ))}
          {/* Embossed gold outer border */}
          <div style={{ position: "absolute", inset: 6, border: `1px solid rgba(212,175,55,0.4)`, borderRadius: 3 }} />
          <div style={{ position: "absolute", inset: 12, border: `0.5px solid rgba(212,175,55,0.2)`, borderRadius: 2 }} />
          {/* V-fold lines */}
          <svg style={{ position: "absolute", inset: 0 }} width="300" height="210">
            <polygon points="0,0 150,95 300,0" fill="none" stroke={GOLD} strokeWidth="1" opacity="0.5" />
            <polygon points="10,0 150,85 290,0" fill="none" stroke={GOLD_LIGHT} strokeWidth="0.4" opacity="0.25" />
            {/* Bottom V */}
            <polygon points="0,210 150,125 300,210" fill="none" stroke={GOLD} strokeWidth="0.8" opacity="0.3" />
            {/* Side panels */}
            <line x1="0" y1="0" x2="150" y2="95" stroke={GOLD} strokeWidth="0.5" opacity="0.2" />
            <line x1="300" y1="0" x2="150" y2="95" stroke={GOLD} strokeWidth="0.5" opacity="0.2" />
          </svg>
          {/* Corner ornaments */}
          {[
            { top: 8, left: 8 }, { top: 8, right: 8 },
            { bottom: 8, left: 8 }, { bottom: 8, right: 8 },
          ].map((pos, i) => (
            <div key={i} style={{ position: "absolute", ...pos, opacity: 0.4 }}>
              <IslamicGeometry size={28} opacity={1} />
            </div>
          ))}
          {/* Horizontal gold lines */}
          <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 1, background: `linear-gradient(to right, transparent, rgba(212,175,55,0.3), transparent)` }} />
        </div>

        {/* ── Envelope Flap ── */}
        <div style={{
          position: "absolute", top: 0, left: 0, width: 300,
          transformOrigin: "top center",
          transform: state === "opening" || state === "done" ? "rotateX(180deg)" : "rotateX(0deg)",
          transition: "transform 1.1s cubic-bezier(0.4,0,0.2,1) 0.3s",
          perspective: 800,
          zIndex: 2,
        }}>
          <svg width="300" height="100" viewBox="0 0 300 100">
            <defs>
              <linearGradient id="flapGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e1508" />
                <stop offset="100%" stopColor="#0f0c06" />
              </linearGradient>
            </defs>
            <polygon points="0,0 300,0 150,95" fill="url(#flapGrad)" stroke={GOLD} strokeWidth="2" />
            <polygon points="8,0 292,0 150,83" fill="none" stroke={GOLD_LIGHT} strokeWidth="0.5" opacity="0.4" />
            <polygon points="20,0 280,0 150,70" fill="none" stroke={GOLD} strokeWidth="0.3" opacity="0.2" />
          </svg>
        </div>

        {/* ── Wax Seal ── */}
        <div style={{
          position: "absolute",
          top: "46%", left: "50%",
          transform: `translate(-50%, -50%) ${state === "cracking" ? "scale(1.35) rotate(5deg)" : "scale(1)"}`,
          transition: "transform 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.4s",
          opacity: state === "opening" || state === "done" ? 0 : 1,
          zIndex: 4,
        }}>
          {/* Glow ring */}
          <div style={{
            position: "absolute",
            inset: -8,
            borderRadius: "50%",
            background: "transparent",
            boxShadow: `0 0 ${state === "cracking" ? 60 : 25}px rgba(212,175,55,0.5)`,
            transition: "box-shadow 0.3s",
          }} />
          <div style={{
            width: 76, height: 76, borderRadius: "50%",
            background: `radial-gradient(circle at 30% 28%, #c0000a, #6a0000 50%, #3a0000)`,
            border: `2.5px solid ${GOLD}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `
              0 0 30px rgba(180,0,0,0.7),
              0 0 60px rgba(212,175,55,0.25),
              inset 0 2px 4px rgba(255,255,255,0.1),
              inset 0 -2px 4px rgba(0,0,0,0.5)
            `,
            animation: state === "idle" ? "pulse-seal 2.5s ease-in-out infinite" : "none",
          }}>
            <span style={{ color: GOLD, fontSize: 26, fontFamily: "'Scheherazade New', serif", textShadow: `0 0 10px ${GOLD}` }}>﷽</span>
          </div>
          {/* Wax crack lines */}
          {state === "cracking" && crackLines.map((_, i) => (
            <div key={i} style={{
              position: "absolute",
              top: "50%", left: "50%",
              width: 2, height: 30 + i * 8,
              background: `linear-gradient(to bottom, ${GOLD_LIGHT}, transparent)`,
              transform: `rotate(${i * 60 + 30}deg) translateX(-50%)`,
              transformOrigin: "top center",
              animation: "crack-appear 0.4s ease-out forwards",
              opacity: 0.8,
            }} />
          ))}
        </div>

        {/* Rising invitation paper */}
        {(state === "opening" || state === "done") && (
          <div style={{
            position: "absolute",
            bottom: 0, left: 12, right: 12,
            height: 170,
            background: `linear-gradient(180deg, #f9f0d8 0%, #ede0b8 60%, #dcc89a 100%)`,
            borderRadius: "3px 3px 0 0",
            animation: "rise-paper 1s cubic-bezier(0.4,0,0.2,1) forwards",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            zIndex: 1,
            boxShadow: "0 -4px 20px rgba(0,0,0,0.3)",
          }}>
            <div style={{ color: GOLD_DARK, fontSize: 11, letterSpacing: 4, fontFamily: "'Cinzel', serif", marginBottom: 4 }}>
              WEDDING INVITATION
            </div>
            <div style={{ color: "#8B6914", fontSize: 18, fontFamily: "'Scheherazade New', serif" }}>﷽</div>
          </div>
        )}
      </div>

      {/* Confetti on crack */}
      <ConfettiCanvas active={state === "cracking"} />

      {/* Tap hint */}
      <div style={{
        marginTop: 44, color: GOLD, fontSize: 12, letterSpacing: 5,
        animation: state === "idle" ? "fade-pulse 2s ease-in-out infinite" : "none",
        opacity: state === "idle" ? 1 : 0,
        transition: "opacity 0.5s",
        fontFamily: "'Cinzel', serif",
        textTransform: "uppercase",
        textShadow: `0 0 20px rgba(212,175,55,0.5)`,
        zIndex: 2,
      }}>
        ✦ Tap To Open ✦
      </div>

      <style>{`
        @keyframes pulse-seal {
          0%,100%{box-shadow:0 0 25px rgba(180,0,0,0.6),0 0 50px rgba(212,175,55,0.2),0 0 0 0 rgba(212,175,55,0.3)}
          50%{box-shadow:0 0 40px rgba(180,0,0,0.9),0 0 70px rgba(212,175,55,0.4),0 0 0 14px rgba(212,175,55,0)}
        }
        @keyframes fade-pulse { 0%,100%{opacity:0.5} 50%{opacity:1} }
        @keyframes rise-paper { 0%{transform:translateY(100%)} 100%{transform:translateY(-22%)} }
        @keyframes crack-appear { 0%{opacity:0;transform:rotate(var(--r,30deg)) translateX(-50%) scaleY(0)} 100%{opacity:0.8;transform:rotate(var(--r,30deg)) translateX(-50%) scaleY(1)} }
        @keyframes glow-text { 0%{text-shadow:0 0 20px rgba(212,175,55,0.4)} 100%{text-shadow:0 0 60px rgba(212,175,55,0.9),0 0 90px rgba(212,175,55,0.4)} }
        @keyframes sway { 0%,100%{transform:rotate(-3deg)} 50%{transform:rotate(3deg)} }
        @keyframes float-particle {
          0%{transform:translateY(0) scale(1);opacity:0.2}
          100%{transform:translateY(-40px) scale(1.5);opacity:0.9}
        }
      `}</style>
    </div>
  );
}

/* ══════════════════════════════════════
   ARABIC CALLIGRAPHY HEADER + NAME REVEAL
══════════════════════════════════════ */
function ArabicHeader() {
  const [nameVisible, setNameVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setNameVisible(true), 800);
    return () => clearTimeout(t);
  }, []);

  return (
    <CinematicSection style={{
      textAlign: "center", padding: "70px 24px 50px",
      background: `linear-gradient(180deg, ${DEEP} 0%, #0f0c07 100%)`,
      position: "relative", overflow: "hidden",
    }}>
      <Particles count={30} />
      {/* Moonlight glow from top */}
      <div style={{
        position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
        width: 300, height: 300,
        background: "radial-gradient(ellipse, rgba(212,175,55,0.12) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Crescent */}
        <div style={{ fontSize: 52, marginBottom: 10, animation: "sway 5s ease-in-out infinite", display: "inline-block", filter: `drop-shadow(0 0 20px ${GOLD})` }}>☪</div>
        {/* Bismillah */}
        <div style={{
          color: GOLD, fontSize: 30, fontFamily: "'Scheherazade New', serif",
          lineHeight: 1.8, marginBottom: 20,
          textShadow: `0 0 40px ${GOLD}, 0 0 80px rgba(212,175,55,0.3)`,
          animation: "glow-text 3s ease-in-out infinite alternate",
        }}>
          بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم
        </div>
        {/* Ornamental divider */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 36 }}>
          <div style={{ height: 1, width: 70, background: `linear-gradient(to right, transparent, ${GOLD})` }} />
          <span style={{ color: GOLD, fontSize: 20, textShadow: `0 0 12px ${GOLD}` }}>✦</span>
          <div style={{ height: 1, width: 70, background: `linear-gradient(to left, transparent, ${GOLD})` }} />
        </div>
        {/* Names — reveal with Bismillah sound already playing */}
        <div style={{
          color: GOLD_LIGHT, fontSize: 11, letterSpacing: 6, fontFamily: "'Cinzel', serif",
          marginBottom: 16, opacity: 0.7,
        }}>WITH THE BLESSINGS OF ALLAH</div>
        <div style={{
          color: "#fff", fontSize: 30, fontFamily: "'Cormorant Garamond', serif",
          fontWeight: 700, lineHeight: 1.4, marginBottom: 8,
          opacity: nameVisible ? 1 : 0,
          transform: nameVisible ? "translateY(0)" : "translateY(24px)",
          transition: "opacity 1.2s ease 0.2s, transform 1.2s ease 0.2s",
          textShadow: `0 0 30px rgba(212,175,55,0.4)`,
        }}>
          Shaik Thouhida
        </div>
        <div style={{ color: GOLD, fontSize: 24, fontFamily: "'Scheherazade New', serif", marginBottom: 8, opacity: nameVisible ? 1 : 0, transition: "opacity 1s 0.6s" }}>❧</div>
        <div style={{
          color: "#fff", fontSize: 30, fontFamily: "'Cormorant Garamond', serif",
          fontWeight: 700, lineHeight: 1.4, marginBottom: 24,
          opacity: nameVisible ? 1 : 0,
          transform: nameVisible ? "translateY(0)" : "translateY(24px)",
          transition: "opacity 1.2s ease 0.9s, transform 1.2s ease 0.9s",
          textShadow: `0 0 30px rgba(212,175,55,0.4)`,
        }}>
          Shaik Gouse Basaha
        </div>
        <div style={{
          color: GOLD, fontSize: 13, letterSpacing: 3, fontFamily: "'Cinzel', serif",
          opacity: nameVisible ? 0.8 : 0, transition: "opacity 1s ease 1.5s",
          fontStyle: "italic",
        }}>
          Under Allah's Blessings, Two Hearts Become One
        </div>
      </div>
    </CinematicSection>
  );
}

/* ══════════════════════════════════════
   FAMILY SECTION
══════════════════════════════════════ */
function FamilySection() {
  return (
    <CinematicSection style={{
      background: "#0d0b08",
      padding: "40px 24px",
      borderTop: `1px solid rgba(212,175,55,0.2)`,
      borderBottom: `1px solid rgba(212,175,55,0.2)`,
    }}>
      <div style={{ display: "flex", justifyContent: "space-around", gap: 16 }}>
        {[
          { title: "Bride's Family", people: ["Shaik Thouhida", "D/o Rabbani Basha", "& Meharun"] },
          { title: "Groom's Family", people: ["Shaik Gouse Basaha", "S/o Shaik Karimulla", "& Shaik Masthanamma"] },
        ].map((fam, i) => (
          <div key={i} style={{ textAlign: "center", flex: 1 }}>
            <div style={{ color: GOLD, fontSize: 10, letterSpacing: 3, fontFamily: "'Cinzel', serif", marginBottom: 12, opacity: 0.7 }}>
              {fam.title.toUpperCase()}
            </div>
            <div style={{
              border: `1px solid rgba(212,175,55,0.3)`,
              borderRadius: 6, padding: "16px 12px",
              background: "rgba(212,175,55,0.03)",
              position: "relative",
            }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(to right, transparent, ${GOLD}, transparent)` }} />
              {fam.people.map((p, j) => (
                <div key={j} style={{
                  color: j === 0 ? GOLD_LIGHT : "rgba(255,255,255,0.55)",
                  fontSize: j === 0 ? 15 : 11,
                  fontFamily: j === 0 ? "'Cormorant Garamond', serif" : "'Cinzel', serif",
                  fontWeight: j === 0 ? 700 : 400,
                  lineHeight: 1.7,
                }}>
                  {p}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </CinematicSection>
  );
}

/* ══════════════════════════════════════
   SCRATCH CARD — with confetti + sound
══════════════════════════════════════ */
function ScratchCard() {
  const canvasRef = useRef(null);
  const [scratched, setScratched] = useState(false);
  const [burst, setBurst] = useState(false);
  const [showSaveDate, setShowSaveDate] = useState(false);
  const isDrawing = useRef(false);
  const scratchedPct = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    // Gold scratch surface
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#C9A227");
    grad.addColorStop(0.5, "#F0D060");
    grad.addColorStop(1, "#A07820");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Diagonal hatching
    ctx.strokeStyle = GOLD_DARK;
    ctx.lineWidth = 0.6;
    for (let x = 0; x < canvas.width; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 30, canvas.height); ctx.stroke();
    }
    // Text
    ctx.font = "bold 14px Cinzel, serif";
    ctx.fillStyle = GOLD_DARK;
    ctx.textAlign = "center";
    ctx.fillText("✦  Scratch To Reveal  ✦", canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = "11px Cinzel, serif";
    ctx.fillText("Save The Date", canvas.width / 2, canvas.height / 2 + 14);
  }, []);

  const scratch = useCallback((e) => {
    if (!isDrawing.current || scratched) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = ((e.clientX || e.touches?.[0]?.clientX) - rect.left) * scaleX;
    const y = ((e.clientY || e.touches?.[0]?.clientY) - rect.top) * scaleY;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.fill();
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 128) transparent++;
    }
    scratchedPct.current = (transparent / (data.length / 4)) * 100;
    if (scratchedPct.current > 52 && !scratched) {
      setScratched(true);
      setBurst(true);
      setShowSaveDate(true);
      AudioEngine.playCelebration();
      setTimeout(() => setBurst(false), 2000);
    }
  }, [scratched]);

  return (
    <CinematicSection style={{
      background: "#0d0b08", padding: "40px 24px",
      borderBottom: `1px solid rgba(212,175,55,0.15)`,
    }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ color: GOLD, fontSize: 11, letterSpacing: 4, fontFamily: "'Cinzel', serif", opacity: 0.7 }}>
          SCRATCH TO REVEAL
        </div>
        <div style={{ color: "#fff", fontSize: 22, fontFamily: "'Cormorant Garamond', serif", marginTop: 6 }}>
          Save The Date
        </div>
      </div>

      <div style={{ position: "relative", maxWidth: 320, margin: "0 auto" }}>
        {/* Beneath layer */}
        <div style={{
          background: `linear-gradient(135deg, #1a1208 0%, #0d0b08 100%)`,
          border: `1.5px solid ${GOLD}`,
          borderRadius: 10,
          padding: "28px 24px",
          textAlign: "center",
          minHeight: 180,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 18,
          position: "relative",
          overflow: "hidden",
          boxShadow: scratched ? `0 0 40px rgba(212,175,55,0.3), 0 0 80px rgba(212,175,55,0.1)` : "none",
          transition: "box-shadow 1s",
        }}>
          {burst && <ConfettiCanvas active={burst} />}
          {[
            { label: "Haldi Ceremony", date: "6th June 2026", icon: "🌼" },
            { label: "Nikah Ceremony", date: "7th June 2026", icon: "🕌" },
          ].map((ev, i) => (
            <div key={i}>
              <div style={{ fontSize: 24, marginBottom: 4 }}>{ev.icon}</div>
              <div style={{ color: GOLD, fontSize: 10, letterSpacing: 3, fontFamily: "'Cinzel', serif" }}>
                {ev.label.toUpperCase()}
              </div>
              <div style={{
                color: "#fff", fontSize: 24,
                fontFamily: "'Cormorant Garamond', serif", fontWeight: 700,
                textShadow: `0 0 25px ${GOLD}`,
              }}>{ev.date}</div>
            </div>
          ))}
          {showSaveDate && (
            <div style={{
              color: GOLD_LIGHT,
              fontSize: 13, letterSpacing: 5,
              fontFamily: "'Cinzel', serif",
              animation: "glow-save-date 2s ease-out forwards",
              textShadow: `0 0 20px ${GOLD}`,
            }}>
              ✦ SAVE THE DATE ✦
            </div>
          )}
        </div>

        {/* Scratch canvas overlay */}
        {!scratched && (
          <canvas
            ref={canvasRef}
            width={320}
            height={180}
            onMouseDown={() => (isDrawing.current = true)}
            onMouseUp={() => (isDrawing.current = false)}
            onMouseMove={scratch}
            onTouchStart={(e) => { e.preventDefault(); isDrawing.current = true; }}
            onTouchEnd={() => (isDrawing.current = false)}
            onTouchMove={(e) => { e.preventDefault(); scratch(e); }}
            style={{
              position: "absolute", inset: 0,
              borderRadius: 10, cursor: "crosshair",
              touchAction: "none",
              width: "100%", height: "100%",
              boxShadow: `0 0 30px rgba(212,175,55,0.2)`,
            }}
          />
        )}
      </div>
      <style>{`
        @keyframes glow-save-date {
          0%{opacity:0;transform:scale(0.8);filter:blur(4px)}
          50%{opacity:1;transform:scale(1.05);filter:blur(0)}
          100%{opacity:1;transform:scale(1);filter:blur(0)}
        }
      `}</style>
    </CinematicSection>
  );
}

/* ══════════════════════════════════════
   COUNTDOWN TIMER
══════════════════════════════════════ */
function CountdownTimer() {
  const NIKAH_DATE = new Date("June 7, 2026 00:00:00").getTime();

  const [time, setTime] = useState({
    days: 0,
    hours: 0,
    mins: 0,
    secs: 0,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const diff = NIKAH_DATE - now;

      if (diff <= 0) return;

      setTime({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
        secs: Math.floor((diff % 60000) / 1000),
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const boxStyle = {
    width: 85,
    height: 110,
    borderRadius: 18,
    background:
      "linear-gradient(180deg, rgba(20,15,5,0.95), rgba(5,5,5,0.95))",
    border: "1px solid rgba(212,175,55,0.25)",
    backdropFilter: "blur(12px)",
    position: "relative",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    boxShadow: `
      0 0 35px rgba(212,175,55,0.08),
      inset 0 1px 0 rgba(255,255,255,0.08),
      inset 0 -10px 20px rgba(0,0,0,0.5)
    `,
    animation: "pulseGlow 3s infinite ease-in-out",
  };

  const renderUnit = (value, label) => (
    <div style={boxStyle}>
      {/* Suspense Glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at top, rgba(212,175,55,0.18), transparent 65%)",
          animation: "shimmer 4s infinite",
        }}
      />

      {/* Number */}
      <div
        style={{
          fontSize: 42,
          color: "#f7d774",
          fontFamily: "'Cinzel', serif",
          fontWeight: 700,
          textShadow: `
            0 0 10px rgba(212,175,55,0.8),
            0 0 25px rgba(212,175,55,0.5)
          `,
          transform: "translateY(-4px)",
        }}
      >
        {String(value).padStart(2, "0")}
      </div>

      {/* Label */}
      <div
        style={{
          fontSize: 9,
          letterSpacing: 4,
          color: "rgba(255,255,255,0.45)",
          marginTop: 6,
          fontFamily: "'Cinzel', serif",
        }}
      >
        {label}
      </div>

      {/* Bottom Glow */}
      <div
        style={{
          position: "absolute",
          bottom: -30,
          width: 90,
          height: 50,
          background: "rgba(212,175,55,0.18)",
          filter: "blur(30px)",
        }}
      />
    </div>
  );

  return (
    <section
      style={{
        padding: "90px 20px",
        background:
          "radial-gradient(circle at center, #120d04 0%, #050300 100%)",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Floating particles */}
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 3,
            height: 3,
            borderRadius: "50%",
            background: "rgba(212,175,55,0.5)",
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animation: `float ${4 + Math.random() * 5}s infinite ease-in-out`,
          }}
        />
      ))}

      {/* Heading */}
      <div
        style={{
          color: "#D4AF37",
          fontSize: 12,
          letterSpacing: 6,
          marginBottom: 14,
          fontFamily: "'Cinzel', serif",
          opacity: 0.75,
        }}
      >
        THE WAIT IS ALMOST OVER
      </div>

      <h2
        style={{
          color: "#fff",
          fontSize: 34,
          marginBottom: 20,
          fontFamily: "'Cormorant Garamond', serif",
          textShadow: "0 0 25px rgba(212,175,55,0.25)",
        }}
      >
        Countdown To The Royal Nikah
      </h2>

      <p
        style={{
          color: "rgba(255,255,255,0.55)",
          marginBottom: 50,
          fontStyle: "italic",
          letterSpacing: 1,
        }}
      >
        Every second brings two souls closer under Allah’s blessings
      </p>

      {/* Timer */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        {renderUnit(time.days, "DAYS")}
        {renderUnit(time.hours, "HRS")}
        {renderUnit(time.mins, "MIN")}
        {renderUnit(time.secs, "SEC")}
      </div>

      {/* CSS animations */}
      <style>
        {`
          @keyframes pulseGlow {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-4px); }
            100% { transform: translateY(0px); }
          }

          @keyframes shimmer {
            0% { opacity: 0.3; transform: translateY(-10px); }
            50% { opacity: 0.7; }
            100% { opacity: 0.3; transform: translateY(10px); }
          }

          @keyframes float {
            0% { transform: translateY(0px); opacity: 0.2; }
            50% { transform: translateY(-20px); opacity: 1; }
            100% { transform: translateY(0px); opacity: 0.2; }
          }
        `}
      </style>
    </section>
  );
}

/* ══════════════════════════════════════
   HALDI EVENT CARD
   Golden yellow, floral, turmeric luxury
══════════════════════════════════════ */
function HaldiCard() {
  return (
    <CinematicSection style={{ padding: "0 0 0 0" }}>
      <div style={{
        margin: "0 16px",
        borderRadius: 14,
        overflow: "hidden",
        border: `2px solid ${HALDI_GOLD}`,
        background: `linear-gradient(160deg, #1a1000 0%, #0f0900 40%, #1a1200 80%, #0d0a00 100%)`,
        position: "relative",
        boxShadow: `0 0 50px rgba(255,179,0,0.2), 0 0 100px rgba(255,140,0,0.08), inset 0 0 60px rgba(255,179,0,0.04)`,
      }}>
        {/* Warm light top */}
        <div style={{
          position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
          width: "80%", height: 200,
          background: "radial-gradient(ellipse, rgba(255,180,0,0.18) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        {/* Floral glow corners */}
        {[{ top: 0, left: 0 }, { top: 0, right: 0 }, { bottom: 0, left: 0 }, { bottom: 0, right: 0 }].map((pos, i) => (
          <div key={i} style={{
            position: "absolute", ...pos,
            width: 80, height: 80,
            background: `radial-gradient(circle, rgba(255,180,0,0.15) 0%, transparent 70%)`,
            pointerEvents: "none",
          }} />
        ))}
        {/* Gold top line */}
        <div style={{ height: 3, background: `linear-gradient(to right, transparent, ${HALDI_GOLD}, ${HALDI_WARM}, ${HALDI_GOLD}, transparent)` }} />

        <div style={{ padding: "32px 24px 36px", position: "relative", zIndex: 1 }}>
          {/* Icon */}
          <div style={{ fontSize: 52, textAlign: "center", marginBottom: 16, filter: `drop-shadow(0 0 20px rgba(255,180,0,0.8))`, animation: "sway 4s ease-in-out infinite" }}>🌼</div>
          {/* Arabic */}
          <div style={{ color: HALDI_GOLD, fontSize: 22, fontFamily: "'Scheherazade New', serif", textAlign: "center", marginBottom: 6, textShadow: `0 0 20px ${HALDI_GOLD}` }}>
            حفل الكركم
          </div>
          {/* Title */}
          <div style={{ color: "#FFF3C0", fontSize: 28, fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, textAlign: "center", marginBottom: 6, textShadow: `0 0 20px rgba(255,180,0,0.5)` }}>
            Haldi Ceremony
          </div>
          {/* Date pill */}
          <div style={{
            display: "inline-flex", margin: "0 auto 16px",
            background: "rgba(255,180,0,0.1)",
            border: `1px solid rgba(255,180,0,0.4)`,
            borderRadius: 20, padding: "6px 20px",
            color: HALDI_GOLD, fontSize: 12, letterSpacing: 3, fontFamily: "'Cinzel', serif",
            justifyContent: "center", width: "100%",
          }}>
            Saturday, 6th April 2026
          </div>
          {/* Description */}
          <div style={{
            color: "rgba(255,240,180,0.55)", fontSize: 14,
            fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic",
            textAlign: "center", lineHeight: 1.7,
          }}>
            A joyous celebration of love, colour, and blessings before the sacred union. Let the golden turmeric glow light the path to forever.
          </div>
          {/* Floral divider */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 20 }}>
            <div style={{ height: 1, flex: 1, background: `linear-gradient(to right, transparent, ${HALDI_GOLD})` }} />
            <span style={{ color: HALDI_GOLD, fontSize: 16 }}>🌼</span>
            <div style={{ height: 1, flex: 1, background: `linear-gradient(to left, transparent, ${HALDI_GOLD})` }} />
          </div>
        </div>
        {/* Bottom warm line */}
        <div style={{ height: 2, background: `linear-gradient(to right, transparent, ${HALDI_WARM}, ${HALDI_GOLD}, ${HALDI_WARM}, transparent)` }} />
      </div>
    </CinematicSection>
  );
}

/* ══════════════════════════════════════
   NIKAH EVENT CARD
   Royal Islamic — black, gold, crescent
══════════════════════════════════════ */
function NikahCard() {
  return (
    <CinematicSection style={{ padding: "0 0 0 0" }}>
      <div style={{
        margin: "0 16px",
        borderRadius: 14,
        overflow: "hidden",
        border: `2px solid ${GOLD}`,
        background: `linear-gradient(160deg, #080810 0%, #05050d 40%, #080814 80%, #040410 100%)`,
        position: "relative",
        boxShadow: `0 0 50px rgba(212,175,55,0.25), 0 0 100px rgba(100,80,200,0.05), inset 0 0 80px rgba(212,175,55,0.04)`,
      }}>
        {/* Star field bg */}
        {Array.from({ length: 20 }, (_, i) => (
          <div key={i} style={{
            position: "absolute",
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: 2, height: 2,
            borderRadius: "50%",
            background: "#fff",
            opacity: Math.random() * 0.4 + 0.1,
            animation: `fade-pulse ${2 + Math.random() * 3}s ease-in-out ${Math.random() * 3}s infinite`,
          }} />
        ))}
        {/* Mosque glow */}
        <div style={{
          position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)",
          width: "90%", height: 150,
          background: "radial-gradient(ellipse, rgba(212,175,55,0.15) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        {/* Gold top line */}
        <div style={{ height: 3, background: `linear-gradient(to right, transparent, ${GOLD_DARK}, ${GOLD}, ${GOLD_DARK}, transparent)` }} />

        <div style={{ padding: "32px 24px 36px", position: "relative", zIndex: 1 }}>
          {/* Crescent + mosque */}
          <div style={{ textAlign: "center", marginBottom: 14 }}>
            <span style={{ fontSize: 48, filter: `drop-shadow(0 0 25px ${GOLD})`, animation: "sway 6s ease-in-out infinite" }}>🕌</span>
          </div>
          {/* Arabic */}
          <div style={{ color: GOLD, fontSize: 22, fontFamily: "'Scheherazade New', serif", textAlign: "center", marginBottom: 6, textShadow: `0 0 20px ${GOLD}` }}>
            عقد النكاح
          </div>
          {/* Title */}
          <div style={{ color: GOLD_LIGHT, fontSize: 30, fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, textAlign: "center", marginBottom: 6, textShadow: `0 0 30px rgba(212,175,55,0.6)` }}>
            Nikah Ceremony
          </div>
          {/* Date pill */}
          <div style={{
            display: "inline-flex", margin: "0 auto 16px",
            background: "rgba(212,175,55,0.08)",
            border: `1px solid rgba(212,175,55,0.4)`,
            borderRadius: 20, padding: "6px 20px",
            color: GOLD, fontSize: 12, letterSpacing: 3, fontFamily: "'Cinzel', serif",
            justifyContent: "center", width: "100%",
          }}>
            Sunday, 7th June 2026
          </div>
          {/* Islamic geometric decoration */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16, opacity: 0.3 }}>
            <IslamicGeometry size={60} opacity={1} />
          </div>
          {/* Description */}
          <div style={{
            color: "rgba(212,175,55,0.45)", fontSize: 14,
            fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic",
            textAlign: "center", lineHeight: 1.7,
          }}>
            The sacred union blessed by Allah — a covenant of love, devotion, and eternity written in the stars above.
          </div>
          {/* Crescent divider */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 20 }}>
            <div style={{ height: 1, flex: 1, background: `linear-gradient(to right, transparent, ${GOLD})` }} />
            <span style={{ color: GOLD, fontSize: 16 }}>☽</span>
            <div style={{ height: 1, flex: 1, background: `linear-gradient(to left, transparent, ${GOLD})` }} />
          </div>
        </div>
        <div style={{ height: 2, background: `linear-gradient(to right, transparent, ${GOLD_DARK}, ${GOLD}, ${GOLD_DARK}, transparent)` }} />
      </div>
    </CinematicSection>
  );
}

/* ══════════════════════════════════════
   EVENTS SECTION WRAPPER
══════════════════════════════════════ */
function EventsSection() {
  return (
    <div style={{ background: "#0d0b08", padding: "44px 0", borderBottom: `1px solid rgba(212,175,55,0.15)` }}>
      <CinematicSection>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ color: GOLD, fontSize: 11, letterSpacing: 4, fontFamily: "'Cinzel', serif", opacity: 0.7 }}>
            SACRED CELEBRATIONS
          </div>
          <div style={{ color: "#fff", fontSize: 24, fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, marginTop: 10 }}>Our Wedding Events</div>
        </div>
      </CinematicSection>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <HaldiCard />
        <NikahCard />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   VENUE SECTION
══════════════════════════════════════ */
function VenueSection() {
  return (
    <CinematicSection style={{
      background: "#0a0704", padding: "44px 24px",
      borderBottom: `1px solid rgba(212,175,55,0.15)`,
    }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ color: GOLD, fontSize: 11, letterSpacing: 4, fontFamily: "'Cinzel', serif", opacity: 0.7 }}>VENUE</div>
        <div style={{ color: "#fff", fontSize: 24, fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, marginTop: 8 }}>Join Us Here</div>
      </div>
      <div style={{
        border: `1.5px solid rgba(212,175,55,0.4)`,
        borderRadius: 10, padding: "28px 24px",
        background: "rgba(212,175,55,0.03)",
        textAlign: "center", position: "relative", overflow: "hidden",
        marginBottom: 20,
        boxShadow: `0 0 40px rgba(212,175,55,0.06)`,
      }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(to right, transparent, ${GOLD}, transparent)` }} />
        <div style={{ fontSize: 36, marginBottom: 14, animation: "pin-bounce 2.5s ease-in-out infinite" }}>📍</div>
        <div style={{ color: GOLD_LIGHT, fontSize: 22, fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, marginBottom: 8 }}>
          Peershaeb Peta
        </div>
        <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, fontFamily: "'Cinzel', serif", letterSpacing: 1 }}>
          Anathasagram, Nellore
        </div>
      </div>
      <a
        href="https://maps.app.goo.gl/6c2Cae3KahG2XPo87"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
          background: `linear-gradient(135deg, ${GOLD_DARK}, ${GOLD})`,
          color: DEEP, padding: "16px 24px", borderRadius: 8,
          textDecoration: "none", fontFamily: "'Cinzel', serif",
          fontSize: 12, letterSpacing: 2, fontWeight: 700,
          width: "100%", boxSizing: "border-box",
          boxShadow: `0 0 30px rgba(212,175,55,0.35)`,
        }}
      >
        🗺 OPEN IN GOOGLE MAPS
      </a>
      <style>{`@keyframes pin-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }`}</style>
    </CinematicSection>
  );
}

/* ══════════════════════════════════════
   CINEMATIC IMAGE GALLERY
   Royal Muslim wedding aesthetic
══════════════════════════════════════ */
function GallerySection() {
  const panels = [
    {
      bg: "linear-gradient(135deg, #120a00 0%, #2a1a00 35%, #1a1000 65%, #0d0800 100%)",
      symbol: "☽",
      title: "Royal Nikah Stage",
      subtitle: "Where two souls unite under Allah's light",
      warmGrade: true,
    },
    {
      bg: "linear-gradient(135deg, #0a0510 0%, #14082a 40%, #0a0518 100%)",
      symbol: "🕌",
      title: "Mughal Palace Blessings",
      subtitle: "An evening of golden lanterns & divine grace",
      warmGrade: false,
    },
    {
      bg: "linear-gradient(135deg, #0f0c02 0%, #201800 50%, #100d00 100%)",
      symbol: "﷽",
      title: "Sacred Union",
      subtitle: "A bond eternal, written in the stars above",
      warmGrade: true,
    },
  ];

  return (
    <div style={{ background: "#0d0b08", padding: "44px 20px", borderBottom: `1px solid rgba(212,175,55,0.15)` }}>
      <CinematicSection>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ color: GOLD, fontSize: 11, letterSpacing: 4, fontFamily: "'Cinzel', serif", opacity: 0.7 }}>OUR STORY</div>
          <div style={{ color: "#fff", fontSize: 24, fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, marginTop: 10 }}>
            A Love Written in the Stars
          </div>
        </div>
      </CinematicSection>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {panels.map((p, i) => (
          <CinematicSection key={i} delay={i * 0.15}>
            <CinematicImagePanel {...p} />
          </CinematicSection>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   ENDING / DUA SECTION — with fireworks
══════════════════════════════════════ */
function EndingSection() {
  const [fireworks, setFireworks] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setFireworks(true), 400);
          setTimeout(() => setFireworks(false), 3000);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{
      background: DEEP, padding: "70px 24px 50px",
      textAlign: "center", position: "relative", overflow: "hidden",
    }}>
      {/* Moonlight glow */}
      <div style={{
        position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", height: 250,
        background: "radial-gradient(ellipse, rgba(212,175,55,0.1) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
      <Particles count={50} />
      {fireworks && <ConfettiCanvas active={fireworks} />}

      {/* Spark bursts */}
      {fireworks && [
        { x: "20%", y: "15%" }, { x: "75%", y: "20%" },
        { x: "50%", y: "10%" }, { x: "35%", y: "30%" },
      ].map((pos, i) => (
        <div key={i} style={{ position: "absolute", left: pos.x, top: pos.y }}>
          <SparkBurst x={0} y={0} active={fireworks} />
        </div>
      ))}

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Islamic star */}
        <div style={{ fontSize: 40, marginBottom: 24, animation: "sway 6s ease-in-out infinite", filter: `drop-shadow(0 0 20px ${GOLD})` }}>✦</div>

        {/* Glowing Arabic Dua */}
        <div style={{
          color: GOLD, fontSize: 26, fontFamily: "'Scheherazade New', serif",
          lineHeight: 2.2, marginBottom: 20,
          textShadow: `0 0 40px rgba(212,175,55,0.7), 0 0 80px rgba(212,175,55,0.3)`,
          animation: "glow-dua 3s ease-in-out infinite alternate",
        }}>
          رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ
        </div>
        <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 13, fontStyle: "italic", fontFamily: "'Cormorant Garamond', serif", marginBottom: 40, lineHeight: 1.7 }}>
          "Our Lord, grant us from among our wives and offspring comfort to our eyes"
        </div>

        <div style={{ height: 1, background: `linear-gradient(to right, transparent, ${GOLD}, transparent)`, marginBottom: 40 }} />

        <div style={{ color: GOLD, fontSize: 10, letterSpacing: 6, fontFamily: "'Cinzel', serif", opacity: 0.6, marginBottom: 20 }}>
          WITH LOVE & PRAYERS
        </div>
        {/* Final line — cinematic fade in */}
        <div style={{
          color: "#fff", fontSize: 26,
          fontFamily: "'Cormorant Garamond', serif",
          lineHeight: 1.6, marginBottom: 36, fontWeight: 700,
          textShadow: `0 0 30px rgba(212,175,55,0.3)`,
          animation: "name-reveal 2s ease-out forwards",
        }}>
          Awaiting Your Presence & Blessings
        </div>

        <div style={{ color: GOLD, fontSize: 30, fontFamily: "'Scheherazade New', serif", marginBottom: 12, opacity: 0.6 }}>❧ ✦ ❧</div>
        <div style={{ color: "rgba(255,255,255,0.2)", fontSize: 11, fontFamily: "'Cinzel', serif", letterSpacing: 2 }}>
          Thouhida & Gouse Basaha
        </div>
      </div>

      <style>{`
        @keyframes glow-dua { 0%{text-shadow:0 0 30px rgba(212,175,55,0.4)} 100%{text-shadow:0 0 70px rgba(212,175,55,0.9),0 0 120px rgba(212,175,55,0.4)} }
        @keyframes name-reveal { 0%{opacity:0;transform:translateY(20px)} 100%{opacity:1;transform:translateY(0)} }
      `}</style>
    </div>
  );
}

/* ══════════════════════════════════════
   FLOATING WHATSAPP BUTTON
══════════════════════════════════════ */
function WhatsAppButton() {
  const msg = encodeURIComponent("Assalamu Alaikum, I confirm my presence for the wedding celebration.");
  return (
    <a
      href={`https://wa.me/916305568430?text=${msg}`}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        position: "fixed", bottom: 24, right: 20, zIndex: 100,
        background: "linear-gradient(135deg, #1ebe5d, #25D366)",
        width: 60, height: 60, borderRadius: "50%",
        display: "flex", alignItems: "center", justifyContent: "center",
        textDecoration: "none",
        boxShadow: "0 4px 25px rgba(37,211,102,0.6)",
        animation: "wa-pulse 2.5s ease-in-out infinite",
        fontSize: 28,
      }}
    >
      💬
      <style>{`@keyframes wa-pulse { 0%,100%{box-shadow:0 4px 20px rgba(37,211,102,0.5),0 0 0 0 rgba(37,211,102,0.4)} 50%{box-shadow:0 4px 30px rgba(37,211,102,0.7),0 0 0 14px rgba(37,211,102,0)} }`}</style>
    </a>
  );
}

/* ══════════════════════════════════════
   MAIN APP
══════════════════════════════════════ */
export default function WeddingInvitation() {
  const [opened, setOpened] = useState(false);
  const ambientRef = useRef([]);

  const handleOpen = useCallback(() => {
    setOpened(true);
    // Start soft ambient music after opening
    setTimeout(() => {
      ambientRef.current = AudioEngine.playAmbient();
    }, 1200);
    // Fade ambient out after 12 seconds
    setTimeout(() => {
      AudioEngine.stopNodes(ambientRef.current);
    }, 14000);
  }, []);

  return (
    <div style={{
      fontFamily: "'Cinzel', serif",
      background: DEEP,
      minHeight: "100vh",
      maxWidth: 480,
      margin: "0 auto",
      position: "relative",
      overflowX: "hidden",
      // Mobile story scroll
      scrollSnapType: "none",
    }}>
      {/* Google Fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Scheherazade+New:wght@400;700&display=swap"
        rel="stylesheet"
      />

      {!opened ? (
        <EnvelopeScene onOpen={handleOpen} />
      ) : (
        <div style={{ animation: "fade-in-page 1.4s ease-out" }}>
          <ArabicHeader />
          <FamilySection />
          <ScratchCard />
          <CountdownTimer />
          <EventsSection />
          <VenueSection />
          <GallerySection />
          <EndingSection />
          <WhatsAppButton />
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Scheherazade+New:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { background: ${DEEP}; overflow-x: hidden; }
        @keyframes fade-in-page { 0%{opacity:0;transform:scale(0.97)} 100%{opacity:1;transform:scale(1)} }
        @keyframes sway { 0%,100%{transform:rotate(-4deg)} 50%{transform:rotate(4deg)} }
        @keyframes glow-text { 0%{text-shadow:0 0 20px ${GOLD}} 100%{text-shadow:0 0 60px ${GOLD},0 0 90px rgba(212,175,55,0.4)} }
        @keyframes fade-pulse { 0%,100%{opacity:0.45} 50%{opacity:1} }
        @keyframes float-particle {
          0%{transform:translateY(0px) scale(1);opacity:0.15}
          100%{transform:translateY(-45px) scale(1.6);opacity:0.85}
        }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: ${DEEP}; }
        ::-webkit-scrollbar-thumb { background: ${GOLD_DARK}; border-radius: 2px; }
        /* Smooth scroll for iOS */
        * { -webkit-overflow-scrolling: touch; }
      `}</style>
    </div>
  );
}