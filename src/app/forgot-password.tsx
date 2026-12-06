import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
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

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [emailFocused, setEmailFocused] = useState(false);
  const [notice, setNotice] = useState('');

  function returnToLogin() {
    router.dismissTo('/login');
  }

  function requestRecovery() {
    setNotice('O envio do link de recuperação ainda não está disponível. Nenhum e-mail foi enviado.');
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
          <Text style={styles.brandName}>Atletiva</Text>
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
                <Text accessibilityRole="header" style={styles.title}>Recuperar senha</Text>
                <Text style={styles.description}>
                  Informe o e-mail da sua conta para receber o link de redefinição.
                </Text>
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
                    returnKeyType="done"
                    onSubmitEditing={requestRecovery}
                    onFocus={() => setEmailFocused(true)}
                    onBlur={() => setEmailFocused(false)}
                    style={[styles.input, emailFocused && styles.focusedInput]}
                  />
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={requestRecovery}
                  style={({ pressed }) => [styles.submitButton, pressed && styles.submitPressed]}
                >
                  <Text style={styles.submitLabel}>Enviar link de recuperação</Text>
                </Pressable>
                {notice ? (
                  <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.description}>
                    {notice}
                  </Text>
                ) : null}
              </View>

              <View style={styles.footer}>
                <Pressable accessibilityRole="button" onPress={returnToLogin} style={styles.linkTarget}>
                  <Text style={styles.link}>Voltar ao login</Text>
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
  backPressed: { backgroundColor: '#191D26' },
  backArrow: { color: '#FFFFFF', fontSize: 24, lineHeight: 28 },
  brandName: { color: '#FFFFFF', fontSize: 18, lineHeight: 24, fontWeight: '600' },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingBottom: 28 },
  panel: { gap: 28 },
  logo: { width: 64, height: 64, alignSelf: 'center' },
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
  submitButton: { minHeight: 52, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#D51F32' },
  submitPressed: { backgroundColor: '#FF303F' },
  submitLabel: { color: '#FFFFFF', fontSize: 14, lineHeight: 18, fontWeight: '600', textAlign: 'center' },
  footer: { alignItems: 'center' },
  linkTarget: { minHeight: 44, justifyContent: 'center' },
  link: { color: '#568DFF', fontSize: 14, lineHeight: 18, fontWeight: '600' },
});
