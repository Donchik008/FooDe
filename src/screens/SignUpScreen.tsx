import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import {
  formatKzPhoneDisplay,
  getPasswordChecks,
  normalizeKzPhone,
  validateEmailStrict,
  validateKzPhone11,
  validatePasswordStrict,
} from '../utils/authValidation';

export default function SignUpScreen({ navigation }: any) {
  const [fullName, setFullName] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('77');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const checks = getPasswordChecks(password);

  const handlePhoneChange = (text: string) => {
    const norm = normalizeKzPhone(text);
    setPhoneDigits(norm || '77');
  };

  const handleSignUp = () => {
    if (fullName.trim().length < 2) {
      setErrorMsg('Введите имя (минимум 2 символа)');
      return;
    }

    const phoneError = validateKzPhone11(phoneDigits);
    if (phoneError) {
      setErrorMsg(phoneError);
      return;
    }

    const emailError = validateEmailStrict(email);
    if (emailError) {
      setErrorMsg(emailError);
      return;
    }

    const passwordError = validatePasswordStrict(password);
    if (passwordError) {
      setErrorMsg(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Пароли не совпадают');
      return;
    }

    setErrorMsg(null);
    navigation?.navigate?.('Verification', {
      phone: formatKzPhoneDisplay(phoneDigits),
      email: email.trim(),
      purpose: 'signup',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()}>
          <Text style={styles.backText}>← Назад</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Регистрация в FooDe</Text>
        <Text style={styles.subtitle}>
          Создайте аккаунт с подтверждением номера РК (11 цифр) и 2FA
        </Text>

        {errorMsg && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {errorMsg}</Text>
          </View>
        )}

        <Text style={styles.label}>Имя и фамилия</Text>
        <TextInput
          style={styles.input}
          placeholder="Например, Yermurat Donov"
          placeholderTextColor={COLORS.textSecondary}
          value={fullName}
          onChangeText={setFullName}
        />

        <Text style={styles.label}>Номер телефона РК (11 цифр: 77XXXXXXXXX)</Text>
        <TextInput
          style={styles.input}
          placeholder="+7 (777) 123-45-67"
          placeholderTextColor={COLORS.textSecondary}
          keyboardType="phone-pad"
          value={formatKzPhoneDisplay(phoneDigits)}
          onChangeText={handlePhoneChange}
        />
        <Text style={styles.helperText}>
          Введено цифр: {phoneDigits.length}/11 • Нормализованный номер: {phoneDigits || '—'}
        </Text>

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

        <Text style={styles.label}>Пароль</Text>
        <View style={styles.passwordWrap}>
          <TextInput
            style={[styles.input, styles.passwordInput]}
            placeholder="Введите надежный пароль"
            placeholderTextColor={COLORS.textSecondary}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            style={styles.eyeBtn}
            onPress={() => setShowPassword((prev) => !prev)}
          >
            <Text style={styles.eyeText}>{showPassword ? 'Скрыть' : 'Показать'}</Text>
          </TouchableOpacity>
        </View>

        {/* Чек-лист всех требований пароля */}
        <View style={styles.rulesCard}>
          <Text style={styles.rulesTitle}>Требования к паролю:</Text>
          <Text style={[styles.ruleItem, checks.minLength && styles.ruleOk]}>
            {checks.minLength ? '✓' : '○'} Минимум 8 символов
          </Text>
          <Text style={[styles.ruleItem, checks.hasUpper && styles.ruleOk]}>
            {checks.hasUpper ? '✓' : '○'} Хотя бы 1 заглавная буква
          </Text>
          <Text style={[styles.ruleItem, checks.hasLower && styles.ruleOk]}>
            {checks.hasLower ? '✓' : '○'} Хотя бы 1 строчная буква
          </Text>
          <Text style={[styles.ruleItem, checks.hasDigit && styles.ruleOk]}>
            {checks.hasDigit ? '✓' : '○'} Хотя бы 1 цифра
          </Text>
          <Text style={[styles.ruleItem, checks.hasSpecial && styles.ruleOk]}>
            {checks.hasSpecial ? '✓' : '○'} Хотя бы 1 спецсимвол (!@#$%^&* и т.д.)
          </Text>
        </View>

        <Text style={styles.label}>Повторите пароль</Text>
        <TextInput
          style={styles.input}
          placeholder="Повторите пароль"
          placeholderTextColor={COLORS.textSecondary}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        <TouchableOpacity style={styles.primaryBtn} onPress={handleSignUp}>
          <Text style={styles.primaryBtnText}>Продолжить к 2FA-подтверждению →</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkBtn}
          onPress={() => navigation?.navigate?.('Login')}
        >
          <Text style={styles.linkText}>Уже есть аккаунт? Войти</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SIZES.padding, paddingBottom: 40 },
  backText: { color: COLORS.primary, fontSize: 14, fontWeight: '600', marginBottom: 14 },
  title: { color: COLORS.textPrimary, fontSize: 24, fontWeight: 'bold' },
  subtitle: { color: COLORS.textSecondary, fontSize: 13, marginTop: 4, marginBottom: 18 },
  errorBox: {
    backgroundColor: '#2B1414',
    borderWidth: 1,
    borderColor: COLORS.error,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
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
  helperText: { color: COLORS.textSecondary, fontSize: 11, marginTop: 5, marginBottom: 4 },
  passwordWrap: { position: 'relative', justifyContent: 'center' },
  passwordInput: { paddingRight: 84 },
  eyeBtn: { position: 'absolute', right: 12, paddingVertical: 6, paddingHorizontal: 8 },
  eyeText: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold' },
  rulesCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 10,
    marginBottom: 6,
    gap: 4,
  },
  rulesTitle: { color: COLORS.primary, fontSize: 12, fontWeight: 'bold', marginBottom: 2 },
  ruleItem: { color: COLORS.textSecondary, fontSize: 12 },
  ruleOk: { color: '#4CAF50', fontWeight: '600' },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    marginTop: 18,
  },
  primaryBtnText: { color: '#000000', fontSize: 15, fontWeight: 'bold' },
  linkBtn: { marginTop: 14, alignItems: 'center', paddingVertical: 6 },
  linkText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
});