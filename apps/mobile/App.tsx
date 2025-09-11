import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import FeedScreen from './app/(tabs)/index';
import CreativeScreen from './app/(tabs)/creative';
import GigsScreen from './app/(tabs)/gigs';
import PlaylistsScreen from './app/(tabs)/playlists';
import ProfileScreen from './app/(tabs)/profile';

const Tab = createBottomTabNavigator();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      refetchOnWindowFocus: false,
    },
  },
});

const theme = {
  dark: true,
  colors: {
    primary: '#D1E231',
    background: '#0A0A0A',
    card: '#1A1A1A',
    text: '#FFFFFF',
    border: '#2A2A2A',
    notification: '#D1E231',
  },
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <NavigationContainer theme={theme}>
          <Tab.Navigator
            screenOptions={({ route }) => ({
              tabBarIcon: ({ focused, color, size }) => {
                let iconName: keyof typeof Ionicons.glyphMap;

                if (route.name === 'Feed') {
                  iconName = focused ? 'home' : 'home-outline';
                } else if (route.name === 'Creative') {
                  iconName = focused ? 'sparkles' : 'sparkles-outline';
                } else if (route.name === 'Gigs') {
                  iconName = focused ? 'calendar' : 'calendar-outline';
                } else if (route.name === 'Playlists') {
                  iconName = focused ? 'musical-notes' : 'musical-notes-outline';
                } else if (route.name === 'Profile') {
                  iconName = focused ? 'person' : 'person-outline';
                } else {
                  iconName = 'help-outline';
                }

                return <Ionicons name={iconName} size={size} color={color} />;
              },
              tabBarActiveTintColor: '#D1E231',
              tabBarInactiveTintColor: '#666666',
              tabBarStyle: {
                backgroundColor: '#0A0A0A',
                borderTopColor: '#2A2A2A',
                paddingBottom: 5,
                height: 60,
              },
              tabBarLabelStyle: {
                fontSize: 12,
                fontWeight: '500',
              },
              headerStyle: {
                backgroundColor: '#0A0A0A',
                borderBottomColor: '#2A2A2A',
              },
              headerTintColor: '#FFFFFF',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            })}
          >
            <Tab.Screen 
              name="Feed" 
              component={FeedScreen}
              options={{
                headerTitle: 'thecueRoom',
                headerTitleStyle: {
                  fontFamily: 'monospace',
                  fontSize: 18,
                },
              }}
            />
            <Tab.Screen 
              name="Creative" 
              component={CreativeScreen}
              options={{ headerTitle: 'AI Meme Creator' }}
            />
            <Tab.Screen 
              name="Gigs" 
              component={GigsScreen}
              options={{ headerTitle: 'Gig Radar - Bangalore' }}
            />
            <Tab.Screen 
              name="Playlists" 
              component={PlaylistsScreen}
              options={{ headerTitle: 'Weekly Playlists' }}
            />
            <Tab.Screen 
              name="Profile" 
              component={ProfileScreen}
              options={{ headerTitle: 'Profile' }}
            />
          </Tab.Navigator>
        </NavigationContainer>
        <StatusBar style="light" backgroundColor="#0A0A0A" />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
