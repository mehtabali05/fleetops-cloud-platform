export const getPasswordHelpText = (settings: any) => {
    if (!settings) return "Your password should include a combination of numbers, letters and special characters (!@$%).";
    
    const parts = [];
    parts.push(`at least ${settings.passwordMinLength || 8} characters`);
    
    const requirements = [];
    if (settings.passwordRequireNumber) requirements.push("numbers");
    if (settings.passwordRequireSymbol) requirements.push("special characters (!@#$%)");
    
    if (requirements.length === 0) {
        return `Your password must be at least ${settings.passwordMinLength || 8} characters long.`;
    }
    
    return `Your password must be at least ${settings.passwordMinLength || 8} characters and should include a combination of ${requirements.join(" and ")}.`;
};
