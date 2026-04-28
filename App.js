import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Placeholder Screens (Create real files for these later) 
import HerbalGardenScreen from './src/screens/Mother/HerbalGardenScreen';
import HerbalLensScreen from './src/screens/Mother/HerbalLensScreen';
import HerbDetailScreen from './src/screens/Mother/HerbDetailScreen';
import MotherDashboard from './src/screens/Mother/MotherDashboard';
import OnboardingScreen from './src/screens/Onboarding/OnboardingScreen';
import TruthCheckScreen from './src/screens/Mother/TruthCheckScreen';
import AskMidwifeScreen from './src/screens/Mother/AskMidwifeScreen';
import JournalScreen from './src/screens/Mother/JournalScreen';
import MidwifeDashboardScreen from './src/screens/Admin/MidwifeDashboardScreen'; // <--- Note the "Admin"
import MidwifeChatListScreen from './src/screens/Admin/MidwifeChatListScreen';



const Stack = createNativeStackNavigator(); 

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {/* Flow 1: Onboarding */}
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />

          {/* Flow 2: The Mother's App */}
          <Stack.Screen name="MotherHome" component={MotherDashboard} />
          <Stack.Screen name="HerbalLens" component={HerbalLensScreen} />
          <Stack.Screen name="HerbalGarden" component={HerbalGardenScreen} />
          <Stack.Screen name="HerbDetail" component={HerbDetailScreen} />
          <Stack.Screen name="TruthCheck" component={TruthCheckScreen} />
          <Stack.Screen name="AskMidwife" component={AskMidwifeScreen} />
          <Stack.Screen name="Journal" component={JournalScreen} />

          {/* Admin screens */}
          <Stack.Screen name="MidwifeDashboard" component={MidwifeDashboardScreen} />
          <Stack.Screen name="MidwifeChatList" component={MidwifeChatListScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}