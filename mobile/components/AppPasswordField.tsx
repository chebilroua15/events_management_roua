import React, { useState } from "react";
import { TextInput } from "react-native-paper";

import { AppTextField, type AppTextFieldProps } from "./AppTextField";

export type AppPasswordFieldProps = Omit<
  AppTextFieldProps,
  "secureTextEntry" | "right" | "left"
> & {
  leftIcon?: string;
};

export function AppPasswordField({
  leftIcon = "lock-outline",
  ...rest
}: AppPasswordFieldProps) {
  const [secure, setSecure] = useState(true);

  return (
    <AppTextField
      {...rest}
      secureTextEntry={secure}
      left={<TextInput.Icon icon={leftIcon} />}
      right={
        <TextInput.Icon
          icon={secure ? "eye-off-outline" : "eye-outline"}
          onPress={() => setSecure((s) => !s)}
        />
      }
    />
  );
}
