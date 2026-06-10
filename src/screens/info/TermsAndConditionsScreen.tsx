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

export function TermsAndConditionsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<HomeStackParamList>>();

  return (
    <AppScreen>
      <AppHeader
        title={t("info.termsAndConditions")}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="mt-4 text-xs text-gray-500 dark:text-gray-400">
          Last updated: April 16, 2026
        </Text>

        {/* Crown Copyright */}
        <SectionHeading>Crown Copyright Acknowledgements</SectionHeading>
        <View className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
          <Text className="mb-1 text-sm font-semibold text-amber-900 dark:text-amber-200">
            Acknowledgement 1
          </Text>
          <Text className="text-sm leading-6 text-amber-800 dark:text-amber-300">
            The Driver and Vehicle Standards Agency (DVSA) has given permission for the reproduction of Crown copyright material. DVSA does not accept responsibility for the accuracy of the reproduction.
          </Text>
        </View>
        <View className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
          <Text className="mb-1 text-sm font-semibold text-amber-900 dark:text-amber-200">
            Acknowledgement 2
          </Text>
          <Text className="text-sm leading-6 text-amber-800 dark:text-amber-300">
            This product includes the Driver and Vehicle Standards Agency (DVSA) revision question bank.
          </Text>
        </View>

        <View className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
          <Text className="mb-1 text-sm font-semibold text-amber-900 dark:text-amber-200">
            Acknowledgement 3
          </Text>
          <Text className="text-sm leading-6 text-amber-800 dark:text-amber-300">
            Contains public sector information licensed under the Open Government Licence v3.0.
          </Text>
        </View>

        {/* 1 */}
        <SectionHeading>1. Introduction</SectionHeading>
        <Paragraph>
          {"Welcome to Life In The Uk Test Practice (\"we,\" \"our,\" or \"us\"). These Terms and Conditions (\"Terms\") govern your access to and use of the Life In The Uk Test Practice website, mobile application, and all related services (collectively, the \"Service\"). Life In The Uk Test Practice is a driving theory test preparation platform designed to help learner drivers study for the UK driving theory test."}
        </Paragraph>
        <Paragraph>
          By accessing or using the Service, you agree to be bound by these Terms. If you do not agree with any part of these Terms, you must not use the Service.
        </Paragraph>

        {/* 2 */}
        <SectionHeading>2. Eligibility</SectionHeading>
        <Paragraph>To use the Service, you must:</Paragraph>
        <BulletItem>Be at least 16 years of age</BulletItem>
        <BulletItem>Be capable of forming a binding contract under applicable law</BulletItem>
        <BulletItem>Not be barred from using the Service under the laws of your jurisdiction</BulletItem>

        {/* 3 */}
        <SectionHeading>3. Account Registration</SectionHeading>

        <SubHeading>3.1 Registered Accounts</SubHeading>
        <Paragraph>
          To access certain features of the Service, you must register for an account. When registering, you agree to:
        </Paragraph>
        <BulletItem>Provide accurate, current, and complete information</BulletItem>
        <BulletItem>Maintain and promptly update your account information</BulletItem>
        <BulletItem>Keep your password secure and confidential</BulletItem>
        <BulletItem>Accept responsibility for all activity that occurs under your account</BulletItem>
        <BulletItem>Notify us immediately of any unauthorised use of your account</BulletItem>
        <Paragraph>
          We reserve the right to suspend or terminate your account if any information provided is found to be inaccurate, misleading, or in violation of these Terms.
        </Paragraph>

        <SubHeading>3.2 Guest Sessions</SubHeading>
        <Paragraph>
          The Service may allow you to use certain features without registering for an account through a guest session. Guest sessions are anonymous or pseudonymous and may be automatically created when you first open the application. Guest sessions may store your learning progress, preferences, and app usage locally and on our servers.
        </Paragraph>
        <Paragraph>
          Guest sessions do not provide the same level of account security, data recovery, or cross-device synchronisation as registered accounts. We are not responsible for any data loss associated with guest sessions. You may upgrade a guest session to a registered account at any time.
        </Paragraph>

        {/* 4 */}
        <SectionHeading>4. Description of the Service</SectionHeading>
        <Paragraph>
          Life In The Uk Test Practice provides an online driving theory test preparation platform that includes:
        </Paragraph>
        <BulletItem>Practice Questions: A comprehensive bank of theory test questions organised by category and topic</BulletItem>
        <BulletItem>Mock Tests: Simulated driving theory tests that mirror the format and timing of the real exam</BulletItem>
        <BulletItem>Traffic Signs: A reference library of traffic signs organised by category to aid visual learning</BulletItem>
        <BulletItem>Flagged Questions: The ability to flag and revisit questions you find challenging</BulletItem>
        <BulletItem>Progress Tracking: Tools to monitor your learning progress, scores, and areas for improvement</BulletItem>
        <BulletItem>Multi-Language Support: Content available in English, Amharic, Tigrinya, Somali, and Arabic to support diverse learners</BulletItem>
        <BulletItem>Leaderboards: Performance rankings to encourage competitive learning</BulletItem>
        <BulletItem>Explanations: Detailed explanations for each question to support your understanding</BulletItem>
        <BulletItem>Tips: Supplementary tips for questions that may include AI-generated images, videos, and text explanations to help illustrate and clarify concepts</BulletItem>

        {/* 5 */}
        <SectionHeading>5. Subscriptions and Payments</SectionHeading>

        <SubHeading>5.1 Free and Paid Features</SubHeading>
        <Paragraph>
          Some features of the Service are available free of charge, while others require a paid subscription. Details of available subscription plans and pricing are displayed on the Service.
        </Paragraph>

        <SubHeading>5.2 Payment Processing</SubHeading>
        <Paragraph>
          {"On mobile devices, all payments are processed securely through the Apple App Store or Google Play Store, depending on your device. By subscribing, you agree to the respective store's terms of service in addition to these Terms. On the Life In The Uk Test Practice website, payments are processed through Stripe. We do not store your payment card details on our servers."}
        </Paragraph>

        <SubHeading>5.3 Billing</SubHeading>
        <Paragraph>
          Subscription fees are billed in accordance with the plan you select. Your subscription will automatically renew unless cancelled at least 24 hours before the end of the current period. You can manage or cancel your subscription at any time through your device's App Store or Google Play Store settings.
        </Paragraph>

        <SubHeading>5.4 Refunds</SubHeading>
        <Paragraph>
          {"Refund requests for in-app purchases are handled by the Apple App Store or Google Play Store in accordance with their respective refund policies. If you need further assistance, please contact us at "}
          <LinkText href="mailto:support@lifeinthetuktestpractice.uk">support@lifeinthetuktestpractice.uk</LinkText>
          .
        </Paragraph>

        {/* 6 */}
        <SectionHeading>6. Acceptable Use</SectionHeading>
        <Paragraph>You agree not to use the Service to:</Paragraph>
        <BulletItem>Violate any applicable law or regulation</BulletItem>
        <BulletItem>Infringe the intellectual property rights of others</BulletItem>
        <BulletItem>Distribute, reproduce, or share our content without written permission</BulletItem>
        <BulletItem>Attempt to gain unauthorised access to the Service or its systems</BulletItem>
        <BulletItem>Use automated tools (bots, scrapers, etc.) to access or interact with the Service</BulletItem>
        <BulletItem>Engage in any activity that disrupts or interferes with the Service</BulletItem>
        <BulletItem>Share your account credentials with others or allow others to use your account</BulletItem>
        <BulletItem>Submit false, misleading, or offensive content</BulletItem>

        {/* 7 */}
        <SectionHeading>7. Intellectual Property</SectionHeading>

        <SubHeading>7.1 Our Content</SubHeading>
        <Paragraph>
          All content on the Service, including but not limited to text, graphics, logos, icons, images, audio, software, and the overall design and layout, is the property of Life In The Uk Test Practice or its licensors and is protected by copyright, trademark, and other intellectual property laws.
        </Paragraph>

        <SubHeading>7.2 Crown Copyright Material</SubHeading>
        <Paragraph>
          Certain question content reproduced within the Service is Crown copyright material used with the permission of the Driver and Vehicle Standards Agency (DVSA). The DVSA does not accept responsibility for the accuracy of the reproduction. All Crown copyright material remains the property of the Crown.
        </Paragraph>

        <SubHeading>7.3 Your Use</SubHeading>
        <Paragraph>
          You are granted a limited, non-exclusive, non-transferable, revocable licence to access and use the Service for personal, non-commercial purposes only. You may not copy, modify, distribute, sell, or lease any part of the Service without our prior written consent.
        </Paragraph>

        {/* 8 */}
        <SectionHeading>8. Disclaimers</SectionHeading>

        <SubHeading>8.1 AI-Generated Content</SubHeading>
        <Paragraph>
          Certain contents of tips (images, videos, and text explanations) provided alongside questions are generated or assisted by artificial intelligence. While we review this content for quality and relevance, AI-generated material may occasionally contain inaccuracies or errors. AI-generated content is provided for supplementary educational purposes only and should not be treated as an authoritative or definitive source. You should always refer to official DVSA materials for the most accurate and up-to-date information.
        </Paragraph>

        <SubHeading>8.2 No Guarantee of Exam Success</SubHeading>
        <Paragraph>
          Life In The Uk Test Practice is a study aid and preparation tool. We do not guarantee that using the Service will result in you passing the official UK driving theory test or any other examination. Your success depends on your individual effort, preparation, and performance.
        </Paragraph>

        <SubHeading>8.3 Accuracy of Content</SubHeading>
        <Paragraph>
          While we strive to ensure that all content is accurate and up to date, we make no warranties or representations regarding the completeness, accuracy, or reliability of any content on the Service. The DVSA driving theory test content and rules may change, and there may be a delay before such changes are reflected on our platform.
        </Paragraph>

        <SubHeading>{"8.4 \"As Is\" Basis"}</SubHeading>
        <Paragraph>
          {"The Service is provided on an \"as is\" and \"as available\" basis without warranties of any kind, either express or implied, including but not limited to implied warranties of merchantability, fitness for a particular purpose, and non-infringement."}
        </Paragraph>

        {/* 9 */}
        <SectionHeading>9. Limitation of Liability</SectionHeading>
        <Paragraph>
          To the maximum extent permitted by applicable law, Life In The Uk Test Practice and its directors, employees, partners, and affiliates shall not be liable for:
        </Paragraph>
        <BulletItem>Any indirect, incidental, special, consequential, or punitive damages</BulletItem>
        <BulletItem>Any loss of profits, data, use, goodwill, or other intangible losses</BulletItem>
        <BulletItem>Any damages resulting from your use of or inability to use the Service</BulletItem>
        <BulletItem>Any damages resulting from unauthorised access to or alteration of your data</BulletItem>
        <BulletItem>Any failure to pass the official driving theory test after using the Service</BulletItem>
        <Paragraph>
          Our total liability to you for all claims arising from or related to the Service shall not exceed the amount you paid to us in the twelve (12) months preceding the event giving rise to the claim.
        </Paragraph>

        {/* 10 */}
        <SectionHeading>10. Termination</SectionHeading>
        <Paragraph>
          We may suspend or terminate your access to the Service at any time, without prior notice or liability, for any reason, including if you breach these Terms. Upon termination:
        </Paragraph>
        <BulletItem>Your right to use the Service will immediately cease</BulletItem>
        <BulletItem>We may delete your account and associated data</BulletItem>
        <BulletItem>Any outstanding fees will remain payable</BulletItem>
        <BulletItem>Provisions of these Terms that by their nature should survive termination will continue to apply</BulletItem>

        {/* 11 */}
        <SectionHeading>11. Privacy</SectionHeading>
        <Paragraph>
          Your use of the Service is also governed by our Privacy Policy, which describes how we collect, use, and protect your personal information. By using the Service, you consent to the practices described in the Privacy Policy.
        </Paragraph>

        {/* 12 */}
        <SectionHeading>12. Third-Party Services</SectionHeading>
        <Paragraph>
          The Service may contain links to or integrate with third-party websites and services. These include but are not limited to:
        </Paragraph>
        <BulletItem>RevenueCat — subscription and purchase management on mobile</BulletItem>
        <BulletItem>Google Play Billing — in-app purchases and subscriptions on Android</BulletItem>
        <BulletItem>Apple In-App Purchases — in-app purchases and subscriptions on iOS</BulletItem>
        <BulletItem>Stripe — payment processing on the website</BulletItem>
        <BulletItem>Sentry — crash reporting and diagnostics</BulletItem>
        <BulletItem>Google Sign-In — authentication on Android and iOS</BulletItem>
        <BulletItem>Apple Sign-In — authentication on iOS</BulletItem>
        <Paragraph>
          We are not responsible for the content, privacy policies, or practices of any third-party services. Your interactions with third-party services are governed by their own terms and policies.
        </Paragraph>

        {/* 13 */}
        <SectionHeading>13. Modifications to the Service and Terms</SectionHeading>

        <SubHeading>13.1 Changes to the Service</SubHeading>
        <Paragraph>
          We reserve the right to modify, suspend, or discontinue any part of the Service at any time without prior notice. We shall not be liable to you or any third party for any modification, suspension, or discontinuance of the Service.
        </Paragraph>

        <SubHeading>13.2 Changes to These Terms</SubHeading>
        <Paragraph>
          {"We may revise these Terms from time to time. The most current version will always be available on this page with an updated \"Last updated\" date. By continuing to use the Service after changes take effect, you agree to be bound by the revised Terms."}
        </Paragraph>

        {/* 14 */}
        <SectionHeading>14. Governing Law and Dispute Resolution</SectionHeading>
        <Paragraph>
          These Terms shall be governed by and construed in accordance with the laws of England and Wales, without regard to conflict of law principles.
        </Paragraph>
        <Paragraph>
          Any dispute arising out of or in connection with these Terms shall first be attempted to be resolved through good-faith negotiation. If the dispute cannot be resolved amicably, it shall be submitted to the exclusive jurisdiction of the courts of England and Wales.
        </Paragraph>

        {/* 15 */}
        <SectionHeading>15. Indemnification</SectionHeading>
        <Paragraph>
          You agree to indemnify, defend, and hold harmless Life In The Uk Test Practice, its officers, directors, employees, and agents from and against any claims, liabilities, damages, losses, and expenses (including reasonable legal fees) arising out of or in any way connected with your access to or use of the Service, your violation of these Terms, or your infringement of any intellectual property or other rights of any third party.
        </Paragraph>

        {/* 16 */}
        <SectionHeading>16. Severability</SectionHeading>
        <Paragraph>
          If any provision of these Terms is held to be invalid or unenforceable by a court of competent jurisdiction, that provision shall be enforced to the maximum extent permissible, and the remaining provisions shall continue in full force and effect.
        </Paragraph>

        {/* 17 */}
        <SectionHeading>17. Entire Agreement</SectionHeading>
        <Paragraph>
          These Terms, together with the Privacy Policy and any other legal notices published by us on the Service, constitute the entire agreement between you and Life In The Uk Test Practice regarding your use of the Service.
        </Paragraph>

        {/* 18 */}
        <SectionHeading>18. Contact Us</SectionHeading>
        <Paragraph>
          If you have any questions or concerns about these Terms and Conditions, please contact us:
        </Paragraph>
        <Paragraph>
          {"Email: "}
          <LinkText href="mailto:support@lifeinthetuktestpractice.uk">support@lifeinthetuktestpractice.uk</LinkText>
        </Paragraph>

        <View className="mt-4 mb-2 rounded-xl bg-gray-100 dark:bg-slate-800 p-4">
          <Text className="text-center text-sm text-gray-600 dark:text-gray-400">
            By using Life In The Uk Test Practice, you acknowledge that you have read and understood these Terms and Conditions.
          </Text>
        </View>
      </ScrollView>
    </AppScreen>
  );
}
