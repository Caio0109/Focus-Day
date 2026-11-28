import React, { useState, useEffect } from 'react';

import {
  View,
  StyleSheet,
  Platform,
  StatusBar,
  useWindowDimensions,
  Alert,
} from 'react-native';

import { supabase } from './src/services/supabase';

import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';

function isRecoveryLink() {

  if (Platform.OS !== 'web') {
    return false;
  }

  const url = new URL(window.location.href);

  const hash = new URLSearchParams(
    url.hash.replace(/^#/, '')
  );

  return (
    url.searchParams.get('recovery') === 'true' ||
    url.searchParams.get('type') === 'recovery' ||
    hash.get('type') === 'recovery'
  );
}

function clearRecoveryUrl() {

  if (Platform.OS !== 'web') return;

  const url = new URL(window.location.href);

  url.searchParams.delete('recovery');
  url.searchParams.delete('code');
  url.searchParams.delete('type');
  url.searchParams.delete('error');
  url.searchParams.delete('error_code');
  url.searchParams.delete('error_description');

  url.hash = '';

  window.history.replaceState(
    {},
    document.title,
    url.pathname + url.search
  );
}

export default function App() {

  const [screen, setScreen] = useState('splash');
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);

  const [recoveryMode, setRecoveryMode] =
    useState(isRecoveryLink);

  const [recoveryReady, setRecoveryReady] =
    useState(false);

  const [splashFinished, setSplashFinished] =
    useState(false);

  const { width, height } = useWindowDimensions();

  const isWeb = Platform.OS === 'web';
  const showFrame = isWeb && width >= 450;
  const isSplash = screen === 'splash';

  const phoneHeight = Math.min(height - 24, 866);

  // Verificar sessão do usuário

  useEffect(() => {

    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {

        if (!active) return;

        setSession(currentSession);

        // Detectar recuperação de senha

        if (event === 'PASSWORD_RECOVERY') {

          setRecoveryMode(true);

          setRecoveryReady(
            Boolean(currentSession)
          );

          setReady(true);

          return;
        }

        if (event === 'INITIAL_SESSION') {
          setReady(true);
        }

        if (event === 'SIGNED_OUT') {
          setRecoveryReady(false);
        }

      }
    );

    return () => {

      active = false;

      subscription.unsubscribe();

    };

  }, []);

  // Tempo de exibição da Splash Screen

  useEffect(() => {

    const timer = setTimeout(() => {

      setSplashFinished(true);

    }, 2500);

    return () => clearTimeout(timer);

  }, []);

  // Direcionar conforme a autenticação

  useEffect(() => {

    if (!ready || !splashFinished) return;

    // A recuperação tem prioridade sobre a Home

    if (recoveryMode) {

      setScreen('resetPassword');

      return;
    }

    setScreen(
      session ? 'home' : 'login'
    );

  }, [
    session?.user?.id,
    ready,
    splashFinished,
    recoveryMode,
  ]);

  // Obter o nome do usuário cadastrado

  const user = session?.user;

  const fullName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Usuário';

  const userName =
    fullName.trim().split(' ')[0];

  // Exibir mensagem de erro

  function showError(message) {

    if (Platform.OS === 'web') {

      window.alert(message);

    } else {

      Alert.alert('Erro', message);

    }
  }

  // Encerrar sessão

  async function handleLogout() {

    try {

      const { error } =
        await supabase.auth.signOut({
          scope: 'local',
        });

      if (error) throw error;

      setSession(null);
      setRecoveryMode(false);
      setRecoveryReady(false);

      clearRecoveryUrl();

      setScreen('login');

    } catch (error) {

      console.error(
        'Erro ao sair:',
        error.message
      );

      showError(
        'Não foi possível sair da conta.'
      );

    }
  }

  // Finalizar recuperação de senha

  async function finishRecovery() {

    try {

      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      if (data.session) {

        const { error } =
          await supabase.auth.signOut({
            scope: 'local',
          });

        if (error) throw error;

      }

      clearRecoveryUrl();

      setSession(null);
      setRecoveryMode(false);
      setRecoveryReady(false);
      setScreen('login');

    } catch (error) {

      console.error(
        'Erro ao finalizar recuperação:',
        error.message
      );

      showError(
        'Não foi possível retornar ao login. Tente novamente.'
      );

    }
  }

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

                onLogin={async () => {

                  const { data, error } =
                    await supabase.auth.getSession();

                  if (!error && data.session) {

                    setSession(data.session);

                    setScreen('home');

                  }

                }}

                onRegister={() =>
                  setScreen('register')
                }

              />
            )}

            {screen === 'register' && (
              <RegisterScreen

                onBack={() =>
                  setScreen('login')
                }

                onRegister={() => {

                  setScreen('login');

                }}

              />
            )}

            {screen === 'resetPassword' && (

              <ResetPasswordScreen

                recoveryReady={
                  recoveryReady && Boolean(session)
                }

                onBack={finishRecovery}

                onSuccess={finishRecovery}

              />

            )}

            {screen === 'home' &&
              session &&
              !recoveryMode && (

              <HomeScreen

                key={user.id}

                userName={userName}

                onLogout={handleLogout}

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