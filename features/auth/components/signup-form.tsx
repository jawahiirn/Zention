'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { EyeIcon, EyeOffIcon, Loader2, LockIcon, MailIcon, UserIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { InputGroupAddon } from '@/components/ui/input-group';
import { useI18n } from '@/features/i18n/use-i18n';
import { getPendingInvite } from '@/features/invitation/invite-link';
import { useSignupMutation } from '@/services/modules/auth';
import { type SignupFormValues, signupSchema } from '../schemas/auth.schema';
import { AuthFormField } from './auth-form-field';
import { AuthCardShell } from './container/auth-card-shell';

export function SignupForm() {
  const { Auth } = useI18n();
  const [showPassword, setShowPassword] = React.useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { fullName: '', email: '', password: '' },
  });

  const { mutate: signup, isPending } = useSignupMutation();

  const onSubmit = (data: SignupFormValues) => {
    signup(
      { ...data, inviteToken: getPendingInvite()?.token },
      {
        onSuccess: () => {
          toast.success('Account created! Please log in.');
          router.replace('/');
        },
      }
    );
  };

  return (
    <AuthCardShell title={Auth.signup.title} isPending={isPending}>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <AuthFormField
          id="fullName"
          label={Auth.fullNameLabel}
          placeholder={Auth.fullNamePlaceholder}
          icon={UserIcon}
          error={errors.fullName?.message}
          disabled={isPending}
          registration={register('fullName')}
        />

        <AuthFormField
          id={'email'}
          label={Auth.emailLabel}
          placeholder={Auth.emailPlaceholder}
          type="email"
          icon={MailIcon}
          error={errors.email?.message}
          disabled={isPending}
          registration={register('email')}
        />

        <AuthFormField
          id="password"
          label={Auth.passwordLabel}
          placeholder={Auth.passwordPlaceholder}
          type={showPassword ? 'text' : 'password'}
          icon={LockIcon}
          error={errors.password?.message}
          disabled={isPending}
          registration={register('password')}
          renderRightAddon={() => (
            <InputGroupAddon align="inline-end">
              <Button
                variant={'ghost'}
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="hover:text-foreground mr-[-4px] cursor-pointer rounded-lg transition-colors"
              >
                {showPassword ? (
                  <EyeOffIcon className="text-muted-foreground size-5" />
                ) : (
                  <EyeIcon className="text-muted-foreground size-5" />
                )}
              </Button>
            </InputGroupAddon>
          )}
        />

        <Button
          type="submit"
          disabled={isPending}
          className="bg-zention-purple hover:bg-zention-purple/90 shadow-zention-purple/20 mt-8 h-12 w-full rounded-xl text-base font-bold text-white shadow-lg transition-all"
        >
          {isPending ? <Loader2 className="mr-8 size-5 animate-spin" /> : null}
          {Auth.signup.submit}
        </Button>
      </form>
    </AuthCardShell>
  );
}
