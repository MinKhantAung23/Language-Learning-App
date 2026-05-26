import { supabase } from "@/utils/supabase";
import AntDesign from "@expo/vector-icons/AntDesign";
import { makeRedirectUri } from "expo-auth-session";
import { useState } from "react";
import {
    Keyboard,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Toast from "react-native-toast-message";

interface EmailAuthProps {
  onBack: () => void;
}

const redirectTo = makeRedirectUri();

export default function EmailAuth({ onBack }: EmailAuthProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleBack = () => {
    Keyboard.dismiss();
    onBack();
  };

  const handleSubmit = async () => {
    if (!email) {
      // we need to show toast
      Toast.show({
        type: "success",
        text1: "Please enter your email",
      });
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email,
        options: { emailRedirectTo: redirectTo },
      });

      if (error) {
        // need to show toast
        Toast.show({
          type: "error",
          text1: error.message,
          text2: "Something went wrong!",
        });
        throw error;
      } else {
        // success toast
        Toast.show({
          type: "success",
          text1: "Check your email for the login link",
        });
      }
    } catch (error: any) {
      // error toast

      if (error) {
        // need to show toast
        Toast.show({
          type: "error",
          text1: error.message,
          text2: "Something went wrong!",
        });
      }
    } finally {
      setLoading(false);
    }

    console.log("Submit Email Auth", { email });
    // Add your Firebase/Supabase/API auth logic here
  };

  return (
    <View style={styles.menuContent}>
      <View style={styles.menuHeader}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <AntDesign name="arrow-left" size={22} color="#ffffff" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.menuTitle}>Welcome Back</Text>
          <Text style={styles.menuDescription}>
            We will sent you a link to sign in
          </Text>
        </View>
      </View>

      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="Email Address"
          placeholderTextColor="#64748b"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={email}
          onChangeText={setEmail}
        />

        {/* <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#64748b"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          value={password}
          onChangeText={setPassword}
        /> */}

        <TouchableOpacity
          style={[
            styles.authButton,
            styles.primaryButton,
            loading && styles.buttonDisabled,
            { marginTop: 8 },
          ]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>
            {loading ? "Sending ..." : "Send Link"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  menuContent: {
    width: "100%",
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  menuHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    marginBottom: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#1e293b",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    borderWidth: 1,
    borderColor: "#334155",
  },
  headerTextContainer: {
    flex: 1,
  },
  menuTitle: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  menuDescription: {
    color: "#94a3b8",
    fontSize: 14,
    lineHeight: 20,
  },
  formContainer: {
    width: "100%",
    flexDirection: "column",
    gap: 14,
  },
  input: {
    width: "100%",
    backgroundColor: "#1e293b",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    color: "#f8fafc",
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#334155",
  },
  buttonDisabled: {
    opacity: 0.5,
    backgroundColor: "#1e293b",
    borderColor: "#334155",
    borderWidth: 1,
    cursor: "not-allowed",
    pointerEvents: "none",
  },
  authButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1e293b",
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#334155",
  },
  primaryButton: {
    backgroundColor: "#ecc94b",
    borderColor: "#ecc94b",
  },
  primaryButtonText: {
    color: "#0b1015",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 12,
  },
});
