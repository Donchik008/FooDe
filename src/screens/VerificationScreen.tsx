import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { COLORS as THEME_COLORS, SIZES as THEME_SIZES } from '../constants/theme';

const COLORS = THEME_COLORS || {
  background: '#121212',
  surface: '#1C1C1E',
  primary: '#FFD700',
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0A0',
  border: '#2E2E32',
  error: '#FF453A',
};

const SIZES = THEME_SIZES || {
  padding: 16,
  radius: 14,
};
export default function VerificationScreen({ route, navigation }: any) {
  const { phone, email, purpose = '2fa' } = route?.params || {};

  const [method, setMethod] = useState<'sms' | 'email' | 'app'>(phone ? 'sms' : 'email');
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const targetLabel =
    method === 'sms'
      ? phone || '+7 (777) 123-45-67'
      : method === 'email'
      ? email || 'user@example.com'
      : 'FooDe Authenticator';

  const handleVerify = () => {
    const cleanCode = code.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      setErrorMsg('Введите 6-значный 2FA-код подтверждения');
      return;
    }
    setErrorMsg(null);
    navigation?.reset?.({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()}>
          <Text style={styles.backText}>← Назад</Text>
        </TouchableOpacity>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>2FA • ДВУХФАКТОРНАЯ ЗАЩИТА</Text>
        </View>

        <Text style={styles.title}>Подтверждение входа</Text>
        <Text style={styles.subtitle}>
          Код отправлен через выбранный канал ({targetLabel}). Режим: {purpose}
        </Text>

        <View style={styles.methodRow}>
          <TouchableOpacity
            style={[styles.methodChip, method === 'sms' && styles.methodChipActive]}
            onPress={() => setMethod('sms')}
          >
            <Text style={[styles.methodText, method === 'sms' && styles.methodTextActive]}>
              SMS (КЗ)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.methodChip, method === 'email' && styles.methodChipActive]}
            onPress={() => setMethod('email')}
          >
            <Text style={[styles.methodText, method === 'email' && styles.methodTextActive]}>
              E-mail
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.methodChip, method === 'app' && styles.methodChipActive]}
            onPress={() => setMethod('app')}
          >
            <Text style={[styles.methodText, method === 'app' && styles.methodTextActive]}>
              2FA App
            </Text>
          </TouchableOpacity>
        </View>

        {errorMsg && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {errorMsg}</Text>
          </View>
        )}

        <TextInput
          style={styles.codeInput}
          placeholder="000000"
          placeholderTextColor={COLORS.textSecondary}
          keyboardType="number-pad"
          maxLength={6}
          value={code}
          onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
        />

        <TouchableOpacity style={styles.primaryBtn} onPress={handleVerify}>
          <Text style={styles.primaryBtnText}>Подтвердить 2FA и войти</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.resendBtn}
          disabled={secondsLeft > 0}
          onPress={() => {
            setSecondsLeft(45);
            setErrorMsg(null);
          }}
        >
          <Text style={[styles.resendText, secondsLeft > 0 && styles.resendDisabled]}>
            {secondsLeft > 0
              ? `Отправить код повторно через ${secondsLeft} сек.`
              : 'Отправить код повторно'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, padding: SIZES.padding, justifyContent: 'center' },
  backText: { color: COLORS.primary, fontSize: 14, fontWeight: '600', marginBottom: 14 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#252212',
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginBottom: 10,
  },
  badgeText: { color: COLORS.primary, fontSize: 11, fontWeight: 'bold' },
  title: { color: COLORS.textPrimary, fontSize: 25, fontWeight: 'bold' },
  subtitle: { color: COLORS.textSecondary, fontSize: 13, marginTop: 6, marginBottom: 18 },
  methodRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  methodChip: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  methodChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  methodText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  methodTextActive: { color: '#000000', fontWeight: 'bold' },
  errorBox: {
    backgroundColor: '#2B1414',
    borderWidth: 1,
    borderColor: COLORS.error,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  errorText: { color: '#FF8A80', fontSize: 13, fontWeight: '600' },
  codeInput: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    paddingVertical: 16,
    color: COLORS.primary,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 10,
    textAlign: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    marginBottom: 18,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: SIZES.radius,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#000000', fontSize: 15, fontWeight: 'bold' },
  resendBtn: { marginTop: 16, alignItems: 'center', paddingVertical: 6 },
  resendText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
  resendDisabled: { color: COLORS.textSecondary },
});