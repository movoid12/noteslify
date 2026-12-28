import { AppShell, useAppShellResize } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { type ReactNode, useEffect } from 'react';
import AppHeader from '~/components/app-header';
import AppSidebar from '~/components/app-sidebar';
import classes from './app-layout.module.css';

export default function AppLayout({
  children,
  withNavbar = false,
}: {
  children: ReactNode;
  withNavbar?: boolean;
}) {
  const [opened, { toggle, close }] = useDisclosure(false);

  const resize = useAppShellResize({
    navbar: { min: 200, max: 500, label: 'Sidebar width' },
  });

  // Close the mobile navigation after navigating to a new route/query.
  useEffect(() => {
    close();
  }, [close]);

  useEffect(() => {
    if (!opened) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [opened, close]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <AppShell
        header={{ height: 60 }}
        navbar={
          withNavbar
            ? {
                width: 260,
                breakpoint: 'sm',
                collapsed: { mobile: !opened },
              }
            : undefined
        }
        resize={resize}
        padding={{ base: 'md', sm: 'xl' }}
      >
        <AppShell.Header className={classes.header}>
          <AppHeader
            navbar={withNavbar ? { opened, onToggle: toggle } : undefined}
          />
        </AppShell.Header>
        {withNavbar ? (
          <>
            <AppShell.Navbar
              id="app-sidebar"
              aria-label="Workspace navigation"
              className={classes.navbar}
              p={0}
            >
              <AppSidebar onNavigate={close} />
            </AppShell.Navbar>
            <div
              className={classes.backdrop}
              data-open={opened || undefined}
              onClick={close}
              aria-hidden="true"
            />
          </>
        ) : null}
        <AppShell.Main id="main-content" className={classes.main}>
          {children}
        </AppShell.Main>
      </AppShell>
    </>
  );
}
