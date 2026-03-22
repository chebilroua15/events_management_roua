import React from "react";
import { StyleSheet } from "react-native";
import { Button, type ButtonProps } from "react-native-paper";

export type AppButtonVariant = "primary" | "secondary" | "tonal";

export type AppButtonProps = Omit<ButtonProps, "mode"> & {
  variant?: AppButtonVariant;
};

const modeByVariant: Record<AppButtonVariant, ButtonProps["mode"]> = {
  primary: "contained",
  secondary: "text",
  tonal: "contained-tonal",
};

export function AppButton({
  variant = "primary",
  style,
  contentStyle,
  labelStyle,
  ...rest
}: AppButtonProps) {
  return (
    <Button
      mode={modeByVariant[variant]}
      style={[
        variant === "primary" && styles.primaryBtn,
        variant === "secondary" && styles.secondaryBtn,
        variant === "tonal" && styles.tonalBtn,
        style,
      ]}
      contentStyle={[
        variant === "primary" && styles.btnContent,
        contentStyle,
      ]}
      labelStyle={[
        variant === "primary" && styles.btnLabel,
        variant === "secondary" && styles.linkLabel,
        labelStyle,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  primaryBtn: {
    marginTop: 8,
    borderRadius: 12,
  },
  secondaryBtn: {
    marginTop: 4,
    marginBottom: 8,
  },
  tonalBtn: {
    alignSelf: "flex-start",
  },
  btnContent: {
    paddingVertical: 6,
  },
  btnLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
  linkLabel: {
    fontSize: 15,
  },
});
