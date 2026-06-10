import {
  View,
  Text,
  TouchableOpacity,
  Modal as RNModal,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface DeleteAccountModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
  isGuest?: boolean;
}

export function DeleteAccountModal({
  visible,
  onCancel,
  onConfirm,
  isDeleting = false,
  isGuest = false,
}: DeleteAccountModalProps) {
  const { t } = useTranslation();

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable
        className="flex-1 items-center justify-center bg-black/50"
        onPress={onCancel}
      >
        <Pressable
          className="mx-8 w-full max-w-sm rounded-2xl bg-white p-6 dark:bg-slate-800"
          onPress={() => {}}
        >
          {/* Icon */}
          <View className="mb-4 items-center">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
              <MaterialCommunityIcons
                name="account-remove"
                size={28}
                color="#EF4444"
              />
            </View>
          </View>

          {/* Heading */}
          <Text className="text-center text-lg font-bold text-gray-900 dark:text-white">
            {isGuest ? t("profile.deleteAccount.confirmTitleGuest") : t("profile.deleteAccount.confirmTitle")}
          </Text>
          <Text className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
            {isGuest ? t("profile.deleteAccount.confirmBodyGuest") : t("profile.deleteAccount.confirmBody")}
          </Text>
          <Text className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
            {isGuest ? t("profile.deleteAccount.confirmBody2Guest") : t("profile.deleteAccount.confirmBody2")}
          </Text>

          {/* Buttons */}
          <View className="mt-6 flex-row gap-3">
            <TouchableOpacity
              onPress={onCancel}
              disabled={isDeleting}
              className="flex-1 items-center rounded-xl border border-gray-300 py-3 dark:border-slate-600"
              activeOpacity={0.7}
            >
              <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {t("profile.deleteAccount.cancel")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              disabled={isDeleting}
              className="flex-1 items-center rounded-xl bg-red-500 py-3"
              activeOpacity={0.8}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text className="text-sm font-semibold text-white">
                  {isGuest ? t("profile.deleteAccount.deleteGuest") : t("profile.deleteAccount.delete")}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </RNModal>
  );
}
