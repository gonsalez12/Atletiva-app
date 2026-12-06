import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SignupScreen() {
  const router = useRouter();
  const emailInput = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [focusedField, setFocusedField] = useState<'name' | 'email' | 'password' | null>(null);
  const [notice, setNotice] = useState('');

  function returnToLogin() {
    router.dismissTo('/login');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />
      <View style={styles.page}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voltar ao login"
            onPress={returnToLogin}
            style={({ pressed }) => [styles.backButton, pressed && styles.backPressed]}
          >
            <Text accessible={false} style={styles.backArrow}>←</Text>
          </Pressable>
        </View>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            <View style={styles.panel}>
              <Image
                source={require('../../assets/images/logo.webp')}
                contentFit="contain"
                accessibilityLabel="Logo Atletiva"
                style={styles.logo}
              />
              <View style={styles.field}>
                <Text accessibilityRole="header" style={styles.title}>Criar conta</Text>
                <Text style={styles.description}>
                  Comece a registrar seus treinos em poucos segundos
                </Text>
              </View>

              <View style={styles.form}>
                <View style={styles.field}>
                  <Text style={styles.label}>Nome completo</Text>
                  <TextInput
                    accessibilityLabel="Nome completo"
                    placeholder="Como você quer ser chamado"
                    placeholderTextColor="#A8ABB7"
                    autoComplete="name"
                    textContentType="name"
                    autoCapitalize="words"
                    returnKeyType="next"
                    onSubmitEditing={() => emailInput.current?.focus()}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    style={[styles.input, focusedField === 'name' && styles.focusedInput]}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>E-mail</Text>
                  <TextInput
                    ref={emailInput}
                    accessibilityLabel="E-mail"
                    placeholder="seuemail@exemplo.com"
                    placeholderTextColor="#A8ABB7"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="next"
                    onSubmitEditing={() => passwordInput.current?.focus()}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    style={[styles.input, focusedField === 'email' && styles.focusedInput]}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Senha</Text>
                  <View style={[
                    styles.passwordContainer,
                    focusedField === 'password' && styles.focusedInput,
                  ]}>
                    <TextInput
                      ref={passwordInput}
                      accessibilityLabel="Senha"
                      placeholder="Mínimo de 8 caracteres"
                      placeholderTextColor="#A8ABB7"
                      secureTextEntry={!passwordVisible}
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="new-password"
                      textContentType="newPassword"
                      returnKeyType="done"
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      style={styles.passwordInput}
                    />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={passwordVisible ? 'Ocultar senha' : 'Mostrar senha'}
                      onPress={() => setPasswordVisible((visible) => !visible)}
                      style={styles.visibilityButton}
                    >
                      <Text style={styles.visibilityLabel}>
                        {passwordVisible ? 'Ocultar' : 'Mostrar'}
                      </Text>
                    </Pressable>
                  </View>
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => setNotice('A criação de conta ainda não está disponível.')}
                  style={({ pressed }) => [styles.submitButton, pressed && styles.submitPressed]}
                >
                  <Text style={styles.submitLabel}>Criar conta</Text>
                </Pressable>
                {notice ? (
                  <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.description}>
                    {notice}
                  </Text>
                ) : null}
              </View>

              <View style={styles.footer}>
                <Text style={styles.description}>Já tem conta?</Text>
                <Pressable accessibilityRole="button" onPress={returnToLogin} style={styles.linkTarget}>
                  <Text style={styles.link}>Entrar</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B0D12' },
  page: { flex: 1, width: '100%', maxWidth: 448, alignSelf: 'center' },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
  backPressed: { backgroundColor: '#191D26' },
  backArrow: { color: '#FFFFFF', fontSize: 24, lineHeight: 28 },
  logo: { width: 64, height: 64, alignSelf: 'center' },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingBottom: 28 },
  panel: { gap: 28 },
  title: { color: '#FFFFFF', fontSize: 28, lineHeight: 34, letterSpacing: -0.25, fontWeight: '700' },
  description: { color: '#A8ABB7', fontSize: 14, lineHeight: 20 },
  form: { gap: 16 },
  field: { gap: 4 },
  label: { color: '#FFFFFF', fontSize: 12, lineHeight: 16, letterSpacing: 0.2, fontWeight: '600' },
  input: {
    minHeight: 48, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12,
    borderWidth: 1, borderColor: '#2C303A', backgroundColor: '#191D26',
    color: '#FFFFFF', fontSize: 14,
  },
  focusedInput: { borderColor: '#387EFF' },
  passwordContainer: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 12,
    borderWidth: 1, borderColor: '#2C303A', backgroundColor: '#191D26',
  },
  passwordInput: { flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: 12, paddingVertical: 8, color: '#FFFFFF', fontSize: 14 },
  visibilityButton: { minHeight: 48, minWidth: 48, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  visibilityLabel: { color: '#A8ABB7', fontSize: 12, fontWeight: '600' },
  submitButton: { minHeight: 52, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#D51F32' },
  submitPressed: { backgroundColor: '#FF303F' },
  submitLabel: { color: '#FFFFFF', fontSize: 14, lineHeight: 18, fontWeight: '600' },
  footer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', columnGap: 4 },
  linkTarget: { minHeight: 44, justifyContent: 'center' },
  link: { color: '#568DFF', fontSize: 14, lineHeight: 18, fontWeight: '600' },
});
