
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function SplashScreen() {
  return (
    <View style={styles.container}>

      <View style={styles.content}>

        <View style={styles.logo}>
          <MaterialCommunityIcons
            name="leaf"
            size={40}
            color="#FFFFFF"
          />
        </View>

        <Text style={styles.title}>
          Focus Day
        </Text>

        <Text style={styles.subtitle}>
          Sua rotina em foco
        </Text>

      </View>

      <View style={styles.pagination}>
        <View style={styles.activeDot} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#22A65E',
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: {
    alignItems: 'center',
  },

  logo: {
    width: 80,
    height: 80,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.20)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 4,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '800',
  },

  subtitle: {
    color: '#D5F0E1',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
  },

  pagination: {
    position: 'absolute',
    bottom: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  activeDot: {
    width: 24,
    height: 6,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
});
