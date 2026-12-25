import { SimpleGrid, Skeleton, Stack } from '@mantine/core';
import classes from './loading-state.module.css';

const skeletons = [0, 1, 2];

export function WorkspaceSkeleton() {
  return (
    <div className={classes.page} role="status" aria-live="polite">
      <span className="visually-hidden">Loading workspace...</span>
      <Skeleton height={14} width={90} radius="sm" />
      <Skeleton height={36} width={260} radius="sm" mt={12} />
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md" mt="xl">
        {skeletons.map((item) => (
          <Skeleton key={item} height={92} radius="md" />
        ))}
      </SimpleGrid>
      <Skeleton height={320} radius="md" mt="xl" />
      <Skeleton height={24} width={160} radius="sm" mt="xl" />
      <Skeleton height={112} radius="md" mt="md" />
    </div>
  );
}

export function NotePageSkeleton() {
  return (
    <div className={classes.notePage} role="status" aria-live="polite">
      <span className="visually-hidden">Loading note...</span>
      <Skeleton height={36} width={110} radius="sm" />
      <Stack gap={12} mt="lg">
        <Skeleton height={14} width={110} radius="sm" />
        <Skeleton height={40} width="70%" radius="sm" />
        <Skeleton height={14} width={190} radius="sm" />
      </Stack>
      <Stack gap={10} mt="xl">
        <Skeleton height={16} radius="sm" />
        <Skeleton height={16} width="92%" radius="sm" />
        <Skeleton height={16} width="84%" radius="sm" />
        <Skeleton height={16} width="88%" radius="sm" />
        <Skeleton height={16} width="60%" radius="sm" />
      </Stack>
    </div>
  );
}
