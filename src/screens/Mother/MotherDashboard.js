import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef } from 'react';
import {
  Alert,
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const { width } = Dimensions.get('window');

const MotherDashboard = ({ navigation }) => {
  const scrollRef = useRef(null);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#4A90E2" barStyle="light-content" />
      
      {/* 1. Header Section */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.appName}>SafeMama+</Text>
            <Text style={styles.appTagline}>Safe Mother, Healthy Baby</Text>
          </View>
          <TouchableOpacity style={styles.bellButton}>
            <Ionicons name="notifications" size={24} color="#FFFFFF" />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>
        <Text style={styles.greeting}>Welcome Mama,</Text>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 2. Hero Action Card (Check Your Herb) */}
        <TouchableOpacity 
          style={styles.heroCardContainer} 
          onPress={() => navigation.navigate('HerbalLens')}
        >
          <LinearGradient
            colors={['#D4AF37', '#A67C00']} // Gold Gradient
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            <View style={styles.heroTextContainer}>
              <Text style={styles.heroTitle}>Check Your Herb</Text>
              <Text style={styles.heroSubtitle}>
                Snap a photo to verify if it's safe for you and your baby
              </Text>
              <View style={styles.heroButton}>
                <Ionicons name="camera-outline" size={20} color="#FFFFFF" />
                <Text style={styles.heroButtonText}>Tap to Capture</Text>
              </View>
            </View>
            
            {/* Visual Decoration (Leaf Icon) */}
            <View style={styles.heroIconContainer}>
              <MaterialCommunityIcons name="leaf" size={60} color="#FFFFFF" style={{ opacity: 0.9 }} />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* 3. Explore Features Grid */}
        <Text style={styles.sectionTitle}>Explore Features</Text>
        
        <View style={styles.gridContainer}>
          {/* Feature 1: Herbal Garden */}
          <TouchableOpacity style={styles.gridCard} onPress={() => navigation.navigate('HerbalGarden')}>
            <View style={[styles.iconBox, { backgroundColor: '#E3F2FD' }]}>
              <MaterialCommunityIcons name="flower-tulip-outline" size={32} color="#4A90E2" />
            </View>
            <Text style={styles.cardTitle}>Herbal Garden</Text>
            <Text style={styles.cardSubtitle}>Browse verified herbs</Text>
          </TouchableOpacity>

          {/* Feature 2: Truth Check */}
          <TouchableOpacity style={styles.gridCard} onPress={() => navigation.navigate('TruthCheck')}>
            <View style={[styles.iconBox, { backgroundColor: '#E0F7FA' }]}>
              <MaterialCommunityIcons name="lightbulb-on-outline" size={32} color="#00ACC1" />
            </View>
            <Text style={styles.cardTitle}>Truth Check</Text>
            <Text style={styles.cardSubtitle}>Myths vs Facts</Text>
          </TouchableOpacity>

          {/* Feature 3: Ask Midwife */}
          <TouchableOpacity style={styles.gridCard} onPress={() => navigation.navigate('AskMidwife')}>
            <View style={[styles.iconBox, { backgroundColor: '#F3E5F5' }]}>
              <Ionicons name="chatbubble-ellipses-outline" size={32} color="#8E24AA" />
            </View>
            <Text style={styles.cardTitle}>Ask Midwife</Text>
            <Text style={styles.cardSubtitle}>Get Expert Advice</Text>
          </TouchableOpacity>

          {/* Feature 4: My Journal */}
          <TouchableOpacity style={styles.gridCard} onPress={() => navigation.navigate('Journal')}>
            <View style={[styles.iconBox, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="journal-outline" size={32} color="#43A047" />
            </View>
            <Text style={styles.cardTitle}>My Journal</Text>
            <Text style={styles.cardSubtitle}>Track your symptoms</Text>
          </TouchableOpacity>



        </View>

        {/* Spacer for Bottom Nav */}
        <View style={{ height: 10 }} />

        <TouchableOpacity 
          onPress={() => navigation.navigate('MidwifeDashboard')} 
          style={{ alignSelf: 'center', marginTop: 10, padding: 10 }} 
        > 
          <Text style={{ color: '#4c85f0ff', fontSize: 15, textDecorationLine: 'underline' }}>Midwife Portal</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* 4. Custom Bottom Navigation Bar */}
      <View style={styles.bottomNav}>
        {/* Curved Background Simulation */}
        <View style={styles.navBackground} />

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
        >
          <Ionicons name="home" size={24} color="#4A90E2" />
          <Text style={[styles.navText, { color: '#4A90E2' }]}>Home</Text>
        </TouchableOpacity>

        {/* Floating Camera Button */}
        <TouchableOpacity 
          style={styles.fabContainer}
          onPress={() => navigation.navigate('HerbalLens')}
        >
          <View style={styles.fabButton}>
            <Ionicons name="camera" size={30} color="#FFFFFF" />
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('HerbalGarden')}>
          <MaterialCommunityIcons name="flower" size={24} color="#9E9E9E" />
          <Text style={styles.navText}>Herbs</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => Alert.alert('Coming Soon', 'Your profile section is on the way.')}
        >
          <Ionicons name="person" size={24} color="#9E9E9E" />
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6F5', // Off-White
  },
  // Header
  header: {
    backgroundColor: '#4A90E2', // Soft Blue
    paddingTop: 50, // For Status Bar
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  appName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  appTagline: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  bellButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 8,
    borderRadius: 12,
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFC107', // Warm Yellow
  },
  greeting: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  // Scroll Content
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  // Hero Card
  heroCardContainer: {
    borderRadius: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    marginBottom: 30,
  },
  heroCard: {
    flexDirection: 'row',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    height: 160,
  },
  heroTextContainer: {
    flex: 1,
    zIndex: 1,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  heroSubtitle: {
    fontSize: 13,
    color: '#FFFFFF',
    marginBottom: 15,
    opacity: 0.9,
  },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  heroButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 5,
    fontSize: 12,
  },
  heroIconContainer: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  // Grid
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#757575',
    textAlign: 'center',
  },
  // Bottom Nav
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  navItem: {
    alignItems: 'center',
    paddingTop: 10,
  },
  navText: {
    fontSize: 10,
    marginTop: 4,
    color: '#9E9E9E',
  },
  fabContainer: {
    top: -30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    borderWidth: 4,
    borderColor: '#F5F6F5', // Matches background to look "cut out"
  },
});

export default MotherDashboard;