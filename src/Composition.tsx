import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  TransitionSeries,
  linearTiming,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { loadFont } from "@remotion/google-fonts/Inter";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "600", "700", "800", "900"],
  subsets: ["latin"],
});

const ORANGE = "#E8712B";

// ─── Cinematic Overlays ──────────────────────────────────────

const FilmGrain: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = frame * 17;
  return (
    <AbsoluteFill
      style={{
        background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' seed='${seed}' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        opacity: 0.03,
        mixBlendMode: "overlay",
        pointerEvents: "none",
      }}
    />
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%)",
      pointerEvents: "none",
    }}
  />
);

const Letterbox: React.FC = () => null;

const AmbientParticles: React.FC<{ count?: number; color?: string }> = ({
  count = 25,
  color = "rgba(232,113,43,0.15)",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {Array.from({ length: count }).map((_, i) => {
        const x = random(`x-${i}`) * width;
        const baseY = random(`y-${i}`) * height;
        const size = 2 + random(`s-${i}`) * 4;
        const speed = 0.15 + random(`sp-${i}`) * 0.35;
        const drift = Math.sin((frame * speed * 0.03) + random(`d-${i}`) * Math.PI * 2) * 30;
        const y = (baseY - frame * speed * 0.8) % (height + 40);
        const opacity = interpolate(
          Math.sin(frame * 0.02 + random(`o-${i}`) * Math.PI * 2),
          [-1, 1],
          [0.1, 0.6]
        );
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + drift,
              top: y < 0 ? y + height + 40 : y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: color,
              filter: `blur(${size > 4 ? 2 : 1}px)`,
              opacity,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const LightStreak: React.FC<{
  delay?: number;
  angle?: number;
  color?: string;
}> = ({ delay = 0, angle = -25, color = "rgba(232,113,43,0.06)" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame - delay, [0, 3 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const x = interpolate(progress, [0, 1], [-600, 1800]);
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: x,
        width: 200,
        height: "150%",
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        transform: `rotate(${angle}deg)`,
        transformOrigin: "center center",
        filter: "blur(40px)",
        pointerEvents: "none",
      }}
    />
  );
};

// ─── Cinematic Phone Frame ───────────────────────────────────

const PHONE_W = 220;
const PHONE_H = 440;
const PHONE_R = 34;
const NEON_PAD = 3; // border thickness for the neon sweep

const PhoneFrame: React.FC<{
  screenshot: string;
  tilt?: number;
  glowColor?: string;
  neonColor?: string;
}> = ({
  screenshot,
  tilt = 0,
  glowColor = "rgba(232,113,43,0.3)",
  neonColor = "#E8712B",
}) => {
  const frame = useCurrentFrame();

  // Neon sweep — full rotation every ~2 seconds (fast + dynamic)
  const sweepDeg = (frame * 6) % 360;

  // Subtle 3D breathing
  const breatheX = interpolate(Math.sin(frame * 0.025), [-1, 1], [-1.5, 1.5]);
  const breatheY = interpolate(Math.cos(frame * 0.02), [-1, 1], [tilt - 1, tilt + 1]);

  return (
    <div
      style={{
        position: "relative",
        perspective: 900,
        flexShrink: 0,
      }}
    >
      {/* Soft ambient glow */}
      <div
        style={{
          position: "absolute",
          inset: -40,
          borderRadius: 60,
          background: `radial-gradient(ellipse at center, ${glowColor} 0%, transparent 70%)`,
          filter: "blur(40px)",
        }}
      />

      <div
        style={{
          transform: `rotateX(${breatheX}deg) rotateY(${breatheY}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Neon border — conic gradient that rotates */}
        <div
          style={{
            position: "relative",
            width: PHONE_W + NEON_PAD * 2,
            height: PHONE_H + NEON_PAD * 2,
            marginLeft: -NEON_PAD,
            marginTop: -NEON_PAD,
            borderRadius: PHONE_R + NEON_PAD,
            background: `conic-gradient(from ${sweepDeg}deg at 50% 50%, ${neonColor} 0deg, transparent 90deg, transparent 180deg, ${neonColor} 210deg, transparent 300deg, transparent 360deg)`,
            padding: NEON_PAD,
            boxShadow: `0 0 20px 4px ${glowColor}`,
          }}
        >
          {/* Phone body — sits inside the neon border */}
          <div
            style={{
              width: PHONE_W,
              height: PHONE_H,
              borderRadius: PHONE_R,
              overflow: "hidden",
              background: "#000",
              position: "relative",
              boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
            }}
          >
            <Img
              src={staticFile(`screenshots/${screenshot}`)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            {/* Screen reflection */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(165deg, rgba(255,255,255,0.07) 0%, transparent 40%, transparent 65%, rgba(255,255,255,0.03) 100%)",
                pointerEvents: "none",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Cinematic wrapper with slow drift ───────────────────────

const CinematicScene: React.FC<{
  children: React.ReactNode;
  bg: string;
  driftX?: number;
  driftY?: number;
  driftScale?: number;
}> = ({ children, bg, driftX = -15, driftY = -8, driftScale = 0.02 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = frame / durationInFrames;
  const x = interpolate(progress, [0, 1], [0, driftX]);
  const y = interpolate(progress, [0, 1], [0, driftY]);
  const scale = 1 + progress * driftScale;

  return (
    <AbsoluteFill style={{ background: bg, fontFamily, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${x}px, ${y}px) scale(${scale})`,
        }}
      >
        {children}
      </AbsoluteFill>
      <AmbientParticles />
      <Vignette />
      <FilmGrain />
      <Letterbox />
    </AbsoluteFill>
  );
};

// ─── Animated text reveal helper ─────────────────────────────

const RevealText: React.FC<{
  children: string;
  delay: number;
  style?: React.CSSProperties;
  stagger?: number;
}> = ({ children, delay, style, stagger = 3 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = children.split(" ");

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0 8px", ...style }}>
      {words.map((word, i) => {
        const wordProgress = spring({
          frame,
          fps,
          config: { damping: 200 },
          delay: delay + i * stagger,
        });
        const y = interpolate(wordProgress, [0, 1], [20, 0]);
        return (
          <span
            key={i}
            style={{
              opacity: wordProgress,
              transform: `translateY(${y}px)`,
              display: "inline-block",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

// ─── Scene 1: Cinematic Hero ─────────────────────────────────

const HeroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleScale = interpolate(
    spring({ frame, fps, config: { damping: 200 }, delay: 15 }),
    [0, 1],
    [0.8, 1]
  );
  const titleOpacity = spring({ frame, fps, config: { damping: 200 }, delay: 15 });

  const taglineProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 30,
  });
  const taglineY = interpolate(taglineProgress, [0, 1], [30, 0]);

  const lineWidth = interpolate(
    spring({ frame, fps, config: { damping: 200 }, delay: 40 }),
    [0, 1],
    [0, 160]
  );

  // Ambient glow pulse
  const glowRadius = interpolate(
    frame,
    [0, durationInFrames],
    [300, 500]
  );
  const glowOpacity = interpolate(
    Math.sin(frame * 0.04),
    [-1, 1],
    [0.15, 0.35]
  );

  return (
    <CinematicScene
      bg="radial-gradient(ellipse at 50% 50%, #1a0e05 0%, #0a0604 50%, #000000 100%)"
      driftX={0}
      driftY={0}
      driftScale={0.03}
    >
      {/* Warm center glow */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: glowRadius * 2,
          height: glowRadius * 2,
          marginLeft: -glowRadius,
          marginTop: -glowRadius,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(232,113,43,${glowOpacity}) 0%, transparent 70%)`,
          filter: "blur(80px)",
        }}
      />
      <LightStreak delay={10} />
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            fontSize: 80,
            fontWeight: 900,
            color: ORANGE,
            letterSpacing: -3,
            opacity: titleOpacity,
            transform: `scale(${titleScale})`,
            textShadow: "0 0 80px rgba(232,113,43,0.4)",
          }}
        >
          Edge
        </div>
        <div
          style={{
            width: lineWidth,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${ORANGE}, transparent)`,
            marginTop: 20,
            marginBottom: 20,
          }}
        />
        <div
          style={{
            fontSize: 18,
            fontWeight: 600,
            color: "rgba(255,255,255,0.5)",
            opacity: taglineProgress,
            transform: `translateY(${taglineY}px)`,
            letterSpacing: 8,
            textTransform: "uppercase",
          }}
        >
          Train Smarter
        </div>
      </AbsoluteFill>
    </CinematicScene>
  );
};

// ─── Scene 2: Training Plan ──────────────────────────────────

const PlanScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 8,
  });
  const phoneY = interpolate(phoneProgress, [0, 1], [80, 0]);
  const phoneTilt = interpolate(phoneProgress, [0, 1], [12, 3]);

  const labelProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 18,
  });
  const headlineProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 25,
  });
  const headlineY = interpolate(headlineProgress, [0, 1], [30, 0]);

  return (
    <CinematicScene
      bg="radial-gradient(ellipse at 35% 50%, #0a0810 0%, #060508 50%, #000 100%)"
      driftX={10}
      driftY={-5}
    >
      <LightStreak delay={5} angle={-20} color="rgba(100,80,200,0.04)" />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 80,
          padding: "0 90px",
        }}
      >
        <div
          style={{
            opacity: phoneProgress,
            transform: `translateY(${phoneY}px)`,
          }}
        >
          <PhoneFrame screenshot="IMG_0482.PNG" tilt={phoneTilt} glowColor="rgba(80,60,200,0.25)" neonColor="#6C5CE7" />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            maxWidth: 460,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: ORANGE,
              letterSpacing: 5,
              textTransform: "uppercase",
              opacity: labelProgress,
            }}
          >
            Training Plan
          </div>
          <div
            style={{
              fontSize: 38,
              fontWeight: 800,
              color: "white",
              lineHeight: 1.1,
              letterSpacing: -1.5,
              opacity: headlineProgress,
              transform: `translateY(${headlineY}px)`,
            }}
          >
            30-week periodized
            <br />
            <span style={{ color: "rgba(255,255,255,0.4)" }}>
              programming.
            </span>
          </div>
          <RevealText
            delay={35}
            style={{
              fontSize: 16,
              fontWeight: 400,
              color: "rgba(255,255,255,0.4)",
              lineHeight: 1.7,
            }}
          >
            Phased plans that adapt week to week. See your calendar, track distance and know exactly what's next.
          </RevealText>
          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            {["Periodized", "Calendar", "Phases"].map((tag, i) => {
              const p = spring({
                frame, fps,
                config: { damping: 200 },
                delay: 50 + i * 6,
              });
              return (
                <div
                  key={tag}
                  style={{
                    background: "rgba(232,113,43,0.1)",
                    border: "1px solid rgba(232,113,43,0.2)",
                    color: ORANGE,
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "5px 14px",
                    borderRadius: 20,
                    opacity: p,
                    transform: `translateY(${interpolate(p, [0, 1], [10, 0])}px)`,
                    letterSpacing: 1,
                  }}
                >
                  {tag}
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </CinematicScene>
  );
};

// ─── Scene 3: Workout Logging ────────────────────────────────

const LoggingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 8,
  });
  const phoneTilt = interpolate(phoneProgress, [0, 1], [-12, -3]);

  const labelProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 15,
  });
  const headlineProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 22,
  });
  const headlineY = interpolate(headlineProgress, [0, 1], [30, 0]);

  return (
    <CinematicScene
      bg="radial-gradient(ellipse at 65% 50%, #1a0e05 0%, #080604 50%, #000 100%)"
      driftX={-10}
      driftY={-6}
    >
      <LightStreak delay={8} angle={-30} color="rgba(232,113,43,0.04)" />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 80,
          padding: "0 90px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            maxWidth: 460,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: ORANGE,
              letterSpacing: 5,
              textTransform: "uppercase",
              opacity: labelProgress,
            }}
          >
            Workout Logging
          </div>
          <div
            style={{
              fontSize: 38,
              fontWeight: 800,
              color: "white",
              lineHeight: 1.1,
              letterSpacing: -1.5,
              opacity: headlineProgress,
              transform: `translateY(${headlineY}px)`,
            }}
          >
            Log every set.
            <br />
            <span style={{ color: "rgba(255,255,255,0.4)" }}>
              Track every lift.
            </span>
          </div>
          <RevealText
            delay={32}
            style={{
              fontSize: 16,
              fontWeight: 400,
              color: "rgba(255,255,255,0.4)",
              lineHeight: 1.7,
            }}
          >
            RPE, weight, reps — captured set by set. Substitute exercises on the fly and keep moving.
          </RevealText>
        </div>
        <div
          style={{
            opacity: phoneProgress,
            transform: `translateY(${interpolate(phoneProgress, [0, 1], [60, 0])}px)`,
          }}
        >
          <PhoneFrame screenshot="IMG_0481.PNG" tilt={phoneTilt} />
        </div>
      </AbsoluteFill>
    </CinematicScene>
  );
};

// ─── Scene 4: Live Timer ─────────────────────────────────────

const TimerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 8,
  });

  const labelProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 15,
  });
  const headlineProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 22,
  });
  const headlineY = interpolate(headlineProgress, [0, 1], [30, 0]);

  const glowPulse = interpolate(
    Math.sin(frame * 0.05),
    [-1, 1],
    [0.15, 0.4]
  );

  return (
    <CinematicScene
      bg="radial-gradient(ellipse at 35% 45%, #051a10 0%, #030806 50%, #000 100%)"
      driftX={8}
      driftY={-4}
    >
      {/* Green ambient glow */}
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(16,185,129,${glowPulse}) 0%, transparent 70%)`,
          left: "15%",
          top: "15%",
          filter: "blur(100px)",
        }}
      />
      <LightStreak delay={5} angle={-15} color="rgba(16,185,129,0.04)" />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 80,
          padding: "0 90px",
        }}
      >
        <div
          style={{
            opacity: phoneProgress,
            transform: `translateY(${interpolate(phoneProgress, [0, 1], [60, 0])}px)`,
          }}
        >
          <PhoneFrame
            screenshot="IMG_0480.PNG"
            tilt={interpolate(phoneProgress, [0, 1], [8, 2])}
            glowColor="rgba(16,185,129,0.25)"
            neonColor="#10B981"
          />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            maxWidth: 460,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "#10B981",
              letterSpacing: 5,
              textTransform: "uppercase",
              opacity: labelProgress,
            }}
          >
            Live Timer
          </div>
          <div
            style={{
              fontSize: 38,
              fontWeight: 800,
              color: "white",
              lineHeight: 1.1,
              letterSpacing: -1.5,
              opacity: headlineProgress,
              transform: `translateY(${headlineY}px)`,
            }}
          >
            Station by station.
            <br />
            <span style={{ color: "rgba(255,255,255,0.4)" }}>
              No thinking required.
            </span>
          </div>
          <RevealText
            delay={32}
            style={{
              fontSize: 16,
              fontWeight: 400,
              color: "rgba(255,255,255,0.4)",
              lineHeight: 1.7,
            }}
          >
            Built-in circuit timer with countdowns, station tracking and automatic transitions. Just press start.
          </RevealText>
        </div>
      </AbsoluteFill>
    </CinematicScene>
  );
};

// ─── Scene 5: Dual Feature Showcase ──────────────────────────

const FeaturesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 8,
  });
  const rightProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 20,
  });
  const labelProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 35,
  });

  const dividerHeight = interpolate(
    spring({ frame, fps, config: { damping: 200 }, delay: 28 }),
    [0, 1],
    [0, 400]
  );

  return (
    <CinematicScene
      bg="radial-gradient(ellipse at 50% 50%, #0d0a05 0%, #060503 50%, #000 100%)"
      driftX={0}
      driftY={-6}
    >
      <LightStreak delay={10} angle={-25} color="rgba(232,113,43,0.03)" />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 70,
        }}
      >
        {/* Challenges */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
            opacity: leftProgress,
            transform: `translateY(${interpolate(leftProgress, [0, 1], [60, 0])}px)`,
          }}
        >
          <PhoneFrame screenshot="IMG_0483.PNG" tilt={4} />
          <div
            style={{
              textAlign: "center",
              opacity: labelProgress,
              transform: `translateY(${interpolate(labelProgress, [0, 1], [10, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: "white",
                letterSpacing: 2,
              }}
            >
              Challenges
            </div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 400,
                color: "rgba(255,255,255,0.35)",
                marginTop: 6,
                maxWidth: 180,
              }}
            >
              Brand partnerships with Red Bull, Nike & more
            </div>
          </div>
        </div>

        {/* Divider */}
        <div
          style={{
            width: 1,
            height: dividerHeight,
            background:
              "linear-gradient(180deg, transparent, rgba(232,113,43,0.2), transparent)",
          }}
        />

        {/* Recovery */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
            opacity: rightProgress,
            transform: `translateY(${interpolate(rightProgress, [0, 1], [60, 0])}px)`,
          }}
        >
          <PhoneFrame screenshot="IMG_0484.PNG" tilt={-4} />
          <div
            style={{
              textAlign: "center",
              opacity: labelProgress,
              transform: `translateY(${interpolate(labelProgress, [0, 1], [10, 0])}px)`,
            }}
          >
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: "white",
                letterSpacing: 2,
              }}
            >
              Recovery
            </div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 400,
                color: "rgba(255,255,255,0.35)",
                marginTop: 6,
                maxWidth: 180,
              }}
            >
              Guided mobility videos for every muscle group
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </CinematicScene>
  );
};

// ─── Scene 6: Edge Score + CTA ───────────────────────────────

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 8,
  });

  const labelProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 15,
  });

  const scoreSpring = spring({
    frame, fps,
    config: { damping: 200 },
    delay: 20,
    durationInFrames: 45,
  });
  const scoreValue = Math.round(interpolate(scoreSpring, [0, 1], [0, 90]));

  const scoreGlow = interpolate(
    Math.sin(frame * 0.06),
    [-1, 1],
    [0.2, 0.5]
  );

  const ctaProgress = spring({
    frame, fps, config: { damping: 200 }, delay: 55,
  });
  const ctaY = interpolate(ctaProgress, [0, 1], [20, 0]);

  return (
    <CinematicScene
      bg="radial-gradient(ellipse at 40% 50%, #1a0e05 0%, #080604 50%, #000 100%)"
      driftX={-8}
      driftY={-4}
    >
      <LightStreak delay={10} angle={-35} color="rgba(232,113,43,0.05)" />
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 80,
          padding: "0 90px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            maxWidth: 460,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: ORANGE,
              letterSpacing: 5,
              textTransform: "uppercase",
              opacity: labelProgress,
            }}
          >
            Your Fitness Score
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <div
              style={{
                fontSize: 90,
                fontWeight: 900,
                color: "white",
                lineHeight: 1,
                opacity: interpolate(scoreSpring, [0, 0.1], [0, 1], {
                  extrapolateRight: "clamp",
                }),
                textShadow: `0 0 60px rgba(232,113,43,${scoreGlow})`,
              }}
            >
              {scoreValue}
            </div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 600,
                color: "rgba(255,255,255,0.25)",
                opacity: scoreSpring,
              }}
            >
              / 100
            </div>
          </div>
          <RevealText
            delay={40}
            style={{
              fontSize: 16,
              fontWeight: 400,
              color: "rgba(255,255,255,0.4)",
              lineHeight: 1.7,
              maxWidth: 380,
            }}
          >
            32-day streak. 16km this week. Your dashboard tracks consistency, intensity and progression.
          </RevealText>
          <div
            style={{
              marginTop: 20,
              opacity: ctaProgress,
              transform: `translateY(${ctaY}px)`,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                background: `linear-gradient(135deg, ${ORANGE}, #c45a1a)`,
                color: "white",
                fontSize: 14,
                fontWeight: 800,
                padding: "14px 40px",
                borderRadius: 30,
                letterSpacing: 2,
                textTransform: "uppercase",
                boxShadow: "0 10px 40px rgba(232,113,43,0.3)",
              }}
            >
              Start Your Edge
            </div>
          </div>
        </div>
        <div
          style={{
            opacity: phoneProgress,
            transform: `translateY(${interpolate(phoneProgress, [0, 1], [60, 0])}px)`,
          }}
        >
          <PhoneFrame screenshot="IMG_0479.PNG" tilt={-3} />
        </div>
      </AbsoluteFill>
    </CinematicScene>
  );
};

// ─── Final Composition ───────────────────────────────────────

const SCENE_DURATION = 150; // 5 seconds per scene
const TRANSITION_DURATION = 24; // 0.8 second transitions

export const MyComposition: React.FC = () => {
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATION}>
        <HeroScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      <TransitionSeries.Sequence durationInFrames={SCENE_DURATION}>
        <PlanScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      <TransitionSeries.Sequence durationInFrames={SCENE_DURATION}>
        <LoggingScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      <TransitionSeries.Sequence durationInFrames={SCENE_DURATION}>
        <TimerScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      <TransitionSeries.Sequence durationInFrames={SCENE_DURATION}>
        <FeaturesScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      <TransitionSeries.Sequence durationInFrames={SCENE_DURATION}>
        <OutroScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
