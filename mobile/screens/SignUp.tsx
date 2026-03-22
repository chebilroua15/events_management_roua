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
import axios from "axios";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Avatar,
  HelperText,
  IconButton,
  Snackbar,
  Surface,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";

import { AppButton, AppPasswordField, AppTextField } from "../components";
import { signUp } from "../services/api";
import { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "SignUp">;

export default function SignUpScreen({ navigation }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [keyboardBottom, setKeyboardBottom] = useState(0);
  const isCompact = width < 360;
  const horizontalPad = Math.max(16, Math.min(24, width * 0.06));
  const maxFormWidth = Math.min(width - horizontalPad * 2, 440);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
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
    setConfirmPasswordError("");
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
      setPasswordError("Please choose a password.");
      valid = false;
    } else if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      valid = false;
    }
    if (!confirmPassword) {
      setConfirmPasswordError("Please confirm your password.");
      valid = false;
    } else if (password && password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match.");
      valid = false;
    }
    return valid;
  };

  const handleSignUp = async () => {
    if (!validateFields()) return;
    const trimmed = email.trim();
    setLoading(true);
    setError("");
    try {
      await signUp(trimmed, password);
      Keyboard.dismiss();
      setSuccessToast(true);
    } catch (e) {
      if (axios.isAxiosError(e) && e.response?.status === 400) {
        setError("This email is already in use.");
      } else {
        setError("Could not create account. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const onSuccessToastDismiss = () => {
    setSuccessToast(false);
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "SignIn" }],
      })
    );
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
              paddingTop: height < 700 ? 12 : 28,
              paddingBottom:
                keyboardBottom + (height < 700 ? 20 : 36),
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
            <View style={styles.topRow}>
              <IconButton
                icon="arrow-left"
                mode="contained-tonal"
                size={22}
                onPress={() => navigation.goBack()}
                disabled={loading || successToast}
                style={styles.backBtn}
              />
            </View>

            <View style={styles.header}>
              <Avatar.Icon
                size={isCompact ? 56 : 64}
                icon="account-plus-outline"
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
                Create account
              </Text>
              <Text
                variant="bodyMedium"
                style={[
                  styles.subtitle,
                  { color: theme.colors.onSurfaceVariant },
                ]}
              >
                Join us to track your events
              </Text>
            </View>

            <Surface
              style={[
                styles.card,
                { backgroundColor: theme.colors.surface },
              ]}
              elevation={1}
            >
              <AppTextField
                label="Email"
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  setEmailError("");
                  if (error) setError("");
                }}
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
                onChangeText={(t) => {
                  setPassword(t);
                  setPasswordError("");
                  setConfirmPasswordError("");
                  if (error) setError("");
                }}
                autoComplete="password-new"
                textContentType="newPassword"
                errorMessage={passwordError}
                disabled={loading || successToast}
              />

              <AppPasswordField
                label="Confirm password"
                value={confirmPassword}
                onChangeText={(t) => {
                  setConfirmPassword(t);
                  setConfirmPasswordError("");
                  if (error) setError("");
                }}
                autoComplete="password-new"
                textContentType="newPassword"
                leftIcon="lock-check-outline"
                errorMessage={confirmPasswordError}
                disabled={loading || successToast}
              />

              {error && (
                <HelperText type="error" visible={!!error}>
                  {error}
                </HelperText>
              )}

              <AppButton
                onPress={handleSignUp}
                loading={loading}
                disabled={loading || successToast}
              >
                Sign up
              </AppButton>

              <AppButton
                variant="secondary"
                onPress={() => navigation.navigate("SignIn")}
                disabled={loading || successToast}
              >
                Already have an account? Sign in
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
        Account created successfully!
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
  snackbar: {
    marginHorizontal: 16,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  formWrap: {
    alignSelf: "center",
  },
  topRow: {
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  backBtn: {
    margin: 0,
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
});
