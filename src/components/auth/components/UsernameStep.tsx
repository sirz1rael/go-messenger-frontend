import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

interface UsernameStepProps {
  username: string;
  onUsernameChange: (val: string) => void;
  onSubmit: () => void;
  onBack: () => void;
  isLoading: boolean;
  error?: string;
}

export const UsernameStep = ({
  username,
  onUsernameChange,
  onSubmit,
  isLoading,
  error,
}: UsernameStepProps) => {
  const {t} = useTranslation();
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-3">
        <label className="block text-sm font-medium text-zinc-400">
            {t("auth.username.title")}
        </label>
        <Input
          type="text"
          placeholder={t("auth.username.placeholder")}
          value={username}
          onChange={(e) => onUsernameChange(e.target.value)}
          className="bg-zinc-800 border-zinc-700 text-white h-12 placeholder:text-zinc-500 focus-visible:ring-blue-600 text-base"
          required
          disabled={isLoading}
          minLength={2}
          maxLength={32}
          autoFocus
        />
        <p className="text-xs text-zinc-500">
          {t("auth.username.hint")}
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
        {isLoading ? t("auth.username.creatingAccount") : t("auth.username.finish")}
      </Button>
    </form>
  );
};