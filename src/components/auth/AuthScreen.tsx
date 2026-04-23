import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChevronLeft } from 'lucide-react';
import { useAuthFlow } from './hooks/useAuthFlow';
import { StepContainer } from './components/StepContainer';
import { PhoneStep } from './components/PhoneStep';
import { PasswordStep } from './components/PasswordStep';
import { UsernameStep } from './components/UsernameStep';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { useTranslation } from 'react-i18next';

export function AuthScreen() {
  const {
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
  } = useAuthFlow();
  const { t } = useTranslation();

  const handleTelegramAuth = async (user: any) => {
    console.log("Telegram User:", user);
    // Здесь вы должны отправить данные на ваш бэкенд
    try {
      // await api.post('/auth/telegram', user);
      // redirect...
    } catch (e) {
      console.error(e);
    }
  };

  const getHeaderText = () => {
    if (step === 'phone') return t("auth.phone.title");
    if (step === 'password') return isRegister ? t("auth.password.titleRegister") : t("auth.password.titleLogin");
    return t("auth.username.title");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-zinc-950 p-4">
      <div>
        <LanguageSwitcher />
      </div>
      <Card className="w-full max-w-md bg-zinc-900 border-zinc-800 shadow-xl overflow-hidden">
        <CardHeader className="flex flex-col items-center relative pb-2">
          {step !== 'phone' && (
            <button
              type="button"
              onClick={handleBack}
              className="absolute left-0 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors p-2"
              disabled={isLoading}
            >
              <ChevronLeft size={24} />
            </button>
          )}

          {/* <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="h-32 w-48 flex items-center justify-center mb-4 mt-4"
          >
            <FluxLogo/>
          </motion.div> */}

          <CardTitle className="text-2xl font-bold text-white">
            {t("master.title")}
          </CardTitle>

          <CardDescription className="text-zinc-400 text-center">
            {getHeaderText()}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            {step === 'phone' && (
              <StepContainer key="phone" direction={direction}>
                <PhoneStep
                  countryCode={countryCode}
                  phone={phone}
                  onCountryCodeChange={setCountryCode}
                  onPhoneChange={setPhone}
                  onSubmit={handlePhoneSubmit}
                  isLoading={isLoading}
                  error={error}
                  onError={(errorKey) => {
                    console.log('Validation error:', `${errorKey}, countryCode: ${countryCode}, phone: ${phone}`);
                  }}
                  isRegister={isRegister}
                  onToggleMode={toggleAuthMode}
                  onTelegramAuth={handleTelegramAuth} 
                />
              </StepContainer>
            )}

            {step === 'password' && (
              <StepContainer key="password" direction={direction}>
                <PasswordStep
                  password={password}
                  onPasswordChange={setPassword}
                  onSubmit={handlePasswordSubmit}
                  onBack={handleBack}
                  isLoading={isLoading}
                  error={error}
                  isRegister={isRegister}
                  maskedPhone={maskedPhone}
                />
              </StepContainer>
            )}

            {step === 'username' && (
              <StepContainer key="username" direction={direction}>
                <UsernameStep
                  username={username}
                  onUsernameChange={setUsername}
                  onSubmit={handleUsernameSubmit}
                  onBack={handleBack}
                  isLoading={isLoading}
                  error={error}
                />
              </StepContainer>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </div>
  );
}