import { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getSessionById, getSetsForSession, logSet, SessionSet } from '../../db/sessions';
import { getPlanExercises, PlanExercise } from '../../db/plans';
import { getExercises, Exercise } from '../../db/exercises';

export default function ActiveSession() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sessionId = Number(id);
  const router = useRouter();

  const [planExercises, setPlanExercises] = useState<PlanExercise[]>([]);
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [isFreestyle, setIsFreestyle] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null);
  const [loggedSets, setLoggedSets] = useState<SessionSet[]>([]);
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');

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
  const activeExerciseId = isFreestyle ? selectedExerciseId : currentPlanExercise?.exercise_id ?? null;
  const activeExerciseName = isFreestyle
    ? allExercises.find((e) => e.id === selectedExerciseId)?.name
    : currentPlanExercise?.exercise_name;

  const setsForActiveExercise = loggedSets.filter((s) => s.exercise_id === activeExerciseId);
  const nextSetNumber = setsForActiveExercise.length + 1;

  async function handleLogSet() {
    if (!activeExerciseId || !reps || !weight) return;
    await logSet(sessionId, activeExerciseId, nextSetNumber, Number(reps), Number(weight));
    setReps('');
    setWeight('');
    await loadSets();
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
                onPress={() => setSelectedExerciseId(item.id)}
                style={[styles.chip, selectedExerciseId === item.id && styles.chipActive]}
              >
                <Text>{item.name}</Text>
              </Pressable>
            )}
          />
        </>
      ) : (
        <View style={styles.navRow}>
          <Pressable onPress={() => setCurrentIndex(Math.max(0, currentIndex - 1))}>
            <Text style={styles.link}>← Prev</Text>
          </Pressable>
          <Text style={styles.subheader}>{currentIndex + 1} of {planExercises.length}</Text>
          <Pressable onPress={() => setCurrentIndex(Math.min(planExercises.length - 1, currentIndex + 1))}>
            <Text style={styles.link}>Next →</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.exerciseName}>{activeExerciseName ?? 'No exercise selected'}</Text>
      {currentPlanExercise && (
        <Text style={styles.target}>Target: {currentPlanExercise.target_sets}x{currentPlanExercise.target_reps}</Text>
      )}

      <View style={styles.setForm}>
        <TextInput style={styles.numInput} placeholder="Reps" keyboardType="numeric" value={reps} onChangeText={setReps} />
        <TextInput style={styles.numInput} placeholder="Weight" keyboardType="numeric" value={weight} onChangeText={setWeight} />
        <Button title={`Log Set ${nextSetNumber}`} onPress={handleLogSet} />
      </View>

      <FlatList
        data={setsForActiveExercise}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Text style={styles.setRow}>Set {item.set_number}: {item.reps} reps @ {item.weight} {item.unit}</Text>
        )}
      />

      <Button title="Finish Workout" onPress={() => router.push('/')} color="#2e7d32" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  header: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  subheader: { fontSize: 16, fontWeight: '600' },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  link: { color: 'blue' },
  exerciseName: { fontSize: 20, fontWeight: 'bold', marginTop: 8 },
  target: { color: '#666', marginBottom: 12 },
  setForm: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 12 },
  numInput: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 10, width: 80 },
  setRow: { paddingVertical: 6 },
  chip: { borderWidth: 1, borderColor: '#ccc', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  chipActive: { backgroundColor: '#cce5ff', borderColor: '#3399ff' },
});