import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import {
    Camera,
    CheckCircle,
    Clock,
    Edit3,
    Heart,
    LogOut,
    Mail,
    MapPin,
    Phone,
    Save,
    Settings,
    Shield,
    User,
    X,
    XCircle,
} from "lucide-react-native";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SupportUsModal from "@/components/SupportUsModal";
import LanguagePicker from "@/components/LanguagePicker";

export default function ProfileScreen() {
  const { t } = useTranslation();
  const { profile, signOut, updateProfile, loading } = useAuth();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [localAvatarUrl, setLocalAvatarUrl] = useState<string | null>(null);
  const [avatarKey, setAvatarKey] = useState(0);
  const [supportModalVisible, setSupportModalVisible] = useState(false);
  const [editedProfile, setEditedProfile] = useState({
    full_name: profile?.full_name || "",
    phone: profile?.phone || "",
    location: profile?.location || "",
  });

  // Sync local state when profile changes from context (realtime, initial load)
  React.useEffect(() => {
    if (profile) {
      setLocalAvatarUrl(profile.avatar_url);
      if (!editing) {
        setEditedProfile({
          full_name: profile.full_name || "",
          phone: profile.phone || "",
          location: profile.location || "",
        });
      }
    }
  }, [profile, editing]);

  const displayAvatarUrl = localAvatarUrl || profile?.avatar_url;
  const imageSource = displayAvatarUrl ? { uri: `${displayAvatarUrl}?t=${avatarKey}` } : null;

  const handleSave = async () => {
    const { error } = await updateProfile(editedProfile);

    if (error) {
      Alert.alert(t("common.error"), "Failed to update profile");
    } else {
      Alert.alert(t("common.success"), "Profile updated successfully");
      setEditing(false);
    }
  };

  const handleCancel = () => {
    setEditedProfile({
      full_name: profile?.full_name || "",
      phone: profile?.phone || "",
      location: profile?.location || "",
    });
    setEditing(false);
  };

  const handleSignOut = () => {
    Alert.alert(t("profile.sign_out_title"), t("profile.sign_out_confirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("profile.sign_out_title"),
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const pickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const { uri, base64 } = result.assets[0];
      await uploadAvatar(uri, base64!);
    }
  };

  const uploadAvatar = async (uri: string, base64: string) => {
    if (!profile) return;

    setAvatarUploading(true);
    try {
      const fileName = `avatars/${profile.id}_${Date.now()}.jpg`;

      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const { error } = await supabase.storage
        .from("avatars")
        .upload(fileName, bytes, { contentType: "image/jpeg", upsert: true });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(fileName);

      setAvatarKey((k) => k + 1);
      setLocalAvatarUrl(urlData.publicUrl);

      const { error: updateError } = await updateProfile({
        avatar_url: urlData.publicUrl,
      });

      if (updateError) throw updateError;
    } catch (error: any) {
      console.error("Error uploading avatar:", error);
      Alert.alert("Error", "Failed to upload profile picture");
    } finally {
      setAvatarUploading(false);
    }
  };

  const pickVerificationImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const { uri, base64 } = result.assets[0];
      await uploadVerificationImage(uri, base64!);
    }
  };

  const uploadVerificationImage = async (uri: string, base64: string) => {
    if (!profile) return;

    setUploading(true);
    try {
      const fileName = `verification_${profile.id}_${Date.now()}.jpg`;

      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const { error } = await supabase.storage
        .from("verification")
        .upload(fileName, bytes, { contentType: "image/jpeg", upsert: true });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from("verification")
        .getPublicUrl(fileName);

      const { error: updateError } = await updateProfile({
        verification_image_url: urlData.publicUrl,
        recipient_status: "requested",
      });

      if (updateError) throw updateError;

      Alert.alert(
        t("common.success"),
        t("profile.status_requested")
      );
    } catch (error: any) {
      console.error("Error uploading image:", error);
      Alert.alert(t("common.error"), error?.message ?? "Failed to upload verification image");
    } finally {
      setUploading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "#10B981";
      case "requested":
        return "#F59E0B";
      case "unrequested":
        return "#6B7280";
      default:
        return "#6B7280";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle size={20} color="#10B981" />;
      case "requested":
        return <Clock size={20} color="#F59E0B" />;
      case "unrequested":
        return <XCircle size={20} color="#6B7280" />;
      default:
        return <XCircle size={20} color="#6B7280" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "approved":
        return t("profile.verification_approved");
      case "requested":
        return t("profile.verification_pending");
      case "unrequested":
        return t("profile.verification_not_requested");
      default:
        return t("profile.verification_not_requested");
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.loadingText}>{t("profile.loading")}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t("profile.title")}</Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => (editing ? handleCancel() : setEditing(true))}
        >
          {editing ? (
            <X size={24} color="#6B7280" />
          ) : (
            <Edit3 size={24} color="#6B7280" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileSection}>
          <TouchableOpacity style={styles.avatarContainer} onPress={pickAvatar} disabled={avatarUploading}>
            {avatarUploading ? (
              <ActivityIndicator size="large" color="#2563EB" />
            ) : imageSource ? (
              <Image
                source={imageSource}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            ) : (
              <User size={48} color="#2563EB" />
            )}
            <View style={styles.avatarOverlay}>
              <Camera size={20} color="#ffffff" />
            </View>
          </TouchableOpacity>

          <View style={styles.roleContainer}>
            <Text style={styles.roleText}>{profile?.role?.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoItem}>
            <View style={styles.infoIcon}>
              <User size={20} color="#6B7280" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>{t("profile.name_label")}</Text>
              {editing ? (
                <TextInput
                  style={styles.infoInput}
                  value={editedProfile.full_name}
                  onChangeText={(text) =>
                    setEditedProfile((prev) => ({ ...prev, full_name: text }))
                  }
                  placeholder={t("profile.name_placeholder")}
                />
              ) : (
                <Text style={styles.infoValue}>{profile?.full_name}</Text>
              )}
            </View>
          </View>

          <View style={styles.infoItem}>
            <View style={styles.infoIcon}>
              <Mail size={20} color="#6B7280" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>{t("profile.email_label")}</Text>
              <Text style={styles.infoValue}>{profile?.email}</Text>
            </View>
          </View>

          <View style={styles.infoItem}>
            <View style={styles.infoIcon}>
              <Phone size={20} color="#6B7280" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>{t("profile.phone_label")}</Text>
              {editing ? (
                <TextInput
                  style={styles.infoInput}
                  value={editedProfile.phone}
                  onChangeText={(text) =>
                    setEditedProfile((prev) => ({ ...prev, phone: text }))
                  }
                  placeholder={t("profile.phone_placeholder")}
                  keyboardType="phone-pad"
                />
              ) : (
                <Text style={styles.infoValue}>
                  {profile?.phone || t("profile.not_provided")}
                </Text>
              )}
            </View>
          </View>

          <View style={styles.infoItem}>
            <View style={styles.infoIcon}>
              <MapPin size={20} color="#6B7280" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>{t("profile.location_label")}</Text>
              {editing ? (
                <TextInput
                  style={styles.infoInput}
                  value={editedProfile.location}
                  onChangeText={(text) =>
                    setEditedProfile((prev) => ({ ...prev, location: text }))
                  }
                  placeholder={t("profile.location_placeholder")}
                />
              ) : (
                <Text style={styles.infoValue}>
                  {profile?.location || t("profile.not_provided")}
                </Text>
              )}
            </View>
          </View>
        </View>

        {editing && (
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Save size={20} color="#ffffff" />
            <Text style={styles.saveButtonText}>{t("profile.save_changes")}</Text>
          </TouchableOpacity>
        )}

        {/* Verification Section - Only for recipients */}
        {profile?.role === "recipient" && (
          <View style={styles.verificationSection}>
            <Text style={styles.sectionTitle}>{t("profile.upload_verification")}</Text>

            <View style={styles.statusContainer}>
              <View style={styles.statusItem}>
                {getStatusIcon(profile?.recipient_status || "unrequested")}
                <Text
                  style={[
                    styles.statusText,
                    {
                      color: getStatusColor(
                        profile?.recipient_status || "unrequested"
                      ),
                    },
                  ]}
                >
                  {getStatusText(profile?.recipient_status || "unrequested")}
                </Text>
              </View>
            </View>

            {profile?.verification_image_url && (
              <View style={styles.imageContainer}>
                <Text style={styles.imageLabel}>{t("profile.upload_verification")}:</Text>
                <Image
                  source={{ uri: profile.verification_image_url }}
                  style={styles.verificationImage}
                />
              </View>
            )}

            {profile?.recipient_status === "unrequested" && (
              <TouchableOpacity
                style={styles.uploadButton}
                onPress={pickVerificationImage}
                disabled={uploading}
              >
                {uploading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <Camera size={20} color="#ffffff" />
                    <Text style={styles.uploadButtonText}>
                      {t("profile.upload_verification")}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            )}

            {profile?.recipient_status === "requested" && (
              <View style={styles.pendingContainer}>
                <Text style={styles.pendingText}>
                  {t("profile.status_requested")}
                </Text>
              </View>
            )}

            {profile?.recipient_status === "approved" && (
              <View style={styles.approvedContainer}>
                <Text style={styles.approvedText}>
                  ✅ {t("profile.status_approved")}
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => setSupportModalVisible(true)}
          >
            <Heart size={20} color="#EF4444" />
            <Text style={[styles.actionText, { color: "#EF4444" }]}>
              {t("profile.support_us")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => router.push("/privacy-policy")}
          >
            <Shield size={20} color="#6B7280" />
            <Text style={styles.actionText}>Privacy Policy</Text>
          </TouchableOpacity>

          <View style={styles.actionItem}>
            <LanguagePicker />
          </View>

          <TouchableOpacity
            style={[styles.actionItem, styles.signOutAction]}
            onPress={handleSignOut}
          >
            <LogOut size={20} color="#EF4444" />
            <Text style={[styles.actionText, styles.signOutText]}>
              {t("tabs.sign_out")}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <SupportUsModal
        visible={supportModalVisible}
        onClose={() => setSupportModalVisible(false)}
        userEmail={profile?.email}
        userName={profile?.full_name}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#6B7280",
    fontWeight: "500",
  },
  header: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1F2937",
  },
  editButton: {
    padding: 8,
  },
  content: {
    padding: 20,
  },
  profileSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    position: "relative",
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarOverlay: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#2563EB",
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  roleContainer: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ffffff",
    letterSpacing: 1,
  },
  infoSection: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  infoIcon: {
    width: 40,
    alignItems: "center",
    paddingTop: 4,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#6B7280",
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: "#1F2937",
  },
  infoInput: {
    fontSize: 16,
    color: "#1F2937",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#F9FAFB",
  },
  saveButton: {
    backgroundColor: "#10B981",
    height: 52,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 24,
  },
  saveButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  verificationSection: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 16,
  },
  statusContainer: {
    marginBottom: 16,
  },
  statusItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: "600",
  },
  imageContainer: {
    marginBottom: 16,
  },
  imageLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#6B7280",
    marginBottom: 8,
  },
  verificationImage: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
  },
  uploadButton: {
    backgroundColor: "#2563EB",
    height: 52,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  uploadButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  pendingContainer: {
    backgroundColor: "#FEF3C7",
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#F59E0B",
  },
  pendingText: {
    color: "#92400E",
    fontSize: 14,
    lineHeight: 20,
  },
  approvedContainer: {
    backgroundColor: "#D1FAE5",
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#10B981",
  },
  approvedText: {
    color: "#065F46",
    fontSize: 14,
    lineHeight: 20,
  },
  actionsSection: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  signOutAction: {
    borderBottomWidth: 0,
  },
  actionText: {
    fontSize: 16,
    color: "#1F2937",
    marginLeft: 16,
  },
  signOutText: {
    color: "#EF4444",
  },
});
