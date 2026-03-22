import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, View } from "react-native";
import {
  ActivityIndicator,
  Chip,
  Icon,
  IconButton,
  Surface,
  Text,
  useTheme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { CommonActions, useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";

import { AppButton } from "../components";
import { getEvents, getStoredUserId, registerForEvent, signOut } from "../services/api";
import { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "EventList">;

export type EventListItem = {
  id: string;
  title: string;
  date: string;
  users?: { id: string; email: string }[];
};

function formatEventDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function formatShortDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
    });
  } catch {
    return "";
  }
}

export default function EventListScreen({ navigation }: Props) {
  const theme = useTheme();

  const [events, setEvents] = useState<EventListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [participatingId, setParticipatingId] = useState<string | null>(null);
  const hasFocusedOnce = useRef(false);

  const loadEvents = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await getEvents();
      setEvents(Array.isArray(data) ? data : []);
    } catch {
      setError("Could not load events. Check your connection.");
      if (!isRefresh) setEvents([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadEvents(false);
  }, [loadEvents]);

  useFocusEffect(
    useCallback(() => {
      getStoredUserId().then(setUserId);
      if (!hasFocusedOnce.current) {
        hasFocusedOnce.current = true;
        return;
      }
      loadEvents(true);
    }, [loadEvents])
  );

  const handleLogout = useCallback(async () => {
    try {
      await signOut();
    } catch {
      // Still leave the signed-in stack so the user is not stuck
    }
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "SignIn" }],
      })
    );
  }, [navigation]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <IconButton
          icon="logout"
          iconColor={theme.colors.error}
          accessibilityLabel="Log out"
          onPress={handleLogout}
        />
      ),
    });
  }, [navigation, handleLogout, theme.colors.error]);

  const onRefresh = useCallback(() => {
    loadEvents(true);
  }, [loadEvents]);

  const handleParticipate = useCallback(
    async (eventId: string) => {
      const uid = await getStoredUserId();
      if (!uid) {
        Alert.alert(
          "Sign in required",
          "Sign in to join an event."
        );
        return;
      }
      setParticipatingId(eventId);
      try {
        await registerForEvent(eventId, uid);
        await loadEvents(true);
      } catch {
        Alert.alert(
          "Could not register",
          "You may already be registered, or an error occurred."
        );
      } finally {
        setParticipatingId(null);
      }
    },
    [loadEvents]
  );

  const headerSubtitle = useMemo(() => {
    const n = events.length;
    if (n === 0) return "Add events from the web";
    return `${n} upcoming event${n !== 1 ? "s" : ""}`;
  }, [events.length]);

  const renderItem = useCallback(
    ({ item }: { item: EventListItem }) => {
      const count = item.users?.length ?? 0;
      const isParticipating =
        !!userId && !!item.users?.some((u) => u.id === userId);
      return (
        <View style={styles.cardPress}>
          <Surface
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.surface,
                shadowColor: "#1e1b4b",
              },
            ]}
            elevation={2}
          >
            <View
              style={[
                styles.cardAccent,
                { backgroundColor: theme.colors.primary },
              ]}
            />
            <View style={styles.cardBody}>
              <Pressable
                onPress={() =>
                  navigation.navigate("EventDetail", { eventId: item.id })
                }
                style={({ pressed }) => [
                  styles.cardPressable,
                  pressed && styles.cardPressablePressed,
                ]}
              >
                <View style={styles.datePill}>
                  <Icon
                    source="calendar-month"
                    size={16}
                    color={theme.colors.primary}
                  />
                  <Text
                    variant="labelMedium"
                    style={[styles.datePillText, { color: theme.colors.primary }]}
                  >
                    {formatShortDate(item.date)}
                  </Text>
                </View>
                <Text variant="titleMedium" style={styles.cardTitle}>
                  {item.title}
                </Text>
                <Text
                  variant="bodySmall"
                  style={[
                    styles.cardDateFull,
                    { color: theme.colors.onSurfaceVariant },
                  ]}
                >
                  {formatEventDate(item.date)}
                </Text>
                <View style={styles.cardFooter}>
                  <View
                    style={[
                      styles.participantBadge,
                      {
                        backgroundColor: theme.colors.primaryContainer,
                      },
                    ]}
                  >
                    <Icon
                      source="account-group-outline"
                      size={16}
                      color={theme.colors.primary}
                    />
                    <Text
                      variant="labelMedium"
                      style={{ color: theme.colors.primary, marginLeft: 6 }}
                    >
                      {count === 0
                        ? "Be the first"
                        : `${count} participant${count !== 1 ? "s" : ""}`}
                    </Text>
                  </View>
                  <View style={styles.chevronWrap}>
                  {isParticipating ? (
                  <Chip
                    icon="check"
                    mode="flat"
                    style={[
                      styles.participateChip,
                      { backgroundColor: theme.colors.primaryContainer },
                    ]}
                    textStyle={{ color: theme.colors.primary, fontWeight: "600" }}
                  >
                    Registered
                  </Chip>
                ) : (
                  <AppButton
                    variant="tonal"
                    icon="hand-heart"
                    compact
                    loading={participatingId === item.id}
                    disabled={participatingId !== null}
                    onPress={() => handleParticipate(item.id)}
                    style={styles.participateBtn}
                  >
                    Join
                  </AppButton>
                )}
                  </View>
                </View>
              </Pressable>

             
            </View>
          </Surface>
        </View>
      );
    },
    [
      handleParticipate,
      navigation,
      participatingId,
      theme.colors,
      userId,
    ]
  );

  const keyExtractor = useCallback((item: EventListItem) => item.id, []);

  const listHeader = useMemo(
    () => (
      <View style={styles.headerBlock}>
        {error ? (
          <Surface
            style={[
              styles.errorBanner,
              { backgroundColor: theme.colors.errorContainer },
            ]}
            elevation={0}
          >
            <Icon source="alert-circle-outline" size={22} color={theme.colors.error} />
            <Text
              variant="bodyMedium"
              style={[styles.errorText, { color: theme.colors.onErrorContainer }]}
            >
              {error}
            </Text>
          </Surface>
        ) : null}

        <View
          style={[
            styles.hero,
            {
              backgroundColor: theme.colors.primaryContainer,
              borderColor: theme.colors.primary + "33",
            },
          ]}
        >
          <View style={styles.heroTop}>
            <View
              style={[
                styles.heroIconBg,
                { backgroundColor: theme.colors.primary + "22" },
              ]}
            >
              <Icon source="calendar-heart" size={28} color={theme.colors.primary} />
            </View>
            <View style={styles.heroTextCol}>
              <Text
                variant="labelLarge"
                style={[styles.heroKicker, { color: theme.colors.primary }]}
              >
                YOUR CALENDAR
              </Text>
              <Text
                variant="headlineSmall"
                style={[styles.heroTitle, { color: theme.colors.onSurface }]}
              >
                Events
              </Text>
              <Text
                variant="bodyMedium"
                style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}
              >
                {headerSubtitle}
              </Text>
            </View>
          </View>
        </View>
      </View>
    ),
    [error, headerSubtitle, theme.colors]
  );

  if (loading && events.length === 0) {
    return (
      <SafeAreaView
        style={[styles.centered, { backgroundColor: theme.colors.surface }]}
        edges={["top", "bottom", "left", "right"]}
      >
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingTitle} variant="titleMedium">
          Loading your events
        </Text>
        <Text
          variant="bodySmall"
          style={{ color: theme.colors.onSurfaceVariant, marginTop: 8 }}
        >
          One moment…
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.colors.surface }]}
      edges={["bottom", "left", "right"]}
    >
      <StatusBar style="dark" />
      <FlatList
        style={{ flex: 1, backgroundColor: theme.colors.surface }}
        data={events}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        contentContainerStyle={[
          styles.listContent,
          events.length === 0 && styles.listEmpty,
        ]}
        ListEmptyComponent={
          !error ? (
            <View style={styles.emptyWrap}>
              <View
                style={[
                  styles.emptyCircle,
                  { backgroundColor: theme.colors.primaryContainer },
                ]}
              >
                <Icon
                  source="calendar-blank-outline"
                  size={48}
                  color={theme.colors.primary}
                />
              </View>
              <Text variant="titleLarge" style={styles.emptyTitle}>
                No events yet
              </Text>
              <Text
                variant="bodyMedium"
                style={[
                  styles.emptyHint,
                  { color: theme.colors.onSurfaceVariant },
                ]}
              >
                Create an event from the web app—it will show up here
                automatically.
              </Text>
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  loadingTitle: {
    marginTop: 24,
    fontWeight: "600",
    textAlign: "center",
  },
  headerBlock: {
    marginBottom: 8,
  },
  hero: {
    marginHorizontal: 16,
    marginTop: 8,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
  },
  heroIconBg: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTextCol: {
    flex: 1,
    minWidth: 0,
  },
  heroKicker: {
    letterSpacing: 1.2,
    fontWeight: "600",
    opacity: 0.95,
  },
  heroTitle: {
    fontWeight: "700",
    letterSpacing: -0.3,
    marginTop: 2,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
    padding: 14,
    borderRadius: 16,
  },
  errorText: {
    flex: 1,
    fontWeight: "500",
  },
  listContent: {
    paddingBottom: 32,
    flexGrow: 1,
  },
  listEmpty: {
    justifyContent: "center",
  },
  cardPress: {
    marginHorizontal: 16,
    marginBottom: 14,
  },
  card: {
    borderRadius: 20,
    overflow: "hidden",
    flexDirection: "row",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  cardAccent: {
    width: 5,
  },
  cardBody: {
    flex: 1,
    paddingVertical: 16,
    paddingRight: 12,
    paddingLeft: 14,
  },
  cardPressable: {
    borderRadius: 12,
  },
  cardPressablePressed: {
    opacity: 0.92,
  },
  participateRow: {
    marginTop: 12,
    alignItems: "stretch",
  },
  participateBtn: {
    alignSelf: "flex-start",
  },
  participateChip: {
    alignSelf: "flex-start",
  },
  datePill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(79, 70, 229, 0.08)",
    marginBottom: 10,
  },
  datePillText: {
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  cardTitle: {
    fontWeight: "700",
    letterSpacing: -0.2,
    lineHeight: 24,
  },
  cardDateFull: {
    marginTop: 6,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
  },
  participantBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  chevronWrap: {
    opacity: 0.85,
  },
  emptyWrap: {
    paddingHorizontal: 28,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 32,
    paddingBottom: 48,
  },
  emptyCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  emptyTitle: {
    textAlign: "center",
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  emptyHint: {
    marginTop: 12,
    textAlign: "center",
    lineHeight: 22,
  },
});
