import {
  AppShell,
  Burger,
  ScrollArea,
  useComputedColorScheme,
  useMantineTheme,
} from '@mantine/core';
import type React from 'react';
import { useState } from 'react';

import AppHeader from '~/components/app-header';
import AppNavbar from '~/components/app-navbar';
import NavbarHeader from '../navbar-header';

export default function PageLayout({
  children,
  withNavbar,
}: {
  children: React.ReactNode;
  withNavbar?: boolean;
}) {
  const theme = useMantineTheme();
  const colorScheme = useComputedColorScheme('light');

  const [opened, setOpened] = useState(false);

  return (
    <main>
      <AppShell
        header={{ height: { base: 50, md: 70 } }}
        navbar={
          withNavbar
            ? {
                width: { sm: 200, lg: 300 },
                breakpoint: 'sm',
                collapsed: { mobile: !opened },
              }
            : undefined
        }
        footer={{ height: 60 }}
        padding="md"
      >
        <AppShell.Header>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              height: '100%',
              justifyContent: 'space-between',
            }}
          >
            {withNavbar && (
              <Burger
                opened={opened}
                onClick={() => setOpened((o) => !o)}
                size="sm"
                color={theme.colors.gray[6]}
                hiddenFrom="sm"
                mr="xl"
              />
            )}
            <AppHeader />
          </div>
        </AppShell.Header>
        {withNavbar && (
          <AppShell.Navbar p="md">
            <AppShell.Section>
              <NavbarHeader />
            </AppShell.Section>
            <AppShell.Section grow component={ScrollArea} mx="-xs" px="xs">
              <AppNavbar />
            </AppShell.Section>
          </AppShell.Navbar>
        )}
        <AppShell.Footer p="md">Application footer</AppShell.Footer>
        <AppShell.Main
          style={{
            background:
              colorScheme === 'dark'
                ? theme.colors.dark[8]
                : theme.colors.gray[0],
          }}
        >
          {children}
        </AppShell.Main>
      </AppShell>
    </main>
  );
}
