import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type Task = {
  id: string;
  title: string;
  createdAt: number;
};

const STORAGE_KEY = 'tasks:list:v1';

export default function TasksScreen() {
  const [taskTitle, setTaskTitle] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: Task[] = JSON.parse(raw);
          setTasks(Array.isArray(parsed) ? parsed : []);
        }
      } catch (error) {
        console.warn('Error loading tasks', error);
      }
    })();
  }, []);

  const handleAddTask = async () => {
    const title = taskTitle.trim();
    if (!title) return;
    const newTask: Task = { id: String(Date.now()), title, createdAt: Date.now() };
    const nextTasks = [newTask, ...tasks];
    setTasks(nextTasks);
    setTaskTitle('');
    Keyboard.dismiss();
    await persist(nextTasks);
  };

  const persist = async (list: Task[]) => {
    try {
      setIsSaving(true);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la tarea.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const next = tasks.filter(t => t.id !== id);
    setTasks(next);
    await persist(next);
  };

  const handleEdit = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      setTaskTitle(task.title);
      // Remove the task being edited
      const next = tasks.filter(t => t.id !== id);
      setTasks(next);
      persist(next);
    }
  };

  const isAddDisabled = useMemo(() => taskTitle.trim().length === 0 || isSaving, [taskTitle, isSaving]);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Tareas</ThemedText>
      <View style={styles.inputRow}>
        <TextInput
          placeholder="Escribe una tarea"
          value={taskTitle}
          onChangeText={setTaskTitle}
          style={styles.input}
          returnKeyType="done"
          onSubmitEditing={handleAddTask}
        />
        <Pressable onPress={handleAddTask} style={[styles.button, isAddDisabled && styles.buttonDisabled]} disabled={isAddDisabled}>
          <Text style={styles.buttonText}>{isSaving ? 'Guardando...' : 'Guardar'}</Text>
        </Pressable>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={tasks.length === 0 ? styles.emptyContainer : undefined}
        ListEmptyComponent={<ThemedText style={styles.emptyText}>No hay tareas aún</ThemedText>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <ThemedText style={styles.cardTitle}>{item.title}</ThemedText>
            <View style={styles.cardActions}>
              <Pressable onPress={() => handleEdit(item.id)} style={styles.editButton}>
                <IconSymbol name="pencil" size={20} color="white" />
              </Pressable>
              <Pressable onPress={() => handleDelete(item.id)} style={styles.deleteButton}>
                <IconSymbol name="trash" size={20} color="white" />
              </Pressable>
            </View>
          </View>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#ccc',
    backgroundColor: 'white',
  },
  button: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#2563eb',
  },
  buttonDisabled: {
    backgroundColor: '#93c5fd',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
  },
  emptyContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    opacity: 0.6,
  },
  card: {
    borderRadius: 12,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardTitle: {
    flex: 1,
    marginRight: 12,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#3b82f6',
  },
  deleteButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#ef4444',
  },
});


