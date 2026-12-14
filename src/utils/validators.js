const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s().-]{7,20}$/;

export const validateLoginForm = ({ identifier, username, email, password }) => {
  const errors = {};
  const loginValue = identifier ?? email ?? username ?? '';

  if (!loginValue || !loginValue.trim()) {
    errors.identifier = 'Email or username is required.';
  } else if (loginValue.trim().length < 3) {
    errors.identifier = 'Must be at least 3 characters.';
  }

  if (!password || !password.trim()) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
};

export const validateRegisterForm = ({
  firstName,
  lastName,
  email,
  password,
}) => {
  const errors = {};

  if (!firstName || !firstName.trim()) {
    errors.firstName = 'First name is required.';
  } else if (firstName.trim().length < 2) {
    errors.firstName = 'First name must be at least 2 characters.';
  }

  if (!lastName || !lastName.trim()) {
    errors.lastName = 'Last name is required.';
  } else if (lastName.trim().length < 2) {
    errors.lastName = 'Last name must be at least 2 characters.';
  }

  if (!email || !email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password || !password.trim()) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
};

export const validateLeadForm = (values) => {
  const errors = {};

  if (!values.firstName || !values.firstName.trim()) {
    errors.firstName = 'First name is required.';
  } else if (values.firstName.trim().length < 2) {
    errors.firstName = 'First name must be at least 2 characters.';
  }

  if (!values.lastName || !values.lastName.trim()) {
    errors.lastName = 'Last name is required.';
  } else if (values.lastName.trim().length < 2) {
    errors.lastName = 'Last name must be at least 2 characters.';
  }

  if (!values.email || !values.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.phone || !values.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!PHONE_REGEX.test(values.phone.trim())) {
    errors.phone = 'Please enter a valid phone number (7–20 digits/symbols).';
  }

  return errors;
};
