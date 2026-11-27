
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { Feather } from '@expo/vector-icons';

export default function RegisterScreen({ onBack, onRegister }) {

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState('');

  const canRegister =
    name.trim().length > 0 &&
    email.includes('@') &&
    password.length >= 6 &&
    accepted;

  function handleRegister() {
    if (!canRegister) return;

    onRegister(name.trim());
  }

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
          onPress={onBack}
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

        <Text style={styles.title}>
          Criar conta
        </Text>

        <Text style={styles.subtitle}>
          Comece sua jornada de foco hoje
        </Text>

        <View style={styles.form}>

          <Text style={styles.label}>
            Nome completo
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Jorge Silva"
            placeholderTextColor="#95A1AD"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <Text style={styles.label}>
            E-mail
          </Text>

          <TextInput
            style={styles.input}
            placeholder="joao@email.com"
            placeholderTextColor="#95A1AD"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>
            Criar senha
          </Text>

          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#95A1AD"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <View style={styles.termsRow}>

            <TouchableOpacity
              style={[
                styles.checkbox,
                accepted && styles.checkboxActive,
              ]}
              onPress={() => setAccepted(!accepted)}
            >
              {accepted && (
                <Feather
                  name="check"
                  size={13}
                  color="#FFFFFF"
                />
              )}
            </TouchableOpacity>

            <Text style={styles.termsText}>
              Aceito os{' '}
              <Text
                style={styles.link}
                onPress={() =>
                  setMessage(
                    'Termos e Condições ainda não disponibilizados.'
                  )
                }
              >
                Termos e Condições
              </Text>
            </Text>

          </View>

          <TouchableOpacity
            style={[
              styles.registerButton,
              !canRegister && styles.disabledButton,
            ]}
            disabled={!canRegister}
            onPress={handleRegister}
          >
            <Text style={styles.buttonText}>
              Criar conta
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
            Já tem conta?
          </Text>

          <TouchableOpacity onPress={onBack}>
            <Text style={styles.loginLink}>
              Entrar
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
    paddingTop: 4,
    paddingBottom: 34,
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 32,
  },

  backText: {
    fontSize: 14,
    color: '#849296',
  },

  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#263B50',
  },

  subtitle: {
    fontSize: 14,
    color: '#849296',
    marginTop: 6,
  },

  form: {
    marginTop: 34,
    width: '100%',
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#263B50',
    marginBottom: 8,
  },

  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#D9EFE2',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    fontSize: 14,
    color: '#263B50',
    marginBottom: 18,
    outlineStyle: 'none',
  },

  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 2,
    marginBottom: 24,
  },

  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D9EFE2',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkboxActive: {
    backgroundColor: '#22A65E',
    borderColor: '#22A65E',
  },

  termsText: {
    flex: 1,
    color: '#849296',
    fontSize: 14,
  },

  link: {
    color: '#22A65E',
    fontWeight: '600',
  },

  registerButton: {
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
    shadowOpacity: 0.20,
    shadowRadius: 5,
    elevation: 3,
  },

  disabledButton: {
    backgroundColor: '#93D6B5',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },

  spacer: {
    flexGrow: 1,
    minHeight: 40,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  footerText: {
    color: '#849296',
    fontSize: 14,
  },

  loginLink: {
    color: '#22A65E',
    fontSize: 15,
    fontWeight: '700',
  },

  message: {
    color: '#849296',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 16,
  },

});
