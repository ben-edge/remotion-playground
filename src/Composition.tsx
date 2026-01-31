import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "600", "700", "800", "900"],
  subsets: ["latin"],
});

const ACCENT = "#3B82F6";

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
  color = "rgba(59,130,246,0.15)",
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

// ─── Cinematic Phone Frame ───────────────────────────────────

const PHONE_W = 220;
const PHONE_H = 440;
const PHONE_R = 34;

const PhoneFrame: React.FC<{
  screenshot: string;
  tilt?: number;
  glowColor?: string;
}> = ({
  screenshot,
  tilt = 0,
  glowColor = "rgba(59,130,246,0.3)",
}) => {
  const frame = useCurrentFrame();

  // Subtle 3D breathing
  const breatheX = interpolate(Math.sin(frame * 0.025), [-1, 1], [-1.5, 1.5]);
  const breatheY = interpolate(Math.cos(frame * 0.02), [-1, 1], [tilt - 1, tilt + 1]);

  // Neon border sweep
  const borderAngle = (frame * 2.5) % 360;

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
        {/* Neon border sweep ring */}
        <div
          style={{
            position: "absolute",
            inset: -3,
            borderRadius: PHONE_R + 3,
            background: `conic-gradient(from ${borderAngle}deg at 50% 50%, transparent 0deg, transparent 240deg, ${glowColor.replace(/[\d.]+\)$/, "0.8)")} 270deg, rgba(255,255,255,0.9) 280deg, ${glowColor.replace(/[\d.]+\)$/, "0.8)")} 290deg, transparent 320deg, transparent 360deg)`,
            filter: "blur(1.5px)",
          }}
        />
        <div
          style={{
            width: PHONE_W,
            height: PHONE_H,
            borderRadius: PHONE_R,
            overflow: "hidden",
            background: "#000",
            position: "relative",
            boxShadow: `0 25px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.08)`,
            border: "2px solid rgba(60,60,60,0.4)",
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
      bg="radial-gradient(ellipse at 50% 50%, #050e1a 0%, #04060a 50%, #000000 100%)"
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
          background: `radial-gradient(circle, rgba(59,130,246,${glowOpacity}) 0%, transparent 70%)`,
          filter: "blur(80px)",
        }}
      />
      {/* Concentric pulse rings */}
      {[0, 1, 2].map((i) => {
        const cycle = 100;
        const ringFrame = (frame - i * 30 + cycle * 10) % cycle;
        const ringProgress = interpolate(ringFrame, [0, cycle], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const ringScale = interpolate(ringProgress, [0, 1], [0.2, 2.5]);
        const ringOpacity = interpolate(
          ringProgress,
          [0, 0.15, 1],
          [0, 0.12, 0]
        );
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 280,
              height: 280,
              marginLeft: -140,
              marginTop: -140,
              borderRadius: "50%",
              border: `1px solid ${ACCENT}`,
              transform: `scale(${ringScale})`,
              opacity: ringOpacity,
              pointerEvents: "none",
            }}
          />
        );
      })}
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
            letterSpacing: -3,
            opacity: titleOpacity,
            transform: `scale(${titleScale})`,
            background: `linear-gradient(90deg, ${ACCENT} 0%, #93C5FD 40%, #60A5FA 60%, ${ACCENT} 100%)`,
            backgroundSize: "200% 100%",
            backgroundPosition: `${interpolate(frame, [0, durationInFrames], [100, -100])}% 0`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 0 50px rgba(59,130,246,0.5))",
          }}
        >
          Edge
        </div>
        <div
          style={{
            width: lineWidth,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${ACCENT}, transparent)`,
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
          Making Hybrid Simple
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
      bg="radial-gradient(ellipse at 35% 50%, #06081a 0%, #04060a 50%, #000 100%)"
      driftX={10}
      driftY={-5}
    >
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
          <PhoneFrame screenshot="IMG_0482.PNG" tilt={phoneTilt} glowColor="rgba(59,130,246,0.25)" />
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
              color: ACCENT,
              letterSpacing: 5,
              textTransform: "uppercase",
              opacity: labelProgress,
            }}
          >
            Hybrid Programming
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
            Strength. Cardio. Mobility.
            <br />
            <span style={{ color: "rgba(255,255,255,0.4)" }}>
              One plan.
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
            One periodized program that blends every modality. See your calendar, track distance and know exactly what's next.
          </RevealText>
          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            {["Strength", "Cardio", "Mobility"].map((tag, i) => {
              const p = spring({
                frame, fps,
                config: { damping: 200 },
                delay: 50 + i * 6,
              });
              return (
                <div
                  key={tag}
                  style={{
                    background: "rgba(59,130,246,0.1)",
                    border: "1px solid rgba(59,130,246,0.2)",
                    color: ACCENT,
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
      bg="radial-gradient(ellipse at 65% 50%, #050e1a 0%, #040608 50%, #000 100%)"
      driftX={-10}
      driftY={-6}
    >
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
              color: ACCENT,
              letterSpacing: 5,
              textTransform: "uppercase",
              opacity: labelProgress,
            }}
          >
            Seamless Logging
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
            Lift. Run. Recover.
            <br />
            <span style={{ color: "rgba(255,255,255,0.4)" }}>
              All in one place.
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
            RPE, weight, reps and distance — captured across every session. Switch between modalities without missing a beat.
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
      bg="radial-gradient(ellipse at 35% 45%, #05101a 0%, #030608 50%, #000 100%)"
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
          background: `radial-gradient(circle, rgba(6,182,212,${glowPulse}) 0%, transparent 70%)`,
          left: "15%",
          top: "15%",
          filter: "blur(100px)",
        }}
      />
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
            glowColor="rgba(6,182,212,0.25)"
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
              color: "#06B6D4",
              letterSpacing: 5,
              textTransform: "uppercase",
              opacity: labelProgress,
            }}
          >
            Built-In Timer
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
            Circuits made simple.
            <br />
            <span style={{ color: "rgba(255,255,255,0.4)" }}>
              Just press start.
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
            Countdowns, station tracking and automatic transitions built in. One less thing to think about on hybrid days.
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
      bg="radial-gradient(ellipse at 50% 50%, #050a0d 0%, #030506 50%, #000 100%)"
      driftX={0}
      driftY={-6}
    >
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
              Push yourself with community challenges across every discipline
            </div>
          </div>
        </div>

        {/* Divider */}
        <div
          style={{
            width: 1,
            height: dividerHeight,
            background:
              "linear-gradient(180deg, transparent, rgba(59,130,246,0.2), transparent)",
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
              Guided mobility to keep you moving between sessions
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
      bg="radial-gradient(ellipse at 40% 50%, #050e1a 0%, #040608 50%, #000 100%)"
      driftX={-8}
      driftY={-4}
    >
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
              color: ACCENT,
              letterSpacing: 5,
              textTransform: "uppercase",
              opacity: labelProgress,
            }}
          >
            Your Hybrid Score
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
                textShadow: `0 0 60px rgba(59,130,246,${scoreGlow})`,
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
            32-day streak. 16km this week. One dashboard for every modality — strength, cardio and recovery.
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
                background: `linear-gradient(135deg, ${ACCENT}, #2563EB)`,
                color: "white",
                fontSize: 14,
                fontWeight: 800,
                padding: "14px 40px",
                borderRadius: 30,
                letterSpacing: 2,
                textTransform: "uppercase",
                boxShadow: "0 10px 40px rgba(59,130,246,0.3)",
              }}
            >
              Simplify Your Training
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

// ─── Virtual Camera System ───────────────────────────────────

const DWELL = 90; // frames camera rests on each scene
const TRAVEL = 48; // frames camera pans between scenes
// Total: 6 * 90 + 5 * 48 = 780 frames

const SCENE_POSITIONS: { x: number; y: number }[] = [
  { x: 0, y: 0 },         // Scene 0 (Hero): origin
  { x: 1600, y: 500 },    // Scene 1 (Plan): pan right-down
  { x: -800, y: 1200 },   // Scene 2 (Logging): sweep left-down
  { x: 1400, y: 400 },    // Scene 3 (Timer): sweep right-up
  { x: 0, y: -600 },      // Scene 4 (Features): sweep left-up
  { x: 1800, y: 200 },    // Scene 5 (Outro): pan right
];

const SCENES: { component: React.FC; from: number; duration: number }[] = [
  { component: HeroScene, from: 0, duration: 138 },
  { component: PlanScene, from: 90, duration: 186 },
  { component: LoggingScene, from: 228, duration: 186 },
  { component: TimerScene, from: 366, duration: 186 },
  { component: FeaturesScene, from: 504, duration: 186 },
  { component: OutroScene, from: 642, duration: 138 },
];

function getCameraState(frame: number, fps: number) {
  const sceneCount = SCENE_POSITIONS.length;

  for (let i = 0; i < sceneCount; i++) {
    const dwellStart = i * (DWELL + TRAVEL);
    const dwellEnd = dwellStart + DWELL;
    const travelEnd = dwellEnd + TRAVEL;

    // During dwell: static on scene i
    if (frame < dwellEnd || i === sceneCount - 1) {
      return {
        x: SCENE_POSITIONS[i].x,
        y: SCENE_POSITIONS[i].y,
        scale: 1,
        rotation: 0,
      };
    }

    // During travel: pan from scene i to scene i+1
    if (frame < travelEnd) {
      const travelFrame = frame - dwellEnd;
      const progress = spring({
        frame: travelFrame,
        fps,
        config: { damping: 14, mass: 1.2 },
        durationInFrames: TRAVEL,
      });

      const from = SCENE_POSITIONS[i];
      const to = SCENE_POSITIONS[i + 1];

      const x = interpolate(progress, [0, 1], [from.x, to.x]);
      const y = interpolate(progress, [0, 1], [from.y, to.y]);

      // Zoom pulls back 7% at midpoint via sine
      const t = travelFrame / TRAVEL;
      const zoomDip = Math.sin(t * Math.PI) * 0.07;
      const scale = 1 - zoomDip;

      // Rotation tilts 1.5deg, alternating direction
      const direction = i % 2 === 0 ? 1 : -1;
      const rotation = Math.sin(t * Math.PI) * 1.5 * direction;

      return { x, y, scale, rotation };
    }
  }

  // Fallback: last scene
  const last = SCENE_POSITIONS[sceneCount - 1];
  return { x: last.x, y: last.y, scale: 1, rotation: 0 };
}

export const MyComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const cam = getCameraState(frame, fps);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: [
            `translate(${width / 2}px, ${height / 2}px)`,
            `rotate(${cam.rotation}deg)`,
            `scale(${cam.scale})`,
            `translate(${-cam.x}px, ${-cam.y}px)`,
          ].join(" "),
          transformOrigin: "0 0",
        }}
      >
        {SCENES.map((scene, i) => {
          const SceneComponent = scene.component;
          const pos = SCENE_POSITIONS[i];
          return (
            <Sequence
              key={i}
              from={scene.from}
              durationInFrames={scene.duration}
              layout="none"
            >
              <div
                style={{
                  position: "absolute",
                  left: pos.x - width / 2,
                  top: pos.y - height / 2,
                  width,
                  height,
                  overflow: "hidden",
                }}
              >
                <SceneComponent />
              </div>
            </Sequence>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
