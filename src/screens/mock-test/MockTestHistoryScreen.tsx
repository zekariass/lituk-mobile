import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AppScreen } from "@/components/common";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";
import { useContentDirection } from "@/hooks/useContentDirection";
import { fetchMockTestHistory } from "@/api/mock-test";
import { brandColors } from "@/config";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import type { MockTestSummaryResponse } from "@/types/mock-test";

type NavProp = NativeStackNavigationProp<HomeStackParamList, "MockTestHistoryScreen">;

const formatDate = (iso: string): string => {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
};

const formatTime = (iso: string): string => {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

const formatDuration = (
  seconds: number | undefined,
  t: (key: string, options?: Record<string, unknown>) => string,
): string => {
  if (!seconds) return t("common.notAvailable");
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}${t("mockTest.common.sec")}`;
  return s > 0
    ? `${m}${t("mockTest.common.minShort")} ${s}${t("mockTest.common.sec")}`
    : `${m}${t("mockTest.common.minShort")}`;
};

export function MockTestHistoryScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavProp>();
  const { colors, isDark } = useResolvedTheme();
  const direction = useContentDirection();

  const [tests, setTests] = useState<MockTestSummaryResponse[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPage = useCallback(
    async (p: number) => {
      try {
        setLoading(true);
        setError(null);
        const result = await fetchMockTestHistory(p);
        setTests(result.content);
        setTotalPages(result.page?.totalPages ?? 1);
        setPage(p);
      } catch (err: any) {
        setError(err?.message ?? t("mockTest.history.loadError"));
      } finally {
        setLoading(false);
      }
    },
    [t],
  );

  useEffect(() => {
    loadPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNewTest = useCallback(() => {
    navigation.navigate("MockTestStartScreen");
  }, [navigation]);

  const handleDetails = useCallback(
    (testId: number) => {
      navigation.navigate("MockTestResultsScreen", { testId });
    },
    [navigation],
  );

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const cardBorder = isDark ? "border-slate-700" : "border-slate-200";

  return (
    <AppScreen>
      {/* Header */}
      <View style={{ direction: direction.isRTL ? 'rtl' : 'ltr' }} className="flex-row items-center justify-between border-b border-gray-200 px-4 pb-3 pt-4 dark:border-slate-700">
        <TouchableOpacity onPress={handleBack} className="flex-row items-center">
          <MaterialCommunityIcons
            name={direction.isRTL ? "chevron-right" : "chevron-left"}
            size={24}
            color={colors.text}
          />
          <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {t("mockTest.history.back")}
          </Text>
        </TouchableOpacity>

        <Text className="text-lg font-bold text-gray-900 dark:text-white">
          {t("mockTest.history.title")}
        </Text>

        <TouchableOpacity
          onPress={handleNewTest}
          className="flex-row items-center rounded-lg bg-brand-primary px-3 py-1.5"
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="plus" size={16} color="#FFF" />
          <Text className="ml-1 text-xs font-bold text-white">
            {t("mockTest.history.newTest")}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Loading */}
      {loading && (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={brandColors.primary} />
          <Text className="mt-4 text-base text-gray-500 dark:text-gray-400">
            {t("mockTest.common.loading")}
          </Text>
        </View>
      )}

      {/* Error */}
      {!loading && error && tests.length === 0 && (
        <View className="flex-1 items-center justify-center p-6">
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={56}
            color={colors.textTertiary}
          />
          <Text className="mt-4 text-center text-base text-gray-500 dark:text-gray-400">
            {error}
          </Text>
          <TouchableOpacity
            onPress={() => loadPage(page)}
            className="mt-4 rounded-xl bg-brand-primary px-6 py-3"
            activeOpacity={0.8}
          >
            <Text className="font-semibold text-white">
              {t("mockTest.common.retry")}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Empty */}
      {!loading && !error && tests.length === 0 && (
        <View className="flex-1 items-center justify-center p-6">
          <MaterialCommunityIcons
            name="clipboard-text-clock-outline"
            size={64}
            color={colors.textTertiary}
          />
          <Text className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
            {t("mockTest.history.noHistory")}
          </Text>
          <Text className="mt-2 text-center text-base text-gray-500 dark:text-gray-400">
            {t("mockTest.history.noHistoryMessage")}
          </Text>
          <TouchableOpacity
            onPress={handleNewTest}
            className="mt-6 rounded-xl bg-brand-primary px-8 py-4"
            activeOpacity={0.8}
          >
            <Text className="text-center text-base font-extrabold text-white">
              {t("mockTest.history.takeFirstTest")}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* History Cards */}
      {!loading && tests.length > 0 && (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          style={{ direction: direction.isRTL ? 'rtl' : 'ltr' }}
        >
          {tests.map((test) => {
            const isPassed = test.passed;
            const borderColor = isPassed ? "#10B981" : "#EF4444";
            const timeTaken = test.startedAt && test.finishedAt
              ? Math.floor(
                  (new Date(test.finishedAt).getTime() -
                    new Date(test.startedAt).getTime()) /
                    1000,
                )
              : 0;

            return (
              <View
                key={test.id}
                className={`mt-4 overflow-hidden rounded-2xl border ${cardBorder}`}
                style={{ borderLeftWidth: 4, borderLeftColor: borderColor }}
              >
                {/* Card Header */}
                <View className={`flex-row items-center justify-between p-4 ${isDark ? "bg-slate-800" : "bg-white"}`}>
                  <View className="flex-1">
                    <View className="flex-row items-center gap-2">
                      <View
                        className={`rounded-md px-2 py-0.5 ${
                          isPassed ? "bg-green-500/10" : "bg-red-500/10"
                        }`}
                      >
                        <Text
                          className={`text-xs font-extrabold ${
                            isPassed
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-500 dark:text-red-400"
                          }`}
                        >
                          {isPassed
                            ? t("mockTest.history.passed")
                            : t("mockTest.history.failed")}
                        </Text>
                      </View>
                      {test.licenceCategory && (
                        <Text className="text-xs text-gray-500 dark:text-gray-400">
                          {test.licenceCategory.name}
                        </Text>
                      )}
                    </View>
                    {test.jurisdiction && (
                      <Text className="mt-1 text-xs text-gray-400">
                        {test.jurisdiction.name}
                      </Text>
                    )}
                  </View>
                  <MaterialCommunityIcons
                    name={isPassed ? "check-circle" : "close-circle"}
                    size={28}
                    color={borderColor}
                  />
                </View>

                {/* Mini Stats */}
                <View
                  className={`flex-row border-t px-4 py-3 ${cardBorder} ${isDark ? "bg-slate-800/50" : "bg-slate-50"}`}
                >
                  <MiniStat
                    label={t("mockTest.history.score")}
                    value={t("common.progressCount", {
                      completed: test.score,
                      total: test.totalQuestions,
                    })}
                    isDark={isDark}
                  />
                  <MiniStat
                    label={t("mockTest.history.accuracy")}
                    value={t("common.percentage", {
                      value: Math.round(
                        (test.score / Math.max(test.totalQuestions, 1)) * 100,
                      ),
                    })}
                    isDark={isDark}
                  />
                  <MiniStat
                    label={t("mockTest.history.time")}
                    value={formatDuration(timeTaken, t)}
                    isDark={isDark}
                  />
                </View>

                {/* Footer */}
                <View
                  className={`flex-row items-center justify-between border-t px-4 py-3 ${cardBorder} ${isDark ? "bg-slate-800" : "bg-white"}`}
                >
                  <Text className="text-xs text-gray-400 dark:text-gray-500">
                    {formatDate(test.finishedAt ?? test.startedAt)} ·{" "}
                    {formatTime(test.finishedAt ?? test.startedAt)}
                  </Text>
                  <TouchableOpacity
                    onPress={() => handleDetails(test.id)}
                    className="flex-row items-center rounded-lg border border-brand-primary px-3 py-1.5"
                    activeOpacity={0.7}
                  >
                    <Text className="text-xs font-bold text-brand-primary">
                      {t("mockTest.history.details")}
                    </Text>
                    <MaterialCommunityIcons
                      name={direction.isRTL ? "chevron-left" : "chevron-right"}
                      size={14}
                      color={brandColors.primary}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <View className="mt-6 flex-row items-center justify-center gap-4">
              <TouchableOpacity
                onPress={() => loadPage(page - 1)}
                disabled={page === 0}
                className={`flex-row items-center rounded-lg border px-4 py-2 ${
                  page === 0
                    ? "border-gray-200 opacity-40 dark:border-slate-700"
                    : "border-brand-primary"
                }`}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name={direction.isRTL ? "chevron-right" : "chevron-left"}
                  size={16}
                  color={page === 0 ? colors.textTertiary : brandColors.primary}
                />
                <Text
                  className={`text-sm font-semibold ${
                    page === 0 ? "text-gray-400" : "text-brand-primary"
                  }`}
                >
                  {t("mockTest.history.prev")}
                </Text>
              </TouchableOpacity>

              <Text className="text-sm text-gray-500 dark:text-gray-400">
                {t("common.counter", { current: page + 1, total: totalPages })}
              </Text>

              <TouchableOpacity
                onPress={() => loadPage(page + 1)}
                disabled={page >= totalPages - 1}
                className={`flex-row items-center rounded-lg border px-4 py-2 ${
                  page >= totalPages - 1
                    ? "border-gray-200 opacity-40 dark:border-slate-700"
                    : "border-brand-primary"
                }`}
                activeOpacity={0.7}
              >
                <Text
                  className={`text-sm font-semibold ${
                    page >= totalPages - 1
                      ? "text-gray-400"
                      : "text-brand-primary"
                  }`}
                >
                  {t("mockTest.history.next")}
                </Text>
                <MaterialCommunityIcons
                  name={direction.isRTL ? "chevron-left" : "chevron-right"}
                  size={16}
                  color={
                    page >= totalPages - 1
                      ? colors.textTertiary
                      : brandColors.primary
                  }
                />
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      )}
    </AppScreen>
  );
}

// ── Mini Stat ──

interface MiniStatProps {
  label: string;
  value: string;
  isDark: boolean;
}

function MiniStat({ label, value, isDark }: MiniStatProps) {
  return (
    <View className="flex-1 items-center">
      <Text className="text-xs text-gray-500 dark:text-gray-400">{label}</Text>
      <Text className="mt-0.5 text-sm font-bold text-gray-900 dark:text-white">
        {value}
      </Text>
    </View>
  );
}
