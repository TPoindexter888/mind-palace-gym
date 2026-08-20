import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Pressable,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  getSessionById,
  getSetsForSession,
  logSet,
  markSessionExerciseAsPr,
  SessionSet,
} from "../../db/sessions";
import { getPlanExercises, PlanExercise } from "../../db/plans";
import {
  getExercises,
  getBestAvgRepsAtWeight,
  Exercise,
} from "../../db/exercises";

export default function ActiveSession() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sessionId = Number(id);
  const router = useRouter();

  const [planExercises, setPlanExercises] = useState<PlanExercise[]>([]);
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [isFreestyle, setIsFreestyle] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(
    null,
  );
  const [loggedSets, setLoggedSets] = useState<SessionSet[]>([]);
  const [reps, setReps] = useState("");
  const [weight, setWeight] = useState("");

  async function loadSets() {
    setLoggedSets(await getSetsForSession(sessionId));
  }

  useEffect(() => {
    (async () => {
      const session = await getSessionById(sessionId);
      if (!session) return;
      if (session.plan_id) {
        setPlanExercises(await getPlanExercises(session.plan_id));
        setIsFreestyle(false);
      } else {
        setAllExercises(await getExercises());
        setIsFreestyle(true);
      }
      await loadSets();
    })();
  }, [sessionId]);

  const currentPlanExercise = !isFreestyle ? planExercises[currentIndex] : null;
  const activeExerciseId = isFreestyle
    ? selectedExerciseId
    : (currentPlanExercise?.exercise_id ?? null);
  const activeExerciseName = isFreestyle
    ? allExercises.find((e) => e.id === selectedExerciseId)?.name
    : currentPlanExercise?.exercise_name;

  const setsForActiveExercise = loggedSets.filter(
    (s) => s.exercise_id === activeExerciseId,
  );
  const nextSetNumber = setsForActiveExercise.length + 1;

  async function handleLogSet() {
    if (!activeExerciseId || !reps || !weight) return;
    await logSet(
      sessionId,
      activeExerciseId,
      nextSetNumber,
      Number(reps),
      Number(weight),
    );
    setReps("");
    setWeight("");
    await loadSets();
  }

  async function evaluateAndCelebrate(
    exerciseId: number,
    exerciseName: string,
    targetReps: number | null,
  ) {
    const setsThisSession = loggedSets.filter(
      (s) => s.exercise_id === exerciseId,
    );
    if (setsThisSession.length === 0) return;

    const weight = setsThisSession[setsThisSession.length - 1].weight;
    const avgReps =
      setsThisSession.reduce((sum, s) => sum + s.reps, 0) /
      setsThisSession.length;

    const previousBest = await getBestAvgRepsAtWeight(
      exerciseId,
      weight,
      sessionId,
    );
    const isNewBest = previousBest === null || avgReps > previousBest;
    if (isNewBest) {
      await markSessionExerciseAsPr(sessionId, exerciseId);
    }

    const shouldIncreaseWeight = targetReps !== null && avgReps > targetReps;

    if (isNewBest || shouldIncreaseWeight) {
      const lines = [
        `${exerciseName}: ${weight} lbs, avg ${avgReps.toFixed(1)} reps`,
      ];
      if (isNewBest) lines.push("New personal best at this weight!");
      if (shouldIncreaseWeight)
        lines.push(
          "You beat your target rep range — go up in weight next time.",
        );
      Alert.alert("🏆 Progress", lines.join("\n"));
      await loadSets();
    }
  }

  function goPrev() {
    if (currentPlanExercise) {
      evaluateAndCelebrate(
        currentPlanExercise.exercise_id,
        currentPlanExercise.exercise_name,
        currentPlanExercise.target_reps,
      );
    }
    setCurrentIndex(Math.max(0, currentIndex - 1));
  }

  function goNext() {
    if (currentPlanExercise) {
      evaluateAndCelebrate(
        currentPlanExercise.exercise_id,
        currentPlanExercise.exercise_name,
        currentPlanExercise.target_reps,
      );
    }
    setCurrentIndex(Math.min(planExercises.length - 1, currentIndex + 1));
  }

  function selectExercise(newId: number) {
    if (selectedExerciseId && selectedExerciseId !== newId) {
      const name =
        allExercises.find((e) => e.id === selectedExerciseId)?.name ?? "";
      evaluateAndCelebrate(selectedExerciseId, name, null);
    }
    setSelectedExerciseId(newId);
  }

  async function handleFinish() {
    if (activeExerciseId && activeExerciseName) {
      await evaluateAndCelebrate(
        activeExerciseId,
        activeExerciseName,
        currentPlanExercise?.target_reps ?? null,
      );
    }
    router.push("/");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Logging Workout</Text>

      {isFreestyle ? (
        <>
          <Text style={styles.subheader}>Pick an exercise</Text>
          <FlatList
            horizontal
            data={allExercises}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => selectExercise(item.id)}
                style={[
                  styles.chip,
                  selectedExerciseId === item.id && styles.chipActive,
                ]}
              >
                <Text>{item.name}</Text>
              </Pressable>
            )}
          />
        </>
      ) : (
        <View style={styles.navRow}>
          <Pressable onPress={goPrev}>
            <Text style={styles.link}>← Prev</Text>
          </Pressable>
          <Text style={styles.subheader}>
            {currentIndex + 1} of {planExercises.length}
          </Text>
          <Pressable onPress={goNext}>
            <Text style={styles.link}>Next →</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.exerciseName}>
        {activeExerciseName ?? "No exercise selected"}
      </Text>
      {currentPlanExercise && (
        <Text style={styles.target}>
          Target: {currentPlanExercise.target_sets}x
          {currentPlanExercise.target_reps}
        </Text>
      )}

      <View style={styles.setForm}>
        <TextInput
          style={styles.numInput}
          placeholder="Reps"
          keyboardType="numeric"
          value={reps}
          onChangeText={setReps}
        />
        <TextInput
          style={styles.numInput}
          placeholder="Weight"
          keyboardType="numeric"
          value={weight}
          onChangeText={setWeight}
        />
        <Button title={`Log Set ${nextSetNumber}`} onPress={handleLogSet} />
      </View>

      <FlatList
        data={setsForActiveExercise}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Text style={[styles.setRow, item.is_pr === 1 && styles.prRow]}>
            {item.is_pr === 1 ? "🏆 " : ""}Set {item.set_number}: {item.reps}{" "}
            reps @ {item.weight} {item.unit}
          </Text>
        )}
      />

      <Button title="Finish Workout" onPress={handleFinish} color="#2e7d32" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  subheader: { fontSize: 16, fontWeight: "600" },
  navRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  link: { color: "blue" },
  exerciseName: { fontSize: 20, fontWeight: "bold", marginTop: 8 },
  target: { color: "#666", marginBottom: 12 },
  setForm: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginVertical: 12,
  },
  numInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    width: 80,
  },
  setRow: { paddingVertical: 6 },
  chip: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
  },
  prRow: { fontWeight: "bold", color: "#b8860b" },
  chipActive: { backgroundColor: "#cce5ff", borderColor: "#3399ff" },
});
