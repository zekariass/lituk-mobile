import { Linking, Platform } from "react-native";
import { ENV } from "@/config";

const IOS_APP_ID = ENV.IOS_APP_ID;
const ANDROID_PACKAGE_NAME = ENV.ANDROID_PACKAGE_NAME;

export async function openStoreReviewPage(): Promise<void> {
  try {
    const isIOS = Platform.OS === "ios";

    const nativeUrl = isIOS
      ? `itms-apps://itunes.apple.com/app/viewContentsUserReviews/id${IOS_APP_ID}?action=write-review`
      : `market://details?id=${ANDROID_PACKAGE_NAME}&showAllReviews=true`;

    const webUrl = isIOS
      ? `https://apps.apple.com/app/id${IOS_APP_ID}?action=write-review`
      : `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE_NAME}&showAllReviews=true`;

    const canOpenNative = await Linking.canOpenURL(nativeUrl);

    if (canOpenNative) {
      await Linking.openURL(nativeUrl);
    } else {
      await Linking.openURL(webUrl);
    }
  } catch (error) {
    console.error("Failed to open store review page:", error);
  }
}
