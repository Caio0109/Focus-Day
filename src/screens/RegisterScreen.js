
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

import { Feather } from '@expo/vector-icons';

import { supabase } from '../services/supabase';

export default function RegisterScreen({ onBack, onRegister }) {

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [isError, setIsError] = useState(false);

  const canRegister =
    name.trim().length > 0 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    password.length >= 6 &&
    accepted &&
    !loading &&
    !registered;

  async function handleRegister() {

    if (loading || registered) return;

    setMessage('');
    setIsError(false);

    // Validação do nome
    if (!name.trim()) {
      setIsError(true);
      setMessage('Informe seu nome completo.');
      return;
    }

    // Validação do e-mail
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setIsError(true);
      setMessage('Informe um e-mail válido.');
      return;
    }

    // Validação da senha
    if (password.length < 6) {
      setIsError(true);
      setMessage('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    // Validação dos termos
    if (!accepted) {
      setIsError(true);
      setMessage('Aceite os Termos e Condições.');
      return;
    }

    setLoading(true);

    console.log('Iniciando cadastro no Supabase...');

    try {

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            full_name: name.trim(),
          },
          ...(Platform.OS === 'web'
            ? {
                emailRedirectTo: window.location.origin,
              }
            : {}),
        },
      });

      // Verificação de erros do Supabase
      if (error) {

        console.error('Erro no cadastro:', error.message);
        console.error('Código do erro:', error.code);
        console.error('Status do erro:', error.status);

        setIsError(true);

        if (error.code === 'user_already_exists') {

          setMessage('Este e-mail já está cadastrado.');

        } else if (error.code === 'weak_password') {

          setMessage('Escolha uma senha mais forte.');

        } else if (error.code === 'email_address_invalid') {

          setMessage('Informe um e-mail válido.');

        } else if (error.code === 'email_address_not_authorized') {

          setMessage('O Supabase não autorizou o envio de e-mail para este endereço.');

        } else if (error.code === 'over_email_send_rate_limit') {

          setMessage('Limite de envio de e-mails atingido. Aguarde alguns minutos.');

        } else if (error.code === 'signup_disabled') {

          setMessage('O cadastro de novos usuários está desabilitado.');

        } else if (error.message.includes('Invalid API key')) {

          setMessage('A chave de API do Supabase está incorreta.');

        } else {

          setMessage('Erro no cadastro: ' + error.message);

        }

        return;
      }

      if (!data.user) {
        setIsError(true);
        setMessage('Não foi possível concluir o cadastro.');
        return;
      }

      console.log('Solicitação de cadastro concluída.');

      setRegistered(true);
      setPassword('');

      // Cadastro com sessão ativa
      if (data.session) {

        console.log('Sessão criada com sucesso.');

        setMessage('Conta criada com sucesso!');

        return;
      }

      // Cadastro com confirmação de e-mail
      setMessage(
        'Verifique seu e-mail para confirmar o cadastro. Caso já tenha uma conta, tente entrar.'
      );

    } catch (error) {

      console.error('Erro de conexão:', error.message);

      setIsError(true);

      setMessage(
        'Erro de conexão: ' + error.message
      );

    } finally {

      setLoading(false);

    }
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
            editable={!loading && !registered}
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
            autoCorrect={false}
            editable={!loading && !registered}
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
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading && !registered}
          />

          <View style={styles.termsRow}>

            <TouchableOpacity
              style={[
                styles.checkbox,
                accepted && styles.checkboxActive,
              ]}
              onPress={() => setAccepted(!accepted)}
              disabled={loading || registered}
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
                onPress={() => {
                  setIsError(false);
                  setMessage(
                    'Termos e Condições ainda não disponibilizados.'
                  );
                }}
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
            disabled={loading || registered}
            onPress={handleRegister}
            activeOpacity={0.8}
          >

            {loading ? (

              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />

            ) : (

              <Text style={styles.buttonText}>
                {registered
                  ? 'Cadastro concluído'
                  : 'Criar conta'}
              </Text>

            )}

          </TouchableOpacity>

          {message !== '' && (

            <Text
              style={[
                styles.message,
                isError
                  ? styles.errorMessage
                  : styles.successMessage,
              ]}
            >
              {message}
            </Text>

          )}

          {registered && (

            <TouchableOpacity
              style={styles.successButton}
              onPress={() => onRegister(name.trim())}
            >

              <Text style={styles.loginLink}>
                Ir para o login
              </Text>

            </TouchableOpacity>

          )}

        </View>

        <View style={styles.spacer} />

        <View style={styles.footer}>

          <Text style={styles.footerText}>
            Já tem conta?
          </Text>

          <TouchableOpacity
            onPress={onBack}
            disabled={loading}
          >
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
    fontSize: 13,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 20,
  },

  errorMessage: {
    color: '#DC2626',
  },

  successMessage: {
    color: '#22A65E',
  },

  successButton: {
    alignItems: 'center',
    marginTop: 20,
  },

});
