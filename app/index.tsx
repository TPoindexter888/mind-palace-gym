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
import {
  getExercises,
  addExercise,
  updateExercise,
  deleteExercise,
  Exercise,
} from "../db/exercises";
import { Link } from "expo-router";

export default function ExerciseLibrary() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [unit, setUnit] = useState("lbs");
  const [editingId, setEditingId] = useState<number | null>(null);

  async function loadExercises() {
    const rows = await getExercises();
    setExercises(rows);
  }

  useEffect(() => {
    loadExercises();
  }, []);

  async function handleSubmit() {
    if (!name.trim()) return;
    if (editingId !== null) {
      await updateExercise(editingId, name, category, unit);
    } else {
      await addExercise(name, category, unit);
    }
    setName("");
    setCategory("");
    setUnit("lbs");
    setEditingId(null);
    await loadExercises();
  }

  function startEdit(ex: Exercise) {
    setEditingId(ex.id);
    setName(ex.name);
    setCategory(ex.category ?? "");
    setUnit(ex.unit);
  }

  async function handleDelete(id: number) {
    await deleteExercise(id);
    await loadExercises();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Exercise Library</Text>
      <Link href="/plans" style={styles.link}>
        View Workout Plans →
      </Link>
      <Link href="/history" style={styles.link}>
        View History →
      </Link>

      <TextInput
        style={styles.input}
        placeholder="Exercise name"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Category (push/pull/legs)"
        value={category}
        onChangeText={setCategory}
      />
      <TextInput
        style={styles.input}
        placeholder="Unit (lbs/kg/bodyweight/time)"
        value={unit}
        onChangeText={setUnit}
      />
      <Button
        title={editingId ? "Update Exercise" : "Add Exercise"}
        onPress={handleSubmit}
      />

      <FlatList
        data={exercises}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowText}>
              {item.name} — {item.category} ({item.unit})
            </Text>
            <Pressable onPress={() => startEdit(item)}>
              <Text style={styles.link}>Edit</Text>
            </Pressable>
            <Pressable onPress={() => handleDelete(item.id)}>
              <Text style={styles.link}>Delete</Text>
            </Pressable>
          </View>
        )}
      />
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
  rowText: { flex: 1 },
  link: { color: "blue", marginLeft: 10 },
});
