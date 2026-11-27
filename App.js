
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Platform,
  StatusBar,
  useWindowDimensions,
} from 'react-native';

import { Feather } from '@expo/vector-icons';

import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import RegisterScreen from './src/screens/RegisterScreen';

export default function App() {

  const [screen, setScreen] = useState('splash');
  const [userName, setUserName] = useState('Jorge');

  const { width, height } = useWindowDimensions();

  const isWeb = Platform.OS === 'web';
  const showFrame = isWeb && width >= 450;
  const isSplash = screen === 'splash';

  const phoneHeight = Math.min(height - 24, 866);

  useEffect(() => {
    const timer = setTimeout(() => {
      setScreen('login');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const statusColor = isSplash
    ? '#FFFFFF'
    : '#263B50';

  return (
    <View style={styles.container}>

      <View
        style={[
          styles.phone,
          showFrame
            ? [
                styles.phoneFrame,
                {
                  height: phoneHeight,
                  width: 412,
                },
              ]
            : styles.fullScreen,
        ]}
      >

        <View
          style={[
            styles.display,
            showFrame && styles.roundedDisplay,
            {
              backgroundColor: isSplash
                ? '#22A65E'
                : '#F5F8F6',
            },
          ]}
        >

          <StatusBar
            barStyle={
              isSplash
                ? 'light-content'
                : 'dark-content'
            }
          />

         

          <View style={styles.screenContent}>

            {screen === 'splash' && (
              <SplashScreen />
            )}

            {screen === 'login' && (
              <LoginScreen
                onLogin={() => setScreen('home')}
                onRegister={() => setScreen('register')}
              />
            )}

            {screen === 'register' && (
              <RegisterScreen
                onBack={() => setScreen('login')}
                onRegister={(name) => {
                  setUserName(name.split(' ')[0]);
                  setScreen('login');
                }}
              />
            )}

            {screen === 'home' && (
              <HomeScreen
                userName={userName}
                onLogout={() => setScreen('login')}
              />
            )}

          </View>

        </View>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E7EDE7',
  },

  phone: {
    position: 'relative',
  },

  phoneFrame: {
    padding: 9,
    backgroundColor: '#171717',
    borderRadius: 58,
    borderWidth: 2,
    borderColor: '#303030',

    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 18,
    },
    shadowOpacity: 0.23,
    shadowRadius: 30,

    elevation: 20,
  },

  fullScreen: {
    flex: 1,
    width: '100%',
    height: '100%',
  },

  display: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
  },

  roundedDisplay: {
    borderRadius: 46,
  },

  screenContent: {
    flex: 1,
    width: '100%',
    minHeight: 0,
    alignSelf: 'stretch',
  },

  statusBar: {
    height: 46,
    width: '100%',
    paddingHorizontal: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
  },

  clock: {
    fontSize: 12,
    fontWeight: '700',
  },

  dynamicIsland: {
    position: 'absolute',
    top: 8,
    left: '50%',
    marginLeft: -56,
    width: 112,
    height: 28,
    borderRadius: 20,
    backgroundColor: '#000000',
  },

});
