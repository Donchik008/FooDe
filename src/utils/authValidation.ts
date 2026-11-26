export interface PasswordChecks {
  minLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasDigit: boolean;
  hasSpecial: boolean;
}

export const normalizeKzPhone = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('8') && digits.length === 11) {
    return `7${digits.slice(1)}`;
  }
  return digits.slice(0, 11);
};

export const formatKzPhoneDisplay = (digits: string): string => {
  const clean = normalizeKzPhone(digits);
  if (!clean) return '';
  const p1 = clean.slice(0, 1);
  const p2 = clean.slice(1, 4);
  const p3 = clean.slice(4, 7);
  const p4 = clean.slice(7, 9);
  const p5 = clean.slice(9, 11);

  let out = `+${p1}`;
  if (p2) out += ` (${p2}`;
  if (p2.length === 3) out += ')';
  if (p3) out += ` ${p3}`;
  if (p4) out += `-${p4}`;
  if (p5) out += `-${p5}`;
  return out;
};

export const validateKzPhone11 = (raw: string): string | null => {
  const clean = normalizeKzPhone(raw);
  if (clean.length !== 11) {
    return 'Номер должен содержать ровно 11 цифр (формат 77XXXXXXXXX)';
  }
  if (!clean.startsWith('77')) {
    return 'Номер РК должен начинаться на 77 (например, +7 (777) 123-45-67)';
  }
  return null;
};

export const validateEmailStrict = (email: string): string | null => {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Введите адрес электронной почты';
  }
  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return 'Некорректный формат почты (пример: name@example.com)';
  }
  return null;
};

export const getPasswordChecks = (password: string): PasswordChecks => ({
  minLength: password.length >= 8,
  hasUpper: /[A-ZА-ЯЁ]/.test(password),
  hasLower: /[a-zа-яё]/.test(password),
  hasDigit: /\d/.test(password),
  hasSpecial: /[^A-Za-zА-Яа-яЁё0-9]/.test(password),
});

export const validatePasswordStrict = (password: string): string | null => {
  const checks = getPasswordChecks(password);
  if (!checks.minLength) return 'Пароль должен быть не короче 8 символов';
  if (!checks.hasUpper) return 'Добавьте хотя бы одну заглавную букву';
  if (!checks.hasLower) return 'Добавьте хотя бы одну строчную букву';
  if (!checks.hasDigit) return 'Добавьте хотя бы одну цифру';
  if (!checks.hasSpecial) return 'Добавьте хотя бы один спецсимвол (!@#$%^&*)';
  return null;
};