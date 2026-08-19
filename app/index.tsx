import { View, Text } from 'react-native';
import { useEffect, useState } from 'react';
import { getDb } from '../db';

export default function Home() {
  const [result, setResult] = useState('loading...');

  useEffect(() => {
    (async () => {
      const db = await getDb();
      await db.runAsync(
        'INSERT INTO exercises (name, category, unit) VALUES (?, ?, ?)',
        'Bench Press', 'push', 'lbs'
      );
      const rows = await db.getAllAsync('SELECT * FROM exercises');
      setResult(JSON.stringify(rows));
    })();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <Text>{result}</Text>
    </View>
  );
}