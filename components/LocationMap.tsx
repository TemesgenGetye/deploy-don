import { MapPin, Navigation, ExternalLink } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface LocationMapProps {
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  title?: string;
  compact?: boolean;
}

export default function LocationMap({
  address,
  latitude,
  longitude,
  title,
  compact = false,
}: LocationMapProps) {
  const [coords, setCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(
    latitude != null && longitude != null
      ? { lat: latitude, lng: longitude }
      : null
  );
  const [geocoding, setGeocoding] = useState(
    latitude == null || longitude == null
  );
  const [geocodeError, setGeocodeError] = useState(false);

  useEffect(() => {
    if (latitude != null && longitude != null) {
      setCoords({ lat: latitude, lng: longitude });
      setGeocoding(false);
      return;
    }

    let cancelled = false;
    setGeocoding(true);
    setGeocodeError(false);

    const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

    const geocode = async () => {
      try {
        const url = apiKey
          ? `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
          : `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1`;

        const headers: Record<string, string> = apiKey
          ? {}
          : { "Accept-Language": "en" };

        const res = await fetch(url, { headers });
        const data = await res.json();

        if (cancelled) return;

        if (apiKey && data.results?.length > 0) {
          const { lat, lng } = data.results[0].geometry.location;
          setCoords({ lat, lng });
        } else if (!apiKey && data?.length > 0) {
          setCoords({
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
          });
        } else {
          setGeocodeError(true);
        }
      } catch {
        if (!cancelled) setGeocodeError(true);
      } finally {
        if (!cancelled) setGeocoding(false);
      }
    };

    geocode();
    return () => {
      cancelled = true;
    };
  }, [address, latitude, longitude]);

  const openGoogleMaps = () => {
    if (!coords) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
    Linking.openURL(url);
  };

  const openDirections = () => {
    if (!coords) return;
    const label = encodeURIComponent(address || title || "Location");
    const url = Platform.select({
      ios: `maps://app?daddr=${coords.lat},${coords.lng}&q=${label}`,
      android: `geo:${coords.lat},${coords.lng}?q=${coords.lat},${coords.lng}(${label})`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`,
    });
    Linking.openURL(url);
  };

  if (geocoding) {
    return (
      <View style={[styles.container, compact && styles.compactContainer]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#2563EB" />
          <Text style={styles.loadingText}>Loading map...</Text>
        </View>
        <View style={styles.addressBar}>
          <MapPin size={14} color="#94A3B8" />
          <Text style={styles.addressText} numberOfLines={1}>
            {address}
          </Text>
        </View>
      </View>
    );
  }

  const staticMapUrl =
    coords && !geocodeError
      ? `https://maps.googleapis.com/maps/api/staticmap?center=${coords.lat},${coords.lng}&zoom=${compact ? 15 : 14}&size=${compact ? "400x120" : "400x200"}&maptype=roadmap&markers=color:red%7C${coords.lat},${coords.lng}&key=${process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY}`
      : null;

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      {staticMapUrl ? (
        <Image
          source={{ uri: staticMapUrl }}
          style={[styles.map, compact && styles.compactMap]}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.mapFallback}>
          <MapPin size={24} color="#94A3B8" />
          <Text style={styles.fallbackText}>{address}</Text>
        </View>
      )}

      <View style={styles.addressBar}>
        <MapPin size={14} color="#94A3B8" />
        <Text style={styles.addressText} numberOfLines={1}>
          {address}
        </Text>
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={openGoogleMaps}
          >
            <ExternalLink size={12} color="#2563EB" />
            <Text style={styles.actionText}>View</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.directionsButton]}
            onPress={openDirections}
          >
            <Navigation size={12} color="#059669" />
            <Text style={[styles.actionText, styles.directionsText]}>
              Directions
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#F8FAFC",
    marginVertical: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  compactContainer: {
    height: 120,
  },
  map: {
    width: "100%",
    height: 200,
  },
  compactMap: {
    height: 120,
  },
  loadingContainer: {
    height: 200,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    gap: 8,
  },
  loadingText: {
    fontSize: 13,
    color: "#94A3B8",
  },
  addressBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    gap: 6,
  },
  addressText: {
    fontSize: 12,
    color: "#64748B",
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    gap: 6,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: "#EFF6FF",
  },
  actionText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#2563EB",
  },
  directionsButton: {
    backgroundColor: "#F0FDF4",
  },
  directionsText: {
    color: "#059669",
  },
  mapFallback: {
    height: 200,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    gap: 8,
  },
  fallbackText: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
    paddingHorizontal: 20,
  },
});
