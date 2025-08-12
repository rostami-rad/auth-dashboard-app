import { z } from 'zod';

export const authSchema = z.object({
  phone: z
    .string()
    .min(1, 'شماره موبایل الزامی است')
    .regex(/^09\d{9}$/, 'شماره موبایل باید ۱۱ رقم باشد و با "۰۹" شروع شود')
    .length(11, 'شماره موبایل باید دقیقاً ۱۱ رقم باشد'),
});

export type AuthFormData = z.infer<typeof authSchema>;

// Test function to verify validation works
export const testValidation = (phone: string) => {
  try {
    const result = authSchema.parse({ phone });
    console.log('✅ Validation test passed for:', phone);
    return { success: true, data: result };
  } catch (error: any) {
    console.log('❌ Validation test failed for:', phone, error.errors);
    return { success: false, errors: error.errors };
  }
};
