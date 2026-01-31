import {
  AbsoluteFill,
  Img,
  interpolate,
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
const DARK = "#1A1A1A";

// ─── Phone Frame ─────────────────────────────────────────────
const PhoneFrame: React.FC<{
  screenshot: string;
  style?: React.CSSProperties;
}> = ({ screenshot, style }) => {
  return (
    <div
      style={{
        width: 280,
        height: 560,
        borderRadius: 36,
        overflow: "hidden",
        boxShadow: "0 25px 60px rgba(0,0,0,0.4)",
        border: "4px solid #333",
        background: "#000",
        flexShrink: 0,
        ...style,
      }}
    >
      <Img
        src={staticFile(`screenshots/${screenshot}`)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </div>
  );
};

// ─── Scene 1: Hero Intro ─────────────────────────────────────
const HeroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleY = interpolate(
    spring({ frame, fps, config: { damping: 200 } }),
    [0, 1],
    [60, 0]
  );
  const titleOpacity = spring({ frame, fps, config: { damping: 200 } });

  const taglineProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 12,
  });
  const taglineY = interpolate(taglineProgress, [0, 1], [40, 0]);

  const lineWidth = interpolate(
    spring({ frame, fps, config: { damping: 200 }, delay: 20 }),
    [0, 1],
    [0, 120]
  );

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${DARK} 0%, #2D1810 100%)`,
        fontFamily,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          fontSize: 72,
          fontWeight: 900,
          color: "white",
          letterSpacing: -2,
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
        }}
      >
        <span style={{ color: ORANGE }}>Edge</span>
      </div>
      <div
        style={{
          width: lineWidth,
          height: 3,
          background: ORANGE,
          marginTop: 16,
          marginBottom: 16,
          borderRadius: 2,
        }}
      />
      <div
        style={{
          fontSize: 22,
          fontWeight: 600,
          color: "rgba(255,255,255,0.7)",
          opacity: taglineProgress,
          transform: `translateY(${taglineY}px)`,
          letterSpacing: 4,
          textTransform: "uppercase",
        }}
      >
        Train Smarter
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 2: Workout Tracking ───────────────────────────────
const WorkoutScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneProgress = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 80 },
    delay: 5,
  });
  const phoneX = interpolate(phoneProgress, [0, 1], [-300, 0]);
  const phoneRotate = interpolate(phoneProgress, [0, 1], [-8, 2]);

  const textProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 15,
  });
  const textX = interpolate(textProgress, [0, 1], [60, 0]);

  const badgeProgress = spring({
    frame,
    fps,
    config: { damping: 12 },
    delay: 35,
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${DARK} 0%, #1a1208 100%)`,
        fontFamily,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 80,
        padding: "0 80px",
      }}
    >
      <div
        style={{
          transform: `translateX(${phoneX}px) rotate(${phoneRotate}deg)`,
        }}
      >
        <PhoneFrame screenshot="IMG_0491.PNG" />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          maxWidth: 500,
          opacity: textProgress,
          transform: `translateX(${textX}px)`,
        }}
      >
        <div
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: ORANGE,
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          Workout Tracking
        </div>
        <div
          style={{
            fontSize: 40,
            fontWeight: 800,
            color: "white",
            lineHeight: 1.15,
            letterSpacing: -1,
          }}
        >
          Log every rep.
          <br />
          Track your progress.
        </div>
        <div
          style={{
            fontSize: 17,
            fontWeight: 400,
            color: "rgba(255,255,255,0.55)",
            lineHeight: 1.6,
          }}
        >
          Sets, reps, RPE, and weight — all in one place. View history and
          build consistency over time.
        </div>
        <div
          style={{
            display: "flex",
            gap: 12,
            marginTop: 8,
          }}
        >
          {["Strength", "Hypertrophy", "Endurance"].map((tag, i) => (
            <div
              key={tag}
              style={{
                background: "rgba(232,113,43,0.15)",
                color: ORANGE,
                fontSize: 13,
                fontWeight: 700,
                padding: "6px 14px",
                borderRadius: 20,
                transform: `scale(${interpolate(
                  spring({
                    frame,
                    fps,
                    config: { damping: 12 },
                    delay: 35 + i * 5,
                  }),
                  [0, 1],
                  [0.5, 1]
                )})`,
                opacity: badgeProgress,
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 3: Workout Overview ───────────────────────────────
const OverviewScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 5,
  });
  const phoneScale = interpolate(phoneProgress, [0, 1], [0.85, 1]);

  const textProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 12,
  });
  const textY = interpolate(textProgress, [0, 1], [30, 0]);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, #0D0D0D 0%, #1a0e08 100%)`,
        fontFamily,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 80,
        padding: "0 80px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          maxWidth: 480,
          opacity: textProgress,
          transform: `translateY(${textY}px)`,
        }}
      >
        <div
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: ORANGE,
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          Structured Plans
        </div>
        <div
          style={{
            fontSize: 40,
            fontWeight: 800,
            color: "white",
            lineHeight: 1.15,
            letterSpacing: -1,
          }}
        >
          5 exercises.
          <br />
          One focused session.
        </div>
        <div
          style={{
            fontSize: 17,
            fontWeight: 400,
            color: "rgba(255,255,255,0.55)",
            lineHeight: 1.6,
          }}
        >
          Warm up, link routines, swap exercises, and preview your plan
          before you start. Your workouts, organized.
        </div>
      </div>
      <div
        style={{
          transform: `scale(${phoneScale})`,
          opacity: phoneProgress,
        }}
      >
        <PhoneFrame screenshot="IMG_0492.PNG" />
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 4: AI Coach ───────────────────────────────────────
const CoachScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 5,
  });

  const textProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 10,
  });
  const textY = interpolate(textProgress, [0, 1], [40, 0]);

  const glowPulse = interpolate(
    frame,
    [0, 30, 60, 90],
    [0.3, 0.6, 0.3, 0.6],
    { extrapolateRight: "extend" }
  );

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${DARK} 0%, #0a1628 100%)`,
        fontFamily,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 80,
        padding: "0 80px",
      }}
    >
      {/* Subtle glow behind phone */}
      <div
        style={{
          position: "absolute",
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(59,130,246,${glowPulse}) 0%, transparent 70%)`,
          left: "22%",
          top: "20%",
          filter: "blur(60px)",
        }}
      />
      <div
        style={{
          transform: `translateY(${interpolate(phoneProgress, [0, 1], [40, 0])}px)`,
          opacity: phoneProgress,
        }}
      >
        <PhoneFrame screenshot="IMG_0493.PNG" />
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
          maxWidth: 500,
          opacity: textProgress,
          transform: `translateY(${textY}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: "#3B82F6",
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            AI Coach
          </div>
          <div
            style={{
              background: "#3B82F6",
              color: "white",
              fontSize: 10,
              fontWeight: 800,
              padding: "3px 8px",
              borderRadius: 4,
              letterSpacing: 1,
            }}
          >
            BETA
          </div>
        </div>
        <div
          style={{
            fontSize: 40,
            fontWeight: 800,
            color: "white",
            lineHeight: 1.15,
            letterSpacing: -1,
          }}
        >
          Your personal
          <br />
          training assistant.
        </div>
        <div
          style={{
            fontSize: 17,
            fontWeight: 400,
            color: "rgba(255,255,255,0.55)",
            lineHeight: 1.6,
          }}
        >
          Ask why a workout matters. Understand the purpose behind every
          exercise. AI that knows your goals and your plan.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 5: Mobility + Challenges split ────────────────────
const FeaturesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 5,
  });
  const rightProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 15,
  });

  const labelProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 25,
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${DARK} 0%, #1a1208 100%)`,
        fontFamily,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 60,
        padding: "0 60px",
      }}
    >
      {/* Mobility phone */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          opacity: leftProgress,
          transform: `translateY(${interpolate(leftProgress, [0, 1], [50, 0])}px)`,
        }}
      >
        <PhoneFrame screenshot="IMG_0494.PNG" />
        <div
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: "white",
            textAlign: "center",
            opacity: labelProgress,
            letterSpacing: 1,
          }}
        >
          Mobility Lab
        </div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 400,
            color: "rgba(255,255,255,0.45)",
            textAlign: "center",
            maxWidth: 200,
            opacity: labelProgress,
          }}
        >
          Guided routines for flexibility & recovery
        </div>
      </div>

      {/* Divider */}
      <div
        style={{
          width: 1,
          height: interpolate(
            spring({ frame, fps, config: { damping: 200 }, delay: 20 }),
            [0, 1],
            [0, 300]
          ),
          background: "rgba(255,255,255,0.1)",
        }}
      />

      {/* Challenges phone */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          opacity: rightProgress,
          transform: `translateY(${interpolate(rightProgress, [0, 1], [50, 0])}px)`,
        }}
      >
        <PhoneFrame screenshot="IMG_0495.PNG" />
        <div
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: "white",
            textAlign: "center",
            opacity: labelProgress,
            letterSpacing: 1,
          }}
        >
          Challenges
        </div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 400,
            color: "rgba(255,255,255,0.45)",
            textAlign: "center",
            maxWidth: 200,
            opacity: labelProgress,
          }}
        >
          Community events & brand partnerships
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 6: Edge Score + CTA ───────────────────────────────
const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 5,
  });

  const scoreProgress = spring({
    frame,
    fps,
    config: { damping: 12 },
    delay: 15,
  });
  const scoreValue = Math.round(interpolate(scoreProgress, [0, 1], [0, 51]));

  const ctaProgress = spring({
    frame,
    fps,
    config: { damping: 200 },
    delay: 40,
  });
  const ctaY = interpolate(ctaProgress, [0, 1], [30, 0]);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${DARK} 0%, #1a0e08 100%)`,
        fontFamily,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 80,
        padding: "0 80px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 20,
          maxWidth: 480,
        }}
      >
        <div
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: ORANGE,
            letterSpacing: 3,
            textTransform: "uppercase",
            opacity: spring({ frame, fps, config: { damping: 200 }, delay: 10 }),
          }}
        >
          Your Fitness Score
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 12,
          }}
        >
          <div
            style={{
              fontSize: 96,
              fontWeight: 900,
              color: "white",
              lineHeight: 1,
              opacity: scoreProgress,
            }}
          >
            {scoreValue}
          </div>
          <div
            style={{
              fontSize: 18,
              fontWeight: 600,
              color: "rgba(255,255,255,0.4)",
              opacity: scoreProgress,
            }}
          >
            / 100
          </div>
        </div>
        <div
          style={{
            fontSize: 17,
            fontWeight: 400,
            color: "rgba(255,255,255,0.55)",
            lineHeight: 1.6,
            maxWidth: 400,
          }}
        >
          Track consistency, intensity, and progression — all captured in one
          number. Your Edge Score evolves with you.
        </div>
        <div
          style={{
            marginTop: 16,
            opacity: ctaProgress,
            transform: `translateY(${ctaY}px)`,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              background: ORANGE,
              color: "white",
              fontSize: 16,
              fontWeight: 800,
              padding: "14px 36px",
              borderRadius: 30,
              letterSpacing: 1,
            }}
          >
            Start Your Edge
          </div>
        </div>
      </div>
      <div
        style={{
          opacity: phoneProgress,
          transform: `scale(${interpolate(phoneProgress, [0, 1], [0.9, 1])})`,
        }}
      >
        <PhoneFrame screenshot="IMG_0496.PNG" />
      </div>
    </AbsoluteFill>
  );
};

// ─── Main Composition ────────────────────────────────────────
const SCENE_DURATION = 120; // 4 seconds per scene at 30fps
const TRANSITION_DURATION = 18; // 0.6 second transitions

export const MyComposition: React.FC = () => {
  return (
    <TransitionSeries>
      {/* Scene 1: Hero */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATION}>
        <HeroScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* Scene 2: Workout Tracking */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATION}>
        <WorkoutScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* Scene 3: Workout Overview */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATION}>
        <OverviewScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* Scene 4: AI Coach */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATION}>
        <CoachScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* Scene 5: Mobility + Challenges */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATION}>
        <FeaturesScene />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
      />

      {/* Scene 6: Edge Score + CTA */}
      <TransitionSeries.Sequence durationInFrames={SCENE_DURATION}>
        <OutroScene />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
