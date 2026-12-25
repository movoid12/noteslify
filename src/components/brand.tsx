import { IconCheck } from '@tabler/icons-react';
import Link from 'next/link';
import classes from './brand.module.css';

export default function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className={classes.brand} aria-label="Noteslify home">
      <span className={classes.mark} aria-hidden="true">
        <IconCheck size={16} stroke={3} />
      </span>
      {compact ? null : <span className={classes.wordmark}>Noteslify</span>}
    </Link>
  );
}
