import { useEffect, useRef, useState } from "react";
import { View, Text, Animated, Easing } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useTranslation } from "react-i18next";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface SessionSummaryChartProps {
  correct: number;
  incorrect: number;
  size?: number;
}

const CORRECT_COLOR = "#10B981";
const INCORRECT_COLOR = "#F43F5E";
const ANIMATION_DURATION = 900;

function getGrade(accuracy: number, t: (key: string) => string) {
  if (accuracy >= 90)
    return {
      label: t("history.excellent"),
      color: CORRECT_COLOR,
      bg: "rgba(16,185,129,0.15)",
    };
  if (accuracy >= 75)
    return {
      label: t("history.good"),
      color: "#3B82F6",
      bg: "rgba(59,130,246,0.15)",
    };
  if (accuracy >= 60)
    return {
      label: t("history.fair"),
      color: "#F59E0B",
      bg: "rgba(245,158,11,0.15)",
    };
  return {
    label: t("history.needsWork"),
    color: INCORRECT_COLOR,
    bg: "rgba(244,63,94,0.15)",
  };
}

export function SessionSummaryChart({
  correct,
  incorrect,
  size = 180,
}: SessionSummaryChartProps) {
  const { t } = useTranslation();

  const total = correct + incorrect;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const grade = getGrade(accuracy, t);

  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const correctArc = total > 0 ? (correct / total) * circumference : 0;

  // ── Animation (hooks must always run) ─────────────────────────────
  const progress = useRef(new Animated.Value(0)).current;
  const [displayAccuracy, setDisplayAccuracy] = useState(0);

  useEffect(() => {
    if (total === 0) return;

    progress.setValue(0);
    setDisplayAccuracy(0);

    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: ANIMATION_DURATION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });

    const listenerId = progress.addListener(({ value }) => {
      setDisplayAccuracy(Math.round(value * accuracy));
    });

    animation.start();

    return () => {
      animation.stop();
      progress.removeListener(listenerId);
    };
  }, [correct, incorrect]); // eslint-disable-line react-hooks/exhaustive-deps

  // Animate via strokeDashoffset: from circumference (hidden) → target
  const incorrectOffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  const correctOffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, circumference - correctArc],
  });

  // No early return — always render the same structure
  const hasData = total > 0;

  return (
    <View style={{ alignItems: "center" }}>
      <View style={{ width: size, height: size }}>
        {hasData ? (
          <Svg width={size} height={size}>
            {/* Track */}
            <Circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="rgba(229,231,235,0.3)"
              strokeWidth={strokeWidth}
            />
            {/* Incorrect (full ring behind correct — animated) */}
            <AnimatedCircle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={INCORRECT_COLOR}
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={incorrectOffset}
              rotation={-90}
              origin={`${center}, ${center}`}
            />
            {/* Correct overlay — animated */}
            <AnimatedCircle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={CORRECT_COLOR}
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={correctOffset}
              strokeLinecap="round"
              rotation={-90}
              origin={`${center}, ${center}`}
            />
          </Svg>
        ) : (
          <View
            style={{
              width: size,
              height: size,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text className="text-sm text-gray-500 dark:text-gray-400">
              {t("history.noData")}
            </Text>
          </View>
        )}

        {/* Center labels (only when hasData) */}
        {hasData && (
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                fontSize: 38,
                fontWeight: "800",
                color: grade.color,
                lineHeight: 44,
              }}
            >
              {t("common.percentage", { value: displayAccuracy })}
            </Text>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                letterSpacing: 1.5,
                textTransform: "uppercase",
                color: "#9CA3AF",
                marginTop: 2,
              }}
            >
              {t("history.accuracy")}
            </Text>
            <View
              style={{
                marginTop: 6,
                paddingHorizontal: 12,
                paddingVertical: 3,
                borderRadius: 12,
                backgroundColor: grade.bg,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "700",
                  color: grade.color,
                }}
              >
                {grade.label}
              </Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
