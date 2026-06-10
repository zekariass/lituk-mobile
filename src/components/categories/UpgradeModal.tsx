import { View, Text, Modal, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { brandColors } from "@/config";

interface UpgradeModalProps {
  visible: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

/**
 * Modal shown when a locked category is tapped without active RevenueCat subscription.
 * CTA navigates to Pricing placeholder.
 */
export function UpgradeModal({ visible, onClose, onUpgrade }: UpgradeModalProps) {
  const { t } = useTranslation();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        className="flex-1 items-center justify-center bg-black/50"
      >
        <TouchableOpacity
          activeOpacity={1}
          className="mx-8 w-full max-w-sm rounded-2xl bg-white p-6 dark:bg-slate-800"
        >
          <View className="items-center">
            <View
              className="mb-4 h-16 w-16 items-center justify-center rounded-full"
              style={{ backgroundColor: `${brandColors.primary}20` }}
            >
              <MaterialCommunityIcons
                name="lock-open-variant-outline"
                size={32}
                color={brandColors.primary}
              />
            </View>

            <Text className="mb-2 text-center text-xl font-bold text-gray-900 dark:text-white">
              {t("categories.upgradeTitle")}
            </Text>
            <Text className="mb-6 text-center text-sm text-gray-500 dark:text-gray-400">
              {t("categories.upgradeMessage")}
            </Text>

            <TouchableOpacity
              onPress={onUpgrade}
              className="mb-3 w-full rounded-xl bg-brand-primary py-3"
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={t("categories.upgradeCta")}
            >
              <Text className="text-center text-base font-semibold text-white">
                {t("categories.upgradeCta")}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              className="w-full py-2"
              activeOpacity={0.7}
            >
              <Text className="text-center text-sm text-gray-500 dark:text-gray-400">
                {t("categories.maybeLater")}
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
