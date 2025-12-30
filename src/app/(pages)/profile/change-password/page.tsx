'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getUserToken } from '@/app/Helpers/getUserToken';
import { useRouter } from 'next/navigation';
import { ChangePasswordResponse } from '@/interfaces/changePass';
import Link from 'next/link';

// Schema مع validation قوي ورسائل عربي
const schema = z.object({
  currentPassword: z.string()
    .min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل")
    .max(64, "كلمة المرور لا تتجاوز 64 حرفًا")
    .regex(/[A-Z]/, "يجب أن تحتوي على حرف كبير واحد على الأقل")
    .regex(/[a-z]/, "يجب أن تحتوي على حرف صغير واحد على الأقل")
    .regex(/[0-9]/, "يجب أن تحتوي على رقم واحد على الأقل")
    .regex(/[@$!%*?&#]/, "يجب أن تحتوي على رمز خاص واحد على الأقل (@$!%*?&#)")
    .refine((val) => !val.includes(" "), { message: "لا يجب أن تحتوي على مسافات" }),

  password: z.string()
    .min(8, "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل")
    .max(64, "كلمة المرور لا تتجاوز 64 حرفًا")
    .regex(/[A-Z]/, "يجب أن تحتوي على حرف كبير واحد على الأقل")
    .regex(/[a-z]/, "يجب أن تحتوي على حرف صغير واحد على الأقل")
    .regex(/[0-9]/, "يجب أن تحتوي على رقم واحد على الأقل")
    .regex(/[@$!%*?&#]/, "يجب أن تحتوي على رمز خاص واحد على الأقل (@$!%*?&#)")
    .refine((val) => !val.includes(" "), { message: "لا يجب أن تحتوي على مسافات" }),

  rePassword: z.string(),
}).refine((data) => data.password === data.rePassword, {
  message: "passwords not match",
  path: ["rePassword"],
});

type ChangePasswordForm = z.infer<typeof schema>;

export default function ChangePassword() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangePasswordForm>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: ChangePasswordForm) => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const token = await getUserToken();

      if (!token) {
        setErrorMsg('يجب تسجيل الدخول أولاً');
        router.push('/login');
        return;
      }

      const response = await fetch('https://ecommerce.routemisr.com/api/v1/users/changeMyPassword', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          token: token!,
        },
        body: JSON.stringify({
          currentPassword: data.currentPassword,
          password: data.password,
          rePassword: data.rePassword, // مطلوب هنا حسب الـ API
        }),
      });
  const result: ChangePasswordResponse = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'كلمة المرور الحالية غير صحيحة');
      }

      setSuccess(true);
      localStorage.removeItem(token);
      
    } catch (error) {
      alert( 'حدث خطأ أثناء تغيير كلمة المرور');
    } finally {
      setLoading(false);
    }  
  }
  return (
    <div className="max-w-2xl mx-auto p-6 mt-10">
      <h2 className="text-3xl font-bold text-center mb-8">تغيير كلمة المرور</h2>

      { success? (
        <div className="text-center text-green-600 text-xl space-y-4">
          <p>تم تغيير كلمة المرور بنجاح!</p>
          <p>جاري توجيهك إلى صفحة تسجيل الدخول...</p>
        <Link href={'/'}><Button>GO to App</Button></Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <Input
              {...register('currentPassword')}
              type="password"
              placeholder="كلمة المرور الحالية"
              disabled={loading}
            />
            {errors.currentPassword && (
              <p className="text-red-500 text-sm mt-1">{errors.currentPassword.message}</p>
            )}
          </div>

          <div>
            <Input
              {...register('password')}
              type="password"
              placeholder="كلمة المرور الجديدة"
              disabled={loading}
            />
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
            )}
          </div>

          <div>
            <Input
              {...register('rePassword')}
              type="password"
              placeholder="تأكيد كلمة المرور الجديدة"
              disabled={loading}
            />
            {errors.rePassword && (
              <p className="text-red-500 text-sm mt-1">{errors.rePassword.message}</p>
            )}
          </div>

          {errorMsg && <p className="text-red-600 text-center font-medium">{errorMsg}</p>}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'جاري التغيير...' : 'تغيير كلمة المرور'}
          </Button>
        </form>
      )}
    </div>
  );
}