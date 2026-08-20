import { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { useLocalSearchParams, Link } from "expo-router";
import {
  getSessionById,
  getSetsForSession,
  Session,
  SessionSet,
} from "../../db/sessions";

type ExerciseGroup = {
  exerciseId: number;
  exerciseName: string;
  unit: string;
  sets: SessionSet[];
};
export default function SessionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sessionId = Number(id);

  const [session, setSession] = useState<Session | null>(null);
  const [sets, setSets] = useState<SessionSet[]>([]);

  useEffect(() => {
    (async () => {
      setSession(await getSessionById(sessionId));
      setSets(await getSetsForSession(sessionId));
    })();
  }, [sessionId]);

  const groups = Object.values(
    sets.reduce<Record<number, ExerciseGroup>>((acc, s) => {
      if (!acc[s.exercise_id]) {
        acc[s.exercise_id] = {
          exerciseId: s.exercise_id,
          exerciseName: s.exercise_name,
          unit: s.unit,
          sets: [],
        };
      }
      acc[s.exercise_id].sets.push(s);
      return acc;
    }, {}),
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{session?.date ?? "Loading..."}</Text>

      <FlatList
        data={groups}
        keyExtractor={(item) => item.exerciseId.toString()}
        renderItem={({ item }) => (
          <View style={styles.exerciseBlock}>
            <Text style={styles.exerciseName}>{item.exerciseName}</Text>
            {item.sets.map((s) => (
              <Text
                key={s.id}
                style={[styles.setRow, s.is_pr === 1 && styles.prRow]}
              >
                {s.is_pr === 1 ? "🏆 " : ""}Set {s.set_number}: {s.reps} reps @{" "}
                {s.weight} {item.unit}
              </Text>
            ))}
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No sets logged in this session.</Text>
        }
      />

      <Link href="/history" style={styles.backLink}>
        ← Back to History
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  exerciseBlock: { marginBottom: 16 },
  exerciseName: { fontSize: 18, fontWeight: "600", marginBottom: 4 },
  setRow: { paddingVertical: 2 },
  prRow: { fontWeight: "bold", color: "#b8860b" },
  empty: { color: "#888", fontStyle: "italic", marginTop: 20 },
  backLink: { marginTop: 20, color: "blue" },
});
