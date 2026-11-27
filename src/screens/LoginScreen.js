
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

import {
  Feather,
  MaterialCommunityIcons,
} from '@expo/vector-icons';

 export default function LoginScreen({ onLogin, onRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');

  function handleLogin() {
    if (!email.trim() || !password.trim()) {
      setMessage('Preencha o e-mail e a senha.');
      return;
    }

    setMessage('');
    onLogin();
  }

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
            onPress={() =>
              setMessage(
                'Recuperação de senha ainda não integrada.'
              )
            }
          >
            <Text style={styles.link}>
              Esqueci minha senha
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginButton}
            activeOpacity={0.8}
            onPress={handleLogin}
          >
            <Text style={styles.loginText}>
              Entrar
            </Text>
          </TouchableOpacity>

          <View style={styles.divider}>

            <View style={styles.line} />

            <Text style={styles.dividerText}>
              ou continue com
            </Text>

            <View style={styles.line} />

          </View>

          <TouchableOpacity
            style={styles.googleButton}
            activeOpacity={0.8}
            onPress={() =>
              setMessage(
                'Login com Google ainda não integrado.'
              )
            }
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

          
<TouchableOpacity onPress={onRegister}>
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
});
