import { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { Link } from "expo-router";
import { getAllSessions, SessionSummary } from "../db/sessions";

export default function History() {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);

  useEffect(() => {
    (async () => {
      setSessions(await getAllSessions());
    })();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>History</Text>
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Link
            href={{ pathname: "/history/[id]", params: { id: item.id } }}
            style={styles.row}
          >
            {item.date} — {item.plan_name ?? "Freestyle"} — {item.total_sets}{" "}
            sets
            {item.pr_count ? ` — ${item.pr_count} 🏆` : ""}
          </Link>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No workouts logged yet.</Text>
        }
      />
      <Link href="/" style={styles.backLink}>
        ← Back to Exercise Library
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  row: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    fontSize: 16,
  },
  empty: { color: "#888", fontStyle: "italic", marginTop: 20 },
  backLink: { marginTop: 20, color: "blue" },
});
