import { useEffect, useRef } from "react";
import { View, Text, Image, Animated, Dimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { APP_VERSION } from "@/constants";

const LOGO = require("../../../icon-1024.png");
const { width } = Dimensions.get("window");
const LOGO_SIZE = width * 0.45;

interface SplashScreenProps {
  onReady: () => void;
}

export function SplashScreen({ onReady }: SplashScreenProps) {
  const { t } = useTranslation();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 1400,
        useNativeDriver: false,
      }),
    ]).start(() => {
      onReady();
    });
  }, [fadeAnim, progressAnim, onReady]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View className="flex-1 items-center justify-center bg-slate-900">
      {/* Logo */}
      <Animated.View style={{ opacity: fadeAnim }} className="items-center">
        <Image
          source={LOGO}
          style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
          resizeMode="contain"
        />

        {/* App Name */}
        {/* <View className="mt-4 flex-row">
          <Text className="text-3xl font-extrabold text-emerald-400">
            HABESHA{" "}
          </Text>
          <Text className="text-3xl font-extrabold text-emerald-400">
            DRIVE
          </Text>
        </View> */}

        {/* Tagline */}
        <Text className="mt-2 text-center text-base text-gray-400">
          Practice. Learn. Pass.
        </Text>
      </Animated.View>

      {/* Progress Bar */}
      <View className="absolute bottom-24 w-4/5">
        <View className="h-1.5 overflow-hidden rounded-full bg-slate-700">
          <Animated.View
            className="h-full rounded-full"
            style={{
              width: progressWidth,
              backgroundColor: "#3ECFA0",
            }}
          />
        </View>

        {/* Version */}
        <Text className="mt-3 text-center text-xs text-gray-500">
          v{APP_VERSION}
        </Text>
      </View>
    </View>
  );
}
