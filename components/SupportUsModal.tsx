import { Heart, X, ExternalLink } from "lucide-react-native";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { openBrowserAsync } from "expo-web-browser";
import {
  ChapaLogo,
  TelebirrLogo,
  CBELogo,
  AwashLogo,
  DashenLogo,
  BankOfAbyssiniaLogo,
  CBEBirrLogo,
  MPesaLogo,
} from "./PaymentLogos";

interface SupportUsModalProps {
  visible: boolean;
  onClose: () => void;
  userEmail?: string;
  userName?: string;
}

const CHAPA_SECRET_KEY = "CHASECK_TEST-xZqTFffeRpJNnzfKsWR5WQDoCDvtvfzR";

const supportOptions = [
  { id: "chapa", name: "Chapa", logo: ChapaLogo, color: "#7CC243", bg: "#EDF7E6" },
  { id: "telebirr", name: "Telebirr", logo: TelebirrLogo, color: "#00843D", bg: "#E6F4EA" },
  { id: "cbe", name: "CBE", logo: CBELogo, color: "#006341", bg: "#E8F5E9" },
  { id: "awash", name: "Awash Bank", logo: AwashLogo, color: "#1A5276", bg: "#E3F2FD" },
  { id: "dashen", name: "Dashen Bank", logo: DashenLogo, color: "#CC0000", bg: "#FFEBEE" },
  { id: "boa", name: "Bank of Abyssinia", logo: BankOfAbyssiniaLogo, color: "#003366", bg: "#E3F2FD" },
  { id: "cbe_birr", name: "CBE Birr", logo: CBEBirrLogo, color: "#006341", bg: "#E8F5E9" },
  { id: "m_pesa", name: "M-Pesa", logo: MPesaLogo, color: "#00A94F", bg: "#E8F5E9" },
];

export default function SupportUsModal({
  visible,
  onClose,
  userEmail,
  userName,
}: SupportUsModalProps) {
  const [selectedMethod, setSelectedMethod] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const isGateway = selectedMethod === "chapa";

  const handleSupport = async () => {
    if (!selectedMethod) {
      Alert.alert("Error", "Please select a payment method");
      return;
    }
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    if (!isGateway && !accountNumber) {
      Alert.alert("Error", "Please enter your account or phone number");
      return;
    }

    const apiUrl = process.env.EXPO_PUBLIC_API_URL;
    if (!apiUrl) {
      Alert.alert("Error", "Server URL not configured");
      return;
    }

    setLoading(true);
    try {
      // ── Bank / Mobile Money: manual transfer ──────────────────────────
      if (!isGateway) {
        const method = supportOptions.find(m => m.id === selectedMethod);
        Alert.alert(
          "Transfer Instructions",
          `Please send ${parseFloat(amount)} ETB to the ${method?.name || selectedMethod} account:\n\nAccount/Phone: ${accountNumber}\n\nOnce confirmed, we will update your donation.`,
          [{ text: "OK", onPress: () => { setSelectedMethod(""); setAccountNumber(""); setAmount(""); onClose(); } }]
        );
        return;
      }

      // ── Payment Gateway (Chapa) ───────────────────────────────────────
      async function fetchWithTimeout(url: string, opts: RequestInit, timeoutMs = 15000) {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), timeoutMs);
        try { const res = await fetch(url, { ...opts, signal: controller.signal }); return res; }
        finally { clearTimeout(id); }
      }

      async function getCheckoutUrl(): Promise<string | null> {
        if (selectedMethod === "chapa") {
          const tx_ref = `tx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
          const payload = {
            amount: String(amount), currency: "ETB",
            email: userEmail || "donor@donation.app", first_name: userName || "Donor", last_name: "",
            tx_ref, callback_url: `${apiUrl}/api/chapa/callback`, return_url: `${apiUrl}/payment/success`,
            customization: { title: "Donation Support", description: "Support our cause" },
          };
          try {
            const chapaUrl = `${apiUrl}/api/chapa/initialize`;
            console.log(`[SupportUs] Chapa backend: POST ${chapaUrl}`);
            const res = await fetchWithTimeout(chapaUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
            const data = await res.json();
            if (data.success && data.checkout_url) return data.checkout_url;
          } catch {}
          const chapaDirectUrl = "https://api.chapa.co/v1/transaction/initialize";
          console.log(`[SupportUs] Chapa direct: POST ${chapaDirectUrl}`);
          const res2 = await fetchWithTimeout(chapaDirectUrl, { method: "POST", headers: { Authorization: `Bearer ${CHAPA_SECRET_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(payload) });
          const data2 = await res2.json();
          if (data2.status === "success" && data2.data?.checkout_url) return data2.data.checkout_url;
          throw new Error(data2.message || "Chapa initialization failed");
        }

        return null;
      }

      const checkoutUrl = await getCheckoutUrl();
      if (checkoutUrl) {
        console.log(`[SupportUs] Opening checkout URL: ${checkoutUrl}`);
        await openBrowserAsync(checkoutUrl);
        Alert.alert("Thank You!", "Payment initiated! Complete it in the browser.");
      }
    } catch (error: any) {
      const msg = error.message || "";
      console.error(`[SupportUs] Payment error:`, error);
      if (error.name === "AbortError") {
        Alert.alert("Timeout", "15s timeout. Check backend is running.");
      } else if (msg.includes("Network request failed") || msg.includes("fetch")) {
        Alert.alert("Connection Error", `Cannot reach ${apiUrl}. Check backend is running and IP is correct.`);
      } else {
        Alert.alert("Payment Error", msg);
      }
    } finally {
      setLoading(false);
      setAmount("");
      setAccountNumber("");
      setSelectedMethod("");
      onClose();
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Heart size={24} color="#EF4444" />
              <Text style={styles.title}>Support Us</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            <Text style={styles.description}>
              Your support helps us continue making a difference. Choose a
              payment method and enter an amount to contribute.
            </Text>

            <Text style={styles.label}>Payment Method *</Text>
            <View style={styles.methodGrid}>
              {supportOptions.map((method) => (
                <TouchableOpacity
                  key={method.id}
                  style={[
                    styles.methodOption,
                    { backgroundColor: method.bg, width: "31%" },
                    selectedMethod === method.id && { borderColor: method.color },
                  ]}
                  onPress={() => setSelectedMethod(method.id)}
                >
                  <View style={styles.methodLogoWrap}>
                    {React.createElement(method.logo, { size: 32 })}
                  </View>
                  <Text
                    style={[
                      styles.methodName,
                      { color: method.color },
                      selectedMethod === method.id && { fontWeight: "700" },
                    ]}
                    numberOfLines={1}
                  >
                    {method.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {!isGateway && (
              <>
                <Text style={styles.label}>Account / Phone Number *</Text>
                <TextInput
                  style={styles.input}
                  value={accountNumber}
                  onChangeText={setAccountNumber}
                  placeholder="Enter account or phone number"
                  keyboardType="numeric"
                />
              </>
            )}

            <Text style={styles.label}>Amount (ETB) *</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              placeholder="Enter amount in Birr"
              keyboardType="numeric"
            />
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.supportButton, loading && styles.buttonDisabled]}
              onPress={handleSupport}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <ExternalLink size={16} color="#fff" />
                  <Text style={styles.supportButtonText}>Pay Now</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
  },
  modal: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    width: "100%",
    maxWidth: 380,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#EF4444",
  },
  closeButton: {
    padding: 4,
  },
  content: {
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
    marginTop: 8,
    marginBottom: 6,
  },
  methodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  methodOption: {
    width: "48%",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "transparent",
    marginBottom: 6,
  },
  methodLogoWrap: {
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  methodName: {
    fontSize: 13,
    textAlign: "center",
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 6,
    padding: 10,
    fontSize: 14,
    color: "#1F2937",
    backgroundColor: "#ffffff",
    marginBottom: 8,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  cancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  cancelButtonText: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "600",
  },
  supportButton: {
    backgroundColor: "#EF4444",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  supportButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
