import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import LocationPicker from "@/components/LocationPicker";
import {
  AlertCircle,
  Building2,
  Camera,
  DollarSign,
  GraduationCap,
  Heart,
  Hospital,
  Landmark,
  School,
  Upload,
  User,
} from "lucide-react-native";
import { useState } from "react";
import {
  Alert,
  Image,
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

export default function CreateScreen() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const router = useRouter();

  // For donors - donation form
  const [donationTitle, setDonationTitle] = useState("");
  const [donationDescription, setDonationDescription] = useState("");
  const [donationCategory, setDonationCategory] = useState("");
  const [donationLocation, setDonationLocation] = useState("");
  const [donationLatitude, setDonationLatitude] = useState<number | null>(null);
  const [donationLongitude, setDonationLongitude] = useState<number | null>(null);
  const [donationImage, setDonationImage] = useState<{ uri: string; base64: string } | null>(null);

  // For recipients - campaign form
  const [campaignTitle, setCampaignTitle] = useState("");
  const [campaignDescription, setCampaignDescription] = useState("");
  const [campaignCategory, setCampaignCategory] = useState("");
  const [campaignLocation, setCampaignLocation] = useState("");
  const [campaignLatitude, setCampaignLatitude] = useState<number | null>(null);
  const [campaignLongitude, setCampaignLongitude] = useState<number | null>(null);
  const [campaignGoal, setCampaignGoal] = useState("");
  const [campaignOrgType, setCampaignOrgType] = useState("");
  const [campaignImage, setCampaignImage] = useState<{ uri: string; base64: string } | null>(null);

  const [loading, setLoading] = useState(false);

  const categories = [
    "Food",
    "Clothing",
    "Electronics",
    "Books",
    "Furniture",
    "Medical",
    "Education",
    "Other",
  ];

  // Unified image picker for both forms
  const pickImage = async (forDonation = true) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Camera roll permission is required to select images."
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      const { uri, base64 } = result.assets[0];
      if (forDonation) {
        setDonationImage({ uri, base64: base64! });
      } else {
        setCampaignImage({ uri, base64: base64! });
      }
    }
  };

  const uploadImage = async (
    imageData: { uri: string; base64: string } | null,
    bucket = "donations"
  ) => {
    if (!imageData) return null;
    try {
      const { uri, base64 } = imageData;
      const rawExt = uri.split(".").pop()?.split("?")[0]?.toLowerCase() ?? "jpg";
      const fileExt = rawExt.length <= 5 ? rawExt : "jpg";
      const mimeType = fileExt === "jpg" ? "image/jpeg" : `image/${fileExt}`;
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;

      // Decode base64 → Uint8Array (works on all platforms, no file system access needed)
      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const { error } = await supabase.storage
        .from(bucket)
        .upload(fileName, bytes, { contentType: mimeType, upsert: false });

      if (error) throw error;

      const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
      return data.publicUrl;
    } catch (err: any) {
      console.error("Upload error:", err);
      Alert.alert("Upload Error", err?.message ?? "Failed to upload image. Please try again.");
      return null;
    }
  };

  const createDonation = async () => {
    if (
      !donationTitle ||
      !donationDescription ||
      !donationCategory ||
      !donationLocation
    ) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }
    if (!profile) {
      Alert.alert("Error", "User profile not found");
      return;
    }
    setLoading(true);
    try {
      let imageUrl = null;
      if (donationImage) {
        imageUrl = await uploadImage(donationImage, "donations");
        if (!imageUrl) {
          setLoading(false);
          return;
        }
      }
      const insertResult = await supabase.from("donations").insert({
        donor_id: profile.id,
        title: donationTitle,
        description: donationDescription,
        category: donationCategory,
        location: donationLocation,
        latitude: donationLatitude,
        longitude: donationLongitude,
        image_url: imageUrl,
        status: "pending",
      });
      if (insertResult.error) throw insertResult.error;
      Alert.alert("Success", "Donation submitted for approval!", [
        { text: "OK", onPress: () => router.push("/(tabs)") },
      ]);
      setDonationTitle("");
      setDonationDescription("");
      setDonationCategory("");
      setDonationLocation("");
      setDonationLatitude(null);
      setDonationLongitude(null);
      setDonationImage(null);
    } catch {
      Alert.alert("Error", "Failed to create donation");
    } finally {
      setLoading(false);
    }
  };

  const createCampaign = async () => {
    if (
      !campaignTitle ||
      !campaignDescription ||
      !campaignCategory ||
      !campaignLocation
    ) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }
    if (!profile) {
      Alert.alert("Error", "User profile not found");
      return;
    }
    setLoading(true);
    try {
      let imageUrl = null;
      if (campaignImage) {
        imageUrl = await uploadImage(campaignImage, "donations");
        if (!imageUrl) {
          setLoading(false);
          return;
        }
      }
      const insertPayload: any = {
        recipient_id: profile.id,
        title: campaignTitle,
        description: campaignDescription,
        category: campaignCategory,
        location: campaignLocation,
        latitude: campaignLatitude,
        longitude: campaignLongitude,
        goal_amount: campaignGoal ? parseFloat(campaignGoal) : null,
        image_url: imageUrl,
        status: "pending",
      };
      if (campaignOrgType) insertPayload.org_type = campaignOrgType;
      const insertResult = await supabase.from("campaigns").insert(insertPayload);
      if (insertResult.error) throw insertResult.error;
      Alert.alert("Success", "Campaign submitted for approval!", [
        { text: "OK", onPress: () => router.push({ pathname: "/campaigns" }) },
      ]);
      setCampaignTitle("");
      setCampaignDescription("");
      setCampaignCategory("");
      setCampaignLocation("");
      setCampaignLatitude(null);
      setCampaignLongitude(null);
      setCampaignGoal("");
      setCampaignOrgType("");
      setCampaignImage(null);
    } catch (e) {
      console.error("Create campaign error:", e);
      Alert.alert("Error", "Failed to create campaign");
    } finally {
      setLoading(false);
    }
  };

  // Show donation form for donors
  if (profile?.role === "donor") {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.header}>
              <Text style={styles.title}>{t("create.donor_title")}</Text>
              <Text style={styles.subtitle}>{t("create.donor_subtitle")}</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Title *</Text>
                <TextInput
                  style={styles.input}
                  value={donationTitle}
                  onChangeText={setDonationTitle}
                  placeholder="What are you donating?"
                  placeholderTextColor="#6B7280"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Description *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={donationDescription}
                  onChangeText={setDonationDescription}
                  placeholder="Describe the item(s) in detail..."
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  placeholderTextColor="#6B7280"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Category *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.categoryContainer}>
                    {categories.map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        style={[
                          styles.categoryButton,
                          donationCategory === cat &&
                            styles.categoryButtonActive,
                        ]}
                        onPress={() => setDonationCategory(cat)}
                      >
                        <Text
                          style={[
                            styles.categoryButtonText,
                            donationCategory === cat &&
                              styles.categoryButtonTextActive,
                          ]}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Location *</Text>
                <LocationPicker
                  value={donationLocation}
                  onLocationSelect={(address, lat, lng) => {
                    setDonationLocation(address);
                    setDonationLatitude(lat);
                    setDonationLongitude(lng);
                  }}
                  placeholder="Enter pickup location"
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Photo</Text>
                <TouchableOpacity
                  style={styles.imageUpload}
                  onPress={() => pickImage(true)}
                >
                  {donationImage ? (
                    <Image
                      source={{ uri: donationImage.uri }}
                      style={styles.uploadedImage}
                    />
                  ) : (
                    <View style={styles.uploadPlaceholder}>
                      <Camera size={32} color="#6B7280" />
                      <Text style={styles.uploadText}>Add Photo</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[
                  styles.createButton,
                  loading && styles.createButtonDisabled,
                ]}
                onPress={createDonation}
                disabled={loading}
              >
                <Upload size={20} color="#ffffff" />
                <Text style={styles.createButtonText}>
                  {loading ? t("common.loading") : t("create.submit_donation")}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // Show campaign form for recipients
  if (
    profile?.role === "recipient" &&
    profile.recipient_status !== "approved"
  ) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{t("create.recipient_title")}</Text>
          <Text style={styles.subtitle}>{t("create.recipient_subtitle")}</Text>
        </View>
        <View style={styles.approvalRequiredContainerCentered}>
          <AlertCircle size={32} color="#EF4444" style={{ marginBottom: 12 }} />
          <Text style={styles.approvalRequiredTitleCentered}>
            Profile Approval Required
          </Text>
          <Text style={styles.approvalRequiredTextCentered}>
            Please upload a verification image in your profile to get approved
            and create campaigns.
          </Text>
          <TouchableOpacity
            style={styles.approvalButtonCentered}
            onPress={() => router.push("/profile")}
          >
            <User size={18} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={styles.approvalButtonTextCentered}>Go to Profile</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Create Campaign</Text>
        <Text style={styles.subtitle}>Tell your story and ask for help</Text>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Campaign Title *</Text>
              <TextInput
                style={[styles.input, { color: "#1F2937" }]}
                value={campaignTitle}
                onChangeText={setCampaignTitle}
                placeholder="What do you need help with?"
                placeholderTextColor="#6B7280"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Description *</Text>
              <TextInput
                style={[styles.input, styles.textArea, { color: "#1F2937" }]}
                value={campaignDescription}
                onChangeText={setCampaignDescription}
                placeholder="Tell your story and explain why you need help..."
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                placeholderTextColor="#6B7280"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Category *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.categoryContainer}>
                  {categories.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryButton,
                        campaignCategory === cat && styles.categoryButtonActive,
                      ]}
                      onPress={() => setCampaignCategory(cat)}
                    >
                      <Text
                        style={[
                          styles.categoryButtonText,
                          campaignCategory === cat &&
                            styles.categoryButtonTextActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Organization Type (Optional)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.categoryContainer}>
                  {[
                    { key: "university", label: "University", icon: GraduationCap },
                    { key: "government", label: "Government", icon: Landmark },
                    { key: "hospital", label: "Hospital", icon: Hospital },
                    { key: "school", label: "School", icon: School },
                    { key: "ngo", label: "NGO", icon: Heart },
                    { key: "company", label: "Company", icon: Building2 },
                  ].map((org) => {
                    const IconComponent = org.icon;
                    return (
                      <TouchableOpacity
                        key={org.key}
                        style={[
                          styles.categoryButton,
                          campaignOrgType === org.key && styles.categoryButtonActive,
                        ]}
                        onPress={() =>
                          setCampaignOrgType(campaignOrgType === org.key ? "" : org.key)
                        }
                      >
                        <IconComponent
                          size={14}
                          color={campaignOrgType === org.key ? "#ffffff" : "#6B7280"}
                        />
                        <Text
                          style={[
                            styles.categoryButtonText,
                            campaignOrgType === org.key &&
                              styles.categoryButtonTextActive,
                          ]}
                        >
                          {org.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Goal Amount (Optional)</Text>
              <View style={styles.locationInputContainer}>
                <DollarSign size={20} color="#6B7280" />
                <TextInput
                  style={[styles.locationInput, { color: "#1F2937" }]}
                  value={campaignGoal}
                  onChangeText={setCampaignGoal}
                  placeholder="Enter target amount"
                  keyboardType="numeric"
                  placeholderTextColor="#6B7280"
                />
              </View>
            </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Location *</Text>
                <LocationPicker
                  value={campaignLocation}
                  onLocationSelect={(address, lat, lng) => {
                    setCampaignLocation(address);
                    setCampaignLatitude(lat);
                    setCampaignLongitude(lng);
                  }}
                  placeholder="Enter your location"
                />
              </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Photo</Text>
              <TouchableOpacity
                style={styles.imageUpload}
                onPress={() => pickImage(false)}
              >
                {campaignImage ? (
                  <Image
                    source={{ uri: campaignImage.uri }}
                    style={styles.uploadedImage}
                  />
                ) : (
                  <View style={styles.uploadPlaceholder}>
                    <Camera size={32} color="#6B7280" />
                    <Text style={styles.uploadText}>Add Photo</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.createButton,
                loading && styles.createButtonDisabled,
              ]}
              onPress={createCampaign}
              disabled={loading}
            >
              <Upload size={20} color="#ffffff" />
              <Text style={styles.createButtonText}>
                {loading ? t("common.loading") : t("create.submit_campaign")}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
  },
  form: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 24,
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
    backgroundColor: "#ffffff",
    color: "#1F2937",
  },
  textArea: {
    height: 120,
    paddingTop: 16,
  },
  categoryContainer: {
    flexDirection: "row",
    paddingHorizontal: 0,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#ffffff",
  },
  categoryButtonActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#6B7280",
  },
  categoryButtonTextActive: {
    color: "#ffffff",
  },
  locationInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: "#ffffff",
  },
  locationInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: "#1F2937",
  },
  imageUpload: {
    height: 200,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    borderStyle: "dashed",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  uploadPlaceholder: {
    alignItems: "center",
  },
  uploadText: {
    fontSize: 16,
    color: "#6B7280",
    marginTop: 8,
  },
  uploadedImage: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },
  createButton: {
    backgroundColor: "#2563EB",
    height: 52,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },
  createButtonDisabled: {
    opacity: 0.6,
  },
  createButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  approvalRequiredContainerCentered: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    marginBottom: 20,
    marginHorizontal: 0,
  },
  approvalRequiredTitleCentered: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 6,
    textAlign: "center",
  },
  approvalRequiredTextCentered: {
    fontSize: 15,
    color: "#6B7280",
    marginBottom: 16,
    textAlign: "center",
  },
  approvalButtonCentered: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  approvalButtonTextCentered: {
    fontSize: 15,
    color: "#ffffff",
    fontWeight: "600",
  },
});
