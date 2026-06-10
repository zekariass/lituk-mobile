import { View, Text, Image, Dimensions } from "react-native";
import { useTranslation } from "react-i18next";

const LOGO = require("../../../home-screen-logo.png");
const LOGO_SIZE = Math.min(Dimensions.get("window").width * 0.15, 64);

export function HomeLogo() {
  const { t } = useTranslation();

  return (
    <View className="flex-row items-center pb-4 pt-2">
      <Image
        source={LOGO}
        style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
        className="rounded-2xl"
        resizeMode="contain"
      />
      {/* <Text className="ml-3 text-xl font-bold text-gray-900 text-white">
        {t("common.appName")}
      </Text> */}
    </View>
  );
}
