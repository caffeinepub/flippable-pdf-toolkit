const USAGE_TOKEN_KEY = 'pdf_toolkit_usage_token';

function generateToken(): string {
  return `ut_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
}

export function getUsageToken(): string {
  let token = localStorage.getItem(USAGE_TOKEN_KEY);
  if (!token) {
    token = generateToken();
    localStorage.setItem(USAGE_TOKEN_KEY, token);
  }
  return token;
}
