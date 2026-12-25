'use client';

import {
  ActionIcon,
  Avatar,
  Burger,
  Button,
  Indicator,
  Menu,
  Skeleton,
  UnstyledButton,
  useMantineColorScheme,
} from '@mantine/core';
import { useNetwork } from '@mantine/hooks';
import {
  IconBrandGoogleFilled,
  IconCheck,
  IconChevronDown,
  IconDeviceDesktop,
  IconLogout,
  IconMoonStars,
  IconRestore,
  IconSun,
} from '@tabler/icons-react';
import Brand from '~/components/brand';
import { useAppSession } from '~/hooks/use-app-session';
import { useMounted } from '~/hooks/use-mounted';
import { signInWithProvider, signOut } from '~/lib/clients';
import classes from './app-header.module.css';

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export default function AppHeader({
  navbar,
  onReset,
}: {
  navbar?: { opened: boolean; onToggle: () => void };
  onReset?: () => void;
}) {
  const { setColorScheme, colorScheme } = useMantineColorScheme();
  const mounted = useMounted();
  const { user, isPending } = useAppSession();
  const networkStatus = useNetwork();

  return (
    <div className={classes.inner}>
      <div className={classes.left}>
        {navbar ? (
          <Burger
            opened={navbar.opened}
            onClick={navbar.onToggle}
            hiddenFrom="sm"
            size="sm"
            aria-label={navbar.opened ? 'Close navigation' : 'Open navigation'}
            aria-controls="app-sidebar"
            aria-expanded={navbar.opened}
          />
        ) : null}
        <Brand />
      </div>

      <div className={classes.right}>
        {onReset ? (
          <ActionIcon
            variant="subtle"
            color="gray"
            size={38}
            aria-label="Reset layout sizes"
            title="Reset layout sizes"
            className={classes.iconButton}
            onClick={onReset}
          >
            <IconRestore size={18} aria-hidden="true" />
          </ActionIcon>
        ) : null}
        <Menu position="bottom-end" width={190} withinPortal>
          <Menu.Target>
            <ActionIcon
              variant="subtle"
              color="gray"
              size={38}
              aria-label="Color scheme"
              className={classes.iconButton}
            >
              <IconSun
                size={18}
                className="mantine-light-hidden"
                aria-hidden="true"
              />
              <IconMoonStars
                size={18}
                className="mantine-dark-hidden"
                aria-hidden="true"
              />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Appearance</Menu.Label>
            <Menu.Item
              leftSection={<IconDeviceDesktop size={16} />}
              rightSection={
                colorScheme === 'auto' ? <IconCheck size={14} /> : null
              }
              onClick={() => setColorScheme('auto')}
            >
              System
            </Menu.Item>
            <Menu.Item
              leftSection={<IconSun size={16} />}
              rightSection={
                colorScheme === 'light' ? <IconCheck size={14} /> : null
              }
              onClick={() => setColorScheme('light')}
            >
              Light
            </Menu.Item>
            <Menu.Item
              leftSection={<IconMoonStars size={16} />}
              rightSection={
                colorScheme === 'dark' ? <IconCheck size={14} /> : null
              }
              onClick={() => setColorScheme('dark')}
            >
              Dark
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>

        {!mounted || isPending ? (
          <Skeleton height={32} width={32} circle />
        ) : user ? (
          <Menu position="bottom-end" width={240} withinPortal>
            <Menu.Target>
              <UnstyledButton
                className={classes.accountButton}
                aria-label={`Account menu for ${user.name || user.email}`}
              >
                <Indicator
                  size={8}
                  offset={3}
                  position="bottom-end"
                  color={networkStatus.online ? 'sage' : 'red'}
                  withBorder
                  aria-hidden="true"
                >
                  <Avatar
                    src={user.image || undefined}
                    alt=""
                    size={28}
                    radius="xl"
                    color="todoist"
                  >
                    {getInitials(user.name || user.email || '')}
                  </Avatar>
                </Indicator>
                <IconChevronDown
                  size={14}
                  className={classes.accountChevron}
                  aria-hidden="true"
                />
              </UnstyledButton>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>
                <span className={classes.accountName}>
                  {user.name || 'Your account'}
                </span>
                <span className={classes.accountEmail}>{user.email}</span>
              </Menu.Label>
              <Menu.Divider />
              <Menu.Item
                leftSection={<IconLogout size={16} />}
                color="red"
                onClick={() => void signOut()}
              >
                Sign out
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        ) : (
          <Button
            size="sm"
            leftSection={<IconBrandGoogleFilled size={16} />}
            onClick={() => void signInWithProvider('google')}
            className={classes.signInButton}
          >
            Sign in
          </Button>
        )}

        {mounted ? (
          <span className="visually-hidden" role="status">
            {networkStatus.online ? 'You are online' : 'You are offline'}
          </span>
        ) : null}
      </div>
    </div>
  );
}
