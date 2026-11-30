interface StarSpec {
  id: string;
  top: string;
  left: string;
  size: number;
  color: string;
  glow: string;
  duration: string;
  delay: string;
  desktopOnly?: boolean;
}

interface ParticleSpec {
  id: string;
  top: string;
  left: string;
  size: number;
  color: string;
  glow: string;
  duration: string;
  delay: string;
  desktopOnly?: boolean;
}

const GLOWING_STARS: StarSpec[] = [
  { id: "st-1", top: "10%", left: "18%", size: 12, color: "#67e8f9", glow: "rgba(34,211,238,0.85)", duration: "9s", delay: "0s" },
  { id: "st-2", top: "24%", left: "78%", size: 10, color: "#f472b6", glow: "rgba(244,114,182,0.85)", duration: "12s", delay: "1.6s" },
  { id: "st-3", top: "62%", left: "14%", size: 11, color: "#c084fc", glow: "rgba(192,132,252,0.85)", duration: "10.5s", delay: "3.1s" },
  { id: "st-4", top: "78%", left: "84%", size: 13, color: "#60a5fa", glow: "rgba(96,165,250,0.85)", duration: "13s", delay: "2.2s" },
  { id: "st-5", top: "38%", left: "52%", size: 9, color: "#a5f3fc", glow: "rgba(165,243,252,0.8)", duration: "11s", delay: "4.4s", desktopOnly: true },
  { id: "st-6", top: "14%", left: "58%", size: 8, color: "#e879f9", glow: "rgba(232,121,249,0.8)", duration: "14s", delay: "0.9s", desktopOnly: true },
  { id: "st-7", top: "86%", left: "44%", size: 10, color: "#67e8f9", glow: "rgba(34,211,238,0.8)", duration: "12.5s", delay: "5.1s", desktopOnly: true },
  { id: "st-8", top: "48%", left: "88%", size: 9, color: "#c084fc", glow: "rgba(192,132,252,0.8)", duration: "10s", delay: "2.8s", desktopOnly: true },
];

const NEON_PARTICLES: ParticleSpec[] = [
  { id: "pt-1", top: "20%", left: "28%", size: 3.5, color: "#67e8f9", glow: "0 0 10px rgba(34,211,238,0.9)", duration: "13s", delay: "0s" },
  { id: "pt-2", top: "36%", left: "12%", size: 3, color: "#f472b6", glow: "0 0 10px rgba(244,114,182,0.9)", duration: "16s", delay: "2.5s" },
  { id: "pt-3", top: "52%", left: "72%", size: 4, color: "#a855f7", glow: "0 0 12px rgba(168,85,247,0.9)", duration: "15s", delay: "1.2s" },
  { id: "pt-4", top: "74%", left: "34%", size: 3, color: "#60a5fa", glow: "0 0 10px rgba(96,165,250,0.9)", duration: "14s", delay: "4.1s" },
  { id: "pt-5", top: "82%", left: "66%", size: 3.5, color: "#67e8f9", glow: "0 0 10px rgba(34,211,238,0.9)", duration: "17s", delay: "3.2s" },
  { id: "pt-6", top: "28%", left: "90%", size: 3, color: "#e879f9", glow: "0 0 10px rgba(232,121,249,0.9)", duration: "15.5s", delay: "6s" },
  { id: "pt-7", top: "16%", left: "42%", size: 2.5, color: "#93c5fd", glow: "0 0 8px rgba(147,197,253,0.9)", duration: "12.5s", delay: "1.8s", desktopOnly: true },
  { id: "pt-8", top: "44%", left: "38%", size: 3, color: "#f472b6", glow: "0 0 10px rgba(244,114,182,0.85)", duration: "18s", delay: "5.4s", desktopOnly: true },
  { id: "pt-9", top: "66%", left: "54%", size: 3.5, color: "#67e8f9", glow: "0 0 12px rgba(34,211,238,0.9)", duration: "14.5s", delay: "7.2s", desktopOnly: true },
  { id: "pt-10", top: "88%", left: "18%", size: 3, color: "#c084fc", glow: "0 0 10px rgba(192,132,252,0.85)", duration: "16.5s", delay: "3.8s", desktopOnly: true },
  { id: "pt-11", top: "32%", left: "62%", size: 2.5, color: "#67e8f9", glow: "0 0 8px rgba(34,211,238,0.85)", duration: "13.5s", delay: "8.1s", desktopOnly: true },
  { id: "pt-12", top: "60%", left: "86%", size: 3, color: "#60a5fa", glow: "0 0 10px rgba(96,165,250,0.85)", duration: "15s", delay: "4.9s", desktopOnly: true },
];

export function NeonBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none bg-[#050510]"
    >
      {/* Deep Cosmic Black -> Navy -> Purple Base Gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 15% 18%, rgba(168, 85, 247, 0.22) 0%, transparent 45%), radial-gradient(circle at 86% 22%, rgba(6, 182, 212, 0.20) 0%, transparent 42%), radial-gradient(circle at 75% 84%, rgba(236, 72, 153, 0.20) 0%, transparent 45%), radial-gradient(circle at 22% 82%, rgba(59, 130, 246, 0.18) 0%, transparent 44%), linear-gradient(155deg, #04040d 0%, #09071e 48%, #110829 100%)",
        }}
      />

      {/* Moving Glowing Neon Grid */}
      <div
        className="animate-neon-grid absolute -inset-[56px] opacity-30 sm:opacity-35"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(34, 211, 238, 0.24) 1px, transparent 1px), linear-gradient(to bottom, rgba(168, 85, 247, 0.24) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 45%, rgba(0,0,0,1) 25%, rgba(0,0,0,0.2) 85%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 45%, rgba(0,0,0,1) 25%, rgba(0,0,0,0.2) 85%, transparent 100%)",
        }}
      />

      {/* Slowly Moving Glowing Stars */}
      {GLOWING_STARS.map((star) => (
        <div
          key={star.id}
          className={`animate-neon-star absolute ${star.desktopOnly ? "hidden sm:block" : ""}`}
          style={{
            top: star.top,
            left: star.left,
            animationDuration: star.duration,
            animationDelay: star.delay,
          }}
        >
          <svg
            width={star.size}
            height={star.size}
            viewBox="0 0 24 24"
            fill="none"
            style={{ filter: `drop-shadow(0 0 6px ${star.glow})` }}
          >
            <path
              d="M12 1.5L14.2 9.8L22.5 12L14.2 14.2L12 22.5L9.8 14.2L1.5 12L9.8 9.8L12 1.5Z"
              fill={star.color}
            />
          </svg>
        </div>
      ))}

      {/* Subtle Rising Neon Micro-Particles */}
      {NEON_PARTICLES.map((particle) => (
        <span
          key={particle.id}
          className={`animate-neon-particle absolute rounded-full ${
            particle.desktopOnly ? "hidden md:block" : ""
          }`}
          style={{
            top: particle.top,
            left: particle.left,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            backgroundColor: particle.color,
            boxShadow: particle.glow,
            animationDuration: particle.duration,
            animationDelay: particle.delay,
          }}
        />
      ))}

      {/* Soft Pulsing Ambient Neon Orbs */}
      <div
        className="animate-neon-pulse absolute -top-24 -left-20 h-72 w-72 rounded-full blur-3xl sm:h-[420px] sm:w-[420px]"
        style={{
          background:
            "radial-gradient(circle, rgba(236, 72, 153, 0.28) 0%, rgba(168, 85, 247, 0.12) 55%, transparent 75%)",
        }}
      />
      <div
        className="animate-neon-pulse absolute top-1/3 -right-24 h-72 w-72 rounded-full blur-3xl sm:h-[440px] sm:w-[440px]"
        style={{
          animationDelay: "2.2s",
          background:
            "radial-gradient(circle, rgba(6, 182, 212, 0.28) 0%, rgba(59, 130, 246, 0.14) 55%, transparent 75%)",
        }}
      />
      <div
        className="animate-neon-pulse hidden sm:block absolute -bottom-28 left-1/3 h-80 w-80 rounded-full blur-3xl"
        style={{
          animationDelay: "4s",
          background:
            "radial-gradient(circle, rgba(139, 92, 246, 0.26) 0%, rgba(236, 72, 153, 0.1) 55%, transparent 75%)",
        }}
      />

      {/* Floating Geometric Object 1: Glowing Cyan Double Ring (Top Right) */}
      <div className="animate-neon-float-a absolute top-[8%] right-[6%] scale-75 sm:scale-100">
        <div
          className="animate-neon-spin flex h-28 w-28 items-center justify-center rounded-full border-2 border-cyan-400/55 sm:h-36 sm:w-36"
          style={{
            boxShadow:
              "0 0 24px rgba(34, 211, 238, 0.4), inset 0 0 18px rgba(34, 211, 238, 0.25)",
          }}
        >
          <div className="h-16 w-16 rounded-full border border-dashed border-fuchsia-400/55 sm:h-22 sm:w-22" />
        </div>
      </div>

      {/* Floating Geometric Object 2: Glowing Pink/Purple Triangle (Top Left) */}
      <div
        className="animate-neon-float-b absolute top-[16%] left-[5%] scale-75 sm:scale-100"
        style={{ animationDelay: "1.5s" }}
      >
        <svg
          width="96"
          height="96"
          viewBox="0 0 100 100"
          fill="none"
          className="drop-shadow-[0_0_16px_rgba(236,72,153,0.65)]"
        >
          <polygon
            points="50,10 90,84 10,84"
            stroke="url(#neonTriPink)"
            strokeWidth="2.5"
            fill="rgba(236, 72, 153, 0.08)"
          />
          <defs>
            <linearGradient id="neonTriPink" x1="10" y1="10" x2="90" y2="90" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f472b6" />
              <stop offset="1" stopColor="#a855f7" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Floating Geometric Object 3: Glowing Sphere (Middle Left) */}
      <div
        className="animate-neon-float-c absolute top-[54%] left-[8%] scale-75 sm:scale-100"
        style={{ animationDelay: "0.8s" }}
      >
        <div
          className="h-14 w-14 rounded-full sm:h-20 sm:w-20"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, #67e8f9 0%, #3b82f6 45%, #4c1d95 95%)",
            boxShadow:
              "0 0 28px rgba(59, 130, 246, 0.55), inset -6px -6px 14px rgba(5, 5, 16, 0.65)",
            opacity: 0.72,
          }}
        />
      </div>

      {/* Floating Geometric Object 4: Neon Pink-Blue Ring (Bottom Right) */}
      <div
        className="animate-neon-float-b absolute bottom-[12%] right-[10%] scale-75 sm:scale-100"
        style={{ animationDelay: "3s" }}
      >
        <div
          className="h-24 w-24 rounded-full border-2 border-fuchsia-400/50 sm:h-32 sm:w-32"
          style={{
            boxShadow:
              "0 0 26px rgba(217, 70, 239, 0.42), inset 0 0 16px rgba(59, 130, 246, 0.25)",
          }}
        />
      </div>

      {/* Desktop-Only Extra Depth Geometry (hidden on small screens for crisp mobile battery & fps) */}
      <div
        className="animate-neon-float-a hidden md:block absolute top-[44%] right-[24%]"
        style={{ animationDelay: "4.5s" }}
      >
        <svg
          width="74"
          height="74"
          viewBox="0 0 80 80"
          fill="none"
          className="drop-shadow-[0_0_14px_rgba(34,211,238,0.55)]"
        >
          <polygon
            points="40,6 74,40 40,74 6,40"
            stroke="url(#neonDiamondCyan)"
            strokeWidth="2"
            fill="rgba(6, 182, 212, 0.06)"
          />
          <defs>
            <linearGradient id="neonDiamondCyan" x1="6" y1="6" x2="74" y2="74" gradientUnits="userSpaceOnUse">
              <stop stopColor="#22d3ee" />
              <stop offset="1" stopColor="#60a5fa" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div
        className="animate-neon-float-c hidden lg:block absolute bottom-[16%] left-[28%]"
        style={{ animationDelay: "2.6s" }}
      >
        <svg
          width="84"
          height="84"
          viewBox="0 0 90 90"
          fill="none"
          className="drop-shadow-[0_0_14px_rgba(168,85,247,0.55)]"
        >
          <polygon
            points="45,8 78,27 78,63 45,82 12,63 12,27"
            stroke="url(#neonHexPurple)"
            strokeWidth="2"
            fill="rgba(168, 85, 247, 0.06)"
          />
          <defs>
            <linearGradient id="neonHexPurple" x1="12" y1="8" x2="78" y2="82" gradientUnits="userSpaceOnUse">
              <stop stopColor="#c084fc" />
              <stop offset="1" stopColor="#ec4899" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div
        className="animate-neon-float-a hidden md:block absolute top-[72%] right-[38%]"
        style={{ animationDelay: "5.2s" }}
      >
        <div
          className="h-10 w-10 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, #f9a8d4 0%, #ec4899 55%, #581c87 100%)",
            boxShadow: "0 0 22px rgba(236, 72, 153, 0.55)",
            opacity: 0.65,
          }}
        />
      </div>

      {/* Subtle Bottom Horizon Glow Vignette for Depth */}
      <div
        className="absolute inset-x-0 bottom-0 h-44"
        style={{
          background:
            "linear-gradient(to top, rgba(5, 5, 16, 0.85) 0%, transparent 100%)",
        }}
      />
    </div>
  );
}
