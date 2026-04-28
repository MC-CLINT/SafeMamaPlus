import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

const HISTORY_STORAGE_KEY = '@safemama:journal_history';

// Dummy History Data
const HISTORY_LOGS = [
  { id: '1', date: 'Yesterday, 2:30 PM', mood: 'happy', symptoms: [], note: 'Felt the baby kick!' },
  { id: '2', date: 'Mon, 12 Oct', mood: 'neutral', symptoms: ['Nausea'], note: 'Drank Ginger tea.' },
];

const JournalScreen = ({ navigation }) => {
  const [mood, setMood] = useState('happy');
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [note, setNote] = useState('');

  const [history, setHistory] = useState(HISTORY_LOGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
        if (!cancelled && stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) setHistory(parsed);
        }
      } catch (err) {
        console.warn('Failed to load journal history:', err);
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history)).catch((err) => {
      console.warn('Failed to save journal history:', err);
    });
  }, [history, hydrated]);

  const symptomsList = [
    { id: 'headache', label: 'Headache', icon: 'head-flash-outline' },
    { id: 'nausea', label: 'Nausea', icon: 'emoticon-sick-outline' },
    { id: 'swollen', label: 'Swollen Feet', icon: 'foot-print' },
    { id: 'bleeding', label: 'Bleeding', icon: 'water-alert', isDanger: true },
    { id: 'cramps', label: 'Cramps', icon: 'lightning-bolt-outline' },
    { id: 'tired', label: 'Tired', icon: 'battery-30' },
  ];

  const toggleSymptom = (id, isDanger) => {
    // 1. Safety Logic: Immediate Alert for Danger Signs
    if (isDanger && !selectedSymptoms.includes(id)) {
      Alert.alert(
        "⚠️ URGENT ALERT",
        "Bleeding during pregnancy can be a sign of complications. Please go to the nearest hospital or contact your midwife immediately.",
        [
          { text: "Call Midwife", onPress: () => navigation.navigate('AskMidwife') },
          { text: "I Understand", style: "cancel" }
        ]
      );
    }

    // 2. Selection Logic
    if (selectedSymptoms.includes(id)) {
      setSelectedSymptoms(selectedSymptoms.filter(item => item !== id));
    } else {
      setSelectedSymptoms([...selectedSymptoms, id]);
    }
  };

  const handleSave = () => {
    // FIX 1: Validation Logic
    // If mood is default (happy), symptoms are empty, AND note is empty -> Block it.
    // (You can adjust this logic if you want 'Happy' alone to be valid)
    if (selectedSymptoms.length === 0 && note.trim() === '') {
      Alert.alert("Empty Entry", "Please select a symptom or write a note before saving.");
      return;
    }

    // FIX 2: Create New Log Object
    const newLog = {
      id: Date.now().toString(), // Unique ID
      date: 'Just Now', // In a real app, use: new Date().toLocaleString()
      mood: mood,
      symptoms: [...selectedSymptoms], // Copy array
      note: note
    };

    // FIX 3: Update History State (Add to TOP of list)
    setHistory(prevHistory => [newLog, ...prevHistory]);

    Alert.alert("Saved", "Your journal entry has been logged.");
    
    // Reset Form
    setNote('');
    setSelectedSymptoms([]);
    setMood('happy');
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#4A90E2" barStyle="light-content" />
      
      {/* 1. Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>My Journal</Text>
            <Text style={styles.headerSubtitle}>Track your health daily</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* 2. Mood Selector (The "Check-in") */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>How are you feeling today?</Text>
          <View style={styles.moodContainer}>
            <TouchableOpacity onPress={() => setMood('happy')} style={styles.moodItem}>
              <View style={[styles.moodCircle, mood === 'happy' && styles.moodActive]}>
                <MaterialCommunityIcons name="emoticon-excited-outline" size={40} color={mood === 'happy' ? '#FFF' : '#FFD54F'} />
              </View>
              <Text style={styles.moodText}>Great</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setMood('neutral')} style={styles.moodItem}>
              <View style={[styles.moodCircle, mood === 'neutral' && styles.moodActive]}>
                <MaterialCommunityIcons name="emoticon-neutral-outline" size={40} color={mood === 'neutral' ? '#FFF' : '#90A4AE'} />
              </View>
              <Text style={styles.moodText}>Okay</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setMood('sad')} style={styles.moodItem}>
              <View style={[styles.moodCircle, mood === 'sad' && styles.moodActive]}>
                <MaterialCommunityIcons name="emoticon-sad-outline" size={40} color={mood === 'sad' ? '#FFF' : '#EF9A9A'} />
              </View>
              <Text style={styles.moodText}>Not Good</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 3. Symptom Chips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Any Symptoms?</Text>
          <View style={styles.chipsContainer}>
            {symptomsList.map((item) => {
              const isSelected = selectedSymptoms.includes(item.id);
              return (
                <TouchableOpacity 
                  key={item.id} 
                  style={[
                    styles.chip, 
                    isSelected && (item.isDanger ? styles.chipDanger : styles.chipActive)
                  ]}
                  onPress={() => toggleSymptom(item.id, item.isDanger)}
                >
                  <MaterialCommunityIcons 
                    name={item.icon} 
                    size={18} 
                    color={isSelected ? '#FFF' : item.isDanger ? '#D32F2F' : '#4A90E2'} 
                  />
                  <Text style={[
                    styles.chipText, 
                    isSelected && styles.chipTextActive,
                    (!isSelected && item.isDanger) && { color: '#D32F2F' }
                  ]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 4. Notes Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Did you take any herbs or medicine?</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Drank Ginger tea for nausea..."
            placeholderTextColor="#999"
            value={note}
            onChangeText={setNote}
            multiline
          />
        </View>

        {/* 5. Save Button */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Entry</Text>
        </TouchableOpacity>

        {/* 6. History Timeline */}
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Recent Logs</Text>
          
          {/* Show message if empty */}
          {history.length === 0 && (
            <Text style={{color: '#999', fontStyle: 'italic'}}>No logs yet.</Text>
          )}

          {history.map((log, index) => (
            <View key={log.id} style={styles.historyItem}>
              <View style={styles.timelineLine}>
                <View style={styles.timelineDot} />
                {index !== history.length - 1 && <View style={styles.verticalLine} />}
              </View>
              <View style={styles.historyContent}>
                <Text style={styles.historyDate}>{log.date}</Text>
                <View style={styles.historyCard}>
                  <View style={styles.historyHeader}>
                    <MaterialCommunityIcons
                      name={
                        log.mood === 'happy'
                          ? 'emoticon-excited-outline'
                          : log.mood === 'sad'
                            ? 'emoticon-sad-outline'
                            : 'emoticon-neutral-outline'
                      }
                      size={20}
                      color="#4A90E2"
                    />
                    <Text style={styles.historyMood}>
                      {log.mood === 'happy'
                        ? 'Feeling Great'
                        : log.mood === 'sad'
                          ? 'Not Feeling Well'
                          : 'Feeling Okay'}
                    </Text>
                  </View>
                  {log.symptoms.length > 0 && (
                    <Text style={styles.historySymptoms}>Symptoms: {log.symptoms.join(', ')}</Text>
                  )}
                  {log.note && <Text style={styles.historyNote}>"{log.note}"</Text>}
                </View>
              </View>
            </View>
          ))}
        </View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F5',
  },
  header: {
    backgroundColor: '#4A90E2',
    paddingTop: 50,
    paddingBottom: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  backButton: {
    paddingRight: 15,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  content: {
    padding: 20,
    paddingBottom: 50,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  // Mood Card
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 25,
    elevation: 2,
  },
  moodContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  moodItem: {
    alignItems: 'center',
  },
  moodCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F5F6F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodActive: {
    backgroundColor: '#4A90E2', // Blue for active
    borderColor: '#4A90E2',
  },
  moodText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  // Symptoms
  section: {
    marginBottom: 25,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    gap: 6,
  },
  chipActive: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  chipDanger: {
    backgroundColor: '#D32F2F',
    borderColor: '#D32F2F',
  },
  chipText: {
    color: '#666',
    fontSize: 14,
  },
  chipTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  // Input
  input: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 15,
    height: 100,
    textAlignVertical: 'top',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  saveButton: {
    backgroundColor: '#F06292', // Gentle Pink
    padding: 18,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 40,
    elevation: 4,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // History
  historySection: {
    marginTop: 10,
  },
  historyItem: {
    flexDirection: 'row',
    marginBottom: 0,
  },
  timelineLine: {
    alignItems: 'center',
    width: 30,
    marginRight: 10,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4A90E2',
    marginTop: 6,
  },
  verticalLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 4,
  },
  historyContent: {
    flex: 1,
    paddingBottom: 25,
  },
  historyDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 6,
  },
  historyCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#4A90E2',
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
    gap: 6,
  },
  historyMood: {
    fontWeight: 'bold',
    color: '#333',
  },
  historySymptoms: {
    fontSize: 12,
    color: '#D32F2F', // Highlight symptoms in red/pink
    marginBottom: 4,
  },
  historyNote: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
  },
});

export default JournalScreen;