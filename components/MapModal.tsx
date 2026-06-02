import { X } from "lucide-react-native";
import {
  Dimensions,
  Image,
  Linking,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface MapModalProps {
  visible: boolean;
  onClose: () => void;
  latitude: number;
  longitude: number;
  address: string;
  title: string;
}

const { width } = Dimensions.get("window");

export default function MapModal({
  visible,
  onClose,
  latitude,
  longitude,
  address,
  title,
}: MapModalProps) {
  const staticMapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${latitude},${longitude}&zoom=15&size=${Math.round(width)}x400&maptype=roadmap&markers=color:red%7C${latitude},${longitude}&key=${process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY}`;

  const openInMaps = () => {
    const label = encodeURIComponent(address);
    const url = Platform.select({
      ios: `maps://app?ll=${latitude},${longitude}&q=${label}`,
      android: `geo:${latitude},${longitude}?q=${latitude},${longitude}(${label})`,
    });
    if (url) Linking.openURL(url);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {title}
          </Text>
          <View style={styles.placeholder} />
        </View>

        <Image
          source={{ uri: staticMapUrl }}
          style={styles.map}
          resizeMode="cover"
        />

        <TouchableOpacity style={styles.addressBar} onPress={openInMaps}>
          <Text style={styles.addressLabel}>Location</Text>
          <Text style={styles.addressText}>{address}</Text>
          <Text style={styles.directionsText}>Open in Maps →</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingTop: 50,
  },
  closeButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
    flex: 1,
    marginHorizontal: 16,
  },
  placeholder: {
    width: 40,
  },
  map: {
    width: "100%",
    height: 400,
  },
  addressBar: {
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  addressLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  addressText: {
    fontSize: 16,
    color: "#1E293B",
    fontWeight: "600",
    marginBottom: 8,
  },
  directionsText: {
    fontSize: 14,
    color: "#2563EB",
    fontWeight: "600",
  },
});
