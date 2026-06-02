import * as Location from "expo-location";
import { Crosshair, MapPin, Search } from "lucide-react-native";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface Place {
  place_id: string;
  description: string;
}

interface LocationPickerProps {
  value: string;
  onLocationSelect: (address: string, latitude: number, longitude: number) => void;
  placeholder?: string;
}

export default function LocationPicker({
  value,
  onLocationSelect,
  placeholder = "Search for a location...",
}: LocationPickerProps) {
  const [query, setQuery] = useState(value || "");
  const [predictions, setPredictions] = useState<Place[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

  const searchPlaces = async (text: string) => {
    if (!text.trim() || !apiKey) {
      setPredictions([]);
      setShowDropdown(false);
      return;
    }
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(text)}&key=${apiKey}`
      );
      const data = await res.json();
      if (data.predictions) {
        setPredictions(data.predictions);
        setShowDropdown(true);
      }
    } catch (err) {
      console.error("Places autocomplete error:", err);
    }
  };

  const handleTextChange = (text: string) => {
    setQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => searchPlaces(text), 400);
  };

  const selectPlace = async (place: Place) => {
    setLoading(true);
    setShowDropdown(false);
    setQuery(place.description);
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&key=${apiKey}`
      );
      const data = await res.json();
      if (data.result?.geometry?.location) {
        const { lat, lng } = data.result.geometry.location;
        onLocationSelect(place.description, lat, lng);
      }
    } catch (err) {
      console.error("Place details error:", err);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    setGettingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        alert("Location permission is required to use current location.");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = loc.coords;

      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`
      );
      const data = await res.json();
      const address = data.results?.[0]?.formatted_address || `${latitude}, ${longitude}`;

      setQuery(address);
      onLocationSelect(address, latitude, longitude);
    } catch (err) {
      console.error("Error getting current location:", err);
      alert("Failed to get current location. Please try again.");
    } finally {
      setGettingLocation(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputWrapper}>
        <MapPin size={20} color="#6B7280" />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={handleTextChange}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
        />
        {loading ? (
          <ActivityIndicator size="small" color="#2563EB" />
        ) : (
          <TouchableOpacity onPress={getCurrentLocation} disabled={gettingLocation}>
            {gettingLocation ? (
              <ActivityIndicator size="small" color="#2563EB" />
            ) : (
              <Crosshair size={20} color="#2563EB" />
            )}
          </TouchableOpacity>
        )}
      </View>

      {showDropdown && predictions.length > 0 && (
        <View style={styles.dropdown}>
          <FlatList
            data={predictions}
            keyExtractor={(item) => item.place_id}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => selectPlace(item)}
              >
                <MapPin size={16} color="#6B7280" />
                <Text style={styles.dropdownText} numberOfLines={2}>
                  {item.description}
                </Text>
              </TouchableOpacity>
            )}
            style={styles.dropdownList}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    zIndex: 1000,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: "#ffffff",
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#1F2937",
  },
  dropdown: {
    position: "absolute",
    top: 56,
    left: 0,
    right: 0,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 2000,
  },
  dropdownList: {
    maxHeight: 200,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  dropdownText: {
    fontSize: 14,
    color: "#374151",
    marginLeft: 10,
    flex: 1,
  },
});
