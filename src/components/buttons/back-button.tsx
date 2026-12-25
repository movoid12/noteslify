import { Button } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import Link from 'next/link';

export default function BackButton({
  href = '/',
  label = 'Back',
}: {
  href?: string;
  label?: string;
}) {
  return (
    <Button
      component={Link}
      href={href}
      variant="default"
      size="sm"
      leftSection={<IconArrowLeft size={15} />}
    >
      {label}
    </Button>
  );
}
