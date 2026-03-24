import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Svg, {
  Path,
  Circle,
  Ellipse,
  G,
  Line,
  Defs,
  RadialGradient,
  Stop,
} from "react-native-svg";
import Colors from "@/constants/colors";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

const PHASE_DURATION = 4000;
const TOTAL_CYCLES = 3;
const NUM_FLYING = 12;

type Phase = "inhale" | "hold-in" | "exhale" | "hold-out" | "ready" | "done";
const PHASE_ORDER: Phase[] = ["inhale", "hold-in", "exhale", "hold-out"];
const PHASE_LABELS: Record<Phase, string> = {
  ready: "Ready",
  inhale: "Inhale",
  "hold-in": "Hold",
  exhale: "Exhale",
  "hold-out": "Hold",
  done: "Complete",
};

// Pre-computed flying seed angles (deterministic)
const FLYING_ANGLES = Array.from({ length: NUM_FLYING }, (_, i) => {
  const base = (i / NUM_FLYING) * 2 * Math.PI;
  const offsets = [0.15, -0.1, 0.22, -0.18, 0.08, -0.25, 0.12, -0.05, 0.3, -0.2, 0.07, -0.13];
  return base + (offsets[i] ?? 0);
});
const FLYING_DISTANCES = [155, 195, 170, 215, 140, 185, 205, 160, 180, 225, 150, 190];

// Main dandelion — full illustration visible throughout all phases
function Dandelion({
  scaleAnim,
  seedOpacity,
  glowOpacity,
}: {
  scaleAnim: Animated.Value;
  seedOpacity: Animated.Value;
  glowOpacity: Animated.Value;
}) {
  const CX = 120;
  const CY = 110;
  const CORE_R = 20;
  const SEED_LEN = 50;
  const NUM_SEEDS = 14;
  const NUM_SPOKES = 6;

  const seeds = Array.from({ length: NUM_SEEDS }, (_, i) => {
    const angle = (i / NUM_SEEDS) * 2 * Math.PI - Math.PI / 2;
    const x1 = CX + Math.cos(angle) * CORE_R;
    const y1 = CY + Math.sin(angle) * CORE_R;
    const x2 = CX + Math.cos(angle) * (CORE_R + SEED_LEN);
    const y2 = CY + Math.sin(angle) * (CORE_R + SEED_LEN);
    const headX = CX + Math.cos(angle) * (CORE_R + SEED_LEN + 8);
    const headY = CY + Math.sin(angle) * (CORE_R + SEED_LEN + 8);
    const deg = (angle * 180) / Math.PI;
    return { x1, y1, x2, y2, headX, headY, deg };
  });

  const spokes = Array.from({ length: NUM_SPOKES }, (_, i) => {
    const angle = (i / NUM_SPOKES) * 2 * Math.PI;
    return {
      x2: CX + Math.cos(angle) * CORE_R,
      y2: CY + Math.sin(angle) * CORE_R,
    };
  });

  return (
    <Animated.View
      style={[styles.dandelionWrapper, { transform: [{ scale: scaleAnim }] }]}
    >
      <Svg width={240} height={240} viewBox="0 0 240 240">
        {/* Stem */}
        <Path
          d={`M${CX},${CY + CORE_R} Q${CX - 8},${CY + 58} ${CX - 4},${CY + 112}`}
          stroke={Colors.green}
          strokeWidth={1.8}
          fill="none"
          opacity={0.7}
        />

        {/* Core — always fully visible */}
        <Circle cx={CX} cy={CY} r={CORE_R} fill={Colors.yellow} fillOpacity={0.9} />
        {spokes.map((s, i) => (
          <Line key={i} x1={CX} y1={CY} x2={s.x2} y2={s.y2}
            stroke={Colors.primary} strokeWidth={0.8} opacity={0.4} />
        ))}
        <Circle cx={CX} cy={CY} r={CORE_R * 0.4} fill={Colors.primary} fillOpacity={0.38} />
      </Svg>

      {/* Keep animated layers outside <Svg> for react-native-web compatibility */}
      <Animated.View style={[styles.dandelionLayer, { opacity: glowOpacity }]}>
        <Svg width={240} height={240} viewBox="0 0 240 240">
          <Defs>
            <RadialGradient id="glowGrad" cx="50%" cy="46%" r="50%">
              <Stop offset="0%" stopColor={Colors.yellow} stopOpacity={0.65} />
              <Stop offset="85%" stopColor={Colors.yellow} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={CX} cy={CY} r={88} fill="url(#glowGrad)" />
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.dandelionLayer, { opacity: seedOpacity }]}>
        <Svg width={240} height={240} viewBox="0 0 240 240">
          {seeds.map((s, i) => (
            <G key={i}>
              <Line
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke={Colors.textLight}
                strokeWidth={0.65}
                opacity={0.55}
              />
              <Ellipse
                cx={s.headX}
                cy={s.headY}
                rx={5.5}
                ry={3}
                fill={Colors.yellow}
                fillOpacity={0.88}
                transform={`rotate(${s.deg} ${s.headX} ${s.headY})`}
              />
            </G>
          ))}
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

// Flying dandelion seed — line-art mini dandelion matching overall illustration style
function FlyingSeed({
  x, y, opacity, scale,
}: {
  x: Animated.Value;
  y: Animated.Value;
  opacity: Animated.Value;
  scale: Animated.Value;
}) {
  const fcx = 15;
  const fcy = 13;
  const fr = 5;
  const N = 7;
  const spokes = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * 2 * Math.PI - Math.PI / 2;
    return {
      x2: fcx + Math.cos(a) * (fr + 5),
      y2: fcy + Math.sin(a) * (fr + 5),
    };
  });

  return (
    <Animated.View
      style={[
        styles.flyingSeed,
        { opacity, transform: [{ translateX: x }, { translateY: y }, { scale }] },
      ]}
    >
      <Svg width={30} height={36} viewBox="0 0 30 36">
        {/* Seed stalk */}
        <Path
          d={`M${fcx},${fcy + fr} Q${fcx - 2},${fcy + 14} ${fcx - 1},${fcy + 22}`}
          stroke={Colors.green} strokeWidth={0.9} fill="none" opacity={0.7}
        />
        {/* Radial spokes */}
        {spokes.map((s, i) => (
          <Line key={i} x1={fcx} y1={fcy} x2={s.x2} y2={s.y2}
            stroke={Colors.textLight} strokeWidth={0.55} opacity={0.6} />
        ))}
        {/* Tiny core */}
        <Circle cx={fcx} cy={fcy} r={fr * 0.5} fill={Colors.yellow} fillOpacity={0.9} />
      </Svg>
    </Animated.View>
  );
}

export default function BreatheScreen() {
  const router = useRouter();

  const [phase, setPhase] = useState<Phase>("ready");
  const [cycle, setCycle] = useState(0);
  const [started, setStarted] = useState(false);

  const scaleAnim = useRef(new Animated.Value(0.82)).current;
  const seedOpacity = useRef(new Animated.Value(1)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const textFade = useRef(new Animated.Value(1)).current;
  const drawerOpacity = useRef(new Animated.Value(1)).current;

  const flyingParticles = useRef(
    Array.from({ length: NUM_FLYING }, () => ({
      x: new Animated.Value(0),
      y: new Animated.Value(0),
      opacity: new Animated.Value(0),
      scale: new Animated.Value(0.4),
    }))
  ).current;

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const crossFadePhase = useCallback((next: Phase) => {
    Animated.timing(textFade, { toValue: 0, duration: 380, useNativeDriver: true }).start(() => {
      setPhase(next);
      Animated.timing(textFade, { toValue: 1, duration: 380, useNativeDriver: true }).start();
    });
  }, [textFade]);

  const triggerFlyingSeeds = useCallback(() => {
    flyingParticles.forEach((p) => {
      p.x.setValue(0);
      p.y.setValue(0);
      p.opacity.setValue(0);
      p.scale.setValue(0.4);
    });

    flyingParticles.forEach((p, i) => {
      const angle = FLYING_ANGLES[i];
      const dist = FLYING_DISTANCES[i] ?? 175;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      const dur = PHASE_DURATION * 0.92;

      Animated.parallel([
        Animated.timing(p.x, { toValue: dx, duration: dur, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(p.y, { toValue: dy, duration: dur, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(p.scale, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.sequence([
          Animated.timing(p.opacity, { toValue: 0.85, duration: 280, useNativeDriver: true }),
          Animated.timing(p.opacity, { toValue: 0, duration: dur - 280, useNativeDriver: true }),
        ]),
      ]).start();
    });
  }, [flyingParticles]);

  const animatePhase = useCallback((p: Phase) => {
    switch (p) {
      case "inhale":
        // Dandelion grows, seeds reappear
        Animated.parallel([
          Animated.timing(scaleAnim, { toValue: 1.32, duration: PHASE_DURATION, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(seedOpacity, { toValue: 0.95, duration: PHASE_DURATION, useNativeDriver: true }),
          Animated.timing(glowOpacity, { toValue: 0, duration: PHASE_DURATION, useNativeDriver: true }),
        ]).start();
        break;

      case "hold-in":
        // Warm glow, full seeds
        Animated.parallel([
          Animated.timing(glowOpacity, { toValue: 0.85, duration: PHASE_DURATION * 0.5, useNativeDriver: true }),
          Animated.timing(seedOpacity, { toValue: 1, duration: PHASE_DURATION, useNativeDriver: true }),
        ]).start();
        break;

      case "exhale":
        // Seeds fade, flying particles scatter, core stays visible
        triggerFlyingSeeds();
        Animated.parallel([
          Animated.timing(scaleAnim, { toValue: 0.75, duration: PHASE_DURATION, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(seedOpacity, { toValue: 0.12, duration: PHASE_DURATION, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          Animated.timing(glowOpacity, { toValue: 0, duration: PHASE_DURATION * 0.35, useNativeDriver: true }),
        ]).start();
        break;

      case "hold-out":
        // Still, seeds almost invisible, core present
        Animated.timing(seedOpacity, { toValue: 0.08, duration: PHASE_DURATION, useNativeDriver: true }).start();
        break;
    }
  }, [glowOpacity, scaleAnim, seedOpacity, triggerFlyingSeeds]);

  const runPhase = useCallback((phaseIdx: number, currentCycle: number) => {
    const p = PHASE_ORDER[phaseIdx];
    crossFadePhase(p);
    animatePhase(p);

    timerRef.current = setTimeout(() => {
      const nextPhaseIdx = (phaseIdx + 1) % PHASE_ORDER.length;
      let nextCycle = currentCycle;

      if (nextPhaseIdx === 0) {
        nextCycle = currentCycle + 1;
        setCycle(nextCycle);
      }

      if (nextCycle >= TOTAL_CYCLES && nextPhaseIdx === 0) {
        crossFadePhase("done");
        setTimeout(() => router.push("/complete"), 2200);
        return;
      }

      runPhase(nextPhaseIdx, nextCycle);
    }, PHASE_DURATION);
  }, [animatePhase, crossFadePhase, router]);

  const startBreathing = useCallback(() => {
    setStarted(true);
    setCycle(0);

    scaleAnim.setValue(0.82);
    seedOpacity.setValue(1);
    glowOpacity.setValue(0);

    Animated.timing(drawerOpacity, { toValue: 0.15, duration: 700, useNativeDriver: true }).start();
    runPhase(0, 0);
  }, [drawerOpacity, glowOpacity, runPhase, scaleAnim, seedOpacity]);

  useEffect(() => () => clearTimer(), []);

  const dots = Array.from({ length: TOTAL_CYCLES }, (_, i) => i);
  const centerX = SCREEN_W / 2;
  const centerY = SCREEN_H * 0.38;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View>
            <Text style={styles.metaLabel}>Practice</Text>
            <Text style={styles.metaValue}>Box Breathing</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.metaLabel}>Pace</Text>
            <Text style={styles.metaValue}>Gentle</Text>
          </View>
        </View>

        <View style={styles.center}>
          <Dandelion
            scaleAnim={scaleAnim}
            seedOpacity={seedOpacity}
            glowOpacity={glowOpacity}
          />
          <Animated.Text style={[styles.phaseLabel, { opacity: textFade }]}>
            {PHASE_LABELS[phase]}
          </Animated.Text>
          {started && (
            <View style={styles.dotsRow}>
              {dots.map((i) => (
                <View key={i} style={[styles.dot, i < cycle ? styles.dotActive : styles.dotInactive]} />
              ))}
            </View>
          )}
        </View>

        {/* Flying seed particles — absolute over the dandelion center */}
        {flyingParticles.map((p, i) => (
          <View
            key={i}
            style={[styles.flyingSeedContainer, { left: centerX - 15, top: centerY - 15 }]}
            pointerEvents="none"
          >
            <FlyingSeed x={p.x} y={p.y} opacity={p.opacity} scale={p.scale} />
          </View>
        ))}

        <Animated.View style={[styles.drawer, { opacity: drawerOpacity }]}>
          <View style={styles.divider} />
          <Text style={styles.drawerTitle}>
            {started ? "Breathe with the bloom" : "Return to Center:\nNervous System Reset"}
          </Text>
          <Text style={styles.drawerBody}>
            {started
              ? "Follow the expanding flower. Let go of tension with every exhale."
              : "Allow your breath to anchor you in this present moment. Follow the expanding bloom to find your rhythm."}
          </Text>
          {!started && (
            <TouchableOpacity style={styles.btn} onPress={startBreathing} activeOpacity={0.7}>
              <Text style={styles.btnText}>Begin Practice</Text>
            </TouchableOpacity>
          )}
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  safeArea: { flex: 1, paddingHorizontal: 28 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 50,
  },
  metaLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 2.2,
    color: Colors.textLight,
  },
  metaValue: {
    fontFamily: "CormorantGaramond_400Regular_Italic",
    fontSize: 20,
    color: Colors.textMain,
    lineHeight: 24,
    marginTop: 2,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -16,
  },
  dandelionWrapper: {
    width: 240,
    height: 240,
    alignItems: "center",
    justifyContent: "center",
  },
  dandelionLayer: {
    position: "absolute",
    width: 240,
    height: 240,
  },
  flyingSeedContainer: {
    position: "absolute",
    width: 30,
    height: 36,
    zIndex: 20,
  },
  flyingSeed: {
    width: 30,
    height: 36,
  },
  phaseLabel: {
    fontFamily: "CormorantGaramond_400Regular_Italic",
    fontSize: 33,
    color: Colors.textMain,
    marginTop: 10,
    textAlign: "center",
  },
  dotsRow: { flexDirection: "row", gap: 9, marginTop: 18 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dotActive: { backgroundColor: Colors.primary, opacity: 0.85 },
  dotInactive: { backgroundColor: Colors.primary, opacity: 0.18 },
  drawer: { paddingBottom: 44, gap: 14 },
  divider: {
    width: 40,
    height: 2,
    backgroundColor: Colors.primary,
    opacity: 0.45,
    marginBottom: 6,
  },
  drawerTitle: {
    fontFamily: "CormorantGaramond_400Regular",
    fontSize: 27,
    color: Colors.primary,
    lineHeight: 33,
    letterSpacing: -0.3,
  },
  drawerBody: {
    fontFamily: "CormorantGaramond_400Regular",
    fontSize: 15.5,
    lineHeight: 25,
    color: Colors.textMain,
  },
  btn: {
    borderWidth: 1,
    borderColor: "rgba(112, 93, 0, 0.28)",
    borderRadius: 100,
    paddingVertical: 12,
    paddingHorizontal: 30,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  btnText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.8,
    color: Colors.textMain,
  },
});
