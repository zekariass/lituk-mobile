import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { brandColors } from "@/config";

interface IdentityCardProps {
  fullName: string | null;
  email: string;
  emailVerified: boolean;
  createdAt?: string | null;
  isGuest: boolean;
}

function getInitials(name?: string | null): string {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatMemberSince(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  } catch {
    return null;
  }
}

export function IdentityCard({
  fullName,
  email,
  emailVerified,
  createdAt,
  isGuest,
}: IdentityCardProps) {
  const { t } = useTranslation();
  const initials = getInitials(fullName);
  const memberSince = formatMemberSince(createdAt);

  return (
    <View className="mx-5 rounded-2xl border border-gray-200 bg-slate-200 p-5 dark:border-slate-700 dark:bg-slate-800">
      <View className="flex-row items-center">
        {/* Avatar */}
        <View className="relative">
          <View
            className="h-16 w-16 items-center justify-center rounded-2xl"
            style={{ backgroundColor: brandColors.primary }}
          >
            <Text className="text-xl font-bold text-white">{initials}</Text>
          </View>
          {/* Online dot */}
          <View className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-800" />
        </View>

        {/* Info */}
        <View className="ml-4 flex-1">
          <Text className="text-lg font-bold text-gray-900 dark:text-white">
            {fullName || (isGuest ? t("profile.guestUser") : t("profile.userFallback"))}
          </Text>

          <View className="mt-1 flex-row items-center">
            <MaterialCommunityIcons
              name="email-outline"
              size={14}
              color="#94A3B8"
            />
            <Text className="ml-1.5 text-sm text-gray-500 dark:text-gray-400">
              {email || "—"}
            </Text>
          </View>
        </View>
      </View>

      {/* Badges row */}
      <View className="mt-3 flex-row flex-wrap gap-2">
        {emailVerified && (
          <View className="flex-row items-center rounded-full bg-emerald-50 px-3 py-1 dark:bg-emerald-900/30">
            <MaterialCommunityIcons
              name="check-decagram"
              size={14}
              color="#10B981"
            />
            <Text className="ml-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {t("profile.identity.verified")}
            </Text>
          </View>
        )}
        {memberSince && (
          <View className="flex-row items-center rounded-full bg-gray-100 px-3 py-1 dark:bg-slate-700">
            <MaterialCommunityIcons
              name="calendar-outline"
              size={14}
              color="#94A3B8"
            />
            <Text className="ml-1 text-xs text-gray-500 dark:text-gray-400">
              {t("profile.identity.memberSince", { date: memberSince })}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
