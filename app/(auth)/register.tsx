import { useAuth } from "@/contexts/AuthContext";
import { Link, useRouter } from "expo-router";
import { HandHeart, Heart } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RegisterScreen() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"donor" | "recipient">("donor");
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();

  const handleRegister = async () => {
    if (!email || !password || !fullName) {
      Alert.alert(t("common.error"), "Please fill in all fields");
      return;
    }

    if (password.length < 6) {
      Alert.alert(t("common.error"), "Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const { error } = await signUp(email, password, fullName, role);

      if (error) {
        Alert.alert(t("common.error"), error.message);
      } else {
        router.replace({
          pathname: "/(auth)/otp-verification",
          params: { email, password, full_name: fullName },
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred";
      Alert.alert(t("common.error"), msg);
      console.error("Unexpected registration error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Heart size={48} color="#2563EB" />
            </View>
            <Text style={styles.title}>{t("auth.register.title")}</Text>
            <Text style={styles.subtitle}>
              {t("auth.register.subtitle")}
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t("auth.register.name_label")}</Text>
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={setFullName}
                placeholder={t("auth.register.name_placeholder")}
                autoComplete="name"
                placeholderTextColor="#6B7280"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t("auth.register.email_label")}</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder={t("auth.register.email_placeholder")}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholderTextColor="#6B7280"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t("auth.register.password_label")}</Text>
              <TextInput
                style={[styles.input, { color: "#1F2937" }]}
                value={password}
                onChangeText={setPassword}
                placeholder={t("auth.register.password_placeholder")}
                secureTextEntry
                autoComplete="password"
                placeholderTextColor="#6B7280"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>{t("auth.register.role_label")}</Text>
              <View style={styles.roleContainer}>
                <TouchableOpacity
                  style={[
                    styles.roleOption,
                    role === "donor" && styles.roleOptionSelected,
                  ]}
                  onPress={() => setRole("donor")}
                >
                  <HandHeart
                    size={24}
                    color={role === "donor" ? "#2563EB" : "#6B7280"}
                  />
                  <Text
                    style={[
                      styles.roleText,
                      role === "donor" && styles.roleTextSelected,
                    ]}
                  >
                    {t("auth.register.role_donor")}
                  </Text>
                </TouchableOpacity>

{/*     
          <TouchableOpacity
                  style={[
                    styles.roleOption,
                    role === "recipient" && styles.roleOptionSelected,
                  ]}
                  onPress={() => setRole("recipient")}
                >
                  <User
                    size={24}
                    color={role === "recipient" ? "#2563EB" : "#6B7280"}
                  />
                  <Text
                    style={[
                      styles.roleText,
                      role === "recipient" && styles.roleTextSelected,
                    ]}
                  >
                    {t("auth.register.role_recipient")}
                  </Text>
                </TouchableOpacity> */}
                
              
              </View>
            </View>

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? t("auth.register.creating") : t("auth.register.create_account")}
              </Text>
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>{t("auth.register.has_account")} </Text>
              <Link href="/(auth)/login" asChild>
                <TouchableOpacity>
                  <Text style={styles.linkText}>{t("auth.login.sign_in")}</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  header: {
    alignItems: "center",
    paddingTop: 40,
    paddingBottom: 32,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
  },
  form: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: "#F9FAFB",
    color: "#1F2937",
  },
  roleContainer: {
    flexDirection: "row",
    gap: 12,
  },
  roleOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
    gap: 8,
  },
  roleOptionSelected: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF",
  },
  roleText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#6B7280",
  },
  roleTextSelected: {
    color: "#2563EB",
  },
  button: {
    backgroundColor: "#2563EB",
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 32,
    paddingBottom: 32,
  },
  footerText: {
    fontSize: 16,
    color: "#6B7280",
  },
  linkText: {
    fontSize: 16,
    color: "#2563EB",
    fontWeight: "600",
  },
});
