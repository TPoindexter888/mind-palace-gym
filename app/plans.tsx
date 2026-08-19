import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  Pressable,
} from "react-native";
import { Link, useRouter } from "expo-router";
import { getPlans, createPlan, deletePlan, WorkoutPlan } from "../db/plans";
import { createSession } from "../db/sessions";

export default function Plans() {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const router = useRouter();

  async function handleStart(planId: number | null) {
    const today = new Date().toISOString().slice(0, 10);
    const sessionId = await createSession(planId, today);
    router.push({ pathname: '/session/[id]', params: { id: sessionId } });
  }

  async function loadPlans() {
    setPlans(await getPlans());
  }

  useEffect(() => {
    loadPlans();
  }, []);

  async function handleCreate() {
    if (!name.trim()) return;
    await createPlan(name, notes);
    setName("");
    setNotes("");
    await loadPlans();
  }

  async function handleDelete(id: number) {
    await deletePlan(id);
    await loadPlans();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Workout Plans</Text>

      <TextInput
        style={styles.input}
        placeholder="Plan name"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Notes (optional)"
        value={notes}
        onChangeText={setNotes}
      />
      <Button title="Create Plan" onPress={handleCreate} />

      <FlatList
        data={plans}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Link
              href={{ pathname: "/plan/[id]", params: { id: item.id } }}
              style={styles.rowText}
            >
              {item.name}
            </Link>
            <Pressable onPress={() => handleDelete(item.id)}>
              <Text style={styles.link}>Delete</Text>
            </Pressable>
            <Pressable onPress={() => handleStart(item.id)}>
              <Text style={styles.link}>▶ Start</Text>
            </Pressable>
          </View>
        )}
      />
      <Pressable onPress={() => handleStart(null)} style={{ marginTop: 12 }}>
        <Text style={styles.link}>Start Freestyle Workout →</Text>
      </Pressable>

      <Link href="/" style={styles.backLink}>
        ← Back to Exercise Library
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  header: { fontSize: 22, fontWeight: "bold", marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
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
  backLink: { marginTop: 20, color: "blue" },
});
