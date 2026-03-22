import React from "react";
import { StyleSheet, View } from "react-native";
import { HelperText, TextInput, type TextInputProps, useTheme } from "react-native-paper";

export type AppTextFieldProps = Omit<TextInputProps, "mode"> & {

  errorMessage?: string;
};

export function AppTextField({
  errorMessage,
  style,
  error,
  ...rest
}: AppTextFieldProps) {
  const theme = useTheme();
  const hasError = Boolean(errorMessage) || Boolean(error);

  return (
    <View>
      <TextInput
        mode="outlined"
        error={hasError}
        outlineColor={theme.colors.outline}
        activeOutlineColor={theme.colors.primary}
        style={[styles.input, style]}
        {...rest}
      />
      {errorMessage ? (
        <HelperText type="error" visible={!!errorMessage} padding="none">
          {errorMessage}
        </HelperText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    marginBottom: 8,
    backgroundColor: "transparent",
  },
});
