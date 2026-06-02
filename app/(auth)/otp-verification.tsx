import { useAuth } from "@/contexts/AuthContext";
import { useLocalSearchParams, useRouter } from "expo-router";
import { KeyRound, Mail } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function OtpVerificationScreen() {
  const { t } = useTranslation();
  const { email, password, full_name } = useLocalSearchParams<{
    email: string;
    password: string;
    full_name: string;
  }>();
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const { verifyOtp, signIn } = useAuth();
  const router = useRouter();

  const handleVerifyOtp = async () => {
    if (!otp || otp.length < 6) {
      Alert.alert(t("common.error"), "Please enter the 6-digit code");
      return;
    }

    setLoading(true);
    try {
      const { error } = await verifyOtp(email, otp);
      if (error) {
        Alert.alert(t("common.error"), error.message);
        return;
      }

      const { error: signInError } = await signIn(email, password);
      if (signInError) {
        Alert.alert(t("common.error"), signInError.message);
        return;
      }

      router.replace("/(tabs)");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Verification failed";
      Alert.alert(t("common.error"), msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    try {
      const apiUrl = process.env.EXPO_PUBLIC_API_URL;
      if (!apiUrl) {
        Alert.alert(t("common.error"), "Server URL not configured");
        return;
      }

      const res = await fetch(`${apiUrl}/api/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, full_name, role: "donor" }),
      });

      const result = await res.json();
      if (result.success) {
        Alert.alert(t("common.success"), "A new verification code has been sent to your email.");
      } else {
        Alert.alert(t("common.error"), result.message || "Failed to resend code");
      }
    } catch {
      Alert.alert(t("common.error"), "Could not reach the server. Make sure the server is running.");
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
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Mail size={48} color="#2563EB" />
          </View>
          <Text style={styles.title}>{t("auth.otp.title")}</Text>
          <Text style={styles.subtitle}>
            {t("auth.otp.subtitle", { email })}
          </Text>

          <View style={styles.otpContainer}>
            <KeyRound size={10} color="#6B7280" />
            <TextInput
              style={styles.otpInput}
              value={otp}
              onChangeText={setOtp}
              placeholder={t("auth.otp.code_placeholder")}
              keyboardType="number-pad"
              maxLength={6}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <TouchableOpacity
            style={[styles.verifyButton, loading && styles.buttonDisabled]}
            onPress={handleVerifyOtp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.verifyButtonText}>{t("auth.otp.verify")}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.resendButton}
            onPress={handleResendOtp}
            disabled={loading}
          >
            <Text style={styles.resendButtonText}>{t("auth.otp.resend")}</Text>
          </TouchableOpacity>
        </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 32,
  },
  emailText: {
    fontWeight: "600",
    color: "#2563EB",
  },
  otpContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
    width: "100%",
    marginBottom: 20,
    gap: 12,
  },
  otpInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 8,
    color: "#1F2937",
    textAlign: "center",
  },
  verifyButton: {
    backgroundColor: "#2563EB",
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  verifyButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  resendButton: {
    padding: 8,
  },
  resendButtonText: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "500",
  },
});
