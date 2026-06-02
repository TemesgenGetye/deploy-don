import { useState } from "react";
import { View, Text, TouchableOpacity, Modal, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import i18n from "@/app/i18n/i18n";
import { Globe } from "lucide-react-native";

const LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "am", label: "Amharic", native: "አማርኛ" },
  { code: "om", label: "Oromo", native: "Afaan Oromoo" },
];

export default function LanguagePicker() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const current = i18n.language?.slice(0, 2) || "en";

  const change = (code: string) => {
    i18n.changeLanguage(code);
    setVisible(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <TouchableOpacity
        onPress={() => setVisible(true)}
        style={styles.trigger}
      >
        <Globe size={20} color="#4B5563" />
        <Text style={styles.triggerText}>{t("language.select")}</Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setVisible(false)}
          style={styles.overlay}
        >
          <TouchableOpacity activeOpacity={1} onPress={() => {}} style={styles.modal}>
            <Text style={styles.modalTitle}>{t("language.change")}</Text>
            {LANGUAGES.map((lang) => {
              const isActive = current === lang.code;
              return (
                <TouchableOpacity
                  key={lang.code}
                  onPress={() => change(lang.code)}
                  style={[styles.langOption, isActive && styles.langOptionActive]}
                >
                  <Text style={[styles.langNative, isActive && styles.langNativeActive]}>
                    {lang.native}
                  </Text>
                  <Text style={styles.langLabel}>{lang.label}</Text>
                </TouchableOpacity>
              );
            })}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  triggerText: {
    fontSize: 14,
    color: "#6B7280",
  },
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modal: {
    width: 288,
    borderRadius: 16,
    backgroundColor: "#ffffff",
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
    textAlign: "center",
    marginBottom: 16,
  },
  langOption: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
    backgroundColor: "#F9FAFB",
  },
  langOptionActive: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  langNative: {
    fontSize: 16,
    color: "#1F2937",
  },
  langNativeActive: {
    fontWeight: "700",
    color: "#2563EB",
  },
  langLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
});
