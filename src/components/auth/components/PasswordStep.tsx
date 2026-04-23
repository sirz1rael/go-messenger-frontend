import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface PasswordStepProps {
  password: string;
  onPasswordChange: (val: string) => void;
  onSubmit: () => void;
  onBack: () => void;
  isLoading: boolean;
  error?: string;
  isRegister: boolean;
  maskedPhone: string;
}

export const PasswordStep = ({
  password,
  onPasswordChange,
  onSubmit,
  onBack,
  isLoading,
  error,
  isRegister,
  maskedPhone,
}: PasswordStepProps) => {
  const {t} = useTranslation();
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-3">
        <label className="block text-sm font-medium text-zinc-400">
          {isRegister ? t("auth.password.titleRegister") : t("auth.password.titleLogin")}
        </label>
        <Input
          type="password"
          placeholder={isRegister ? t("auth.password.placeholderRegister") : t("auth.password.placeholderLogin")}
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          className="bg-zinc-800 border-zinc-700 text-white h-12 placeholder:text-zinc-500 focus-visible:ring-blue-600 text-base"
          required
          disabled={isLoading}
          minLength={6}
          autoFocus
        />
        <p className="text-xs text-zinc-500 flex items-center gap-1">
          <span>{maskedPhone}</span>
          <button
            type="button"
            onClick={onBack}
            className="text-blue-500 hover:underline ml-auto"
            disabled={isLoading}
          >
            {t("auth.password.change")}
          </button>
        </p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-red-500/10 border border-red-500/20"
        >
          <p className="text-sm text-red-400 text-center">{error}</p>
        </motion.div>
      )}

      <Button
        type="submit"
        className="w-full h-12 text-base bg-blue-600 hover:bg-blue-700 transition-all duration-200"
        disabled={isLoading}
      >
        {isLoading ? t("auth.password.checking") : isRegister ? t("auth.password.next") : t("auth.password.login")}
      </Button>

      {!isRegister && (
        <div className="text-center">
          <button
            type="button"
            className="text-sm text-blue-500 hover:text-blue-400 transition-colors"
            disabled={isLoading}
          >
            {t("auth.password.forgot")}
          </button>
        </div>
      )}
    </form>
  );
};