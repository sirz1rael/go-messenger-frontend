import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { CountryCodeSelect } from './CountryCodeSelect';
import { motion } from 'framer-motion';
import { validatePhone, formatPhoneInput } from '@/utils/phone_number';

interface PhoneStepProps {
  countryCode: string;
  phone: string;
  onCountryCodeChange: (code: string) => void;
  onPhoneChange: (phone: string) => void;
  onSubmit: (normalizedPhone?: string) => void;
  isLoading: boolean;
  error?: string;
  isRegister: boolean;
  onToggleMode: () => void;
  onError?: (errorKey: string) => void;
  onTelegramAuth?: (user: any) => void; // Добавляем пропс для обработки Telegram
}

export const PhoneStep = ({
  countryCode,
  phone,
  onCountryCodeChange,
  onPhoneChange,
  onSubmit,
  isLoading,
  error,
  isRegister,
  onToggleMode,
  onError,
}: PhoneStepProps) => {
  const { t } = useTranslation();

  const validation = validatePhone(phone, countryCode);
  const showError = validation.error && phone.length > 3;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validation.isValid) {
      const errorKey = validation.error
        ? `auth.phone.errors.${validation.error}`
        : 'auth.phone.errors.invalid';

      onError?.(errorKey);
      return;
    }

    onSubmit(validation.normalized);
  };

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhoneInput(value, countryCode);
    onPhoneChange(formatted);

    const digitsOnly = formatted.replace(/\D/g, '');
    if (digitsOnly.length > 2) {
      const tempValidation = validatePhone(formatted, countryCode);
      if (tempValidation.error) {
        const errorKey = `auth.phone.errors.${tempValidation.error}`;
        onError?.(errorKey);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* --- Секция ввода телефона (без изменений) --- */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-zinc-400">
          {t("auth.phone.fieldTitle")}
        </label>
        <div className="flex gap-3">
          <CountryCodeSelect
            value={countryCode}
            onChange={onCountryCodeChange}
            disabled={isLoading}
          />
          <Input
            type="tel"
            placeholder={t("auth.phone.placeholder")}
            value={phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            className={`flex-1 bg-zinc-800 border h-12 placeholder:text-zinc-500 focus-visible:ring-blue-600 text-base text-white ${showError ? 'border-red-500 focus-visible:ring-red-500' : 'border-zinc-700'
              }`}
            required
            disabled={isLoading}
            autoFocus
            inputMode="tel"
            pattern="[0-9\s\-\+\(\)]*"
          />
        </div>

        <p className={`text-xs ${showError ? 'text-red-400' : 'text-zinc-500'}`}>
          {showError && validation.error
            ? t(`auth.phone.errors.${validation.error}`)
            : t("auth.phone.hint")
          }
        </p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-red-500/10 border border-red-500/20"
        >
          <p className="text-sm text-red-400 text-center">{t(error)}</p>
        </motion.div>
      )}

      <Button
        type="submit"
        className="w-full h-12 text-base bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_0_15px_rgba(99,102,241,0.3)]"
        disabled={isLoading || !validation.isValid}
      >
        {t("auth.phone.continue")}
      </Button>

      <div className="text-center">
        <button
          type="button"
          onClick={onToggleMode}
          className="text-sm text-blue-500 hover:text-blue-400 transition-colors"
          disabled={isLoading}
        >
          {isRegister
            ? t("auth.phone.loginLink")
            : t("auth.phone.registerLink")}
        </button>
      </div>
    </form>
  );
};