import { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, Pressable } from "react-native";
import { useLocalSearchParams, Link } from "expo-router";
import {
  getPlanById,
  getPlanExercises,
  addExerciseToPlan,
  removePlanExercise,
  WorkoutPlan,
  PlanExercise,
} from "../../db/plans";
import { getExercises, Exercise } from "../../db/exercises";

export default function PlanDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const planId = Number(id);

  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [planExercises, setPlanExercises] = useState<PlanExercise[]>([]);
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);

  async function loadAll() {
    const [p, pe, all] = await Promise.all([
      getPlanById(planId),
      getPlanExercises(planId),
      getExercises(),
    ]);
    setPlan(p);
    setPlanExercises(pe);
    setAllExercises(all);
  }

  useEffect(() => {
    loadAll();
  }, [planId]);

  const addedIds = new Set(planExercises.map((pe) => pe.exercise_id));
  const availableExercises = allExercises.filter((ex) => !addedIds.has(ex.id));

  async function handleAdd(exerciseId: number) {
    await addExerciseToPlan(planId, exerciseId, 3, 10, planExercises.length);
    await loadAll();
  }

  async function handleRemove(planExerciseId: number) {
    await removePlanExercise(planExerciseId);
    await loadAll();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{plan?.name ?? "Loading..."}</Text>

      <Text style={styles.subheader}>Exercises in this plan</Text>
      <FlatList
        data={planExercises}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowText}>
              {item.exercise_name} — {item.target_sets}x{item.target_reps} (
              {item.unit})
            </Text>
            <Pressable onPress={() => handleRemove(item.id)}>
              <Text style={styles.link}>Remove</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No exercises added yet.</Text>
        }
      />

      <Text style={styles.subheader}>
        Add from library (default 3x10 — edit later)
      </Text>
      <FlatList
        data={availableExercises}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => handleAdd(item.id)}>
            <Text style={styles.rowText}>{item.name}</Text>
            <Text style={styles.link}>+ Add</Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>All exercises already added.</Text>
        }
      />

      <Link href="/plans" style={styles.backLink}>
        ← Back to Plans
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  subheader: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  rowText: { flex: 1, fontSize: 16 },
  link: { color: "blue", marginLeft: 10 },
  empty: { color: "#888", fontStyle: "italic", paddingVertical: 8 },
  backLink: { marginTop: 20, color: "blue" },
});
