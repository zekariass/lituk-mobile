import { Text, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { Linking } from "react-native";
import { brandColors } from "@/config";

/**
 * Displays the legal consent text with tappable links to
 * Terms & Conditions and Privacy Policy websites.
 */
export function LegalAgreementText() {
  const { t } = useTranslation();

  const handleTerms = () => {
    Linking.openURL("https://www.lifeintheuktestpractice.uk/terms");
  };

  const handlePrivacy = () => {
    Linking.openURL("https://www.lifeintheuktestpractice.uk/privacy");
  };

  return (
    <Text className="mt-4 text-center text-xs leading-5 text-gray-500 dark:text-gray-400">
      {t("auth.legal.prefix")}{" "}
      <Text
        onPress={handleTerms}
        style={{ color: brandColors.primary }}
        className="font-semibold underline"
      >
        {t("auth.legal.terms")}
      </Text>
      {" "}{t("auth.legal.and")}{" "}
      {t("auth.legal.acknowledge")}{" "}
      <Text
        onPress={handlePrivacy}
        style={{ color: brandColors.primary }}
        className="font-semibold underline"
      >
        {t("auth.legal.privacy")}
      </Text>
      .
    </Text>
  );
}
