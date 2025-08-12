'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { authSchema, type AuthFormData } from '@/lib/validation';
import { RandomUserResponse } from '@/types';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import styles from './page.module.scss';

export default function AuthPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [formData, setFormData] = useState<AuthFormData>({ phone: '' });
  const [errors, setErrors] = useState<Partial<AuthFormData>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [validationStatus, setValidationStatus] = useState<'idle' | 'validating' | 'valid' | 'invalid'>('idle');

  // Debug effect to track errors state changes
  useEffect(() => {
    console.log('🔄 Errors state changed:', errors);
  }, [errors]);

  // Real-time validation effect
  useEffect(() => {
    if (formData.phone.length === 0) {
      setValidationStatus('idle');
      return;
    }

    // Check if phone number is valid
    if (formData.phone.length === 11 && formData.phone.startsWith('09')) {
      setValidationStatus('valid');
      // Clear any existing errors when validation passes
      if (errors.phone) {
        setErrors(prev => ({ ...prev, phone: undefined }));
      }
    } else if (formData.phone.length > 0) {
      setValidationStatus('invalid');
      // Set appropriate error message
      let errorMessage = '';
      if (formData.phone.length !== 11) {
        errorMessage = 'شماره موبایل شما باید دقیقاً ۱۱ رقم باشد. لطفاً شماره را بررسی کنید.';
      } else if (!formData.phone.startsWith('09')) {
        errorMessage = 'شماره موبایل باید با "۰۹" شروع شود. مثال: ۰۹۱۲۳۴۵۶۷۸۹';
      } else {
        errorMessage = 'شماره موبایل وارد شده معتبر نیست. لطفاً شماره صحیح را وارد کنید.';
      }
      setErrors(prev => ({ ...prev, phone: errorMessage }));
    }
  }, [formData.phone, errors.phone]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Clean phone number input - remove + prefix and any non-digit characters
    let cleanedValue = value;
    if (name === 'phone') {
      cleanedValue = value.replace(/^\+/, '').replace(/\D/g, '');
    }
    
    setFormData(prev => ({ ...prev, [name]: cleanedValue }));
    
    // Clear error when user starts typing
    if (errors[name as keyof AuthFormData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): { isValid: boolean; validationErrors: Partial<AuthFormData> } => {
    console.log('🔍 Validating form data:', formData);
    
    try {
      authSchema.parse(formData);
      console.log('✅ Validation passed');
      return { isValid: true, validationErrors: {} };
    } catch (error: any) {
      console.log('❌ Validation failed:', error);
      console.log('🔍 Error type:', typeof error);
      console.log('🔍 Error constructor:', error.constructor.name);
      console.log('🔍 Error keys:', Object.keys(error));
      console.log('🔍 Error.errors type:', typeof error.errors);
      console.log('🔍 Error.errors:', error.errors);
      console.log('🔍 Is Array?', Array.isArray(error.errors));
      
      // NEW: Let's try to access the error structure more directly
      console.log('🔍 Error.toString():', error.toString());
      console.log('🔍 Error.message:', error.message);
      
      // Try to access the errors array directly
      if (error.errors) {
        console.log('🔍 Found error.errors, length:', error.errors.length);
        console.log('🔍 First error:', error.errors[0]);
        
        // Check if it's an array-like object
        if (error.errors.length > 0) {
          const newErrors: Partial<AuthFormData> = {};
          
          for (let i = 0; i < error.errors.length; i++) {
            const err = error.errors[i];
            console.log(`🔍 Error ${i}:`, err);
            console.log(`🔍 Error ${i} path:`, err.path);
            console.log(`🔍 Error ${i} message:`, err.message);
            
            if (err.path && err.path.length > 0) {
              const fieldName = err.path[0];
              newErrors[fieldName as keyof AuthFormData] = err.message;
              console.log(`✅ Set error for ${fieldName}:`, err.message);
            }
          }
          
          if (Object.keys(newErrors).length > 0) {
            console.log('📝 Final validation errors object:', newErrors);
            return { isValid: false, validationErrors: newErrors };
          }
        }
      }
      
      // Fallback: if all else fails, create a manual error based on the phone number
      console.log('⚠️ All parsing methods failed, creating manual error...');
      const phone = formData.phone;
      let manualError = '';
      
      if (phone.length !== 11) {
        manualError = 'شماره موبایل شما باید دقیقاً ۱۱ رقم باشد. لطفاً شماره را بررسی کنید.';
      } else if (!phone.startsWith('09')) {
        manualError = 'شماره موبایل باید با "۰۹" شروع شود. مثال: ۰۹۱۲۳۴۵۶۷۸۹';
      } else {
        manualError = 'شماره موبایل وارد شده معتبر نیست. لطفاً شماره صحیح را وارد کنید.';
      }
      
      console.log('🔧 Manual error created:', manualError);
      return { isValid: false, validationErrors: { phone: manualError } };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🚀 Form submitted with data:', formData);
    console.log('🔍 Current validation status:', validationStatus);
    console.log('🔍 Current errors:', errors);
    
    // Validate form and get errors
    const { isValid, validationErrors } = validateForm();
    console.log('🔍 Validation result:', { isValid, validationErrors });
    
    if (!isValid) {
      console.log('⛔ Form validation failed, validationErrors:', validationErrors);
      console.log('⛔ About to call setErrors with:', validationErrors);
      
      // Force a synchronous state update for debugging
      setErrors(validationErrors);
      
      // Add a small delay to see if it's a timing issue
      setTimeout(() => {
        console.log('⏰ After setTimeout, errors state is:', errors);
      }, 100);
      
      return;
    }

    console.log('✅ Form is valid, proceeding with API call...');
    setIsLoading(true);
    
    try {
      console.log('🌐 Fetching user data from API...');
      const response = await fetch('https://randomuser.me/api/?results=1&nat=us');
      
      if (!response.ok) {
        throw new Error('Failed to fetch user data');
      }

      const data: RandomUserResponse = await response.json();
      console.log('📦 API response received:', data);
      
      if (data.results && data.results.length > 0) {
        const user = data.results[0];
        console.log('👤 User data extracted:', user);
        setUser(user);
        console.log('🔄 Redirecting to dashboard...');
        router.push('/dashboard');
      } else {
        throw new Error('No user data received');
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      
      // Fallback: Create a mock user when API is unavailable
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        console.log('🔄 API unavailable, creating mock user...');
        
        const mockUser: User = {
          gender: 'male',
          name: {
            title: 'Mr',
            first: 'کاربر',
            last: 'تست'
          },
          location: {
            street: {
              number: 123,
              name: 'خیابان تست'
            },
            city: 'تهران',
            state: 'تهران',
            country: 'ایران',
            postcode: '12345',
            coordinates: {
              latitude: '35.6892',
              longitude: '51.3890'
            },
            timezone: {
              offset: '+03:30',
              description: 'Tehran'
            }
          },
          email: 'test@example.com',
          login: {
            uuid: 'mock-uuid-123',
            username: 'testuser',
            password: 'password123',
            salt: 'mock-salt',
            md5: 'mock-md5',
            sha1: 'mock-sha1',
            sha256: 'mock-sha256'
          },
          dob: {
            date: '1990-01-01T00:00:00.000Z',
            age: 33
          },
          registered: {
            date: '2023-01-01T00:00:00.000Z',
            age: 1
          },
          phone: formData.phone,
          cell: formData.phone,
          id: {
            name: 'mock-id',
            value: '123456'
          },
          picture: {
            large: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDQwMCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjNjY3ZWVhIi8+Cjx0ZXh0IHg9IjIwMCIgeT0iMjAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPvCfh6gPC90ZXh0Pgo8L3N2Zz4K',
            medium: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgdmlld0JveD0iMCAwIDEyOCAxMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMjgiIGhlaWdodD0iMTI4IiBmaWxsPSIjNjY3ZWVhIi8+Cjx0ZXh0IHg9IjY0IiB5PSI2NCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjQ4IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPvCfh6g8L3RleHQ+Cjwvc3ZnPgo=',
            thumbnail: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjNjY3ZWVhIi8+Cjx0ZXh0IHg9IjMyIiB5PSIzMiIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjI0IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPvCfh6g8L3RleHQ+Cjwvc3ZnPgo='
          },
          nat: 'IR'
        };
        
        console.log('👤 Mock user created:', mockUser);
        setUser(mockUser);
        console.log('🔄 Redirecting to dashboard with mock user...');
        router.push('/dashboard');
        return;
      }
      
      setErrors({ phone: 'ورود ناموفق بود. لطفاً دوباره تلاش کنید.' });
    } finally {
      setIsLoading(false);
      console.log('🏁 Login process completed');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.authCard}>
        <div className={styles.header}>
          <h1 className={styles.title}>خوش آمدید</h1>
          <p className={styles.subtitle}>لطفاً شماره موبایل خود را وارد کنید</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form} onChange={() => console.log('🔄 Form changed')}>
          <Input
            label="شماره موبایل"
            name="phone"
            type="tel"
            placeholder="09123456789"
            value={formData.phone}
            onChange={handleInputChange}
            error={errors.phone}
            success={validationStatus === 'valid' && !errors.phone ? 'شماره موبایل شما معتبر است! ✅' : undefined}
            info={formData.phone.length > 0 && formData.phone.length < 11 ? 'در حال تکمیل شماره موبایل...' : undefined}
            required
          />

          <Button
            type="submit"
            disabled={isLoading || validationStatus === 'invalid'}
            className={styles.loginButton}
          >
            {isLoading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span className="loading-dots">
                  <span>.</span><span>.</span><span>.</span>
                </span>
                در حال ورود
              </span>
            ) : 'ورود'}
          </Button>
        </form>

        <div className={styles.helpText}>
          <div style={{ 
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            padding: '16px',
            borderRadius: '12px',
            border: '1px solid #cbd5e1',
            marginTop: '16px'
          }}>
            <h4 style={{ 
              margin: '0 0 8px 0', 
              color: '#475569', 
              fontSize: '14px',
              fontWeight: '600'
            }}>
              💡 راهنمای ورود
            </h4>
            <p style={{ 
              margin: '0 0 8px 0', 
              color: '#64748b', 
              fontSize: '13px',
              lineHeight: '1.5'
            }}>
              شماره موبایل معتبر ایرانی وارد کنید (فرمت: 09123456789)
            </p>
            <p style={{ 
              margin: '0', 
              fontSize: '12px', 
              color: '#94a3b8',
              fontStyle: 'italic'
            }}>
              * علامت + به طور خودکار حذف می‌شود
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
