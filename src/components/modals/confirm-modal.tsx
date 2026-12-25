import { Button, Group, Modal, Stack, Text } from '@mantine/core';

export default function ConfirmModal({
  isOpen,
  onClose,
  title,
  confirmAction,
  cancelAction,
  message,
  error,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  loading = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  confirmAction: () => void;
  cancelAction: () => void;
  message: string;
  error?: string | null;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
}) {
  return (
    <Modal
      opened={isOpen}
      onClose={onClose}
      title={title}
      size="md"
      centered
      radius="md"
      padding="lg"
      closeOnClickOutside={!loading}
      closeOnEscape={!loading}
      withCloseButton={!loading}
    >
      <Stack gap="lg">
        <Text size="sm" c="dimmed">
          {message}
        </Text>
        {error ? (
          <Text size="sm" c="red" role="alert">
            {error}
          </Text>
        ) : null}
        <Group justify="flex-end" gap="sm">
          <Button variant="default" onClick={cancelAction} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button onClick={confirmAction} loading={loading}>
            {confirmLabel}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
