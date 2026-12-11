/**
 * ID Proof Validation Utility for RailEase
 * Reusable dynamic validator supporting Aadhaar, PAN, Passport, Voter ID, and Driving License.
 */

const ID_PROOF_CONFIGS = {
  'Aadhaar': {
    name: 'Aadhaar Card',
    regex: /^\d{12}$/,
    maxLength: 12,
    placeholder: 'Enter 12-digit Aadhaar number',
    errorMessage: 'Aadhaar number must contain exactly 12 digits.',
    digitsOnly: true,
    autoUppercase: false
  },
  'Aadhaar Card': {
    name: 'Aadhaar Card',
    regex: /^\d{12}$/,
    maxLength: 12,
    placeholder: 'Enter 12-digit Aadhaar number',
    errorMessage: 'Aadhaar number must contain exactly 12 digits.',
    digitsOnly: true,
    autoUppercase: false
  },
  'PAN Card': {
    name: 'PAN Card',
    regex: /^[A-Z]{5}[0-9]{4}[A-Z]$/,
    maxLength: 10,
    placeholder: 'ABCDE1234F',
    errorMessage: 'Enter a valid PAN number (e.g., ABCDE1234F).',
    digitsOnly: false,
    autoUppercase: true
  },
  'Passport': {
    name: 'Passport',
    regex: /^[A-Z][0-9]{7}$/,
    maxLength: 8,
    placeholder: 'A1234567',
    errorMessage: 'Enter a valid passport number (e.g., A1234567).',
    digitsOnly: false,
    autoUppercase: true
  },
  'Voter ID': {
    name: 'Voter ID',
    regex: /^[A-Z]{3}[0-9]{7}$/,
    maxLength: 10,
    placeholder: 'ABC1234567',
    errorMessage: 'Enter a valid Voter ID (e.g., ABC1234567).',
    digitsOnly: false,
    autoUppercase: true
  },
  'Driving License': {
    name: 'Driving License',
    // 12 to 16 alphanumeric characters, starting with 2-letter state code
    regex: /^[A-Z]{2}[0-9A-Z]{10,14}$/,
    maxLength: 16,
    placeholder: 'Enter driving licence number',
    errorMessage: 'Enter a valid driving licence number using letters and digits only.',
    digitsOnly: false,
    autoUppercase: true
  }
};

/**
 * Sanitize input based on proof type while typing
 */
function sanitizeIdInput(type, value) {
  if (!value) return '';
  const config = ID_PROOF_CONFIGS[type] || ID_PROOF_CONFIGS['Aadhaar'];
  let cleaned = String(value).trim();
  if (config.digitsOnly) {
    cleaned = cleaned.replace(/\D/g, '');
  } else {
    cleaned = cleaned.replace(/[^a-zA-Z0-9]/g, '');
    if (config.autoUppercase) {
      cleaned = cleaned.toUpperCase();
    }
  }
  return cleaned.slice(0, config.maxLength);
}

/**
 * Validate an ID proof number against its type rules
 * @returns { valid: boolean, error: string | null }
 */
function validateIdProof(type, number) {
  const config = ID_PROOF_CONFIGS[type];
  if (!config) {
    return { valid: false, error: 'Invalid ID proof type selected.' };
  }

  const trimmed = String(number || '').trim();
  if (!trimmed) {
    return { valid: false, error: `${config.name} number is required.` };
  }

  const formatted = config.autoUppercase ? trimmed.toUpperCase() : trimmed;
  if (!config.regex.test(formatted)) {
    return { valid: false, error: config.errorMessage };
  }

  return { valid: true, error: null };
}

/**
 * Mask sensitive identity number for privacy outside editing workflows
 */
function maskIdProofNumber(number) {
  if (!number) return '';
  const str = String(number);
  if (str.length <= 4) return str;
  const visible = str.slice(-4);
  const masked = 'X'.repeat(str.length - 4);
  return `${masked}${visible}`;
}

module.exports = {
  ID_PROOF_CONFIGS,
  sanitizeIdInput,
  validateIdProof,
  maskIdProofNumber
};
