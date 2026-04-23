import { useState, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/api/authApi';

export type AuthStep = 'phone' | 'password' | 'username';

export const useAuthFlow = () => {
  const [step, setStep] = useState<AuthStep>('phone');
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [countryCode, setCountryCode] = useState('+7');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const login = useAuthStore((state) => state.login);

  const goToStep = useCallback((newStep: AuthStep, isBack = false) => {
    setDirection(isBack ? 'backward' : 'forward');
    setStep(newStep);
    setError('');
  }, []);

  const handlePhoneSubmit = useCallback(() => {
    if (!phone.trim()) {
      setError('Пожалуйста, введите номер телефона');
      return;
    }
    goToStep('password')
  }, [phone, goToStep]);

  const handlePasswordSubmit = useCallback(async () => {
    setError('');
    setIsLoading(true);

    const fullPhone = countryCode + phone.replace(/\D/g, '');

    try {
      if (isRegister) {
        // Для регистрации после пароля идём на ввод имени
        goToStep('username');
      } else {
        // Для входа сразу авторизуемся
        const response = await authApi.login({
          phone_number: fullPhone,
          password,
        });
        login(response);
      }
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Ошибка авторизации';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [countryCode, phone, password, isRegister, login, goToStep]);

  const handleUsernameSubmit = useCallback(async () => {
    if (!username.trim() || username.length < 2) {
      setError('Имя должно содержать хотя бы 2 символа');
      return;
    }

    setError('');
    setIsLoading(true);

    const fullPhone = countryCode + phone.replace(/\D/g, '');

    try {
      const response = await authApi.register({
        phone_number: fullPhone,
        password,
        username: username.trim(),
      });
      login(response);
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Ошибка регистрации';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [countryCode, phone, password, username, login]);

  const toggleAuthMode = useCallback(() => {
    setIsRegister((prev) => !prev);
    setError('');
    setStep('phone');
    setDirection('forward');
    setPassword('');
    setUsername('');
  }, []);

  const handleBack = useCallback(() => {
    if (step === 'password') {
      goToStep('phone', true);
    } else if (step === 'username') {
      goToStep('password', true);
    }
  }, [step, goToStep]);

  const maskedPhone = `${countryCode} ${phone.slice(0, 3)} ${'•'.repeat(phone.slice(3).length)}`;

  return {
    step,
    direction,
    countryCode,
    phone,
    password,
    username,
    isRegister,
    isLoading,
    error,
    maskedPhone,
    setCountryCode,
    setPhone,
    setPassword,
    setUsername,
    handlePhoneSubmit,
    handlePasswordSubmit,
    handleUsernameSubmit,
    toggleAuthMode,
    handleBack,
  };
};