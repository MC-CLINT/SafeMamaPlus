import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  ScrollView, 
  TouchableOpacity, 
  StatusBar,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Audio } from 'expo-av'; // Import Audio Library

const LANGUAGES = ['English', 'Twi', 'Ga', 'Ewe'];

const HerbDetailScreen = ({ route, navigation }) => {
  const { herb } = route.params;
  const [showFact, setShowFact] = useState(false);
  
  // Audio State — default to the first language that actually has a recording
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    if (herb?.audio) {
      const available = LANGUAGES.find(lang => herb.audio[lang]);
      if (available) return available;
    }
    return 'English';
  });
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [sound, setSound] = useState();
  const [isPlaying, setIsPlaying] = useState(false);

  // 1. Cleanup Audio when leaving screen
  useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  // 2. Play/Stop Logic
  const handleAudio = async () => {
    // If already playing, stop it
    if (sound && isPlaying) {
      await sound.pauseAsync();
      setIsPlaying(false);
      return;
    }

    // Check if audio exists for selected language
    // Note: herb.audio might be undefined for some herbs, so we check securely
    const audioFile = herb.audio ? herb.audio[selectedLanguage] : null;

    if (!audioFile) {
      Alert.alert(
        "Audio Unavailable", 
        `Sorry, the audio for ${herb.name} is not yet available in ${selectedLanguage}.`
      );
      return;
    }

    try {
      // Unload previous sound if exists
      if (sound) {
        await sound.unloadAsync();
      }

      // Load and Play new sound
      const { sound: newSound } = await Audio.Sound.createAsync(
        audioFile,
        { shouldPlay: true }
      );
      
      setSound(newSound);
      setIsPlaying(true);

      // Reset state when audio finishes
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
        }
      });

    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not play audio file.");
    }
  };

  const getSafetyColor = () => {
    if (herb.safety === 'safe') return '#4CAF50';
    if (herb.safety === 'caution') return '#FFC107';
    return '#D32F2F';
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      
      {/* 1. Hero Image Header */}
      <View style={styles.imageContainer}>
        <Image source={herb.image} style={styles.heroImage} resizeMode="cover" />
        <View style={styles.imageOverlay} />
        
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.contentContainer} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* 2. Title & Safety Badge */}
        <View style={styles.headerSection}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{herb.name}</Text>
            <Text style={styles.subtitle}>{herb.localName}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: getSafetyColor() + '20', borderColor: getSafetyColor() }]}>
            <Text style={[styles.badgeText, { color: getSafetyColor() }]}>{herb.safety.toUpperCase()}</Text>
          </View>
        </View>

        {/* 3. Audio & Language Controls */}
        <View style={styles.audioRow}>
          
          {/* Play/Pause Button */}
          <TouchableOpacity 
            style={[styles.listenButton, isPlaying && styles.listenButtonActive]} 
            onPress={handleAudio}
          >
            <Ionicons 
              name={isPlaying ? "pause" : "volume-high"} 
              size={20} 
              color={isPlaying ? "#FFF" : "#333"} 
            />
            <Text style={[styles.listenText, isPlaying && { color: '#FFF' }]}>
              {isPlaying ? "Playing..." : "Listen to Info"}
            </Text>
          </TouchableOpacity>

          {/* Language Selector */}
          <TouchableOpacity 
            style={styles.langButton} 
            onPress={() => setShowLangPicker(!showLangPicker)}
          >
            <MaterialCommunityIcons name="translate" size={18} color="#333" />
            <Text style={styles.langText}>{selectedLanguage}</Text>
            <Ionicons name={showLangPicker ? "chevron-up" : "chevron-down"} size={16} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Dropdown Selection */}
        {showLangPicker && (
          <View style={styles.langDropdownContainer}>
            {LANGUAGES.map((lang) => (
              <TouchableOpacity 
                key={lang} 
                style={[
                    styles.langOption, 
                    selectedLanguage === lang && styles.langOptionActive
                ]}
                onPress={() => {
                  setSelectedLanguage(lang);
                  setShowLangPicker(false);
                  // Optional: Stop audio if language changes
                  if (isPlaying && sound) {
                    sound.stopAsync();
                    setIsPlaying(false);
                  }
                }}
              >
                <Text style={[
                    styles.langOptionText,
                    selectedLanguage === lang && { color: '#4A90E2', fontWeight: 'bold' }
                ]}>
                    {lang}
                </Text>
                {selectedLanguage === lang && <Ionicons name="checkmark" size={16} color="#4A90E2" />}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* 4. About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About this Herb</Text>
          <Text style={styles.bodyText}>{herb.about}</Text>
        </View>

        {/* 5. Myth vs Fact Card */}
        <TouchableOpacity 
          activeOpacity={0.9} 
          onPress={() => setShowFact(!showFact)}
          style={[styles.mythCard, showFact ? styles.factCardActive : null]}
        >
          <View style={styles.mythHeader}>
            <MaterialCommunityIcons 
              name={showFact ? "lightbulb-on" : "comment-question"} 
              size={24} 
              color={showFact ? "#4A90E2" : "#757575"} 
            />
            <Text style={[styles.mythTitle, showFact ? { color: '#4A90E2' } : null]}>
              {showFact ? "THE TRUTH" : "THE MYTH"}
            </Text>
          </View>
          
          <Text style={styles.mythText}>
            {showFact ? herb.myth.fact : `"${herb.myth.claim}"`}
          </Text>
          
          <Text style={styles.tapHint}>
            {showFact ? "Tap to see what people say" : "Tap to reveal the truth"}
          </Text>
        </TouchableOpacity>

        {/* 6. Uses */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Common Uses</Text>
          {herb.uses.map((use, index) => (
            <View key={index} style={styles.listItem}>
              <View style={styles.bullet} />
              <Text style={styles.bodyText}>{use}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How to Prepare</Text>
          <Text style={styles.bodyText}>{herb.preparation}</Text>
        </View>

        {/* 7. Safety Alert */}
        <View style={[styles.alertBox, { borderColor: getSafetyColor() }]}>
          <Ionicons name="alert-circle" size={24} color={getSafetyColor()} />
          <Text style={[styles.alertText, { color: '#333' }]}>
            <Text style={{ fontWeight: 'bold', color: getSafetyColor() }}>Important: </Text>
            {herb.safetyNote}
          </Text>
        </View>

        {/* 8. Ask Midwife */}
        <TouchableOpacity style={styles.askButton} onPress={() => navigation.navigate('AskMidwife', { herbContext: herb })}>
          <Text style={styles.askButtonText}>Ask Midwife about {herb.name}</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F5',
  },
  imageContainer: {
    height: 300,
    width: '100%',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
    borderRadius: 20,
  },
  contentContainer: {
    flex: 1,
    marginTop: -40,
    backgroundColor: '#F5F6F5',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingTop: 30,
  },
  headerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  badgeText: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  
  // --- AUDIO STYLES ---
  audioRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
    zIndex: 10,
  },
  listenButton: {
    flex: 2,
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 1,
  },
  listenButtonActive: {
    backgroundColor: '#4A90E2', // Blue when playing
    borderColor: '#4A90E2',
  },
  listenText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  langButton: {
    flex: 1.5,
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 1,
  },
  langText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  langDropdownContainer: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 5,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 3,
  },
  langOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  langOptionActive: {
    backgroundColor: '#F5F9FF',
    borderRadius: 8,
    borderBottomWidth: 0,
  },
  langOptionText: {
    fontSize: 14,
    color: '#555',
  },

  // Sections
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  bodyText: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4A90E2',
    marginTop: 10,
    marginRight: 10,
  },
  // Myth Card
  mythCard: {
    backgroundColor: '#EEEEEE',
    padding: 20,
    borderRadius: 16,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  factCardActive: {
    backgroundColor: '#E3F2FD',
    borderColor: '#4A90E2',
  },
  mythHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  mythTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#757575',
    letterSpacing: 1,
  },
  mythText: {
    fontSize: 18,
    fontStyle: 'italic',
    color: '#333',
    marginBottom: 15,
  },
  tapHint: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  // Alert Box
  alertBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'flex-start',
    marginBottom: 30,
    gap: 10,
  },
  alertText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  askButton: {
    backgroundColor: '#F06292',
    padding: 18,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 20,
  },
  askButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default HerbDetailScreen;