import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { CommonActions, useFocusEffect } from "@react-navigation/native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Avatar,
  HelperText,
  Snackbar,
  Surface,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";

import { AppButton, AppPasswordField, AppTextField } from "../components";
import { signIn } from "../services/api";
import { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "SignIn">;

export default function SignInScreen({ navigation }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [keyboardBottom, setKeyboardBottom] = useState(0);
  const isCompact = width < 360;
  const horizontalPad = Math.max(16, Math.min(24, width * 0.06));
  const maxFormWidth = Math.min(width - horizontalPad * 2, 440);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useFocusEffect(
    useCallback(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, [])
  );

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const onShow = (e: { endCoordinates: { height: number } }) => {
      setKeyboardBottom(e.endCoordinates.height);
    };
    const onHide = () => setKeyboardBottom(0);
    const subShow = Keyboard.addListener(showEvent, onShow);
    const subHide = Keyboard.addListener(hideEvent, onHide);
    return () => {
      subShow.remove();
      subHide.remove();
    };
  }, []);

  const validateFields = (): boolean => {
    setEmailError("");
    setPasswordError("");
    setError("");
    let valid = true;
    const trimmed = email.trim();
    if (!trimmed) {
      setEmailError("Please enter your email.");
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError("Invalid email format.");
      valid = false;
    }
    if (!password) {
      setPasswordError("Please enter your password.");
      valid = false;
    }
    return valid;
  };

  const handleSignIn = async () => {
    if (!validateFields()) return;
    const trimmedEmail = email.trim();
    setLoading(true);
    setError("");
    try {
      await signIn(trimmedEmail, password);
      Keyboard.dismiss();
      setSuccessToast(true);
    } catch {
      setError("Sign-in failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const onSuccessToastDismiss = () => {
    setSuccessToast(false);
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "EventList" }],
      })
    );
  };

  const onChangeEmail = (t: string) => {
    setEmail(t);
    setEmailError("");
    if (error) setError("");
  };

  const onChangePassword = (t: string) => {
    setPassword(t);
    setPasswordError("");
    if (error) setError("");
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
      edges={["top", "left", "right"]}
    >
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
        keyboardVerticalOffset={Platform.OS === "ios" ? insets.top : 0}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: horizontalPad,
              paddingTop: height < 640 ? 16 : 32,
              paddingBottom:
                keyboardBottom + (height < 640 ? 24 : 40),
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={true}
          bounces={false}
          alwaysBounceVertical={false}
          overScrollMode="never"
        >
          <View
            style={[styles.formWrap, { maxWidth: maxFormWidth, width: "100%" }]}
          >
            <View style={styles.header}>
              <Avatar.Icon
                size={isCompact ? 56 : 64}
                icon="calendar-heart"
                style={[
                  styles.badge,
                  { backgroundColor: theme.colors.primaryContainer },
                ]}
                color={theme.colors.primary}
              />
              <Text
                variant="headlineMedium"
                style={[styles.title, isCompact && styles.titleCompact]}
              >
                Sign in
              </Text>
              <Text
                variant="bodyMedium"
                style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}
              >
                Access your events
              </Text>
            </View>

            <Surface
              style={[
                styles.card,
                {
                  backgroundColor: theme.colors.surface,
                },
              ]}
              elevation={1}
            >
              <AppTextField
                label="Email"
                value={email}
                onChangeText={onChangeEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                left={<TextInput.Icon icon="email-outline" />}
                errorMessage={emailError}
                disabled={loading || successToast}
              />

              <AppPasswordField
                label="Password"
                value={password}
                onChangeText={onChangePassword}
                autoComplete="password"
                textContentType="password"
                errorMessage={passwordError}
                disabled={loading || successToast}
              />

              {error && (
                <HelperText type="error" visible={!!error}>
                  {error}
                </HelperText>
              )}

              <AppButton
                onPress={handleSignIn}
                loading={loading}
                disabled={loading || successToast}
              >
                Sign in
              </AppButton>

              <AppButton
                variant="secondary"
                onPress={() => navigation.navigate("SignUp")}
                disabled={loading || successToast}
              >
                Create account
              </AppButton>
            </Surface>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Snackbar
        visible={successToast}
        onDismiss={onSuccessToastDismiss}
        duration={2200}
        action={{
          label: "OK",
          onPress: onSuccessToastDismiss,
        }}
        style={[styles.snackbar, { marginBottom: insets.bottom + 8 }]}
      >
        Signed in successfully!
      </Snackbar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  formWrap: {
    alignSelf: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  badge: {
    borderRadius: 20,
    marginBottom: 16,
  },
  title: {
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  titleCompact: {
    fontSize: 24,
  },
  subtitle: {
    marginTop: 8,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    paddingBottom: 8,
  },
  snackbar: {
    marginHorizontal: 16,
  },
});
