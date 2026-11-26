const EMAIL_TYPO_SUGGESTIONS = {
  "gamil.com": "gmail.com",
  "gmial.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "yhoo.com": "yahoo.com",
  "hotmal.com": "hotmail.com",
  "hotmial.com": "hotmail.com",
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com"
};
const DISPOSABLE_DOMAINS = /* @__PURE__ */ new Set([
  "mailinator.com",
  "tempmail.com",
  "10minutemail.com",
  "yopmail.com",
  "guerrillamail.com",
  "sharklasers.com",
  "throwawaymail.com",
  "trashmail.com",
  "fakeinbox.com",
  "getnada.com",
  "dispostable.com",
  "example.com",
  "example.org",
  "example.net",
  "test.com"
]);
export const validateRealEmail = (email) => {
  const clean = email.trim().toLowerCase();
  if (!clean) {
    return { valid: false, message: "Email address is required." };
  }
  const re = /^[a-z0-9._%+-]{2,}@[a-z0-9.-]+\.[a-z]{2,15}$/i;
  if (!re.test(clean) || clean.includes("..") || clean.startsWith(".") || clean.endsWith(".")) {
    return { valid: false, message: "Please enter a valid email address (e.g. name@gmail.com)." };
  }
  const [localPart, domain] = clean.split("@");
  if (!localPart || !domain || domain.startsWith(".") || domain.endsWith(".") || domain.startsWith("-")) {
    return { valid: false, message: "Invalid email domain format." };
  }
  if (EMAIL_TYPO_SUGGESTIONS[domain]) {
    const fixed = `${localPart}@${EMAIL_TYPO_SUGGESTIONS[domain]}`;
    return {
      valid: false,
      message: `Did you mean ${fixed}? Please enter a valid email domain.`,
      suggestion: fixed
    };
  }
  if (domain.endsWith(".con") || domain.endsWith(".cmo") || domain.endsWith(".om")) {
    return { valid: false, message: "Email domain extension looks mistyped (did you mean .com?)." };
  }
  if (DISPOSABLE_DOMAINS.has(domain)) {
    return { valid: false, message: "Temporary or disposable email addresses are not allowed. Use a real personal email." };
  }
  const domainParts = domain.split(".");
  const rootName = domainParts[0];
  const tld = domainParts[domainParts.length - 1];
  if (!rootName || rootName.length < 2 || !tld || tld.length < 2 || /^\d+$/.test(tld)) {
    return { valid: false, message: "Please provide a genuine email domain (e.g. gmail.com, outlook.com, yahoo.com)." };
  }
  return { valid: true };
};
export const isValidEmail = (email) => {
  return validateRealEmail(email).valid;
};
export const isValidIndianPhone = (phone) => {
  const cleanPhone = phone.replace(/\D/g, "");
  return /^[6-9]\d{9}$/.test(cleanPhone);
};
export const isValidIndianPincode = (pincode) => {
  return /^[1-9][0-9]{5}$/.test(pincode.trim());
};
