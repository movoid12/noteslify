import { IconNotebook } from '@tabler/icons-react';
import Link from 'next/link';
import classes from './brand.module.css';

export default function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className={classes.brand} aria-label="Noteslify home">
      <span className={classes.mark} aria-hidden="true">
        <IconNotebook size={18} stroke={2} />
      </span>
      {compact ? null : <span className={classes.wordmark}>Noteslify</span>}
    </Link>
  );
}
