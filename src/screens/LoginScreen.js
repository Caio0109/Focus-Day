import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Platform,
} from 'react-native';

import {
  Feather,
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import { supabase } from '../services/supabase';

export default function LoginScreen({ onLogin, onRegister }) {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [success, setSuccess] = useState(false);

  function openRecovery() {
    setRecovering(true);
    setMessage('');
    setSuccess(false);
  }

  function backToLogin() {
    setRecovering(false);
    setMessage('');
    setSuccess(false);
    setPassword('');
  }

  // Login com e-mail e senha

  async function handleLogin() {

    if (!email.trim() || !password) {
      setSuccess(false);
      setMessage('Preencha o e-mail e a senha.');
      return;
    }

    setLoading(true);
    setMessage('');
    setSuccess(false);

    try {

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

      if (error) {

        if (error.message.includes('Invalid login credentials')) {
          setMessage('E-mail ou senha incorretos.');
        } else if (error.message.includes('Email not confirmed')) {
          setMessage('Confirme seu e-mail antes de entrar.');
        } else {
          setMessage('Não foi possível entrar. Tente novamente.');
        }

        return;
      }

      if (data.session && data.user) {
        onLogin(data.user);
      }

    } catch (error) {

      setMessage('Erro de conexão. Tente novamente.');

    } finally {

      setLoading(false);

    }
  }

  // Login com Google

  async function handleGoogleLogin() {

    setMessage('');
    setSuccess(false);

    if (Platform.OS !== 'web') {
      setMessage(
        'O login Google no celular ainda precisa ser configurado.'
      );
      return;
    }

    setLoading(true);

    try {

      const { error } =
        await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: window.location.origin,
            queryParams: {
              prompt: 'select_account',
            },
          },
        });

      if (error) {
        throw error;
      }

    } catch (error) {

      setMessage('Erro Google: ' + error.message);

    } finally {

      setLoading(false);

    }
  }

  // Recuperação de senha

  async function handleForgotPassword() {

    setMessage('');
    setSuccess(false);

    if (!email.trim()) {
      setMessage('Informe seu e-mail para recuperar a senha.');
      return;
    }

    const validEmail =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    if (!validEmail) {
      setMessage('Informe um e-mail válido.');
      return;
    }

    if (Platform.OS !== 'web') {
      setMessage(
        'A recuperação de senha no celular ainda precisa ser configurada.'
      );
      return;
    }

    setLoading(true);

    try {

      const { error } =
        await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo:
              window.location.origin + '/?recovery=true',
          }
        );

      if (error) {

        if (error.status === 429) {
          setMessage(
            'Aguarde alguns instantes antes de solicitar outro e-mail.'
          );
        } else {
          setMessage(
            'Não foi possível enviar o e-mail de recuperação. Tente novamente.'
          );
        }

        return;
      }

      setSuccess(true);

      setMessage(
        'Se o e-mail estiver cadastrado, você receberá um link para redefinir sua senha. Confira também a caixa de spam.'
      );

    } catch (error) {

      setMessage('Erro de conexão. Tente novamente.');

    } finally {

      setLoading(false);

    }
  }

  // Tela de solicitação de recuperação

  if (recovering) {

    return (
      <View style={styles.container}>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          <TouchableOpacity
            style={styles.backButton}
            onPress={backToLogin}
            disabled={loading}
          >
            <Feather
              name="arrow-left"
              size={20}
              color="#849296"
            />

            <Text style={styles.backText}>
              Voltar
            </Text>
          </TouchableOpacity>

          <View style={styles.header}>

            <View style={styles.logo}>
              <Feather
                name="lock"
                size={27}
                color="#FFFFFF"
              />
            </View>

            <Text style={styles.title}>
              Recuperar senha
            </Text>

            <Text style={styles.recoverySubtitle}>
              Informe o e-mail cadastrado para receber
              as instruções de recuperação.
            </Text>

          </View>

          <View style={styles.form}>

            <Text style={styles.label}>
              E-mail
            </Text>

            <TextInput
              style={styles.input}
              placeholder="seu@email.com"
              placeholderTextColor="#95A1AD"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoCorrect={false}
              editable={!loading}
            />

            <TouchableOpacity
              style={[
                styles.loginButton,
                loading && styles.disabledButton,
              ]}
              activeOpacity={0.8}
              onPress={handleForgotPassword}
              disabled={loading}
            >

              {loading ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Text style={styles.loginText}>
                  Enviar link de recuperação
                </Text>
              )}

            </TouchableOpacity>

            {message !== '' && (

              <View
                style={[
                  styles.messageBox,
                  success
                    ? styles.successBox
                    : styles.errorBox,
                ]}
              >

                <Feather
                  name={
                    success
                      ? 'check-circle'
                      : 'alert-circle'
                  }
                  size={20}
                  color={
                    success
                      ? '#22A65E'
                      : '#E05252'
                  }
                />

                <Text
                  style={[
                    styles.recoveryMessage,
                    {
                      color: success
                        ? '#22A65E'
                        : '#E05252',
                    },
                  ]}
                >
                  {message}
                </Text>

              </View>

            )}

            <TouchableOpacity
              style={styles.returnButton}
              onPress={backToLogin}
              disabled={loading}
            >
              <Text style={styles.link}>
                Voltar para o login
              </Text>
            </TouchableOpacity>

          </View>

        </ScrollView>

      </View>
    );
  }

  // Tela principal de login

  return (
    <View style={styles.container}>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        <View style={styles.header}>

          <View style={styles.logo}>
            <MaterialCommunityIcons
              name="leaf"
              size={30}
              color="#FFFFFF"
            />
          </View>

          <Text style={styles.title}>
            Focus Day
          </Text>

          <Text style={styles.subtitle}>
            Bem-vindo de volta!
          </Text>

        </View>

        <View style={styles.form}>

          <Text style={styles.label}>
            E-mail
          </Text>

          <TextInput
            style={styles.input}
            placeholder="seu@email.com"
            placeholderTextColor="#95A1AD"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoCorrect={false}
            editable={!loading}
          />

          <Text style={styles.label}>
            Senha
          </Text>

          <View style={styles.passwordBox}>

            <TextInput
              style={styles.passwordInput}
              placeholder="••••••••"
              placeholderTextColor="#95A1AD"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />

            <TouchableOpacity
              onPress={() =>
                setShowPassword(!showPassword)
              }
            >
              <Feather
                name={
                  showPassword
                    ? 'eye-off'
                    : 'eye'
                }
                size={17}
                color="#849296"
              />
            </TouchableOpacity>

          </View>

          <TouchableOpacity
            style={styles.forgotButton}
            onPress={openRecovery}
            disabled={loading}
          >
            <Text style={styles.link}>
              Esqueci minha senha
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.loginButton,
              loading && styles.disabledButton,
            ]}
            activeOpacity={0.8}
            onPress={handleLogin}
            disabled={loading}
          >

            {loading ? (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />
            ) : (
              <Text style={styles.loginText}>
                Entrar
              </Text>
            )}

          </TouchableOpacity>

          <View style={styles.divider}>

            <View style={styles.line} />

            <Text style={styles.dividerText}>
              ou continue com
            </Text>

            <View style={styles.line} />

          </View>

          <TouchableOpacity
            style={[
              styles.googleButton,
              loading && styles.disabledButton,
            ]}
            activeOpacity={0.8}
            onPress={handleGoogleLogin}
            disabled={loading}
          >

            <Text style={styles.googleIcon}>
              G
            </Text>

            <Text style={styles.googleText}>
              Entrar com Google
            </Text>

          </TouchableOpacity>

          {message !== '' && (
            <Text style={styles.message}>
              {message}
            </Text>
          )}

        </View>

        <View style={styles.spacer} />

        <View style={styles.footer}>

          <Text style={styles.footerText}>
            Não tem conta?
          </Text>

          <TouchableOpacity
            onPress={onRegister}
            disabled={loading}
          >
            <Text style={styles.register}>
              Cadastre-se
            </Text>
          </TouchableOpacity>

        </View>

      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#F5F8F6',
  },

  scroll: {
    flex: 1,
    width: '100%',
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingTop: 10,
    paddingBottom: 34,
  },

  header: {
    alignItems: 'center',
    marginBottom: 40,
  },

  logo: {
    width: 56,
    height: 56,
    borderRadius: 17,
    backgroundColor: '#22A65E',
    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: '#22A65E',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 5,

    elevation: 4,
  },

  title: {
    color: '#263B50',
    fontSize: 24,
    fontWeight: '800',
    marginTop: 10,
  },

  subtitle: {
    color: '#849296',
    fontSize: 14,
    marginTop: 10,
  },

  recoverySubtitle: {
    color: '#849296',
    fontSize: 14,
    marginTop: 12,
    lineHeight: 22,
    textAlign: 'center',
  },

  form: {
    width: '100%',
  },

  label: {
    color: '#263B50',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },

  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#D9EFE2',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#263B50',
    marginBottom: 18,
    outlineStyle: 'none',
  },

  passwordBox: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#D9EFE2',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },

  passwordInput: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    color: '#263B50',
    outlineStyle: 'none',
  },

  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: 14,
    marginBottom: 24,
  },

  link: {
    fontSize: 14,
    color: '#22A65E',
    fontWeight: '600',
  },

  loginButton: {
    height: 56,
    backgroundColor: '#22A65E',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: '#22A65E',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 5,

    elevation: 3,
  },

  loginText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 22,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#D9EFE2',
  },

  dividerText: {
    fontSize: 12,
    color: '#849296',
  },

  googleButton: {
    height: 50,
    borderWidth: 1,
    borderColor: '#D9EFE2',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,

    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 3,

    elevation: 2,
  },

  googleIcon: {
    fontSize: 23,
    fontWeight: '800',
    color: '#4285F4',
  },

  googleText: {
    color: '#263B50',
    fontSize: 14,
    fontWeight: '600',
  },

  spacer: {
    flexGrow: 1,
    minHeight: 40,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },

  footerText: {
    color: '#849296',
    fontSize: 14,
  },

  register: {
    color: '#22A65E',
    fontSize: 15,
    fontWeight: '700',
  },

  message: {
    fontSize: 13,
    color: '#849296',
    textAlign: 'center',
    marginTop: 16,
  },

  disabledButton: {
    opacity: 0.6,
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 35,
    marginTop: 10,
  },

  backText: {
    color: '#849296',
    fontSize: 14,
    fontWeight: '600',
  },

  returnButton: {
    alignItems: 'center',
    marginTop: 26,
  },

  messageBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 20,
  },

  successBox: {
    backgroundColor: '#E8F5EB',
    borderColor: '#C8E9D6',
  },

  errorBox: {
    backgroundColor: '#FFF0F0',
    borderColor: '#FFC4C4',
  },

  recoveryMessage: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },

});