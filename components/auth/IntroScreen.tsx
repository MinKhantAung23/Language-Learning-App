import AntDesign from "@expo/vector-icons/AntDesign";
import { VideoView, useVideoPlayer } from "expo-video";
import { useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  clamp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Import your newly created component
import EmailAuth from "./EmailAuth";

const { width, height } = Dimensions.get("window");

const MENU_HEIGHT = 450;
const PEEK_MENU_HEIGHT = 80;
const CLOSED_POSITION = MENU_HEIGHT - PEEK_MENU_HEIGHT;
const OPEN_POSITION = 0;

const tightSpringConfig = {
  damping: 22,
  stiffness: 95,
  mass: 0.8,
};

const localVideoAsset = require("../../assets/videos/learning.mp4");
const logoAsset = require("../../assets/images/android-minimal.png");

export default function IntroScreen() {
  const insets = useSafeAreaInsets();
  const player = useVideoPlayer(localVideoAsset, (playerInstance) => {
    playerInstance.loop = true;
    playerInstance.play();
    playerInstance.muted = true;
  });

  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [currentView, setCurrentView] = useState<"login" | "email">("login");

  const translateY = useSharedValue(CLOSED_POSITION);
  const context = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      context.value = translateY.value;
    })
    .onUpdate((event) => {
      translateY.value = clamp(
        context.value + event.translationY,
        OPEN_POSITION,
        CLOSED_POSITION,
      );
    })
    .onEnd((event) => {
      if (event.velocityY < -400 || translateY.value < CLOSED_POSITION / 1.8) {
        translateY.value = withSpring(OPEN_POSITION, tightSpringConfig);
      } else {
        translateY.value = withSpring(CLOSED_POSITION, tightSpringConfig);
      }
    });

  const animatedMenuStyles = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  // Listen for keyboard to adjust bottom sheet height
  useEffect(() => {
    const keyboardWillShowListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      },
    );

    const keyboardWillHideListener = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKeyboardHeight(0);
      },
    );

    return () => {
      keyboardWillShowListener.remove();
      keyboardWillHideListener.remove();
    };
  }, []);

  const dynamicMenuHeight =
    keyboardHeight > 0 ? MENU_HEIGHT + keyboardHeight + 20 : MENU_HEIGHT + 20;

  const renderLoginView = () => (
    <View style={styles.menuContent}>
      <View style={styles.menuHeader}>
        <Image source={logoAsset} style={styles.logo} />
        <View style={styles.headerTextContainer}>
          <Text style={styles.menuTitle}>Get Started</Text>
          <Text style={styles.menuDescription}>
            Join us and start learning today
          </Text>
        </View>
      </View>

      <View style={styles.buttonColumn}>
        <TouchableOpacity
          style={[styles.authButton, styles.primaryButton]}
          onPress={() => setCurrentView("email")}
          activeOpacity={0.8}
        >
          <AntDesign name="mail" size={20} color="#0b1015" />
          <Text style={styles.primaryButtonText}>Continue with Email</Text>
        </TouchableOpacity>

        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity
          style={styles.authButton}
          onPress={() => console.log("Google")}
          activeOpacity={0.8}
        >
          <AntDesign name="google" size={20} color="#EA4335" />
          <Text style={styles.authButtonText}>Continue with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.authButton}
          onPress={() => console.log("Apple")}
          activeOpacity={0.8}
        >
          <AntDesign name="apple" size={20} color="#ffffff" />
          <Text style={styles.authButtonText}>Continue with Apple</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.authButton}
          onPress={() => console.log("Facebook")}
          activeOpacity={0.8}
        >
          <AntDesign name="facebook" size={20} color="#1877F2" />
          <Text style={styles.authButtonText}>Continue with Facebook</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        <View style={styles.videoContainer}>
          <VideoView
            style={styles.video}
            player={player}
            nativeControls={false}
            contentFit="cover"
          />
        </View>

        <View style={styles.overlay}>
          <Text style={styles.heroChinese}>မင်္ဂလာပါ • 你好</Text>
          <Text style={styles.heroText}>Learn Chinese The Right Way</Text>
          <Text style={styles.subHeroText}>
            တရုတ်စကားပြောကို အခြေခံမှစ၍ ကျွမ်းကျင်စွာ လေ့လာပါ။
          </Text>
        </View>

        <GestureDetector gesture={panGesture}>
          <Animated.View
            style={[
              styles.menu,
              animatedMenuStyles,
              { height: dynamicMenuHeight, paddingBottom: insets.bottom },
            ]}
          >
            <View style={styles.dragHandle} />
            {/* <View style={styles.peekHeaderContainer}>
              <Text style={styles.peekActionText}>
                Swipe up to Login / Get Started
              </Text>
              <Text style={styles.peekSubText}>စတင်ရန် အပေါ်သို့ ဆွဲတင်ပါ</Text>
            </View> */}

            {/* Conditionally render the correct component */}
            {currentView === "login" ? (
              renderLoginView()
            ) : (
              <EmailAuth onBack={() => setCurrentView("login")} />
            )}
          </Animated.View>
        </GestureDetector>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0b1015",
  },
  videoContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  video: {
    width: width,
    height: height,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    paddingHorizontal: 28,
    paddingTop: height * 0.2,
    backgroundColor: "rgba(11, 16, 21, 0.45)",
  },
  heroChinese: {
    color: "#ecc94b",
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 6,
  },
  heroText: {
    color: "#ffffff",
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 42,
  },
  subHeroText: {
    color: "#cbd5e1",
    fontSize: 15,
    fontWeight: "400",
    marginTop: 10,
    lineHeight: 24,
  },
  menu: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: MENU_HEIGHT,
    backgroundColor: "#16222f",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    alignItems: "center",
    paddingBottom: 100,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  dragHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#4a5568",
    marginTop: 10,
  },
  peekHeaderContainer: {
    height: PEEK_MENU_HEIGHT - 24,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    marginTop: 6,
  },
  peekActionText: {
    color: "#ecc94b",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  peekSubText: {
    color: "#a0aec0",
    fontSize: 12,
    marginTop: 2,
  },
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
  logo: {
    width: 44,
    height: 44,
    resizeMode: "contain",
    marginRight: 16,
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
  buttonColumn: {
    flexDirection: "column",
    width: "100%",
    gap: 12,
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
  authButtonText: {
    color: "#f8fafc",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 12,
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
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#334155",
  },
  dividerText: {
    color: "#64748b",
    paddingHorizontal: 14,
    fontSize: 14,
    fontWeight: "500",
  },
});
