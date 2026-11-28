import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import { Feather } from '@expo/vector-icons';

import { supabase } from '../services/supabase';

export default function ResetPasswordScreen({
  onBack,
  onSuccess,
  recoveryReady,
}) {

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleResetPassword() {

    setMessage('');

    if (!recoveryReady) {
      setMessage(
        'Link inválido ou expirado. Solicite um novo link.'
      );
      return;
    }

    if (!password || !confirmPassword) {
      setMessage('Preencha todos os campos.');
      return;
    }

    if (password.length < 8) {
      setMessage(
        'A senha deve ter pelo menos 8 caracteres.'
      );
      return;
    }

    if (password !== confirmPassword) {
      setMessage('As senhas não coincidem.');
      return;
    }

    setLoading(true);

    try {

      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !data.session) {
        setMessage(
          'Sua sessão de recuperação expirou. Solicite um novo link.'
        );
        return;
      }

      const { error } =
        await supabase.auth.updateUser({
          password: password,
        });

      if (error) {

        if (error.code === 'same_password') {
          setMessage(
            'Escolha uma senha diferente da anterior.'
          );
        } else {
          setMessage(
            'Não foi possível alterar a senha: ' +
            error.message
          );
        }

        return;
      }

      setSuccess(true);
      setPassword('');
      setConfirmPassword('');

      setMessage(
        'Sua senha foi alterada com sucesso!'
      );

    } catch (error) {

      setMessage(
        'Erro de conexão. Tente novamente.'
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

        {!success && (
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
        )}

        <View style={styles.header}>

          <View style={styles.logo}>

            <Feather
              name={
                success
                  ? 'check-circle'
                  : 'lock'
              }
              size={30}
              color="#FFFFFF"
            />

          </View>

          <Text style={styles.title}>
            {success
              ? 'Senha alterada!'
              : 'Nova senha'}
          </Text>

          <Text style={styles.subtitle}>
            {success
              ? 'Agora você pode entrar com sua nova senha.'
              : 'Crie uma nova senha para acessar sua conta no Focus Day.'}
          </Text>

        </View>

        {!success && recoveryReady && (

          <View style={styles.form}>

            <Text style={styles.label}>
              Nova senha
            </Text>

            <View style={styles.passwordBox}>

              <TextInput
                style={styles.passwordInput}
                placeholder="Digite sua nova senha"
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
                  size={18}
                  color="#849296"
                />

              </TouchableOpacity>

            </View>

            <Text style={styles.hint}>
              Utilize pelo menos 8 caracteres.
            </Text>

            <Text style={styles.label}>
              Confirmar nova senha
            </Text>

            <View style={styles.passwordBox}>

              <TextInput
                style={styles.passwordInput}
                placeholder="Confirme sua nova senha"
                placeholderTextColor="#95A1AD"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />

              <TouchableOpacity
                onPress={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword
                  )
                }
              >

                <Feather
                  name={
                    showConfirmPassword
                      ? 'eye-off'
                      : 'eye'
                  }
                  size={18}
                  color="#849296"
                />

              </TouchableOpacity>

            </View>

            <TouchableOpacity
              style={[
                styles.button,
                loading && styles.disabledButton,
              ]}
              onPress={handleResetPassword}
              disabled={loading}
              activeOpacity={0.8}
            >

              {loading ? (

                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />

              ) : (

                <Text style={styles.buttonText}>
                  Alterar senha
                </Text>

              )}

            </TouchableOpacity>

          </View>

        )}

        {!recoveryReady && !success && (

          <View style={styles.errorBox}>

            <Feather
              name="alert-circle"
              size={22}
              color="#E05252"
            />

            <Text style={styles.errorText}>
              O link de recuperação está inválido
              ou expirado. Volte ao login e
              solicite um novo link.
            </Text>

          </View>

        )}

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
              size={22}
              color={
                success
                  ? '#22A65E'
                  : '#E05252'
              }
            />

            <Text
              style={[
                styles.messageText,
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

        {(success || !recoveryReady) && (

          <TouchableOpacity
            style={styles.button}
            onPress={
              success
                ? onSuccess
                : onBack
            }
          >

            <Text style={styles.buttonText}>
              Voltar para o login
            </Text>

          </TouchableOpacity>

        )}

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
    paddingTop: 20,
    paddingBottom: 34,
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 40,
  },

  backText: {
    color: '#849296',
    fontSize: 14,
    fontWeight: '600',
  },

  header: {
    alignItems: 'center',
    marginBottom: 40,
  },

  logo: {
    width: 64,
    height: 64,
    borderRadius: 20,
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
    marginTop: 18,
  },

  subtitle: {
    color: '#849296',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 12,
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

  hint: {
    color: '#849296',
    fontSize: 12,
    marginTop: 8,
    marginBottom: 24,
  },

  button: {
    height: 56,
    backgroundColor: '#22A65E',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 26,

    shadowColor: '#22A65E',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 5,

    elevation: 3,
  },

  buttonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  disabledButton: {
    opacity: 0.6,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: '#FFF0F0',
    borderColor: '#FFC4C4',
  },

  messageText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },

  errorText: {
    flex: 1,
    color: '#E05252',
    fontSize: 13,
    lineHeight: 20,
  },

});