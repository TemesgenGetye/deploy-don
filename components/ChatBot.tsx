import { MessageCircle, Send, X } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import i18n from "@/app/i18n/i18n";
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface Message {
  text: string;
  isUser: boolean;
}

const quickActions = [
  "What is this app?",
  "How do I donate?",
  "How do campaigns work?",
  "What is Chapa?",
  "How to verify?",
  "Contact support",
];

const SYSTEM_PROMPT = `You are a helpful assistant for a donation platform called "Donation" that connects donors with recipients in Ethiopia.

ABOUT THE PLATFORM:
- Connects donors with verified recipients (individuals, NGOs, hospitals, schools, government offices)
- Supports both item donations (physical goods) and monetary donations (via Chapa)
- Recipients must verify their identity before they can receive donations
- Admin panel manages users, donations, campaigns, and reports

KEY FEATURES:
1. Donations: Users can post items they want to donate (Food, Clothing, Electronics, Books, Furniture, Other). Recipients can request items.
2. Campaigns: Fundraising drives for specific causes. Recipients create them with a goal amount. Donors contribute via Chapa.
3. Chapa Payment: Ethiopian payment gateway supporting CBE, Awash Bank, Dashen Bank, Telebirr, CBE Birr, and M-Pesa.
4. Requests: Recipients browse and request items from donors. Donors approve/reject requests.
5. Ratings: After a completed donation, users can rate each other (1-5 stars).
6. Reporting: Users can report inappropriate content, spam, fraud, etc.
7. Verification: Recipients upload ID images; admins approve them.

USER ROLES:
- Donor: Gives items or money
- Recipient: Requests and receives donations (must be verified)
- Admin: Manages the platform

TECHNICAL DETAILS:
- Built with Expo React Native (mobile app) and Next.js (admin web)
- Uses Supabase for database and storage
- Currency: ETB for all monetary transactions

Answer questions concisely, helpfully, and in a friendly tone. If asked about something outside the platform, politely redirect to the platform's features. Keep responses under 150 words.`;

const LANG_PROMPTS: Record<string, string> = {
  en: "Always respond in English.",
  am: "ሁልጊዜ በአማርኛ መልስ ስጥ። የተጠቃሚው ቋንቋ አማርኛ ነው።",
  om: "Yeroo hunda Afaan Oromootiin deebisi. Afaan fayyadamaa Afaan Oromoo dha.",
};

const fallbackResponses: { keywords: string[]; response: string }[] = [
  {
    keywords: ["what is this", "about", "purpose", "what does", "platform"],
    response: "This platform connects donors with recipients in Ethiopia. Donors can give items or money, and verified recipients (individuals, NGOs, hospitals, schools) can request what they need.",
  },
  {
    keywords: ["donate", "how to donate", "giving", "give"],
    response: "To donate:\n1️⃣ Go to the Donations tab\n2️⃣ Find an item or campaign you'd like to support\n3️⃣ Tap on it for details\n4️⃣ For item donations, tap 'Request Item'\n5️⃣ For monetary donations, use the Chapa payment gateway",
  },
  {
    keywords: ["campaign", "campaigns", "fundraiser", "fundraise"],
    response: "Campaigns are fundraising drives for specific causes. Recipients create them with a goal amount. Donors contribute money via Chapa. Each campaign shows progress toward its goal. Find them in the Campaigns tab.",
  },
  {
    keywords: ["chapa", "payment", "pay", "money", "send money"],
    response: "Chapa is our payment gateway supporting CBE, Awash Bank, Dashen Bank, Telebirr, CBE Birr, and M-Pesa. When you donate, you'll be redirected to Chapa's secure checkout. All transactions are in ETB.",
  },
  {
    keywords: ["verify", "verification", "approved", "recipient status"],
    response: "Recipients must be verified. Go to Profile → upload a verification image (ID, license, etc.). An admin reviews and approves your request. Status: Not Requested → Pending Approval → Approved.",
  },
  {
    keywords: ["role", "donor", "recipient", "admin", "types"],
    response: "3 roles:\n• Donor — gives items or money\n• Recipient — requests and receives donations (needs verification)\n• Admin — manages users, donations, campaigns, and reports",
  },
  {
    keywords: ["request", "how to request", "ask for"],
    response: "As a verified recipient:\n1️⃣ Go to the Requests tab\n2️⃣ Browse available donations\n3️⃣ Tap to request an item\n4️⃣ Wait for donor approval\n5️⃣ Arrange delivery and mark as completed",
  },
  {
    keywords: ["report", "flag", "issue", "problem"],
    response: "Tap the Flag icon on any donation, campaign, or user profile to report it. Choose a reason (inappropriate, spam, fraud) and add details. Admins review all reports.",
  },
  {
    keywords: ["rating", "rate", "review", "star"],
    response: "After a donation is completed, you can rate the other party (1-5 stars). Ratings help build trust in the community.",
  },
  {
    keywords: ["profile", "edit", "update", "change", "settings"],
    response: "Go to Profile to view/edit your name, phone, or location. Tap the edit icon to make changes, then Save. Recipients can also upload verification images here.",
  },
  {
    keywords: ["support", "contact", "help", "phone", "8181"],
    response: "For support, call 8181. You can also report issues through the app using the Flag icon on any item or profile.",
  },
  {
    keywords: ["add item", "post", "create"],
    response: "To create a donation post:\n1️⃣ Go to the Add Item tab\n2️⃣ Fill in name, category, description, quantity, and location\n3️⃣ Add photos if available\n4️⃣ Submit — it appears in the Donations feed",
  },
];

function findFallback(input: string): string {
  const lower = input.toLowerCase().trim();
  for (const entry of fallbackResponses) {
    for (const kw of entry.keywords) {
      if (lower.includes(kw)) return entry.response;
    }
  }
  return "";
}

export default function ChatBot() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { text: "Hi! I'm your AI assistant. Ask me anything about the donation platform!", isUser: false },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const scaleAnim = useRef(new Animated.Value(0)).current;

  const toggle = () => {
    const toValue = open ? 0 : 1;
    Animated.spring(scaleAnim, {
      toValue,
      useNativeDriver: false,
      tension: 80,
      friction: 12,
    }).start();
    setOpen(!open);
  };

  const addMessage = (text: string, isUser: boolean) => {
    setMessages((prev) => [...prev, { text, isUser }]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const callGemini = async (question: string, lang: string) => {
    const langInstruction = LANG_PROMPTS[lang] || LANG_PROMPTS.en;
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.EXPO_PUBLIC_GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: SYSTEM_PROMPT + "\n\n" + langInstruction }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: question }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 300,
          },
        }),
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || "Gemini error");
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
  };

  const askAI = async (question: string) => {
    setLoading(true);
    const lang = i18n.language?.slice(0, 2) || "en";

    // Try Gemini directly first
    try {
      const text = await callGemini(question, lang);
      if (text) {
        setLoading(false);
        addMessage(text, false);
        return;
      }
    } catch (e) {
      console.warn("Gemini direct failed:", e);
    }

    // Fallback: try the server endpoint
    try {
      const apiUrl = process.env.EXPO_PUBLIC_API_URL || "http://172.16.32.229:3000";
      const response = await fetch(`${apiUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, language: lang }),
      });
      const data = await response.json();
      if (data.response && !data.response.includes("offline mode")) {
        setLoading(false);
        addMessage(data.response, false);
        return;
      }
    } catch {}

    // Final fallback: local keyword responses
    const fallback = findFallback(question);
    setLoading(false);
    addMessage(
      fallback ||
        "The AI assistant is offline right now, but I can still help you! This platform connects donors with verified recipients across Ethiopia. \n\n- Donors: post items or send money via Chapa\n- Recipients: request help after ID verification\n- Need urgent help? Call 8181 for support",
      false
    );
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text || loading) return;
    addMessage(text, true);
    setInput("");
    askAI(text);
  };

  const handleQuickAction = (action: string) => {
    if (loading) return;
    addMessage(action, true);
    askAI(action);
  };

  const panelHeight = scaleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 500],
  });

  const panelOpacity = scaleAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  return (
    <View style={styles.container} pointerEvents="box-none">
      <Animated.View
        style={[
          styles.panel,
          {
            height: panelHeight,
            opacity: panelOpacity,
            transform: [{ scaleY: scaleAnim }],
          },
        ]}
      >
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        >
          <View style={styles.panelHeader}>
            <View style={styles.panelTitleRow}>
              <MessageCircle size={18} color="#2563EB" />
              <Text style={styles.panelTitle}>{t("chatbot.title")}</Text>
            </View>
            <TouchableOpacity onPress={toggle}>
              <X size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView
            ref={scrollRef}
            style={styles.chatArea}
            contentContainerStyle={styles.chatContent}
          >
            {messages.map((msg, i) => (
              <View
                key={i}
                style={[
                  styles.bubble,
                  msg.isUser ? styles.userBubble : styles.botBubble,
                ]}
              >
                <Text
                  style={[
                    styles.bubbleText,
                    msg.isUser ? styles.userBubbleText : styles.botBubbleText,
                  ]}
                >
                  {msg.text}
                </Text>
              </View>
            ))}
            {loading && (
              <View style={[styles.bubble, styles.botBubble]}>
                <ActivityIndicator size="small" color="#2563EB" />
              </View>
            )}
            {messages.length === 1 && !loading && (
              <View style={styles.quickRow}>
                {quickActions.map((action) => (
                  <TouchableOpacity
                    key={action}
                    style={styles.quickChip}
                    onPress={() => handleQuickAction(action)}
                  >
                    <Text style={styles.quickChipText}>{action}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </ScrollView>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder={t("chatbot.placeholder")}
              placeholderTextColor="#9CA3AF"
              returnKeyType="send"
              onSubmitEditing={handleSend}
              editable={!loading}
            />
            <TouchableOpacity
              style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
              onPress={handleSend}
              disabled={!input.trim() || loading}
            >
              <Send size={18} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Animated.View>

      <TouchableOpacity style={styles.fab} onPress={toggle} activeOpacity={0.8}>
        <MessageCircle size={28} color="#ffffff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    right: 0,
    left: 0,
    alignItems: "flex-end",
    zIndex: 999,
  },
  flex: {
    flex: 1,
  },
  panel: {
    position: "absolute",
    bottom: 80,
    right: 16,
    left: 16,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  panelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  panelTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    padding: 12,
    paddingBottom: 4,
  },
  bubble: {
    maxWidth: "85%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    marginBottom: 8,
  },
  botBubble: {
    backgroundColor: "#F3F4F6",
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
  },
  userBubble: {
    backgroundColor: "#2563EB",
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  botBubbleText: {
    color: "#1F2937",
  },
  userBubbleText: {
    color: "#ffffff",
  },
  quickRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  quickChip: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  quickChipText: {
    fontSize: 13,
    color: "#2563EB",
    fontWeight: "500",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    color: "#1F2937",
    backgroundColor: "#F9FAFB",
    maxHeight: 40,
  },
  sendBtn: {
    backgroundColor: "#2563EB",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
  fab: {
    position: "absolute",
    bottom: 16,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
});
