import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import {
  formatKzPhoneDisplay,
  normalizeKzPhone,
  validateEmailStrict,
  validateKzPhone11,
  validatePasswordStrict,
} from '../utils/authValidation';

export default function LoginScreen({ navigation }: any) {
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('77');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = () => {
    if (mode === 'email') {
      const emailErr = validateEmailStrict(email);
      if (emailErr) {
        setErrorMsg(emailErr);
        return;
      }
    } else {
      const phoneErr = validateKzPhone11(phoneDigits);
      if (phoneErr) {
        setErrorMsg(phoneErr);
        return;
      }
    }

    const passErr = validatePasswordStrict(password);
    if (passErr) {
      setErrorMsg(passErr);
      return;
    }

    setErrorMsg(null);
    navigation?.navigate?.('Verification', {
      email: mode === 'email' ? email.trim() : undefined,
      phone: mode === 'phone' ? formatKzPhoneDisplay(phoneDigits) : undefined,
      purpose: 'login-2fa',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity onPress={() => navigation?.navigate?.('Home')}>
          <Text style={styles.backText}>← В меню FooDe</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Вход в аккаунт</Text>
        <Text style={styles.subtitle}>Двухфакторная защита активна для всех входов</Text>

        <View style={styles.switchRow}>
          <TouchableOpacity
            style={[styles.switchBtn, mode === 'email' && styles.switchBtnActive]}
            onPress={() => {
              setMode('email');
              setErrorMsg(null);
            }}
          >
            <Text style={[styles.switchText, mode === 'email' && styles.switchTextActive]}>
              По почте
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.switchBtn, mode === 'phone' && styles.switchBtnActive]}
            onPress={() => {
              setMode('phone');
              setErrorMsg(null);
            }}
          >
            <Text style={[styles.switchText, mode === 'phone' && styles.switchTextActive]}>
              По номеру КЗ (11 цифр)
            </Text>
          </TouchableOpacity>
        </View>

        {errorMsg && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {errorMsg}</Text>
          </View>
        )}

        {mode === 'email' ? (
          <>
            <Text style={styles.label}>Электронная почта</Text>
            <TextInput
              style={styles.input}
              placeholder="name@example.com"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </>
        ) : (
          <>
            <Text style={styles.label}>Номер телефона РК (77XXXXXXXXX)</Text>
            <TextInput
              style={styles.input}
              placeholder="+7 (777) 123-45-67"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="phone-pad"
              value={formatKzPhoneDisplay(phoneDigits)}
              onChangeText={(t) => setPhoneDigits(normalizeKzPhone(t) || '77')}
            />
          </>
        )}

        <Text style={styles.label}>Пароль</Text>
        <TextInput
          style={styles.input}
          placeholder="Введите пароль"
          placeholderTextColor={COLORS.textSecondary}
          secureTextEntry
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={styles.forgotBtn}
          onPress={() => navigation?.navigate?.('ForgotPassword')}
        >
          <Text style={styles.forgotText}>Забыли пароль?</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin}>
          <Text style={styles.primaryBtnText}>Войти и пройти 2FA</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkBtn}
          onPress={() => navigation?.navigate?.('SignUp')}
        >
          <Text style={styles.linkText}>Нет аккаунта? Зарегистрироваться</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, padding: SIZES.padding, justifyContent: 'center' },
  backText: { color: COLORS.primary, fontSize: 14, fontWeight: '600', marginBottom: 14 },
  title: { color: COLORS.textPrimary, fontSize: 26, fontWeight: 'bold' },
  subtitle: { color: COLORS.textSecondary, fontSize: 13, marginTop: 4, marginBottom: 18 },
  switchRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  switchBtn: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  switchBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  switchText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  switchTextActive: { color: '#000000', fontWeight: 'bold' },
  errorBox: {
    backgroundColor: '#2B1414',
    borderWidth: 1,
    borderColor: COLORS.error,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  errorText: { color: '#FF8A80', fontSize: 13, fontWeight: '600' },
  label: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 8 },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: COLORS.textPrimary,
    fontSize: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  forgotBtn: { alignSelf: 'flex-end', marginTop: 10, marginBottom: 16 },
  forgotText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#000000', fontSize: 15, fontWeight: 'bold' },
  linkBtn: { marginTop: 16, alignItems: 'center' },
  linkText: { color: COLORS.textSecondary, fontSize: 13 },
});