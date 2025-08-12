'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Button from '@/components/ui/Button';
import styles from './page.module.scss';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth');
    }
  }, [user, isLoading, router]);

  const handleLogout = () => {
    logout();
    router.push('/auth');
  };

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className={styles.container}>
      <div className={styles.dashboard}>
        <header className={styles.header}>
          <h1 className={styles.title}>داشبورد</h1>
          <Button
            onClick={handleLogout}
            variant="secondary"
            className={styles.logoutButton}
          >
            خروج
          </Button>
        </header>

        <main className={styles.main}>
          <div className={styles.welcomeCard}>
            <div className={styles.userInfo}>
              <Image
                src={user.picture.large}
                alt={`${user.name.first} ${user.name.last}`}
                width={80}
                height={80}
                className={styles.avatar}
              />
              <div className={styles.userDetails}>
                <h2 className={styles.welcomeMessage}>
                  خوش آمدید به داشبورد، {user.name.first}!
                </h2>
                <p className={styles.userEmail}>{user.email}</p>
                <p className={styles.userLocation}>
                  {user.location.city}، {user.location.country}
                </p>
              </div>
            </div>

            <div className={styles.stats}>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>سن</span>
                <span className={styles.statValue}>{user.dob.age}</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>تلفن</span>
                <span className={styles.statValue}>{user.phone}</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statLabel}>تاریخ ثبت‌نام</span>
                <span className={styles.statValue}>
                  {new Date(user.registered.date).toLocaleDateString('fa-IR')}
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
