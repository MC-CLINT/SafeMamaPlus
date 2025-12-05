import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  ScrollView, 
  TouchableOpacity, 
  StatusBar,
  Alert
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

const HerbDetailScreen = ({ route, navigation }) => {
  // Get the specific herb data passed from the previous screen
  const { herb } = route.params;
  const [showFact, setShowFact] = useState(false);

  const playAudio = () => {
    // In a real app, you would use expo-av here
    Alert.alert("Playing Audio", `Listening to advice about ${herb.name} in Twi...`);
  };

  // Helper to determine badge color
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
        {/* Gradient overlay for text readability */}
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

        {/* 3. Audio Guide Button */}
        <TouchableOpacity style={styles.audioButton} onPress={playAudio}>
          <View style={styles.audioIconBox}>
            <Ionicons name="volume-high" size={24} color="#FFF" />
          </View>
          <View>
            <Text style={styles.audioTitle}>Listen to Advice</Text>
            <Text style={styles.audioSub}>Available in Twi, Ga, Ewe</Text>
          </View>
          <Ionicons name="play-circle" size={32} color="#4A90E2" style={{ marginLeft: 'auto' }} />
        </TouchableOpacity>

        {/* 4. About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About this Herb</Text>
          <Text style={styles.bodyText}>{herb.about}</Text>
        </View>

        {/* 5. Myth vs Fact Card (Interactive) */}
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

        {/* 6. Uses & Prep */}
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

        {/* 7. Safety Note Alert */}
        <View style={[styles.alertBox, { borderColor: getSafetyColor() }]}>
          <Ionicons name="alert-circle" size={24} color={getSafetyColor()} />
          <Text style={[styles.alertText, { color: '#333' }]}>
            <Text style={{ fontWeight: 'bold', color: getSafetyColor() }}>Important: </Text>
            {herb.safetyNote}
          </Text>
        </View>

        {/* 8. Ask Midwife Action */}
        <TouchableOpacity style={styles.askButton}
        onPress={() => navigation.navigate('AskMidwife', { herbContext: herb })}
        >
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
    marginTop: -40, // Pull up over the image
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
  // Audio Player
  audioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 16,
    marginBottom: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  audioIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  audioTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  audioSub: {
    fontSize: 12,
    color: '#757575',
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
    backgroundColor: '#EEEEEE', // Grey for "Cloudy/Unclear"
    padding: 20,
    borderRadius: 16,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  factCardActive: {
    backgroundColor: '#E3F2FD', // Blue for "Clear/Truth"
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
    backgroundColor: '#F06292', // Gentle Pink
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