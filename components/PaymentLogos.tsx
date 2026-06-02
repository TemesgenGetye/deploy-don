import { Image, StyleSheet } from "react-native";

const BASE_URL = "https://ethiopianlogos.com/logos";

const styles = StyleSheet.create({
  logo: {
    resizeMode: "contain",
  },
});

export function ChapaLogo({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={{ uri: `${BASE_URL}/chapa/chapa.png` }}
      style={[styles.logo, { width: size, height: size * 0.37 }]}
    />
  );
}

export function TelebirrLogo({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={{ uri: `${BASE_URL}/tele_birr/tele_birr.png` }}
      style={[styles.logo, { width: size, height: size }]}
    />
  );
}

export function CBELogo({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={{ uri: `${BASE_URL}/commercial_bank_of_ethiopia/commercial_bank_of_ethiopia.png` }}
      style={[styles.logo, { width: size, height: size }]}
    />
  );
}

export function AwashLogo({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={{ uri: `${BASE_URL}/awash_international_bank/awash_international_bank.png` }}
      style={[styles.logo, { width: size, height: size * 0.3 }]}
    />
  );
}

export function DashenLogo({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={{ uri: `${BASE_URL}/dashen_bank/dashen_bank.png` }}
      style={[styles.logo, { width: size, height: size }]}
    />
  );
}

export function BankOfAbyssiniaLogo({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={{ uri: `${BASE_URL}/bank_of_abyssinia/bank_of_abyssinia.png` }}
      style={[styles.logo, { width: size, height: size * 0.35 }]}
    />
  );
}

export function CBEBirrLogo({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={{ uri: `${BASE_URL}/cbe_birr_normal/cbe_birr_normal.png` }}
      style={[styles.logo, { width: size, height: size * 0.7 }]}
    />
  );
}

export function MPesaLogo({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={{ uri: "https://images.seeklogo.com/logo-png/44/1/m-pesa-logo-png_seeklogo-442995.png" }}
      style={[styles.logo, { width: size, height: size * 0.35 }]}
    />
  );
}
