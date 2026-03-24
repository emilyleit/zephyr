import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Svg, { Path, Circle, Line, G } from "react-native-svg";
import Colors from "@/constants/colors";

const { height } = Dimensions.get("window");

function startSway(anim: Animated.Value, duration: number) {
  Animated.loop(
    Animated.sequence([
      Animated.timing(anim, {
        toValue: 1,
        duration,
        useNativeDriver: true,
      }),
      Animated.timing(anim, {
        toValue: -1,
        duration,
        useNativeDriver: true,
      }),
    ])
  ).start();
}

export default function WelcomeScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(28)).current;
  // Start at -1 so the loop is perfectly seamless
  const swayTL = useRef(new Animated.Value(-1)).current;
  const swayBR = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1400,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1100,
        useNativeDriver: true,
      }),
    ]).start();

    startSway(swayTL, 3800);
    // Offset the BR flower slightly for an organic, non-synchronised feel
    setTimeout(() => startSway(swayBR, 4400), 900);
  }, []);

  const rotateTL = swayTL.interpolate({
    inputRange: [-1, 1],
    outputRange: ["-5deg", "5deg"],
  });
  const rotateBR = swayBR.interpolate({
    inputRange: [-1, 1],
    outputRange: ["3deg", "-3deg"],
  });

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Soft ambient glow blobs */}
      <View style={styles.glowTL} />
      <View style={styles.glowMid} />
      <View style={styles.glowBR} />

      {/* Top-left dandelion — animated sway */}
      <Animated.View
        style={[styles.flowerTL, { transform: [{ rotate: rotateTL }] }]}
      >
        <Svg width={220} height={280} viewBox="0 0 200 250">
          <G fill="none" stroke={Colors.green} strokeWidth={1.5}>
            <Path d="M100,240 Q95,170 100,100" />
          </G>
          <G fill={Colors.yellow} fillOpacity={0.5}>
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

      {/* Bottom-right dandelion — animated sway */}
      <Animated.View
        style={[styles.flowerBR, { transform: [{ rotate: rotateBR }] }]}
      >
        <Svg width={180} height={180} viewBox="0 0 150 150">
          <Path
            d="M50,140 Q60,105 70,70"
            fill="none"
            stroke={Colors.green}
            strokeWidth={1.5}
          />
          <G fill={Colors.primary} fillOpacity={0.2}>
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
          style={[
            styles.content,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.center}>
            <Text style={styles.appName}>Zephyr</Text>
            <Text style={styles.tagline}>Breathe. Release. Reset.</Text>
            <TouchableOpacity
              style={styles.btn}
              onPress={() => router.push("/home")}
              activeOpacity={0.7}
            >
              <Text style={styles.btnText}>Start</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    overflow: "hidden",
  },
  safeArea: {
    flex: 1,
  },
  // Soft ambient glow circles
  glowTL: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(242, 228, 138, 0.10)",
    top: -80,
    left: -80,
  },
  glowMid: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(250, 243, 228, 0.15)",
    top: height * 0.28,
    left: -90,
  },
  glowBR: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(112, 93, 0, 0.05)",
    bottom: 20,
    right: -60,
  },
  flowerTL: {
    position: "absolute",
    top: -20,
    left: -30,
    opacity: 0.42,
  },
  flowerBR: {
    position: "absolute",
    bottom: height * 0.12,
    right: -28,
    opacity: 0.34,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  appName: {
    fontFamily: "CormorantGaramond_400Regular",
    fontSize: 80,
    color: Colors.primary,
    lineHeight: 88,
    letterSpacing: -1.5,
  },
  tagline: {
    fontFamily: "Inter_300Light",
    fontSize: 12,
    color: Colors.textLight,
    letterSpacing: 2.5,
    textTransform: "uppercase",
  },
  btn: {
    borderWidth: 1,
    borderColor: "rgba(112, 93, 0, 0.28)",
    borderRadius: 100,
    paddingVertical: 12,
    paddingHorizontal: 36,
    marginTop: 8,
  },
  btnText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.8,
    color: Colors.textMain,
  },
});
