import { ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "@/navigation/HomeStackNavigator";
import {
  AppScreen,
  AppHeader,
  SectionHeading,
  Paragraph,
  BulletItem,
  SubHeading,
  LinkText,
} from "@/components/common";

const LAST_UPDATED = "March 5, 2026";

export function PrivacyPolicyScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<HomeStackParamList>>();

  return (
    <AppScreen>
      <AppHeader
        title={t("info.privacyPolicy")}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="mt-4 text-xs text-gray-500 dark:text-gray-400">
          Last updated: {LAST_UPDATED}
        </Text>

        {/* 1 */}
        <SectionHeading>1. Introduction</SectionHeading>
        <Paragraph>
          {"Welcome to Life In The UK Test Practice (\"we,\" \"our,\" or \"us\"). This Privacy Policy explains how we collect, use, store, share, and protect information when you use the Life In The UK Test Practice mobile application, website, and related services."}
        </Paragraph>
        <Paragraph>
          We are committed to protecting your personal information and your right to privacy. By using Life In The UK Test Practice, you agree to the collection and use of information in accordance with this policy. If you do not agree with our policies and practices, please do not use our services.
        </Paragraph>

        {/* 2 */}
        <SectionHeading>2. Scope of This Policy</SectionHeading>
        <Paragraph>
          This Privacy Policy applies to the Life In The UK Test Practice mobile application, our public website, and related services. The web version of this policy is provided for transparency and for app store requirements, including Google Play.
        </Paragraph>

        {/* 3 */}
        <SectionHeading>3. Information We Collect</SectionHeading>

        <SubHeading>3.1 Personal Information</SubHeading>
        <Paragraph>
          We collect personal information that you voluntarily provide to us when you:
        </Paragraph>
        <BulletItem>Register for an account, such as your name, email address, and password</BulletItem>
        <BulletItem>Contact our support team, including communication content and contact details</BulletItem>
        <BulletItem>Subscribe to our services, including subscription status and purchase-related information needed to manage your subscription</BulletItem>
        <Paragraph>
          Subscriptions and purchase management are handled through RevenueCat and the applicable app store billing provider, such as Google Play Billing or Apple In-App Purchases, for the mobile application. On the Life In The UK Test Practice website, payments are processed through Stripe. Your payment and card information is collected and processed directly by these third-party payment providers and is never collected or stored by Life In The UK Test Practice. We only store payment event records, such as subscription status and transaction confirmations, received through payment provider webhooks.
        </Paragraph>

        <SubHeading>3.2 Guest User Information</SubHeading>
        <Paragraph>
          When you first open the app, a guest user account may be automatically created. This allows you to use the app without registering for an account. Guest user accounts may use a unique anonymous or pseudonymous identifier connected to your selected language, jurisdiction, preferences, app progress, and history data.
        </Paragraph>
        <Paragraph>
          Guest user account tokens or identifiers may be stored securely on your device. Guest users are available only in the Life In The UK Test Practice mobile app. There are no guest users on the Life In The UK Test Practice website.
        </Paragraph>

        <SubHeading>3.3 Usage, Activity, and Diagnostic Information</SubHeading>
        <Paragraph>
          We may collect limited usage, activity, and diagnostic information necessary to operate, secure, debug, and improve the app. This may include:
        </Paragraph>
        <BulletItem>Practice activity, selected answers, test attempts, completed questions, scores, study history, and learning progress</BulletItem>
        <BulletItem>App interactions, such as screens used, features accessed, and interactions with app content, where collected</BulletItem>
        <BulletItem>Device model, operating system version, app version, and device or app identifiers</BulletItem>
        <BulletItem>Guest user identifiers, account identifiers, RevenueCat identifiers, and identifiers used for subscription management, diagnostics, security, and account management</BulletItem>
        <BulletItem>Crash logs, error logs, diagnostics, crash traces, and related technical information</BulletItem>
        <BulletItem>Interactions with AI-generated tips content, if applicable</BulletItem>

        <SubHeading>3.4 Location and Jurisdiction Information</SubHeading>
        <Paragraph>
          We collect your selected country and jurisdiction information to provide you with relevant driving theory test content specific to your region. This is selected by you during initial setup and stored locally on your device.
        </Paragraph>

        {/* 4 */}
        <SectionHeading>4. Crash Reports and Diagnostics</SectionHeading>
        <Paragraph>
          We may collect crash reports and diagnostic information to identify and fix technical issues. This may include device type, operating system version, app version, error logs, crash traces, and the time the error occurred.
        </Paragraph>
        <Paragraph>
          We use Sentry to help collect and analyze crash reports and diagnostics.
        </Paragraph>

        {/* 5 */}
        <SectionHeading>5. How We Use Your Information</SectionHeading>
        <Paragraph>
          We use the information we collect for the following purposes:
        </Paragraph>
        <BulletItem>Service Delivery: To provide, maintain, and improve our driving theory test preparation services</BulletItem>
        <BulletItem>Account Management: To create and manage your registered account or guest user account</BulletItem>
        <BulletItem>Personalization: To customise your learning experience, track your progress, and show relevant app content</BulletItem>
        <BulletItem>Payment and Subscription Management: To manage subscriptions, purchase status, billing events, and premium access through RevenueCat and the applicable app store billing provider</BulletItem>
        <BulletItem>Communication: To send service updates and respond to support messages</BulletItem>
        <BulletItem>Diagnostics: To identify and fix technical issues, crashes, and bugs</BulletItem>
        <BulletItem>Security: To detect, prevent, and address technical issues, misuse, and fraudulent activity</BulletItem>
        <BulletItem>Legal Compliance: To comply with applicable laws and regulations</BulletItem>

        {/* 6 */}
        {/* IMPORTANT: Keep this list in sync with actual SDKs and services used by the app. */}
        <SectionHeading>6. Third-Party Service Providers</SectionHeading>
        <Paragraph>
          We use trusted third-party service providers to operate, maintain, and improve Life In The UK Test Practice. These providers may process information on our behalf according to their own privacy policies and contractual obligations.
        </Paragraph>
        <Paragraph>
          Third-party service providers we use include:
        </Paragraph>
        <BulletItem>RevenueCat — subscription and purchase management</BulletItem>
        <BulletItem>Google Play Billing — in-app purchases and subscriptions on Android</BulletItem>
        <BulletItem>Apple In-App Purchases — in-app purchases and subscriptions on iOS</BulletItem>
        <BulletItem>Stripe — payment processing on the website</BulletItem>
        <BulletItem>Sentry — crash reporting and diagnostics</BulletItem>
        <BulletItem>Google Sign-In — authentication on Android and iOS</BulletItem>
        <BulletItem>Apple Sign-In — authentication on iOS</BulletItem>

        {/* 7 */}
        <SectionHeading>7. Information Sharing and Disclosure</SectionHeading>
        <Paragraph>
          We do not sell your personal information. We may share your information in the following circumstances:
        </Paragraph>
        <BulletItem>Service Providers: With third-party service providers only as necessary to operate, maintain, and improve the app, website, and related services</BulletItem>
        <BulletItem>Legal Requirements: When required by law, court order, or government regulation</BulletItem>
        <BulletItem>With Your Consent: When you explicitly agree to share your information</BulletItem>
        <BulletItem>Business Transfers: In connection with a merger, acquisition, or sale of assets, limited information may be shared as part of the transfer</BulletItem>
        <BulletItem>Protection of Rights: To protect our rights, privacy, safety, or property, and that of our users</BulletItem>
        <Paragraph>
          Information shared with service providers may be used for app functionality, account management, subscription management, crash reporting, diagnostics, security, fraud prevention, compliance, and service improvement.
        </Paragraph>

        {/* 8 */}
        <SectionHeading>8. Data Security</SectionHeading>
        <Paragraph>
          We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. These measures include:
        </Paragraph>
        <BulletItem>Encryption of data in transit using HTTPS</BulletItem>
        <BulletItem>Secure on-device token storage using platform-native encrypted storage, such as Keychain on iOS and Keystore on Android</BulletItem>
        <BulletItem>Regular security assessments and updates</BulletItem>
        <BulletItem>Access controls and authentication mechanisms</BulletItem>
        <BulletItem>Secure payment processing through trusted providers</BulletItem>
        <Paragraph>
          However, no method of transmission over the internet or electronic storage is 100% secure. While we strive to protect your personal information, we cannot guarantee its absolute security.
        </Paragraph>

        {/* 9 */}
        <SectionHeading>9. Account and Data Deletion</SectionHeading>
        <Paragraph>
          Registered users can delete their Life In The UK Test Practice account themselves from the Profile screen in the mobile app or from the Profile page on the website.
        </Paragraph>
        <Paragraph>
          Guest users do not have a registered account. Guest users are available only in the Life In The UK Test Practice mobile app. There are no guest users on the Life In The UK Test Practice website. Guest users can reset their history data in the mobile app. When a guest user resets their history data, the existing guest history data is cleared and a new empty guest user account is created automatically.
        </Paragraph>
        <Paragraph>
          {"If you encounter an error, or if you do not have access to the mobile app or website to delete your account, please contact us at "}
          <LinkText href="mailto:support@habeshadrive.com">support@habeshadrive.com</LinkText>
          .
        </Paragraph>
        <Paragraph>
          We will delete or anonymize personal information within 30 days of a valid deletion request, unless we are required to retain certain information for legal, security, fraud prevention, accounting, tax, subscription, app store transaction, or dispute-resolution purposes.
        </Paragraph>
        <Paragraph>
          {"Account Deletion Instructions: "}
          <LinkText href="https://www.habeshadrive.com/account-deletion">https://www.habeshadrive.com/account-deletion</LinkText>
        </Paragraph>

        {/* 10 */}
        <SectionHeading>10. Data Retention</SectionHeading>
        <Paragraph>
          We retain your personal information for as long as necessary to fulfill the purposes outlined in this Privacy Policy:
        </Paragraph>
        <BulletItem>Registered account data is retained while your account is active</BulletItem>
        <BulletItem>Subscription and purchase records are retained as needed for billing, app store, legal, tax, accounting, fraud prevention, subscription management, or dispute-resolution purposes</BulletItem>
        <BulletItem>Crash reports and diagnostics are retained only as long as needed for debugging, service improvement, security, and diagnostics</BulletItem>
        <BulletItem>Guest user account history data may remain on the device until you reset it, clear app data, or uninstall the app</BulletItem>
        <BulletItem>Support communications may be retained as needed to respond to your request and maintain support records</BulletItem>

        {/* 11 */}
        <SectionHeading>11. Your Privacy Rights</SectionHeading>
        <Paragraph>
          Depending on your location, you may have the following rights regarding your personal information:
        </Paragraph>
        <BulletItem>Access: Request access to the personal information we hold about you</BulletItem>
        <BulletItem>Correction: Request correction of inaccurate or incomplete information</BulletItem>
        <BulletItem>Deletion: Request deletion of your personal information</BulletItem>
        <BulletItem>Portability: Request a copy of your data in a portable format</BulletItem>
        <BulletItem>Objection: Object to our processing of your personal information</BulletItem>
        <BulletItem>Restriction: Request restriction of processing your personal information</BulletItem>
        <BulletItem>Withdraw Consent: Withdraw your consent at any time where we rely on consent</BulletItem>
        <Paragraph>
          {"To exercise these rights, please contact us at "}
          <LinkText href="mailto:support@habeshadrive.com">support@habeshadrive.com</LinkText>
          . We will respond to your request within 30 days.
        </Paragraph>

        {/* 12 */}
        <SectionHeading>12. Legal Bases for EEA and UK Users</SectionHeading>
        <Paragraph>
          For users in the European Economic Area and the United Kingdom, we process personal information based on one or more legal bases, including performance of a contract, legitimate interests, legal obligations, and consent where required.
        </Paragraph>
        <BulletItem>Performance of a contract: To provide the app, website, accounts, subscriptions, premium access, and support</BulletItem>
        <BulletItem>Legitimate interests: To secure the service, fix bugs, prevent fraud, improve app reliability, manage subscriptions, and understand essential app usage</BulletItem>
        <BulletItem>Legal obligations: To comply with tax, accounting, legal, and regulatory requirements</BulletItem>
        <BulletItem>Consent: For optional notifications, marketing, or other processing where required</BulletItem>

        {/* 13 */}
        <SectionHeading>13. Local Storage and Device Data</SectionHeading>
        <Paragraph>
          Our mobile application stores certain data locally on your device to support app functionality and improve your experience:
        </Paragraph>
        <BulletItem>Authentication tokens stored in encrypted device storage, such as Keychain on iOS and Keystore on Android</BulletItem>
        <BulletItem>User preferences such as theme, language selection, and jurisdiction</BulletItem>
        <BulletItem>Cached content to support limited offline functionality</BulletItem>
        <BulletItem>In-progress test state to allow session recovery</BulletItem>
        <BulletItem>Guest user account data, history data, and reset state</BulletItem>
        <Paragraph>
          You can clear locally stored data by using available reset options in the app, clearing the app data through your device settings, or uninstalling the application.
        </Paragraph>

        {/* 14 */}
        <SectionHeading>14. International Data Transfers</SectionHeading>
        <Paragraph>
          Your information may be transferred to and processed in countries other than your country of residence where Life In The UK Test Practice or its service providers operate. These countries may have different data protection laws. We use appropriate safeguards where required to protect your personal information in accordance with this Privacy Policy.
        </Paragraph>

        {/* 15 */}
        <SectionHeading>{"15. Children's Privacy"}</SectionHeading>
        <Paragraph>
          Life In The UK Test Practice is not intended for children under the age of 13, and we do not knowingly collect personal information from children under 13. Our services are intended for users who are old enough to prepare for driving theory tests in their jurisdiction. If you are a parent or guardian and believe that a child has provided us with personal information, please contact us and we will take steps to delete the information.
        </Paragraph>
        <Paragraph>
          If Life In The UK Test Practice is ever made available to children or families, we will update this Privacy Policy and our data practices to comply with applicable children's privacy laws and Google Play Families Policy requirements.
        </Paragraph>

        {/* 16 */}
        <SectionHeading>16. Data Safety and App Store Disclosures</SectionHeading>
        <Paragraph>
          Our Google Play Data Safety section and other app store privacy disclosures are intended to summarize our mobile app data practices. This Privacy Policy provides additional detail. We aim to keep these disclosures accurate and consistent with this Privacy Policy.
        </Paragraph>

        {/* 17 */}
        <SectionHeading>17. Changes to This Privacy Policy</SectionHeading>
        <Paragraph>
          {"We may update this Privacy Policy from time to time to reflect changes in our practices or for legal, regulatory, or operational reasons. We will notify you of any material changes by posting the new Privacy Policy within the application and updating the \"Last updated\" date. We encourage you to review this Privacy Policy periodically."}
        </Paragraph>

        {/* 18 */}
        <SectionHeading>18. Specific Regional Rights</SectionHeading>

        <SubHeading>18.1 European Economic Area (EEA) Users</SubHeading>
        <Paragraph>
          If you are located in the EEA, you have additional rights under the General Data Protection Regulation (GDPR), including the right to lodge a complaint with your local data protection authority.
        </Paragraph>

        <SubHeading>18.2 California Residents</SubHeading>
        <Paragraph>
          If you are a California resident, you have specific rights under the California Consumer Privacy Act (CCPA), including the right to know what personal information we collect, the right to delete your information, and the right to opt out of the sale of your personal information. We do not sell personal information.
        </Paragraph>

        <SubHeading>18.3 Other Jurisdictions</SubHeading>
        <Paragraph>
          We comply with applicable data protection laws in all jurisdictions where we operate. If you have specific questions about your rights in your jurisdiction, please contact us.
        </Paragraph>

        {/* 19 */}
        <SectionHeading>19. Contact Us</SectionHeading>
        <Paragraph>
          If you have any questions, concerns, or requests regarding this Privacy Policy or our privacy practices, please contact us:
        </Paragraph>
        <Paragraph>
          {"Support: "}
          <LinkText href="mailto:support@habeshadrive.com">support@habeshadrive.com</LinkText>
        </Paragraph>
        <Paragraph>
          {"Public Privacy Policy URL: "}
          <LinkText href="https://www.habeshadrive.com/privacy">https://www.habeshadrive.com/privacy</LinkText>
        </Paragraph>
        <Paragraph>
          {"Account Deletion Instructions: "}
          <LinkText href="https://www.habeshadrive.com/account-deletion">https://www.habeshadrive.com/account-deletion</LinkText>
        </Paragraph>

        {/* 20 */}
        <SectionHeading>20. Related Policies</SectionHeading>
        <Paragraph>
          For more information about how we operate, please review our Terms and Conditions, accessible from the Info screen within the application.
        </Paragraph>

        <View className="mt-4 mb-2 rounded-xl bg-gray-100 dark:bg-slate-800 p-4">
          <Text className="text-center text-sm text-gray-600 dark:text-gray-400">
            By using Life In The UK Test Practice, you acknowledge that you have read and understood this Privacy Policy.
          </Text>
        </View>
      </ScrollView>
    </AppScreen>
  );
}
