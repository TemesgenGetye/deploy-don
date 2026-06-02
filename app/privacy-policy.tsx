import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Shield, ArrowLeft } from "lucide-react-native";
import { TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";

export default function PrivacyPolicy() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#1F2937" />
        </TouchableOpacity>
        <View style={styles.titleRow}>
          <Shield size={22} color="#2563EB" />
          <Text style={styles.title}>Privacy Policy</Text>
        </View>
      </View>
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <Text style={styles.lastUpdated}>Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</Text>

        <Section title="1. Introduction">
          <Text>DonationVerify ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our donation verification platform and mobile application.</Text>
        </Section>

        <Section title="2. Information We Collect">
          <Text>We collect information you provide directly to us, including:</Text>
          <Bullet text="Full name, email address, phone number, and physical address" />
          <Bullet text="Government-issued ID numbers required for verification" />
          <Bullet text="Profile photos and verification images" />
          <Bullet text="Organization details for companies and institutions" />
          <Bullet text="Bank account or mobile money account information for donations" />
          <Bullet text="Device information, IP address, and usage data" />
        </Section>

        <Section title="3. How We Use Your Information">
          <Text>Your information is used to:</Text>
          <Bullet text="Verify recipient identities against data submitted by organizations" />
          <Bullet text="Process and record donations to campaigns" />
          <Bullet text="Match beneficiaries with organization-submitted records" />
          <Bullet text="Communicate about account status and verification results" />
          <Bullet text="Prevent fraud and ensure platform security" />
          <Bullet text="Comply with legal obligations" />
        </Section>

        <Section title="4. Prohibited Conduct & Enforcement">
          <Text>We reserve the right to suspend or permanently block accounts that violate our community guidelines or receive multiple valid reports. Users who engage in fraudulent activity, identity theft, or abuse of the platform will have their accounts terminated and may be reported to relevant authorities.</Text>
        </Section>

        <Section title="5. Data Sharing and Disclosure">
          <Text>We may share your information with:</Text>
          <Bullet text="Organizations that submitted beneficiary data for verification matching" />
          <Bullet text="Payment processors (Chapa, CBE, Telebirr, and other banking partners) for donation processing" />
          <Bullet text="Legal authorities when required by law or to protect our rights" />
          <Bullet text="Service providers who assist in platform operations" />
        </Section>

        <Section title="6. Data Retention">
          <Text>We retain your information for as long as your account is active or as needed to provide services. Verification records may be retained longer to comply with legal obligations and auditing requirements. You may request deletion of your data by contacting our support team.</Text>
        </Section>

        <Section title="7. Your Rights">
          <Text>You have the right to:</Text>
          <Bullet text="Access the personal data we hold about you" />
          <Bullet text="Request correction of inaccurate data" />
          <Bullet text="Request deletion of your data (subject to legal obligations)" />
          <Bullet text="Withdraw consent for data processing where applicable" />
          <Bullet text="Lodge a complaint with relevant data protection authorities" />
        </Section>

        <Section title="8. Security">
          <Text>We implement appropriate technical and organizational measures to protect your data, including encryption in transit and at rest, access controls, and regular security audits. However, no method of transmission over the internet is 100% secure.</Text>
        </Section>

        <Section title="9. Contact Us">
          <Text>If you have questions about this Privacy Policy or wish to exercise your rights, please contact us at support@donationverify.com or call 8181 for immediate assistance.</Text>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={sectionStyles.container}>
      <Text style={sectionStyles.title}>{title}</Text>
      <View style={sectionStyles.body}>{children}</View>
    </View>
  );
}

function Bullet({ text }: { text: string }) {
  return (
    <View style={bulletStyles.row}>
      <Text style={bulletStyles.dot}>{"\u2022"}</Text>
      <Text style={bulletStyles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  backButton: { marginRight: 12, padding: 4 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 20, fontWeight: "700", color: "#1F2937" },
  content: { flex: 1 },
  contentContainer: { padding: 20, paddingBottom: 40 },
  lastUpdated: { fontSize: 13, color: "#9CA3AF", marginBottom: 20 },
});

const sectionStyles = StyleSheet.create({
  container: { marginBottom: 24 },
  title: { fontSize: 17, fontWeight: "700", color: "#1F2937", marginBottom: 8 },
  body: { gap: 6 },
  text: { fontSize: 14, lineHeight: 22, color: "#4B5563" },
});

const bulletStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", marginTop: 6, paddingLeft: 8 },
  dot: { fontSize: 14, color: "#2563EB", marginRight: 8, lineHeight: 22 },
  text: { fontSize: 14, lineHeight: 22, color: "#4B5563", flex: 1 },
});
