import React, { useCallback, useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import {
  ActivityIndicator,
  Divider,
  Icon,
  Surface,
  Text,
  useTheme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";

import { AppButton } from "../components";
import {
  getEvent,
  getStoredUserId,
  registerForEvent,
} from "../services/api";
import { RootStackParamList } from "../navigation/AppNavigator";
import type { EventListItem } from "./EventList";

type Props = NativeStackScreenProps<RootStackParamList, "EventDetail">;

function formatEventDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function EventDetailScreen({ route, navigation }: Props) {
  const theme = useTheme();
  const { eventId } = route.params;

  const [event, setEvent] = useState<EventListItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getEvent(eventId);
      setEvent(data as EventListItem);
    } catch {
      setError("Could not load this event.");
      setEvent(null);
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    getStoredUserId().then(setUserId);
  }, []);

  const isParticipating =
    !!userId && !!event?.users?.some((u) => u.id === userId);

  const onParticipate = async () => {
    const uid = await getStoredUserId();
    if (!uid) {
      Alert.alert(
        "Sign in required",
        "Sign in to join an event."
      );
      return;
    }
    setSubmitting(true);
    try {
      await registerForEvent(eventId, uid);
      await load();
    } catch {
      Alert.alert(
        "Could not register",
        "You may already be registered, or an error occurred."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !event) {
    return (
      <SafeAreaView
        style={[styles.centered, { backgroundColor: theme.colors.background }]}
        edges={["bottom", "left", "right"]}
      >
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={{ marginTop: 16 }} variant="bodyMedium">
          Loading…
        </Text>
      </SafeAreaView>
    );
  }

  if (error || !event) {
    return (
      <SafeAreaView
        style={[styles.centered, { backgroundColor: theme.colors.background }]}
        edges={["bottom", "left", "right"]}
      >
        <StatusBar style="dark" />
        <Icon source="alert-circle-outline" size={48} color={theme.colors.error} />
        <Text style={{ marginTop: 16, textAlign: "center", paddingHorizontal: 24 }}>
          {error ?? "Event not found."}
        </Text>
        <AppButton
          variant="tonal"
          onPress={() => navigation.goBack()}
          style={{ marginTop: 24 }}
        >
          Back
        </AppButton>
      </SafeAreaView>
    );
  }

  const count = event.users?.length ?? 0;

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
      edges={["bottom", "left", "right"]}
    >
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.hero,
            {
              backgroundColor: theme.colors.primaryContainer,
              borderColor: theme.colors.primary + "33",
            },
          ]}
        >
          <View style={styles.heroIconWrap}>
            <Icon source="calendar-heart" size={36} color={theme.colors.primary} />
          </View>
          <Text
            variant="labelLarge"
            style={[styles.kicker, { color: theme.colors.primary }]}
          >
            EVENT
          </Text>
          <Text variant="headlineMedium" style={styles.heroTitle}>
            {event.title}
          </Text>
          <View style={styles.dateRow}>
            <Icon source="calendar-month" size={20} color={theme.colors.primary} />
            <Text
              variant="titleMedium"
              style={[styles.dateText, { color: theme.colors.onSurface }]}
            >
              {formatEventDate(event.date)}
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          <Surface style={[styles.statsCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
            <View style={styles.stat}>
              <Icon source="account-group" size={28} color={theme.colors.primary} />
              <Text variant="headlineSmall" style={styles.statNum}>
                {count}
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                participant{count !== 1 ? "s" : ""}
              </Text>
            </View>
          </Surface>

          {isParticipating ? (
            <Surface
              style={[
                styles.joinedBanner,
                { backgroundColor: theme.colors.primaryContainer },
              ]}
              elevation={0}
            >
              <Icon source="check-circle" size={22} color={theme.colors.primary} />
              <Text variant="bodyLarge" style={{ color: theme.colors.primary, marginLeft: 10, fontWeight: "600" }}>
                {"You're attending this event"}
              </Text>
            </Surface>
          ) : (
            <AppButton
              onPress={onParticipate}
              loading={submitting}
              disabled={submitting}
              style={styles.participateBtn}
              contentStyle={styles.participateBtnContent}
              icon="hand-heart"
            >
              Join
            </AppButton>
          )}

          <Text variant="titleMedium" style={styles.sectionTitle}>
            Participants
          </Text>
          <Surface style={[styles.listSurface, { backgroundColor: theme.colors.surface }]} elevation={1}>
            {count === 0 ? (
              <Text
                variant="bodyMedium"
                style={[styles.emptyParticipants, { color: theme.colors.onSurfaceVariant }]}
              >
                No participants yet. Be the first!
              </Text>
            ) : (
              event.users?.map((u, i) => (
                <View key={u.id}>
                  {i > 0 ? <Divider /> : null}
                  <View style={styles.participantRow}>
                    <Icon source="account-circle-outline" size={36} color={theme.colors.outline} />
                    <Text variant="bodyLarge" style={styles.email} numberOfLines={1}>
                      {u.email}
                    </Text>
                    {userId === u.id ? (
                      <Text variant="labelSmall" style={[styles.youBadge, { color: theme.colors.primary }]}>
                        You
                      </Text>
                    ) : null}
                  </View>
                </View>
              ))
            )}
          </Surface>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  scroll: {
    paddingBottom: 32,
  },
  hero: {
    marginHorizontal: 16,
    marginTop: 8,
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
  },
  heroIconWrap: {
    marginBottom: 12,
  },
  kicker: {
    letterSpacing: 1.4,
    fontWeight: "700",
    marginBottom: 8,
  },
  heroTitle: {
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: -0.3,
    lineHeight: 34,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    gap: 8,
  },
  dateText: {
    fontWeight: "600",
    flexShrink: 1,
  },
  body: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  statsCard: {
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
  },
  stat: {
    alignItems: "center",
  },
  statNum: {
    fontWeight: "700",
    marginTop: 4,
  },
  joinedBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
  },
  participateBtn: {
    borderRadius: 14,
    marginBottom: 24,
  },
  participateBtnContent: {
    paddingVertical: 6,
  },
  sectionTitle: {
    fontWeight: "700",
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  listSurface: {
    borderRadius: 16,
    overflow: "hidden",
  },
  emptyParticipants: {
    padding: 20,
    textAlign: "center",
  },
  participantRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 12,
  },
  email: {
    flex: 1,
  },
  youBadge: {
    fontWeight: "700",
  },
});
