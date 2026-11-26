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

export default function ForgotPasswordScreen({ navigation }: any) {
  const [channel, setChannel] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('77');
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const checks = getPasswordChecks(newPassword);

  const handleReset = () => {
    if (channel === 'email') {
      const eErr = validateEmailStrict(email);
      if (eErr) {
        setErrorMsg(eErr);
        return;
      }
    } else {
      const pErr = validateKzPhone11(phoneDigits);
      if (pErr) {
        setErrorMsg(pErr);
        return;
      }
    }

    const passErr = validatePasswordStrict(newPassword);
    if (passErr) {
      setErrorMsg(passErr);
      return;
    }

    if (newPassword !== repeatPassword) {
      setErrorMsg('Новые пароли не совпадают');
      return;
    }

    setErrorMsg(null);
    navigation?.navigate?.('Verification', {
      email: channel === 'email' ? email.trim() : undefined,
      phone: channel === 'phone' ? formatKzPhoneDisplay(phoneDigits) : undefined,
      purpose: 'reset-password-2fa',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()}>
          <Text style={styles.backText}>← Назад ко входу</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Восстановление пароля</Text>
        <Text style={styles.subtitle}>
          Выберите способ восстановления и задайте новый пароль по стандартам безопасности
        </Text>

        <View style={styles.switchRow}>
          <TouchableOpacity
            style={[styles.switchBtn, channel === 'email' && styles.switchBtnActive]}
            onPress={() => {
              setChannel('email');
              setErrorMsg(null);
            }}
          >
            <Text style={[styles.switchText, channel === 'email' && styles.switchTextActive]}>
              По почте
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.switchBtn, channel === 'phone' && styles.switchBtnActive]}
            onPress={() => {
              setChannel('phone');
              setErrorMsg(null);
            }}
          >
            <Text style={[styles.switchText, channel === 'phone' && styles.switchTextActive]}>
              По номеру КЗ
            </Text>
          </TouchableOpacity>
        </View>

        {errorMsg && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {errorMsg}</Text>
          </View>
        )}

        {channel === 'email' ? (
          <>
            <Text style={styles.label}>Почта аккаунта</Text>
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
            <Text style={styles.label}>Номер телефона РК (11 цифр)</Text>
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

        <Text style={styles.label}>Новый пароль</Text>
        <TextInput
          style={styles.input}
          placeholder="Новый пароль"
          placeholderTextColor={COLORS.textSecondary}
          secureTextEntry
          autoCapitalize="none"
          value={newPassword}
          onChangeText={setNewPassword}
        />

        <View style={styles.rulesBox}>
          <Text style={[styles.rule, checks.minLength && styles.ruleOk]}>
            {checks.minLength ? '✓' : '○'} 8+ символов
          </Text>
          <Text style={[styles.rule, checks.hasUpper && styles.ruleOk]}>
            {checks.hasUpper ? '✓' : '○'} Заглавная буква
          </Text>
          <Text style={[styles.rule, checks.hasLower && styles.ruleOk]}>
            {checks.hasLower ? '✓' : '○'} Строчная буква
          </Text>
          <Text style={[styles.rule, checks.hasDigit && styles.ruleOk]}>
            {checks.hasDigit ? '✓' : '○'} Цифра
          </Text>
          <Text style={[styles.rule, checks.hasSpecial && styles.ruleOk]}>
            {checks.hasSpecial ? '✓' : '○'} Спецсимвол
          </Text>
        </View>

        <Text style={styles.label}>Подтвердите новый пароль</Text>
        <TextInput
          style={styles.input}
          placeholder="Повторите новый пароль"
          placeholderTextColor={COLORS.textSecondary}
          secureTextEntry
          autoCapitalize="none"
          value={repeatPassword}
          onChangeText={setRepeatPassword}
        />

        <TouchableOpacity style={styles.primaryBtn} onPress={handleReset}>
          <Text style={styles.primaryBtnText}>Отправить 2FA-код подтверждения</Text>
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
  subtitle: { color: COLORS.textSecondary, fontSize: 13, marginTop: 4, marginBottom: 16 },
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
  rulesBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 8,
    gap: 3,
  },
  rule: { color: COLORS.textSecondary, fontSize: 12 },
  ruleOk: { color: '#4CAF50', fontWeight: '600' },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    marginTop: 18,
  },
  primaryBtnText: { color: '#000000', fontSize: 15, fontWeight: 'bold' },
});