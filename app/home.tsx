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

export default function HomeScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <Svg
        style={styles.flowerTL}
        width={220}
        height={280}
        viewBox="0 0 200 250"
      >
        <G fill="none" stroke={Colors.green} strokeWidth={1.5}>
          <Path d="M100,240 Q95,170 100,100" />
        </G>
        <G fill={Colors.yellow} fillOpacity={0.45}>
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

      <Svg
        style={styles.flowerTR}
        width={100}
        height={150}
        viewBox="0 0 100 150"
      >
        <Path
          d="M50,130 Q45,105 50,80"
          fill="none"
          stroke={Colors.green}
          strokeWidth={1}
        />
        <G fill={Colors.plum} fillOpacity={0.35}>
          <Circle cx={50} cy={80} r={15} />
          <G stroke={Colors.plum} strokeWidth={0.5}>
            <Line x1={50} y1={80} x2={50} y2={60} />
            <Line x1={50} y1={80} x2={70} y2={80} />
            <Line x1={50} y1={80} x2={30} y2={80} />
            <Line x1={50} y1={80} x2={64} y2={66} />
            <Line x1={50} y1={80} x2={36} y2={94} />
          </G>
        </G>
      </Svg>

      <SafeAreaView style={styles.safeArea}>
        <Animated.View
          style={[
            styles.content,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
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
            <View style={styles.scrapA}>
              <Text style={styles.scrapText}>soften</Text>
            </View>
            <View style={styles.scrapB}>
              <Text style={styles.scrapText}>release</Text>
            </View>
            <View style={styles.scrapC}>
              <Text style={styles.scrapText}>still</Text>
            </View>
          </View>

          <View style={styles.drawer}>
            <View style={styles.divider} />
            <Text style={styles.drawerTitle}>Box Breathing</Text>
            <Text style={styles.subtitle}>Inhale · Hold · Exhale · Hold</Text>
            <Text style={styles.drawerBody}>
              A simple 4-4-4-4 rhythm to calm your nervous system. Each phase
              lasts four seconds, guiding you into a state of stillness.
            </Text>
            <TouchableOpacity
              style={styles.btn}
              onPress={() => router.push("/breathe")}
              activeOpacity={0.7}
            >
              <Text style={styles.btnText}>Start Breathing</Text>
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
  safeArea: { flex: 1 },
  flowerTL: {
    position: "absolute",
    top: -20,
    left: -30,
    opacity: 0.32,
    transform: [{ rotate: "10deg" }],
  },
  flowerTR: {
    position: "absolute",
    top: height * 0.28,
    right: 10,
    opacity: 0.16,
    transform: [{ rotate: "45deg" }],
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
  },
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
    justifyContent: "center",
    gap: 18,
    marginTop: -40,
  },
  scrapA: {
    backgroundColor: Colors.scrapBg,
    alignSelf: "flex-start",
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    transform: [{ rotate: "-2deg" }],
  },
  scrapB: {
    backgroundColor: Colors.scrapBg,
    alignSelf: "flex-end",
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    transform: [{ rotate: "1.5deg" }],
  },
  scrapC: {
    backgroundColor: Colors.scrapBg,
    alignSelf: "center",
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    transform: [{ rotate: "-1deg" }],
  },
  scrapText: {
    fontFamily: "CormorantGaramond_400Regular_Italic",
    fontSize: 19,
    color: Colors.textMain,
  },
  drawer: {
    paddingBottom: 44,
    gap: 14,
  },
  divider: {
    width: 40,
    height: 2,
    backgroundColor: Colors.primary,
    opacity: 0.45,
    marginBottom: 6,
  },
  drawerTitle: {
    fontFamily: "CormorantGaramond_400Regular",
    fontSize: 30,
    color: Colors.primary,
    lineHeight: 36,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: "Inter_300Light",
    fontSize: 11,
    color: Colors.textLight,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginTop: -4,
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
