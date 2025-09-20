// Hàm validate email
export const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

// Hàm validate password
export const isValidPassword = (password: string): boolean => {
    return password.length >= 6
}

// Hàm validate confirm password
export const isValidConfirmPassword = (password: string, confirmPassword: string): boolean => {
    return password === confirmPassword
}

// Hàm validate tất cả các trường
export const isValidAllField = (email: string, password: string, confirmPassword: string): boolean => {
    return isValidEmail(email) && isValidPassword(password) && isValidConfirmPassword(password, confirmPassword)
}

// Hàm validate Chính sách bảo mật
export const isValidPrivacyPolicy = (privacyPolicy: boolean): boolean => {
    return privacyPolicy
}

