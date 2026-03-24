import React, { useRef, useEffect } from "react";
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
import Svg, { Path, Circle, Line, G, Ellipse } from "react-native-svg";
import Colors from "@/constants/colors";

const { height } = Dimensions.get("window");

// Seamless smooth sway: start at -1 so loop restarts perfectly
function startSway(anim: Animated.Value, duration: number) {
  Animated.loop(
    Animated.sequence([
      Animated.timing(anim, {
        toValue: 1,
        duration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(anim, {
        toValue: -1,
        duration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
    ])
  ).start();
}

// Center dandelion — reduced seed count, matching line-art style
const C_CX = 100;
const C_CY = 90;
const C_CORE_R = 18;
const C_SEED_LEN = 44;
const C_NUM_SEEDS = 10;
const C_NUM_SPOKES = 5;

function SwayingDandelion({ swayAnim }: { swayAnim: Animated.Value }) {
  const seeds = Array.from({ length: C_NUM_SEEDS }, (_, i) => {
    const angle = (i / C_NUM_SEEDS) * 2 * Math.PI - Math.PI / 2;
    const x1 = C_CX + Math.cos(angle) * C_CORE_R;
    const y1 = C_CY + Math.sin(angle) * C_CORE_R;
    const x2 = C_CX + Math.cos(angle) * (C_CORE_R + C_SEED_LEN);
    const y2 = C_CY + Math.sin(angle) * (C_CORE_R + C_SEED_LEN);
    const headX = C_CX + Math.cos(angle) * (C_CORE_R + C_SEED_LEN + 8);
    const headY = C_CY + Math.sin(angle) * (C_CORE_R + C_SEED_LEN + 8);
    const deg = (angle * 180) / Math.PI;
    return { x1, y1, x2, y2, headX, headY, deg };
  });

  const spokes = Array.from({ length: C_NUM_SPOKES }, (_, i) => {
    const angle = (i / C_NUM_SPOKES) * 2 * Math.PI;
    return {
      x2: C_CX + Math.cos(angle) * C_CORE_R,
      y2: C_CY + Math.sin(angle) * C_CORE_R,
    };
  });

  const rotate = swayAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: ["-7deg", "7deg"],
  });

  return (
    <Animated.View style={[styles.swayingDandelion, { transform: [{ rotate }] }]}>
      <Svg width={200} height={200} viewBox="0 0 200 200">
        {/* Stem */}
        <Path
          d={`M${C_CX},${C_CY + C_CORE_R} Q${C_CX - 7},${C_CY + 50} ${C_CX - 3},${C_CY + 98}`}
          stroke={Colors.green} strokeWidth={1.8} fill="none" opacity={0.65}
        />
        {/* Seed stalks + heads */}
        {seeds.map((s, i) => (
          <G key={i}>
            <Line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2}
              stroke={Colors.textLight} strokeWidth={0.65} opacity={0.5} />
            <Ellipse cx={s.headX} cy={s.headY} rx={5} ry={2.5}
              fill={Colors.yellow} fillOpacity={0.85}
              transform={`rotate(${s.deg} ${s.headX} ${s.headY})`} />
          </G>
        ))}
        {/* Core */}
        <Circle cx={C_CX} cy={C_CY} r={C_CORE_R} fill={Colors.yellow} fillOpacity={0.9} />
        {spokes.map((s, i) => (
          <Line key={i} x1={C_CX} y1={C_CY} x2={s.x2} y2={s.y2}
            stroke={Colors.primary} strokeWidth={0.8} opacity={0.4} />
        ))}
        <Circle cx={C_CX} cy={C_CY} r={C_CORE_R * 0.4} fill={Colors.primary} fillOpacity={0.38} />
      </Svg>
    </Animated.View>
  );
}

export default function CompleteScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  // All three sway anims start at -1 for seamless looping
  const swayCenter = useRef(new Animated.Value(-1)).current;
  const swayTL = useRef(new Animated.Value(-1)).current;
  const swayBR = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 950, useNativeDriver: true }),
    ]).start();

    // Center: full 7deg sway
    startSway(swayCenter, 3200);
    // Background flowers: subtler sway, offset timing
    setTimeout(() => startSway(swayTL, 4600), 400);
    setTimeout(() => startSway(swayBR, 5200), 1100);
  }, []);

  const rotateTL = swayTL.interpolate({ inputRange: [-1, 1], outputRange: ["-3deg", "3deg"] });
  const rotateBR = swayBR.interpolate({ inputRange: [-1, 1], outputRange: ["2deg", "-2deg"] });

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* TL decorative dandelion — gentle sway */}
      <Animated.View style={[styles.flowerTL, { transform: [{ rotate: rotateTL }] }]}>
        <Svg width={200} height={260} viewBox="0 0 200 250">
          <G fill="none" stroke={Colors.green} strokeWidth={1.5}>
            <Path d="M100,240 Q95,170 100,100" />
          </G>
          <G fill={Colors.yellow} fillOpacity={0.38}>
            <Circle cx={100} cy={100} r={35} />
            <G stroke={Colors.yellow} strokeWidth={1}>
              <Line x1={100} y1={100} x2={100} y2={55} />
              <Line x1={100} y1={100} x2={145} y2={100} />
              <Line x1={100} y1={100} x2={55} y2={100} />
              <Line x1={100} y1={100} x2={132} y2={68} />
              <Line x1={100} y1={100} x2={68} y2={132} />
              <Line x1={100} y1={100} x2={132} y2={132} />
              <Line x1={100} y1={100} x2={68} y2={68} />
            </G>
          </G>
        </Svg>
      </Animated.View>

      {/* BR decorative dandelion — gentle sway */}
      <Animated.View style={[styles.flowerBR, { transform: [{ rotate: rotateBR }] }]}>
        <Svg width={180} height={180} viewBox="0 0 150 150">
          <Path d="M50,140 Q60,105 70,70" fill="none" stroke={Colors.green} strokeWidth={1.5} />
          <G fill={Colors.primary} fillOpacity={0.15}>
            <Circle cx={70} cy={70} r={25} />
            <G stroke={Colors.primary} strokeWidth={0.8}>
              <Line x1={70} y1={70} x2={70} y2={40} />
              <Line x1={70} y1={70} x2={100} y2={70} />
              <Line x1={70} y1={70} x2={40} y2={70} />
              <Line x1={70} y1={70} x2={91} y2={49} />
              <Line x1={70} y1={70} x2={49} y2={91} />
            </G>
          </G>
        </Svg>
      </Animated.View>

      <SafeAreaView style={styles.safeArea}>
        <Animated.View
          style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
        >
          <View style={styles.header}>
            <View>
              <Text style={styles.metaLabel}>Session</Text>
              <Text style={styles.metaValue}>Complete</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.metaLabel}>Cycles</Text>
              <Text style={styles.metaValue}>Three</Text>
            </View>
          </View>

          <View style={styles.center}>
            <SwayingDandelion swayAnim={swayCenter} />
          </View>

          <View style={styles.drawer}>
            <View style={styles.divider} />
            <Text style={styles.drawerTitle}>Feel a bit{"\n"}better?</Text>
            <Text style={styles.drawerBody}>
              Your nervous system has been gently reset. Carry this stillness
              with you — a quiet anchor you can return to anytime.
            </Text>
            <View style={styles.btnRow}>
              <TouchableOpacity
                style={styles.btn}
                onPress={() => router.push("/breathe")}
                activeOpacity={0.7}
              >
                <Text style={styles.btnText}>Practice again</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, styles.btnSecondary]}
                onPress={() => router.push("/")}
                activeOpacity={0.7}
              >
                <Text style={[styles.btnText, styles.btnSecondaryText]}>Return home</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg, overflow: "hidden" },
  safeArea: { flex: 1 },
  flowerTL: {
    position: "absolute",
    top: -20,
    left: -30,
    opacity: 0.28,
  },
  flowerBR: {
    position: "absolute",
    bottom: height * 0.14,
    right: -26,
    opacity: 0.24,
  },
  content: { flex: 1, paddingHorizontal: 28 },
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
  },
  swayingDandelion: {
    width: 200,
    height: 200,
  },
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
    fontSize: 38,
    color: Colors.primary,
    lineHeight: 44,
    letterSpacing: -0.5,
  },
  drawerBody: {
    fontFamily: "CormorantGaramond_400Regular",
    fontSize: 15.5,
    lineHeight: 25,
    color: Colors.textMain,
  },
  btnRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
    flexWrap: "wrap",
  },
  btn: {
    borderWidth: 1,
    borderColor: "rgba(112, 93, 0, 0.28)",
    borderRadius: 100,
    paddingVertical: 12,
    paddingHorizontal: 22,
  },
  btnText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.8,
    color: Colors.textMain,
  },
  btnSecondary: {
    borderColor: "rgba(112, 93, 0, 0.14)",
  },
  btnSecondaryText: {
    color: Colors.textLight,
  },
});
