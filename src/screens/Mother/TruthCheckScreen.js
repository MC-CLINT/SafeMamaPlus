import React, { useState } from 'react';
import {
  Alert,
  LayoutAnimation,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { MYTHS_DATA } from '../../data/myths';

// Enable animation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const TruthCheckScreen = ({ navigation }) => {
  // State to track which myth is selected
  const [activeMyth, setActiveMyth] = useState(MYTHS_DATA[0]);
  // State to track if the card is flipped (False = Myth, True = Fact)
  const [isRevealed, setIsRevealed] = useState(false);

  const handleCardTap = () => {
    // Animate the transition
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsRevealed(!isRevealed);
  };

  const handleSelectTopic = (myth) => {
    setActiveMyth(myth);
    setIsRevealed(false); // Reset to myth view when changing topics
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
          <View style={{ alignItems: 'center' }}>
            <MaterialCommunityIcons name="lightbulb-on-outline" size={32} color="#FFF" />
            <Text style={styles.headerTitle}>Truth Check</Text>
            <Text style={styles.headerSubtitle}>Myths Vs Facts</Text>
          </View>
          <View style={{ width: 40 }} /> 
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <Text style={styles.instruction}>Tap the card to reveal the truth</Text>

        {/* 2. The Interactive Card */}
        <TouchableOpacity 
          activeOpacity={0.9} 
          onPress={handleCardTap}
          style={[
            styles.card, 
            isRevealed ? styles.cardTruth : styles.cardMyth
          ]}
        >
          {/* Category Tag */}
          <View style={[
            styles.tag, 
            isRevealed ? styles.tagTruth : styles.tagMyth
          ]}>
            <Text style={[
              styles.tagText,
              isRevealed ? { color: '#2E7D32' } : { color: '#C62828' }
            ]}>
              {activeMyth.category}
            </Text>
          </View>

          {/* The Content */}
          <Text style={styles.label}>
            {isRevealed ? "The Truth:" : "They say:"}
          </Text>
          
          <Text style={styles.statementText}>
            {isRevealed ? `"${activeMyth.fact}"` : `"${activeMyth.myth}"`}
          </Text>

          <Text style={styles.tapHint}>
            {isRevealed ? "Tap to see the myth" : "Tap to see the truth"}
          </Text>
        </TouchableOpacity>

        {/* Audio Button */}
        <TouchableOpacity
          style={styles.listenButton}
          onPress={() => Alert.alert('Audio Unavailable', 'Audio for this myth is not yet available.')}
        >
          <Ionicons name="volume-high-outline" size={20} color="#333" />
          <Text style={styles.listenText}>Listen</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsRevealed(false)}>
          <Text style={styles.resetText}>Reset Card</Text>
        </TouchableOpacity>

        {/* 3. All Topics List */}
        <Text style={styles.sectionTitle}>All topics</Text>
        
        <View style={styles.topicsContainer}>
          {MYTHS_DATA.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={[
                styles.topicItem,
                activeMyth.id === item.id && styles.topicItemActive
              ]}
              onPress={() => handleSelectTopic(item)}
            >
              <Text style={styles.topicCategory}>{item.category}</Text>
              <Text style={styles.topicText} numberOfLines={1}>
                "{item.myth}"
              </Text>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#4A90E2',
    paddingTop: 50,
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    alignItems: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  instruction: {
    color: '#666',
    marginBottom: 20,
    marginTop: 10,
  },
  // CARD STYLES
  card: {
    width: '100%',
    minHeight: 220,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    marginBottom: 20,
    justifyContent: 'center',
  },
  cardMyth: {
    backgroundColor: '#FFEBEE', // Light Red/Pink
    borderColor: '#EF5350',
  },
  cardTruth: {
    backgroundColor: '#E8F5E9', // Light Green
    borderColor: '#66BB6A',
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  tagMyth: { backgroundColor: 'rgba(239, 83, 80, 0.2)' },
  tagTruth: { backgroundColor: 'rgba(76, 175, 80, 0.2)' },
  tagText: { fontWeight: 'bold', fontSize: 12 },
  
  label: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#555',
    marginBottom: 8,
  },
  statementText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    lineHeight: 26,
    marginBottom: 20,
    fontStyle: 'italic',
  },
  tapHint: {
    textAlign: 'center',
    fontSize: 12,
    color: '#999',
    marginTop: 'auto', // Push to bottom
  },
  
  // Controls
  listenButton: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    gap: 8,
    marginBottom: 15,
  },
  listenText: { fontWeight: '600', color: '#333' },
  resetText: {
    color: '#4A90E2',
    fontSize: 12,
    marginBottom: 40,
  },

  // Topic List
  sectionTitle: {
    alignSelf: 'flex-start',
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 10,
  },
  topicsContainer: {
    width: '100%',
  },
  topicItem: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#E0E0E0',
  },
  topicItemActive: {
    backgroundColor: '#E3F2FD',
    borderLeftColor: '#4A90E2',
  },
  topicCategory: {
    fontSize: 10,
    color: '#666',
    marginBottom: 4,
    fontWeight: 'bold',
  },
  topicText: {
    fontSize: 14,
    color: '#333',
    fontStyle: 'italic',
  },
});

export default TruthCheckScreen;