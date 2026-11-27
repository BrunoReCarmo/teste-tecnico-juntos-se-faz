import LoginForm from '@/components/LoginForm';
import styles from './page.module.scss';

export default function Home() {
  return (
    <main className={styles.page}>
      <LoginForm />
    </main>
  );
}
