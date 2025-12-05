import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  ImageBackground,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

// Get device width/height for full screen
const { width, height } = Dimensions.get('window');

// 1. Define your slides data
const slides = [
  {
    id: '1',
    // Note: Used .jpeg here based on your previous screenshot
    image: require('../../assets/images/splash1.jpeg'),
    title: 'Welcome To SafeMama+',
    subtitle: 'Your trusted companion for a safe pregnancy journey and a healthy baby.',
  },
  {
    id: '2',
    image: require('../../assets/images/splash2.png'),
    title: 'Snap to Check Herbs',
    subtitle: 'Not sure if a herb is safe? Just point your camera to check if it\'s safe for your baby before you use it.',
  },
  {
    id: '3',
    image: require('../../assets/images/splash3.png'),
    title: 'Listen in Your Language',
    subtitle: 'Can\'t read? No worries. Hear safety advice and learn the truth about herbal myths in your own language.',
  },
  {
    id: '4',
    image: require('../../assets/images/splash4.png'),
    title: 'We Are Here For You',
    subtitle: 'Have a worry? Send a photo or message directly to a professional midwife for advice.',
  },
];

const OnboardingScreen = ({ navigation }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null); // Reference to control the list
  
  // --- AUTO SCROLL LOGIC START ---
  useEffect(() => {
    // Set up a timer that runs every 3 seconds (3000ms)
    const intervalId = setInterval(() => {
      // Calculate next index. If at end, loop back to 0
      const nextIndex = currentIndex === slides.length - 1 ? 0 : currentIndex + 1;
      
      // Scroll to the next item
      if (flatListRef.current) {
        flatListRef.current.scrollToIndex({
          index: nextIndex,
          animated: true,
        });
      }
    }, 3000);

    // Clean up timer when component unmounts or index changes
    // This resets the 3-second timer if the user swipes manually, which feels smoother
    return () => clearInterval(intervalId);
  }, [currentIndex]);
  // --- AUTO SCROLL LOGIC END ---

  // Track which slide is visible to update dots
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  // Configuration for the slide tracking
  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const handleGetStarted = () => {
    // Navigate to the Mother's Home Dashboard
    // Ensure you have created MotherHome in App.js or this will crash
    // For now, if you don't have MotherHome, comment this out or just log it
    console.log("Get Started Clicked");
    navigation.replace('MotherHome'); 
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      
      <FlatList
        ref={flatListRef} // Connect the Ref here
        data={slides}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <ImageBackground source={item.image} style={styles.image} resizeMode="cover">
              {/* The Blue Gradient Fade */}
              <LinearGradient
                colors={['transparent', 'rgba(74, 144, 226, 0.9)', '#4A90E2']}
                style={styles.gradient}
                locations={[0.4, 0.8, 1]}
              >
                <View style={styles.textContainer}>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.subtitle}>{item.subtitle}</Text>
                  
                  {/* Pagination Dots */}
                  <View style={styles.dotContainer}>
                    {slides.map((_, index) => (
                      <View
                        key={index}
                        style={[
                          styles.dot,
                          { 
                            backgroundColor: index === currentIndex ? '#FFFFFF' : 'rgba(255,255,255,0.4)',
                            width: index === currentIndex ? 20 : 8 
                          }
                        ]}
                      />
                    ))}
                  </View>

                  {/* Get Started Button */}
                  <TouchableOpacity style={styles.button} onPress={handleGetStarted}>
                    <Text style={styles.buttonText}>Get Started</Text>
                  </TouchableOpacity>

                </View>
              </LinearGradient>
            </ImageBackground>
          </View>
        )}
        horizontal
        pagingEnabled
        bounces={false}
        keyExtractor={(item) => item.id}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewConfig}
        showsHorizontalScrollIndicator={false}
        // This prevents the auto-scroll from failing if the list isn't ready
        onScrollToIndexFailed={info => {
          const wait = new Promise(resolve => setTimeout(resolve, 500));
          wait.then(() => {
            flatListRef.current?.scrollToIndex({ index: info.index, animated: true });
          });
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  slide: {
    width: width,
    height: height,
  },
  image: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 50,
    paddingHorizontal: 20,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#E0E0E0',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  dotContainer: {
    flexDirection: 'row',
    marginBottom: 30,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  button: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    paddingHorizontal: 60,
    borderRadius: 30,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  buttonText: {
    color: '#4A90E2',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default OnboardingScreen;