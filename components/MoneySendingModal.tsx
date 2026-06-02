import { CreditCard, ExternalLink, X } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
} from "react-native";
import { openBrowserAsync } from "expo-web-browser";
import { supabase } from "@/lib/supabase";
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

interface MoneySendingModalProps {
  visible: boolean;
  onClose: () => void;
  campaignId: string;
  campaignTitle: string;
  recipientName: string;
  goalAmount: number;
  currentCollectedAmount: number;
  userEmail?: string;
  userName?: string;
  onMoneySent?: () => void;
}

const CHAPA_SECRET_KEY = "CHASECK_TEST-xZqTFffeRpJNnzfKsWR5WQDoCDvtvfzR";

const paymentMethods = [
  { id: "chapa", name: "Chapa", logo: ChapaLogo, color: "#7CC243", bg: "#EDF7E6" },
  { id: "telebirr", name: "Telebirr", logo: TelebirrLogo, color: "#00843D", bg: "#E6F4EA" },
  { id: "cbe", name: "CBE", logo: CBELogo, color: "#006341", bg: "#E8F5E9" },
  { id: "awash", name: "Awash Bank", logo: AwashLogo, color: "#1A5276", bg: "#E3F2FD" },
  { id: "dashen", name: "Dashen Bank", logo: DashenLogo, color: "#CC0000", bg: "#FFEBEE" },
  { id: "boa", name: "Bank of Abyssinia", logo: BankOfAbyssiniaLogo, color: "#003366", bg: "#E3F2FD" },
  { id: "cbe_birr", name: "CBE Birr", logo: CBEBirrLogo, color: "#006341", bg: "#E8F5E9" },
  { id: "m_pesa", name: "M-Pesa", logo: MPesaLogo, color: "#00A94F", bg: "#E8F5E9" },
];

export default function MoneySendingModal({
  visible,
  onClose,
  campaignId,
  campaignTitle,
  recipientName,
  goalAmount,
  currentCollectedAmount,
  onMoneySent,
}: MoneySendingModalProps) {
  const [selectedMethod, setSelectedMethod] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const isGateway = selectedMethod === "chapa";

  const handleSendMoney = async () => {
    if (!selectedMethod) {
      Alert.alert("Error", "Please select a payment method");
      return;
    }
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    const numAmount = parseFloat(amount);
    if (numAmount > goalAmount - currentCollectedAmount) {
      Alert.alert("Error", "Amount exceeds the remaining goal amount");
      return;
    }

    // If bank/mobile money, require account number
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
      // ── Bank / Mobile Money: update collected_amount immediately ──────────
      if (!isGateway) {
        const method = paymentMethods.find(m => m.id === selectedMethod);
        const newCollected = (currentCollectedAmount || 0) + numAmount;
        const { error: updateError } = await supabase
          .from("campaigns")
          .update({ collected_amount: newCollected })
          .eq("id", campaignId);
        if (updateError) throw updateError;
        onMoneySent?.();
        const goalReached = newCollected >= goalAmount;
        const msg = goalReached
          ? `You have donated ${numAmount} ETB via ${method?.name || selectedMethod}.\n\nThe campaign goal has been reached and is now marked as completed!`
          : `You have donated ${numAmount} ETB via ${method?.name || selectedMethod}.\n\nThe campaign raised amount has been updated.`;
        Alert.alert(
          goalReached ? "Campaign Completed!" : "Donation Recorded",
          msg,
          [{ text: "OK", onPress: () => { setSelectedMethod(""); setAccountNumber(""); setAmount(""); onClose(); } }]
        );
        return;
      }

      // ── Payment Gateway (Chapa) ──────────────────────────────────────────────
      async function fetchWithTimeout(url: string, opts: RequestInit, timeoutMs = 15000) {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), timeoutMs);
        try {
          const res = await fetch(url, { ...opts, signal: controller.signal });
          return res;
        } finally {
          clearTimeout(id);
        }
      }

      async function getCheckoutUrl(): Promise<string | null> {
        if (selectedMethod === "chapa") {
          const tx_ref = `tx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
          const payload = {
            amount: String(numAmount),
            currency: "ETB",
            email: "donor@donation.app",
            first_name: "Donor",
            last_name: "",
            tx_ref,
            callback_url: `${apiUrl}/api/chapa/callback`,
            return_url: `${apiUrl}/payment/success`,
            customization: {
              title: `Campaign ${campaignTitle}`.slice(0, 16).replace(/[^a-zA-Z0-9\-_. ]/g, "").trim() || "Donation",
              description: `Support for ${recipientName}`,
            },
          };

          try {
            const chapaUrl = `${apiUrl}/api/chapa/initialize`;
            console.log(`[MoneySend] Chapa backend: POST ${chapaUrl}`);
            const res = await fetchWithTimeout(chapaUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (data.success && data.checkout_url) return data.checkout_url;
          } catch {}

          const chapaDirectUrl = "https://api.chapa.co/v1/transaction/initialize";
          console.log(`[MoneySend] Chapa direct: POST ${chapaDirectUrl}`);
          const res2 = await fetchWithTimeout(chapaDirectUrl, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${CHAPA_SECRET_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          });
          const data2 = await res2.json();
          if (data2.status === "success" && data2.data?.checkout_url) return data2.data.checkout_url;
          const errMsg = typeof data2.message === "string" ? data2.message : JSON.stringify(data2.message);
          throw new Error(errMsg || "Chapa initialization failed");
        }


        return null;
      }

      const checkoutUrl = await getCheckoutUrl();
      if (checkoutUrl) {
        const newCollected = (currentCollectedAmount || 0) + numAmount;
        await supabase
          .from("campaigns")
          .update({ collected_amount: newCollected })
          .eq("id", campaignId);
        console.log(`[MoneySend] Opening checkout URL: ${checkoutUrl}`);
        await openBrowserAsync(checkoutUrl);
        onMoneySent?.();
        const goalReached = newCollected >= goalAmount;
        const msg = goalReached
          ? `Payment of ${numAmount} ETB initiated for "${campaignTitle}". The campaign goal has been reached and is now completed!`
          : `Payment of ${numAmount} ETB initiated for campaign "${campaignTitle}".`;
        Alert.alert(goalReached ? "Campaign Completed!" : "Success", msg);
      }
    } catch (error: any) {
      const msg = error.message || "";
      console.error(`[MoneySend] Payment error:`, error);
      if (error.name === "AbortError") {
        Alert.alert("Timeout", "The server did not respond within 15 seconds.");
      } else if (msg.includes("Network request failed") || msg.includes("fetch")) {
        const platformHint = Platform.OS === "android"
          ? "On Android emulator, use 10.0.2.2 instead of localhost/192.168.x.x"
          : "On iOS simulator, localhost works. On a real device, use your computer's LAN IP.";
        Alert.alert("Connection Error", `Cannot reach ${apiUrl}.\n\n1. Make sure the backend is running\n2. Check EXPO_PUBLIC_API_URL in .env\n\n${platformHint}`);
      } else {
        Alert.alert("Payment Error", msg);
      }
    } finally {
      setLoading(false);
      setSelectedMethod("");
      setAccountNumber("");
      setAmount("");
      onClose();
    }
  };

  const remainingAmount = goalAmount - (currentCollectedAmount || 0);

  const methodGridCols = paymentMethods.length > 4 ? "31%" : "48%";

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
              <CreditCard size={24} color="#059669" />
              <Text style={styles.title}>Send Money</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            <Text style={styles.campaignTitle}>Campaign: {campaignTitle}</Text>
            <Text style={styles.recipientName}>Recipient: {recipientName}</Text>

            <View style={styles.progressContainer}>
              <Text style={styles.progressText}>
                Progress: {currentCollectedAmount || 0} ETB / {goalAmount} ETB
              </Text>
              <Text style={styles.remainingText}>
                Remaining: {remainingAmount.toFixed(2)} ETB
              </Text>
            </View>

            <Text style={styles.label}>Payment Method *</Text>
            <View style={styles.methodGrid}>
              {paymentMethods.map((method) => (
                <TouchableOpacity
                  key={method.id}
                  style={[
                    styles.methodOption,
                    { backgroundColor: method.bg, width: methodGridCols },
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
              placeholder={`Enter amount (max: ${remainingAmount.toFixed(2)} ETB)`}
              keyboardType="numeric"
            />
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sendButton, loading && styles.buttonDisabled]}
              onPress={handleSendMoney}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <ExternalLink size={16} color="#fff" />
                  <Text style={styles.sendButtonText}>Pay Now</Text>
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
    color: "#059669",
  },
  closeButton: {
    padding: 4,
  },
  content: {
    marginBottom: 12,
  },
  campaignTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 6,
  },
  recipientName: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 8,
  },
  progressContainer: {
    backgroundColor: "#F0F9FF",
    padding: 8,
    borderRadius: 6,
    marginBottom: 12,
  },
  progressText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1F2937",
  },
  remainingText: {
    fontSize: 10,
    color: "#6B7280",
    marginTop: 2,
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
  sendButton: {
    backgroundColor: "#059669",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sendButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
