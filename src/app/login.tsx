import { Image } from 'expo-image';
import { Stack } from 'expo-router';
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

export default function LoginScreen() {
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [notice, setNotice] = useState('');

  return (
    <SafeAreaView style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />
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
            <View style={styles.header}>
              <View style={styles.brand}>
                <Image
                  source={require('../../assets/images/logo.webp')}
                  contentFit="contain"
                  style={styles.logo}
                  accessible={false}
                />
                <Text style={styles.brandName}>Atletiva</Text>
              </View>
              <View style={styles.field}>
                <Text accessibilityRole="header" style={styles.title}>
                  Entrar na conta
                </Text>
                <Text style={styles.description}>Acesse seus treinos e histórico</Text>
              </View>
            </View>

            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.label}>E-mail</Text>
                <TextInput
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
                <View style={styles.passwordHeading}>
                  <Text style={styles.label}>Senha</Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setNotice('A recuperação de senha ainda não está disponível.')}
                    style={styles.linkTarget}
                  >
                    <Text style={styles.smallLink}>Esqueci minha senha</Text>
                  </Pressable>
                </View>
                <View style={[
                  styles.passwordContainer,
                  focusedField === 'password' && styles.focusedInput,
                ]}>
                  <TextInput
                    ref={passwordInput}
                    accessibilityLabel="Senha"
                    placeholder="Sua senha"
                    placeholderTextColor="#A8ABB7"
                    secureTextEntry={!passwordVisible}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="current-password"
                    textContentType="password"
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
                onPress={() => setNotice('O acesso à conta ainda não está disponível.')}
                style={({ pressed }) => [styles.submitButton, pressed && styles.submitPressed]}
              >
                <Text style={styles.submitLabel}>Entrar</Text>
              </Pressable>
              {notice ? (
                <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.notice}>
                  {notice}
                </Text>
              ) : null}
            </View>

            <View style={styles.footer}>
              <Text style={styles.description}>Não tem conta?</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setNotice('A criação de conta ainda não está disponível.')}
                style={styles.linkTarget}
              >
                <Text style={styles.link}>Criar conta</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B0D12' },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 28 },
  panel: { width: '100%', maxWidth: 408, gap: 28 },
  header: { gap: 16 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 36, aspectRatio: 477 / 481 },
  brandName: { color: '#FFFFFF', fontSize: 18, lineHeight: 24, fontWeight: '600' },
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
  passwordHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 8 },
  passwordContainer: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 12,
    borderWidth: 1, borderColor: '#2C303A', backgroundColor: '#191D26',
  },
  passwordInput: { flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: 12, paddingVertical: 8, color: '#FFFFFF', fontSize: 14 },
  visibilityButton: { minHeight: 48, minWidth: 48, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  visibilityLabel: { color: '#A8ABB7', fontSize: 12, fontWeight: '600' },
  linkTarget: { minHeight: 44, justifyContent: 'center' },
  smallLink: { color: '#568DFF', fontSize: 12, lineHeight: 16, fontWeight: '600' },
  link: { color: '#568DFF', fontSize: 14, lineHeight: 18, fontWeight: '600' },
  submitButton: { minHeight: 52, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#D51F32' },
  submitPressed: { backgroundColor: '#FF303F' },
  submitLabel: { color: '#FFFFFF', fontSize: 14, lineHeight: 18, fontWeight: '600' },
  notice: { color: '#A8ABB7', fontSize: 14, lineHeight: 20 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', columnGap: 4 },
});
