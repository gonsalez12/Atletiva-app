import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const router = useRouter();

  useEffect(() => {
    const timeout = setTimeout(() => router.replace('/login'), 5000);
    return () => clearTimeout(timeout);
  }, [router]);

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brand}>
          <Image
            source={require('../../assets/images/logo.webp')}
            style={styles.logo}
            contentFit="contain"
            accessible={false}
          />
          <View style={styles.copy}>
            <Text accessibilityRole="header" style={styles.title}>
              Atletiva
            </Text>
            <Text style={styles.subtitle}>Evolua no seu ritmo</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  brand: {
    width: '100%',
    maxWidth: 408,
    alignItems: 'center',
    gap: 16,
  },
  logo: {
    width: 192,
    maxWidth: '100%',
    aspectRatio: 477 / 481,
  },
  copy: {
    alignSelf: 'stretch',
    gap: 4,
  },
  title: {
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.25,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: '#A8ABB7',
    textAlign: 'center',
  },
});
