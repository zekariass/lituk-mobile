import { View, Text, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { brandColors } from "@/config";

/** Auth providers that include an email/password credential. */
const PASSWORD_PROVIDERS = new Set(["email", "email_google", "email_apple"]);

interface ChangePasswordCardProps {
  authProvider: string | null;
  isGuest: boolean;
  onPress: () => void;
}

export function ChangePasswordCard({
  authProvider,
  isGuest,
  onPress,
}: ChangePasswordCardProps) {
  const { t } = useTranslation();

  // Never shown for guest users
  if (isGuest) return null;

  // Only shown for providers that include a password credential
  const hasPasswordCredential =
    authProvider !== null && PASSWORD_PROVIDERS.has(authProvider.toLowerCase());

  if (!hasPasswordCredential) return null;

  return (
    <View className="mx-5 mt-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <MaterialCommunityIcons
            name="lock-outline"
            size={20}
            color={brandColors.primary}
          />
          <Text className="ml-2 text-base font-bold text-gray-900 dark:text-white">
            {t("profile.changePassword.title")}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onPress}
          className="rounded-lg border border-emerald-600 px-3 py-1.5"
          activeOpacity={0.7}
        >
          <View className="flex-row items-center">
            <MaterialCommunityIcons
              name="pencil-outline"
              size={14}
              color={brandColors.primary}
            />
            <Text className="ml-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {t("profile.changePassword.actionTitle")}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}
