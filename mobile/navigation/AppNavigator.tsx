import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, useTheme } from 'react-native-paper';

import SignIn from '../screens/SignIn';
import SignUp from '../screens/SignUp';
import EventList from '../screens/EventList';
import EventDetail from '../screens/EventDetail';
import { hasStoredAuthSession } from '../services/api';

export type RootStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
  EventList: undefined;
  EventDetail: { eventId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const theme = useTheme();
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const loggedIn = await hasStoredAuthSession();
        if (!cancelled) {
          setInitialRoute(loggedIn ? 'EventList' : 'SignIn');
        }
      } catch {
        if (!cancelled) {
          setInitialRoute('SignIn');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (initialRoute === null) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: theme.colors.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRoute}>
        <Stack.Screen name="SignIn" component={SignIn} options={{ headerShown: false }} />
        <Stack.Screen name="SignUp" component={SignUp} options={{ headerShown: false }} />
        <Stack.Screen
          name="EventList"
          component={EventList}
          options={{
            title: 'Events',
            headerBackVisible: false,
            gestureEnabled: false,
          }}
        />
        <Stack.Screen
          name="EventDetail"
          component={EventDetail}
          options={{ title: 'Detail' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}