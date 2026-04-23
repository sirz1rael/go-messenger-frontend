import { parsePhoneNumberFromString, ParseError } from 'libphonenumber-js';

export interface PhoneValidationResult {
  isValid: boolean;
  error?: 'too_short' | 'too_long' | 'invalid_format';
  normalized?: string; // E.164: +79991234567
}

export const validatePhone = (phone: string, countryCode: string): PhoneValidationResult => {
  const digits = phone.replace(/\D/g, '');
  
  if (!digits) {
    return { isValid: false };
  }

  const cleanCode = countryCode.replace('+', '+');
  const fullNumberStr = `${cleanCode}${digits}`;

  try {
    const phoneNumber = parsePhoneNumberFromString(fullNumberStr);

    if (!phoneNumber) {
      return { isValid: false, error: 'invalid_format' };
    }

    if (!phoneNumber.isValid()) {
      if (digits.length < 5) return { isValid: false, error: 'too_short' };
      if (digits.length > 15) return { isValid: false, error: 'too_long' };
      return { isValid: false, error: 'invalid_format' };
    }

    return {
      isValid: true,
      normalized: phoneNumber.format('E.164'),
    };

  } catch (e) {
    if (e instanceof ParseError) {
       if (e.message.includes('TOO_SHORT')) return { isValid: false, error: 'too_short' };
       if (e.message.includes('TOO_LONG')) return { isValid: false, error: 'too_long' };
    }
    return { isValid: false, error: 'invalid_format' };
  }
};

export const formatPhoneInput = (value: string, countryCode: string): string => {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';

  const cleanCode = countryCode.replace('+', '');
  const fullNumberStr = `${cleanCode}${digits}`;

  try {
    const phoneNumber = parsePhoneNumberFromString(fullNumberStr);
    
    if (phoneNumber && phoneNumber.isValid()) {
      const international = phoneNumber.format('INTERNATIONAL');
      
      const codePattern = new RegExp(`^\\${countryCode}\\s*`);
      return international.replace(codePattern, '').trim();
    }
    
    return digits;
  } catch {
    return digits;
  }
};